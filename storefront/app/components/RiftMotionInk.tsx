export function RiftMotionInk({ progress }: { progress: number }) {
  return (
    <svg
      className="rift-motion-ink"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g className="rift-ink-cluster rift-ink-cluster-top" style={{ transform: `translate(${-28 * progress}px, ${35 * progress}px) rotate(${-7 * progress}deg)` }}>
        <g className="rift-ink-pulse">
          <path className="rift-ink-stroke" d="m1044 170 58-37-20 34 84-30-56 40" />
          <path className="rift-ink-stroke rift-ink-stroke-fine" d="m1060 196 43-21m-12 37 60-20m-24 39 24-11" />
          <path className="rift-ink-stroke rift-ink-stroke-ghost" d="m1018 128 28-16m18 8 36-27" />
        </g>
      </g>
      <g className="rift-ink-cluster rift-ink-cluster-side" style={{ transform: `translate(${-44 * progress}px, ${-18 * progress}px) rotate(${6 * progress}deg)` }}>
        <g className="rift-ink-pulse">
          <path className="rift-ink-stroke" d="m1337 447-61 19 38 15-69 15 42 15-56 23" />
          <path className="rift-ink-stroke rift-ink-stroke-fine" d="m1371 474-42 10m34 21-32 8m6 21-45 15" />
        </g>
      </g>
      <g className="rift-ink-cluster rift-ink-cluster-bottom" style={{ transform: `translate(${38 * progress}px, ${-28 * progress}px) rotate(${8 * progress}deg)` }}>
        <g className="rift-ink-pulse">
          <path className="rift-ink-stroke" d="m734 751 63-30-20 31 68-22m-9 49 45-32" />
          <path className="rift-ink-stroke rift-ink-stroke-fine" d="m704 775 44-14m74 27 34-15" />
          <path className="rift-ink-stroke rift-ink-stroke-ghost" d="m900 766 55-25" />
        </g>
      </g>
      <g className="rift-ink-sparks">
        <path d="m1221 208 13-21m15 16 7-21m11 32 22-7" />
        <path d="m678 691 17-13m-8 32 19-4" />
      </g>
    </svg>
  );
}
