import { Component, useEffect, useRef, useState, type ReactNode, type ComponentType } from "react";

import { BrandBackdrop } from "./BrandBackdrop";

type Scene = ComponentType<{ progress: number; active: boolean }>;

class SceneBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  render() { return this.state.failed ? <span className="rift-wordmark-error" aria-hidden="true">RIFTLINE</span> : this.props.children; }
}

export function RiftExperience() {
  const section = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(false);
  const [SceneComponent, setSceneComponent] = useState<Scene | null>(null);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const travel = Math.max(1, element.offsetHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, -element.getBoundingClientRect().top / travel)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("static")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.WebGL2RenderingContext) return;
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void import("./RiftScene").then((module) => setSceneComponent(() => module.default)).catch(() => {});
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="rift-experience rift-experience-wordmark" id="experience" ref={section} aria-label="RIFTLINE introduction">
      <div className={`rift-stage rift-stage-wordmark ${SceneComponent ? "has-scene" : ""}`}>
        <BrandBackdrop />
        <div className="rift-wordmark-hover-zone" aria-hidden="true" onPointerMove={(event) => { const box = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--glow-x", `${event.clientX - box.left}px`); event.currentTarget.style.setProperty("--glow-y", `${event.clientY - box.top}px`); }} />
        <h1 className="rift-wordmark-title">RIFTLINE</h1>
        <div className="rift-canvas">{SceneComponent ? <SceneBoundary><SceneComponent progress={progress} active={active} /></SceneBoundary> : null}</div>
        <nav className="rift-hero-actions" aria-label="Explore RIFTLINE">
          <a href="#worlds">Explore worlds <span aria-hidden="true">↓</span></a>
          <a className="rift-hero-shop" href="#shop">Shop designs <span aria-hidden="true">↗</span></a>
        </nav>
      </div>
    </section>
  );
}
