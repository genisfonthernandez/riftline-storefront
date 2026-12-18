import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/loaders/GLTFLoader.js';

const story = document.getElementById('story');
const stage = story.querySelector('.stage');
const worldCanvas = document.getElementById('world-canvas');
const frameCanvas = document.getElementById('frame-canvas');
const assetStatus = document.getElementById('asset-status');
const modeLabel = document.getElementById('current-mode');
const modeButtons = [...document.querySelectorAll('[data-select-mode]')];
const emblems = [...document.querySelectorAll('.emblem')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
let mode = 'diorama';
let progress = 0;
let visible = false;
let renderer;
let scene;
let camera;
let token;
let halo;
let renderRequested = false;

const chapters = [
  { type: 'FANTASY / THE FIRST SIGNAL', title: 'A world behind\nthe seam', desc: 'An emblem becomes an entrance. Follow it into the collection.' },
  { type: 'GAMING / THE SECOND SIGNAL', title: 'Find the next\nlevel', desc: 'Every choice leads somewhere. Make the next one yours.' },
  { type: 'ANIME / THE FINAL SIGNAL', title: 'Carry the story\nforward', desc: 'The worlds that stay with you deserve a place in the real one.' },
];
let activeChapter = -1;

function updateChapter() {
  const chapter = Math.min(2, Math.floor(progress * 3));
  if (chapter === activeChapter) return;
  activeChapter = chapter;
  const data = chapters[chapter];
  document.querySelector('.world-type').textContent = data.type;
  document.querySelector('.world-copy h2').innerHTML = data.title.replace('\n', '<br>') + '<span>.</span>';
  document.querySelector('.world-desc').textContent = data.desc;
}

function updateScroll() {
  const travel = Math.max(1, story.offsetHeight - innerHeight);
  progress = clamp(-story.getBoundingClientRect().top / travel);
  stage.style.setProperty('--progress', `${Math.round(progress * 100)}%`);
  updateChapter();
  emblems.forEach((item, i) => {
    item.style.setProperty('--drift', `${Math.round((i % 2 ? -1 : 1) * progress * (75 + i * 24))}px`);
    item.style.setProperty('--turn', `${Math.round((i % 2 ? 1 : -1) * progress * 20)}deg`);
  });
  if (mode === 'frames') drawFrame();
  if (mode === 'diorama') requestRender();
}

function setMode(next) {
  mode = next;
  document.body.dataset.mode = next;
  modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.selectMode === next)));
  modeLabel.textContent = ({ diorama: 'Spatial mural', frames: 'Frame sequence', emblems: 'Emblem field' })[next];
  assetStatus.hidden = next !== 'diorama';
  if (next === 'frames') drawFrame();
  if (next === 'diorama') requestRender();
}
modeButtons.forEach(button => button.addEventListener('click', () => setMode(button.dataset.selectMode)));

function resizeCanvas(canvas, context) {
  const dpr = Math.min(devicePixelRatio || 1, innerWidth < 600 ? 1.25 : 1.5);
  const width = Math.round(canvas.clientWidth * dpr);
  const height = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: canvas.clientWidth, h: canvas.clientHeight };
}

const frameContext = frameCanvas.getContext('2d', { alpha: false });
function drawFrame() {
  if (!frameContext) return;
  const { w, h } = resizeCanvas(frameCanvas, frameContext);
  const frame = Math.round(progress * 90);
  const t = frame / 90;
  const palettes = [
    ['#141322', '#79526e', '#f1a178'],
    ['#091420', '#24547e', '#fa6466'],
    ['#171024', '#755c9c', '#f5bdb0'],
  ];
  const chapter = Math.min(2, Math.floor(t * 3));
  const palette = palettes[chapter];
  const sky = frameContext.createLinearGradient(0, 0, w, h);
  sky.addColorStop(0, palette[0]);
  sky.addColorStop(.54, palette[1]);
  sky.addColorStop(1, '#090d14');
  frameContext.fillStyle = sky;
  frameContext.fillRect(0, 0, w, h);

  const cx = w * (w < 600 ? .62 : .74) + Math.sin(t * Math.PI * 2) * w * .035;
  const cy = h * (w < 600 ? .71 : .52) + Math.cos(t * Math.PI * 2) * h * .045;
  const radius = Math.min(w * .23, h * .34);
  const aura = frameContext.createRadialGradient(cx, cy, radius * .15, cx, cy, radius * 1.75);
  aura.addColorStop(0, palette[2] + 'c9');
  aura.addColorStop(.5, palette[2] + '44');
  aura.addColorStop(1, 'transparent');
  frameContext.fillStyle = aura;
  frameContext.beginPath();
  frameContext.arc(cx, cy, radius * 1.75, 0, Math.PI * 2);
  frameContext.fill();

  frameContext.save();
  frameContext.translate(cx, cy);
  frameContext.rotate(t * 1.2);
  for (let i = 0; i < 5; i++) {
    frameContext.beginPath();
    frameContext.ellipse(0, 0, radius * (1 + i * .18), radius * (.78 + i * .14), i * .26, 0, Math.PI * 2);
    frameContext.strokeStyle = i % 2 ? '#f2e7e8aa' : palette[2] + 'aa';
    frameContext.lineWidth = i === 0 ? 3 : 1;
    frameContext.stroke();
  }
  frameContext.restore();

  frameContext.fillStyle = '#090b14b8';
  frameContext.beginPath();
  frameContext.moveTo(0, h);
  for (let i = 0; i <= 12; i++) {
    const x = (i / 12) * w;
    const base = h * (w < 600 ? .84 : .79);
    const wave = Math.sin(i * 2.4 + t * 6) * h * .04;
    const peak = chapter === 1 && i % 2 === 0 ? h * .1 : 0;
    frameContext.lineTo(x, base + wave - peak);
  }
  frameContext.lineTo(w, h);
  frameContext.closePath();
  frameContext.fill();

  for (let i = 0; i < 52; i++) {
    const x = ((i * 137.5) % w + t * (i % 2 ? 20 : -20) + w) % w;
    const y = (i * 71.7) % h;
    frameContext.fillStyle = i % 4 ? '#f0e8ed70' : palette[2] + 'ab';
    frameContext.fillRect(x, y, i % 7 === 0 ? 3 : 1, i % 7 === 0 ? 3 : 1);
  }
}

function requestRender() {
  if (!visible || mode !== 'diorama' || !renderer || renderRequested) return;
  renderRequested = true;
  requestAnimationFrame(() => {
    renderRequested = false;
    if (!visible || mode !== 'diorama') return;
    const width = worldCanvas.clientWidth;
    const height = worldCanvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 600 ? 1.25 : 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (token) {
      const p = reducedMotion.matches ? .32 : progress;
      token.rotation.set(.14 + p * .22, -.28 + p * 2.2, -.16 + p * .36);
      token.position.set(innerWidth < 600 ? .18 : 1.45, innerWidth < 600 ? -1.25 + p * .28 : -.12 + p * .5, 0);
      token.scale.setScalar(innerWidth < 600 ? 1.05 : 1.75);
    }
    halo.rotation.z = progress * .8;
    halo.position.x = innerWidth < 600 ? .18 : 1.45;
    halo.position.y = innerWidth < 600 ? -1.25 + progress * .28 : -.12 + progress * .5;
    renderer.render(scene, camera);
  });
}

try {
  renderer = new THREE.WebGLRenderer({ canvas: worldCanvas, alpha: true, antialias: innerWidth > 650, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.7;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 1, .1, 50);
  camera.position.set(0, 0, 7.5);
  scene.add(new THREE.AmbientLight(0xe6dcef, 2.5));
  const key = new THREE.DirectionalLight(0xffe8d5, 5);
  key.position.set(-3, 4, 7);
  scene.add(key);
  const edge = new THREE.PointLight(0xa98aea, 100, 20);
  edge.position.set(3, -2, 4);
  scene.add(edge);
  halo = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.4 + i * .27, i === 0 ? .018 : .008, 8, 96),
      new THREE.MeshBasicMaterial({ color: i === 1 ? 0xff8871 : 0xd5bbef, transparent: true, opacity: .65 - i * .12 })
    );
    ring.rotation.x = .22 + i * .19;
    ring.rotation.y = -.18 + i * .14;
    halo.add(ring);
  }
  scene.add(halo);
  new GLTFLoader().load('./assets/rift-token.glb', result => {
    token = result.scene;
    scene.add(token);
    assetStatus.textContent = 'Original GLB loaded · 39 KB';
    requestRender();
  }, undefined, error => {
    assetStatus.textContent = 'GLB unavailable';
    console.error(error);
  });
} catch (error) {
  assetStatus.textContent = 'WebGL unavailable';
  console.error(error);
}

new IntersectionObserver(entries => {
  visible = entries[0].isIntersecting;
  if (visible) requestRender();
}, { rootMargin: '200px' }).observe(story);
addEventListener('scroll', updateScroll, { passive: true });
addEventListener('resize', () => { updateScroll(); if (mode === 'frames') drawFrame(); requestRender(); });
reducedMotion.addEventListener('change', requestRender);
updateScroll();
