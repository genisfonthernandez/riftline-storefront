import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { CanvasTexture, DoubleSide, EdgesGeometry, LineBasicMaterial, LinearFilter, MeshStandardMaterial, SRGBColorSpace } from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import type { Mesh } from "three";
import clips from "../../video-clips.json";

const letterLift = [0.15, -0.12, 0.18, -0.14, 0.13, -0.17, 0.16, -0.11];
const letterDepth = [-0.045, 0.035, -0.02, 0.055, -0.04, 0.025, -0.035, 0.045];
const letterTilt = [0.018, -0.014, 0.012, -0.022, 0.019, -0.012, 0.016, -0.018];
const glyphDepth = 0.28;
const glyphWidth = 1.05;
const scatterStrength = 2;
const idleStrength = 1.2;
const gatherEnd = 0.7;
const assembledHoldEnd = 0.85;
const videoStudy = import.meta.env.DEV || import.meta.env.VITE_RIFTLINE_VIDEO_PREVIEW === "1";

type VideoRow = {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  texture: CanvasTexture;
  split: number;
  videos: Array<{ video: HTMLVideoElement; onPlaying: () => void; onEnded: () => void }>;
};

function RiftWordmark({ progress, active }: { progress: number; active: boolean }) {
  const font = useLoader(FontLoader, `${import.meta.env.BASE_URL}fonts/helvetiker_bold.typeface.json`);
  const letters = useRef<Array<Mesh | null>>([]);
  const videoRows = useRef<VideoRow[]>([]);
  const videoDirty = useRef(true);
  const size = useThree((state) => state.size);
  const viewport = useThree((state) => state.viewport);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const compact = size.width < 700;

  const layout = useMemo(() => {
    const rows = compact ? ["RIFT", "LINE"] : ["RIFTLINE"];
    let index = 0;
    let widest = 0;
    const rowLayouts: Array<{ width: number; height: number; panels: number; split: number }> = [];
    const letterGap = 0.028;
    const parts = rows.flatMap((row, rowIndex) => {
      let cursor = 0;
      const rowLetters = [...row].map((character, column) => {
        const geometry = new TextGeometry(character, {
          font,
          size: 1.05,
          depth: glyphDepth,
          curveSegments: 6,
          bevelEnabled: true,
          bevelThickness: 0.025,
          bevelSize: 0.025,
          bevelSegments: 2,
        });
        geometry.scale(glyphWidth, 1, 1);
        geometry.computeBoundingBox();
        const bounds = geometry.boundingBox!;
        const width = bounds.max.x - bounds.min.x;
        geometry.translate(-bounds.min.x, -(bounds.min.y + bounds.max.y) / 2, -glyphDepth / 2);
        const height = bounds.max.y - bounds.min.y;

        // Every letter keeps two independent slots: face and extruded side.
        const materials = [0, 1].map(() => new MeshStandardMaterial({
          color: "#dedbd6",
          metalness: 0.18,
          roughness: 0.48,
          side: DoubleSide,
        }));
        const outline = new EdgesGeometry(geometry, 38);
        const outlineMaterial = new LineBasicMaterial({ color: "#d6d2cb", transparent: true, opacity: 0.42 });
        const part = { character, index: index++, geometry, materials, outline, outlineMaterial, height, x: cursor, y: compact ? (rowIndex === 0 ? 0.57 : -0.57) : 0, spreadIndex: column - (row.length - 1) / 2 };
        cursor += width + letterGap;
        return part;
      });
      const rowWidth = cursor - letterGap;
      const rowHeight = Math.max(...rowLetters.map((part) => part.height));
      // Desktop divides the word into RIFT and LINE. On mobile each row
      // receives one continuous scene, so there are only two video panels.
      const panels = compact ? 1 : 2;
      const split = panels === 1 ? 1 : (rowLetters[row.length / 2].x - letterGap / 2) / rowWidth;
      rowLayouts.push({ width: rowWidth, height: rowHeight, panels, split });
      widest = Math.max(widest, rowWidth);
      return rowLetters.map((part) => {
        const x = part.x - rowWidth / 2;
        const positions = part.geometry.getAttribute("position");
        const normals = part.geometry.getAttribute("normal");
        const uvs = part.geometry.getAttribute("uv");
        const frontZ = part.geometry.boundingBox!.max.z;
        const backZ = part.geometry.boundingBox!.min.z;
        // The front stays one continuous image. On bevels and extruded sides,
        // move the sample inward as it wraps around the depth of the glyph;
        // sampling one unchanged edge pixel across the whole side makes a blur.
        for (let vertex = 0; vertex < uvs.count; vertex++) {
          const depth = Math.max(0, Math.min(1, (frontZ - positions.getZ(vertex)) / (frontZ - backZ)));
          const side = 1 - Math.abs(normals.getZ(vertex));
          const wrap = 0.28 * depth * side;
          uvs.setXY(vertex,
            (x + positions.getX(vertex) - normals.getX(vertex) * wrap + rowWidth / 2) / rowWidth,
            (positions.getY(vertex) - normals.getY(vertex) * wrap + rowHeight / 2) / rowHeight);
        }
        uvs.needsUpdate = true;
        return { ...part, x, rowIndex };
      });
    });
    return { parts, rows: rowLayouts, width: widest };
  }, [font, compact]);

  useEffect(() => { invalidate(); }, [invalidate, progress]);
  useEffect(() => {
    if (!videoStudy) return;
    const activeClips = new Set<string>();
    let nextClipIndex = 0;
    const sourceGroup = (clip: string) => clip.startsWith("sekiro-") ? "sekiro" : clip;
    const takeClip = (previous?: string) => {
      if (previous) activeClips.delete(previous);
      for (let attempt = 0; attempt < clips.length; attempt++) {
        const candidate = clips[nextClipIndex++ % clips.length];
        if (candidate !== previous && ![...activeClips].some((activeClip) => sourceGroup(activeClip) === sourceGroup(candidate))) {
          activeClips.add(candidate);
          return candidate;
        }
      }
      // There are more clips than video slots; this also keeps the function
      // safe if that relationship changes while the layout is being edited.
      const candidate = clips[nextClipIndex++ % clips.length];
      activeClips.add(candidate);
      return candidate;
    };
    const rows = layout.rows.map((row) => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(compact ? 1280 : 3072, Math.round(1080 * row.width / row.height));
      canvas.height = Math.round(canvas.width * row.height / row.width);
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error("Canvas 2D is unavailable");
      context.fillStyle = "#111117";
      context.fillRect(0, 0, canvas.width, canvas.height);
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearFilter;
      texture.magFilter = LinearFilter;
      texture.generateMipmaps = false;
      const videos = Array.from({ length: row.panels }, () => {
        const video = document.createElement("video");
        let currentClip = takeClip();
        video.src = `${import.meta.env.BASE_URL}video-study/${currentClip}.mp4`;
        video.muted = true;
        video.playsInline = true;
        video.preload = "auto";
        const onPlaying = () => {
          videoDirty.current = true;
          invalidate();
        };
        const onEnded = () => {
          currentClip = takeClip(currentClip);
          video.src = `${import.meta.env.BASE_URL}video-study/${currentClip}.mp4`;
          video.load();
          void video.play().catch(() => {});
        };
        video.addEventListener("playing", onPlaying);
        video.addEventListener("ended", onEnded);
        void video.play().catch(() => {});
        return { video, onPlaying, onEnded };
      });
      return { canvas, context, texture, split: row.split, videos };
    });
    videoRows.current = rows;
    videoDirty.current = true;
    for (const part of layout.parts) {
      for (const [faceIndex, material] of part.materials.entries()) {
        const isSide = faceIndex === 1;
        material.color.set(isSide ? "#a6a6a6" : "#ffffff");
        material.metalness = 0;
        material.roughness = 1;
        material.map = rows[part.rowIndex].texture;
        material.emissive.set("#ffffff");
        material.emissiveMap = rows[part.rowIndex].texture;
        material.emissiveIntensity = isSide ? 0.17 : 0.5;
        material.needsUpdate = true;
      }
    }
    invalidate();
    return () => {
      videoRows.current = [];
      for (const part of layout.parts) {
        for (const material of part.materials) {
          material.map = null;
          material.emissiveMap = null;
        }
      }
      for (const row of rows) {
        for (const { video, onPlaying, onEnded } of row.videos) {
          video.pause();
          video.removeEventListener("playing", onPlaying);
          video.removeEventListener("ended", onEnded);
          video.removeAttribute("src");
          video.load();
        }
        row.texture.dispose();
      }
    };
  }, [compact, invalidate, layout]);
  useEffect(() => {
    if (videoStudy) {
      for (const row of videoRows.current) {
        for (const { video } of row.videos) {
          if (active) void video.play().catch(() => {});
          else video.pause();
        }
      }
    }
    if (!active) return;
    if (videoStudy) videoDirty.current = true;
    invalidate();
    // Clips need about 30 fps; the light idle motion needs only 20 fps without video.
    const timer = window.setInterval(() => {
      if (videoStudy) videoDirty.current = true;
      invalidate();
    }, videoStudy ? 33 : 50);
    return () => window.clearInterval(timer);
  }, [active, invalidate, layout]);
  useEffect(() => () => {
    for (const part of layout.parts) {
      part.geometry.dispose();
      part.outline.dispose();
      part.outlineMaterial.dispose();
      for (const material of part.materials) material.dispose();
    }
  }, [layout]);

  useFrame((state) => {
    if (videoDirty.current) for (const row of videoRows.current) {
      const { canvas, context, texture, split, videos } = row;
      for (let panel = 0; panel < videos.length; panel++) {
        const video = videos[panel].video;
        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) continue;
        const panelX = panel === 0 ? 0 : canvas.width * split;
        const panelWidth = canvas.width * (panel === 0 ? split : 1 - split);
        const targetAspect = panelWidth / canvas.height;
        const sourceAspect = video.videoWidth / video.videoHeight;
        const sourceWidth = sourceAspect > targetAspect ? video.videoHeight * targetAspect : video.videoWidth;
        const sourceHeight = sourceAspect > targetAspect ? video.videoHeight : video.videoWidth / targetAspect;
        context.drawImage(video, (video.videoWidth - sourceWidth) / 2, (video.videoHeight - sourceHeight) / 2,
          sourceWidth, sourceHeight, panelX, 0, panelWidth, canvas.height);
      }
      texture.needsUpdate = true;
    }
    videoDirty.current = false;
    let angleDegrees = -10;
    if (progress < gatherEnd) {
      angleDegrees = 30 - 40 * progress / gatherEnd;
    } else if (progress > assembledHoldEnd) {
      angleDegrees = -10 - 20 * (progress - assembledHoldEnd) / (1 - assembledHoldEnd);
    }
    const angle = angleDegrees * Math.PI / 180;
    camera.position.set(0, Math.sin(angle) * 8, Math.cos(angle) * 8);
    camera.lookAt(0, 0, 0);
    const separation = Math.max(0, 1 - progress / gatherEnd) * scatterStrength;
    const drift = Math.max(0, 1 - progress / gatherEnd);
    const time = state.clock.elapsedTime;
    for (const part of layout.parts) {
      const mesh = letters.current[part.index];
      if (!mesh) continue;
      mesh.position.set(
        part.x + part.spreadIndex * (compact ? 0.075 : 0.11) * separation + Math.sin(time * 0.56 + part.index * 1.31) * (0.003 + 0.025 * drift) * idleStrength,
        part.y + (compact ? Math.sign(part.y) * 0.3 : 0) * separation + letterLift[part.index] * separation + Math.sin(time * 0.82 + part.index * 0.91) * (0.006 + 0.062 * drift) * idleStrength,
        letterDepth[part.index] * separation + Math.sin(time * 0.48 + part.index * 1.17) * (0.002 + 0.017 * drift) * idleStrength,
      );
      mesh.rotation.z = letterTilt[part.index] * separation + Math.sin(time * 0.55 + part.index) * (0.0015 + 0.006 * drift) * idleStrength;
    }
  });

  const gather = Math.max(0, 1 - progress / gatherEnd);
  const scale = Math.min(compact ? 1.5 : 2, viewport.width * (compact ? 0.72 : 0.86) / layout.width) * (1 - 0.14 * gather);

  return (
    <group scale={scale}>
      {layout.parts.map(({ character, index, geometry, materials, outline, outlineMaterial, x, y }) => (
        <mesh key={`${character}-${index}`} ref={(mesh) => { letters.current[index] = mesh; }} geometry={geometry} material={materials} position={[x, y, 0]}>
          <lineSegments geometry={outline} material={outlineMaterial} />
        </mesh>
      ))}
    </group>
  );
}

export default function RiftScene({ progress, active }: { progress: number; active: boolean }) {
  return (
    <Canvas
      aria-hidden="true"
      camera={{ position: [0, 0, 8], fov: 42 }}
      dpr={[1, 1.5]}
      frameloop="demand"
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    >
      <ambientLight intensity={1.5} color="#f4f3f1" />
      <directionalLight position={[-3, 4, 7]} intensity={3} color="#ffffff" />
      <directionalLight position={[4, -2, -3]} intensity={1.4} color="#d3d1cf" />
      <Suspense fallback={null}>
        <RiftWordmark progress={progress} active={active} />
      </Suspense>
    </Canvas>
  );
}
