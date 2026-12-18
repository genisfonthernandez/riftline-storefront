type BrandMark = {
  label: string;
  image?: string;
  preserveDetail?: boolean;
  maskImage?: boolean;
  largeImage?: boolean;
};

const japaneseColumns = [
  ["ダンダダン", "呪術廻戦", "ドラゴンボール", "ベルセルク"],
  ["進撃の巨人", "チェンソーマン", "ハイキュー!!", "デスノート"],
  ["鬼滅の刃", "ワンピース", "鋼の錬金術師", "コードギアス"],
];

// Each row is data-driven so new inspirations can be added without changing the hero.
const lanes: BrandMark[][] = [
  [
    { label: "Dungeons & Dragons", image: "/images/brand-logos/dungeons-and-dragons.svg" },
    { label: "Magic: The Gathering", image: "/images/brand-logos/magic-the-gathering.svg" },
    { label: "League of Legends", image: "/images/brand-logos/league-of-legends.svg" },
    { label: "FromSoftware", image: "/images/brand-logos/fromsoftware.svg" },
    { label: "Warhammer 40,000", image: "/images/brand-logos/warhammer-40000.png", preserveDetail: true },
    { label: "Shonen Jump", image: "/images/brand-logos/shonen-jump.png", preserveDetail: true },
    { label: "The Witcher 3", image: "/images/brand-logos/witcher-3.svg" },
    { label: "God of War", image: "/images/brand-logos/god-of-war.png" },
    { label: "Fallout", image: "/images/brand-logos/fallout.svg" },
    { label: "World of Warcraft", image: "/images/brand-logos/world-of-warcraft.avif", maskImage: true },
    { label: "Final Fantasy", image: "/images/brand-logos/final-fantasy.svg" },
    { label: "The Legend of Zelda", image: "/images/brand-logos/zelda.svg" },
  ],
  [
    { label: "Elden Ring", image: "/images/brand-logos/elden-ring.svg" },
    { label: "Jujutsu Kaisen", image: "/images/brand-logos/jujutsu-kaisen.svg" },
    { label: "Attack on Titan", image: "/images/brand-logos/attack-on-titan.svg" },
    { label: "Dark Souls", image: "/images/brand-logos/dark-souls.svg" },
    { label: "One Piece", image: "/images/brand-logos/one-piece.webp" },
    { label: "Solo Leveling", image: "/images/brand-logos/solo-leveling.svg" },
    { label: "Naruto", image: "/images/brand-logos/naruto.svg" },
    { label: "Bleach", image: "/images/brand-logos/bleach-tybw.svg" },
    { label: "Berserk", image: "/images/brand-logos/berserk.svg", largeImage: true },
    { label: "Akira", image: "/images/brand-logos/akira.svg" },
    { label: "Dragon Ball", image: "/images/brand-logos/dragon-ball.svg" },
    { label: "Death Note", image: "/images/brand-logos/death-note.svg" },
    { label: "Hunter × Hunter", image: "/images/brand-logos/hunter-x-hunter.png" },
  ],
  [
    { label: "Baldur's Gate", image: "/images/brand-logos/baldurs-gate.png" },
    { label: "The Elder Scrolls", image: "/images/brand-logos/elder-scrolls.svg" },
    { label: "Sekiro", image: "/images/brand-logos/sekiro.png" },
    { label: "Bloodborne", image: "/images/brand-logos/bloodborne.webp" },
    { label: "Cyberpunk 2077", image: "/images/brand-logos/cyberpunk-2077.svg" },
    { label: "Chainsaw Man", image: "/images/brand-logos/chainsaw-man.webp" },
    { label: "Destiny", image: "/images/brand-logos/destiny.png" },
    { label: "Demon Slayer", image: "/images/brand-logos/demon-slayer.svg" },
    { label: "Haikyū!!", image: "/images/brand-logos/haikyu.png" },
    { label: "Fullmetal Alchemist", image: "/images/brand-logos/fullmetal-alchemist.svg" },
    { label: "Code Geass", image: "/images/brand-logos/code-geass.jpg", maskImage: true },
    { label: "Metal Gear Solid", image: "/images/brand-logos/metal-gear-solid.svg" },
    { label: "Neon Genesis Evangelion", image: "/images/brand-logos/evangelion.svg" },
  ],
];

export function BrandBackdrop({ ambient = false, light = false }: { ambient?: boolean; light?: boolean }) {
  return (
    <div className={`rift-brand-backdrop${ambient ? " rift-brand-backdrop-ambient" : ""}${light ? " rift-brand-backdrop-light" : ""}`} aria-hidden="true">
      {lanes.map((marks, laneIndex) => (
        <div className={`rift-brand-lane rift-brand-lane-${laneIndex + 1}`} key={laneIndex}>
          <div className="rift-brand-track">
            {[0, 1].map((copy) => (
              <div className="rift-brand-set" key={copy}>
                {marks.map((mark) => (
                  <span className="rift-brand-mark" key={`${copy}-${mark.label}`}>
                    {mark.image ? mark.maskImage ? (
                      <span
                        className={`rift-brand-logo-mask${mark.label === "World of Warcraft" ? " rift-brand-logo-wow" : ""}`}
                        style={{ maskImage: `url("${import.meta.env.BASE_URL}${mark.image.slice(1)}")`, WebkitMaskImage: `url("${import.meta.env.BASE_URL}${mark.image.slice(1)}")` }}
                      />
                    ) : <img src={`${import.meta.env.BASE_URL}${mark.image.slice(1)}`} alt="" className={[mark.preserveDetail && "rift-brand-logo-detail", mark.largeImage && "rift-brand-logo-large"].filter(Boolean).join(" ") || undefined} decoding="async" /> : mark.label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="rift-japanese-titles">
        {japaneseColumns.map((titles, columnIndex) => (
          <div className={`rift-japanese-column rift-japanese-column-${columnIndex + 1}`} key={columnIndex}>
            <div className="rift-japanese-track">
              {[0, 1].map((copy) => (
                <div className="rift-japanese-set" key={copy}>
                  {titles.map((title) => <span className="rift-japanese-title" lang="ja" key={title}>{title}</span>)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
