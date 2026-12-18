import { Link } from "react-router";

import type { ProductCardData } from "~/components/ProductCard";
import { formatPrice } from "~/lib/money";

export const partyDesigns = [
  { slug: "barbarian", name: "Barbarian", line: "Strength before the story begins." },
  { slug: "wizard", name: "Wizard", line: "Knowledge is its own kind of power." },
  { slug: "warlock", name: "Warlock", line: "Every gift has a price." },
  { slug: "rogue", name: "Rogue", line: "Leave no trace but the legend." },
  { slug: "roll-initiative", name: "Roll Initiative", line: "The adventure starts with a roll." },
] as const;

export type PartyListing = {
  slug: string;
  name: string;
  line: string;
  product?: ProductCardData;
  original: boolean;
};

export function getPartyListings(products: ProductCardData[]): PartyListing[] {
  const known = partyDesigns.map((design) => ({
    ...design,
    product: products.find((product) => new RegExp(`^(the party|departing)\\s*[—-]\\s*${design.name}$`, "i").test(product.title.trim())),
    original: true,
  }));
  const additional = products
    .filter((product) => !known.some((card) => card.product?.handle === product.handle))
    .map((product) => ({
      slug: product.handle,
      name: product.title.replace(/^(?:The Party|Departing)\s*[—-]\s*/i, ""),
      line: "From The Party collection.",
      product,
      original: false,
    }));
  return [...known, ...additional];
}

function PrintView({ slug, side }: { slug: string; side: "front" | "back" }) {
  return (
    <div className={`departing-shirt departing-shirt-${side}`}>
      <img src={`/images/the-party/${slug}-${side}.png`} alt="" loading="lazy" />
    </div>
  );
}

export function PartyCard({ entry, index }: { entry: PartyListing; index: number }) {
  const { product } = entry;
  const content = (
    <>
      <div className="departing-visual">
        <span className="departing-index">P / {String(index + 1).padStart(2, "0")}</span>
        {entry.original ? (
          <>
            <PrintView slug={entry.slug} side="back" />
            <PrintView slug={entry.slug} side="front" />
          </>
        ) : product?.featuredImage ? (
          <img className="departing-product-image" src={product.featuredImage.url} alt={product.featuredImage.altText ?? product.title} loading="lazy" />
        ) : (
          <span className="departing-product-fallback">{entry.name}</span>
        )}
      </div>
      <div className="departing-card-copy">
        <div><h3>{entry.name}</h3><p>The Party / Fantasy / Tabletop</p></div>
        <span>{product ? formatPrice(product.priceRange.minVariantPrice) : "Preview"} <span aria-hidden="true">↗</span></span>
      </div>
    </>
  );
  return product ? (
    <Link className="departing-card" to={`/products/${product.handle}`} aria-label={`View The Party — ${entry.name}`}>{content}</Link>
  ) : (
    <article className="departing-card" aria-label={`The Party — ${entry.name}, preview`}>{content}</article>
  );
}
