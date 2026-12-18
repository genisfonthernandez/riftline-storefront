import { useId } from "react";

export const garmentArt: Record<string, { art: string; color: string; print: string; hoodie?: boolean; quiet?: boolean; symbol: string }> = {
  "portal-mark": { art: "stone", color: "#ded8c9", print: "#393238", quiet: true, symbol: "portal" },
  "beyond-the-frame": { art: "plum", color: "#24232b", print: "#ecaa98", symbol: "portal" },
  "save-point": { art: "silver", color: "#383d41", print: "#c1d5b3", quiet: true, symbol: "star" },
  "new-game": { art: "copper", color: "#22252b", print: "#f4916e", hoodie: true, symbol: "star" },
  "arcane-seal": { art: "olive", color: "#e0daca", print: "#635641", hoodie: true, quiet: true, symbol: "seal" },
  "last-kingdom": { art: "blue", color: "#30343e", print: "#b7c6db", symbol: "seal" },
};

export function WorldSymbol({ kind = "portal" }: { kind?: string }) {
  return <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
    {kind === "portal" ? <><ellipse cx="100" cy="100" rx="54" ry="80" stroke="currentColor" strokeWidth="5" transform="rotate(28 100 100)"/><ellipse cx="100" cy="100" rx="29" ry="65" stroke="currentColor" strokeWidth="2" transform="rotate(28 100 100)"/><path d="M20 162 180 38M74 27l10 22M116 151l10 22" stroke="currentColor" strokeWidth="3"/><circle cx="100" cy="100" r="9" fill="currentColor"/></> : kind === "star" ? <><path d="m100 14 16 62 64-22-44 46 44 46-64-22-16 62-16-62-64 22 44-46-44-46 64 22Z" stroke="currentColor" strokeWidth="3"/><path d="m100 58 42 42-42 42-42-42Z" fill="currentColor"/><path d="M100 0v20M100 180v20M0 100h20M180 100h20" stroke="currentColor" strokeWidth="2"/></> : <><circle cx="100" cy="100" r="76" stroke="currentColor" strokeWidth="2"/><circle cx="100" cy="100" r="63" stroke="currentColor" strokeDasharray="2 9" strokeWidth="4"/><path d="m100 25 64 112H36Zm0 150L36 63h128Z" stroke="currentColor" strokeWidth="2"/><path d="m100 65 22 35-22 35-22-35Z" fill="currentColor"/></>}
  </svg>;
}

export function RiftGarmentArt({ handle, title, detail = false, color }: { handle: string; title: string; detail?: boolean; color?: string }) {
  const id = useId().replace(/:/g, "");
  const art = garmentArt[handle];
  if (!art) return null;
  const colors: Record<string,string> = { stone: "#ded8c9", bone: "#ded8c9", black: "#24232b", ink: "#24232b", charcoal: "#383d41" };
  const fabric = color ? colors[color.toLowerCase()] ?? art.color : art.color;
  const print = ["black", "ink", "charcoal"].includes(color?.toLowerCase() ?? "") && art.quiet ? "#d8cbb9" : art.print;
  const path = art.hoodie ? "M146 83Q142 23 200 22Q258 23 254 83L285 95 353 169 308 215 267 178 270 370Q200 388 130 370L133 178 92 215 47 169 115 95Z" : "M151 65Q200 84 249 65L285 79 356 127 320 196 267 170 271 369Q200 386 129 369L133 170 80 196 44 127 115 79Z";
  return <div className={`rift-product-art ${detail ? "rift-product-art-detail" : "rift-product-art-card"} rift-art-${art.art}`} role="img" aria-label={`${title}, illustrative garment preview${color ? ` in ${color}` : ""}`}>
    <svg className="rift-apparel" viewBox="0 0 400 440" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}cloth`}><stop stopColor="#fff" stopOpacity=".14"/><stop offset=".3" stopColor="#fff" stopOpacity="0"/><stop offset=".7" stopColor="#000" stopOpacity=".13"/><stop offset="1" stopColor="#fff" stopOpacity=".09"/></linearGradient>
        <linearGradient id={`${id}fold`}><stop stopColor="#000" stopOpacity="0"/><stop offset=".55" stopColor="#000" stopOpacity=".17"/><stop offset="1" stopColor="#fff" stopOpacity=".05"/></linearGradient>
        <filter id={`${id}shadow`} x="-40%" y="-30%" width="180%" height="180%"><feDropShadow dx="4" dy="18" stdDeviation="13" floodOpacity=".3"/></filter>
      </defs>
      <ellipse cx="205" cy="395" rx="105" ry="8" fill="#000" opacity=".08"/>
      <g filter={`url(#${id}shadow)`}>
        <path d={path} fill={fabric}/><path d={path} fill={`url(#${id}cloth)`}/>
        <path d="m133 170 16-49-6 236m124-187-17-49 7 236M164 175l-8 180m81-180 8 180" fill="none" stroke={`url(#${id}fold)`} strokeWidth="15"/>
        <path d="M131 359q69 16 138 0M57 132l28 51m258-51-28 51" fill="none" stroke={print} opacity=".18" strokeWidth="2"/>
        {art.hoodie ? <><path d="M146 83q54 63 108 0Q249 33 200 34q-49 0-54 49Z" fill="#000" opacity=".22"/><path d="M150 81q50-70 100 0L200 114Z" fill={fabric}/><path d="M180 107v75m40-75v75" stroke={print} opacity=".5" strokeWidth="2"/><path d="m161 288-14 45q53 12 106 0l-14-45Z" fill="none" stroke={print} opacity=".2"/></> : <><path d="M151 65q49 57 98 0" fill="#000" opacity=".35"/><path d="M151 65q49 55 98 0" stroke={fabric} strokeWidth="9" fill="none"/><path d="M181 79h38v12h-38z" fill="#17181d"/><text x="200" y="87" textAnchor="middle" fill="#ded8c9" fontSize="5" letterSpacing="1">RIFTLINE</text></>}
        <svg x={art.quiet ? 216 : 132} y={art.quiet ? 138 : 132} width={art.quiet ? 38 : 136} height={art.quiet ? 38 : 136} style={{color:print}}><WorldSymbol kind={art.symbol}/></svg>
        {!art.quiet && <><text x="200" y="294" textAnchor="middle" fill={print} fontFamily="Arial,sans-serif" fontWeight="800" fontSize="17" letterSpacing="4">{handle === "new-game" ? "NEW GAME" : handle === "last-kingdom" ? "LAST KINGDOM" : "BEYOND"}</text><text x="200" y="311" textAnchor="middle" fill={print} fontFamily="monospace" fontSize="6" letterSpacing="2">RIFTLINE / OTHER WORLDS</text></>}
      </g>
    </svg>
    <span className="rift-art-label">R / 001 <span>DESIGN STUDY</span></span>
  </div>;
}
