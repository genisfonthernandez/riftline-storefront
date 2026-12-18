import { useState, type ReactNode } from "react";
import { Link } from "react-router";

import { AboutCarousel } from "~/components/AboutCarousel";
import { BrandBackdrop } from "~/components/BrandBackdrop";
import { CollectionSpotlight } from "~/components/CollectionSpotlight";
import { HOME_QUERY } from "~/lib/home-catalog";
import { ProductCard, type ProductCardData } from "~/components/ProductCard";
import { RiftExperience } from "~/components/RiftExperience";
import { storefrontClientContext } from "~/lib/storefront";
import type { Route } from "./+types/home";

const worldChoices = ["Anime", "Gaming", "Fantasy"] as const;
const styleChoices = ["Quiet", "Loud"] as const;
const worldCards = [
  { name: "Anime", image: "/images/worlds/anime-user-art-2x.webp", line: "Beyond the last frame.", detail: "Stories, symbols and characters that stay with us.", story: "We grew up carrying these stories beyond the screen. Anime gives us movement, emotion and unmistakable symbols: the quiet detail only another fan notices, or the full scene you want to wear out into the world.", cues: "MANGA / ANIMATION / SHONEN" },
  { name: "Gaming", image: "/images/worlds/gaming-elden-ring.jpg", line: "Never log out.", detail: "Save points, legends and worlds worth revisiting.", story: "A great game stays with you after the credits. We take our cues from the atmosphere of the worlds we explore, the choices we make and the moments we replay in our heads.", cues: "WORLDS / PLAY / LEGENDS" },
  { name: "Fantasy", image: "/images/worlds/fantasy-user-photo-3x.webp", line: "Carry a little lore.", detail: "Fantasy, tabletop adventures and imagined realms.", story: "Every campaign begins with a choice. Fantasy and tabletop stories invite us to build a character, gather a party and take a little of that imagination into everyday life.", cues: "TABLETOP / LORE / ADVENTURE" },
] as const;

type ShopListing = {
  key: string;
  name: string;
  worlds: string[];
  style: string | null;
  collection: string;
  inspiration: string;
  price: number | null;
  searchText: string;
  card: ReactNode;
};

function toggleChoice(current: string[], choice: string) {
  return current.includes(choice) ? current.filter((value) => value !== choice) : [...current, choice];
}

function taggedValue(product: ProductCardData | undefined, prefix: string) {
  const tag = product?.tags.find((value) => value.toLowerCase().startsWith(`${prefix.toLowerCase()}:`));
  return tag?.slice(prefix.length + 1).trim() || null;
}

function taggedWorlds(product: ProductCardData | undefined, defaults: string[] = []) {
  const tags = product?.tags.map((value) => value.toLowerCase()) ?? [];
  return [...new Set([...defaults, ...worldChoices.filter((value) =>
    tags.includes(value.toLowerCase()) || tags.includes(`world:${value.toLowerCase()}`),
  )])];
}

function searchText(product: ProductCardData | undefined) {
  return product ? `${product.title} ${product.description} ${product.tags.join(" ")}` : "";
}

export function meta() {
  return [
    { title: "RIFTLINE — Wear other worlds" },
    { name: "description", content: "Original anime, gaming and fantasy inspired clothing. Quiet details or bold worlds, made to be worn." },
  ];
}

export async function loader({ context }: Route.LoaderArgs) {
  const storefrontClient = context.get(storefrontClientContext);
  const { data } = await storefrontClient.graphql(HOME_QUERY);
  return {
    products: data?.products.nodes ?? [],
    collections: data?.collections.nodes ?? [],
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const [openWorld, setOpenWorld] = useState<string | null>(null);
  const [selectedWorlds, setSelectedWorlds] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [collection, setCollection] = useState("All collections");
  const [inspiration, setInspiration] = useState("All inspirations");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Featured");

  const products = loaderData.products as ProductCardData[];
  const listings: ShopListing[] = products.map((product) => ({
      key: `catalog-${product.handle}`,
      name: product.title,
      worlds: taggedWorlds(product),
      style: taggedValue(product, "Style"),
      collection: taggedValue(product, "Collection") ?? "Other pieces",
      inspiration: taggedValue(product, "Franchise") ?? taggedValue(product, "Inspiration") ?? "Original worlds",
      price: Number(product.priceRange.minVariantPrice.amount),
      searchText: searchText(product),
      card: <ProductCard product={product} />,
    }));

  const collections = [...new Set(listings.map((item) => item.collection))];
  const inspirations = [...new Set(listings.map((item) => item.inspiration))];
  const search = query.trim().toLocaleLowerCase();
  const visible = listings.filter((item) =>
    (selectedWorlds.length === 0 || item.worlds.some((world) => selectedWorlds.includes(world))) &&
    (selectedStyles.length === 0 || (item.style !== null && selectedStyles.includes(item.style))) &&
    (collection === "All collections" || item.collection === collection) &&
    (inspiration === "All inspirations" || item.inspiration === inspiration) &&
    (!search || item.searchText.toLocaleLowerCase().includes(search)),
  );
  if (sort === "Name A–Z") visible.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "Price: low to high" || sort === "Price: high to low") {
    visible.sort((a, b) => {
      if (a.price === null && b.price === null) return 0;
      if (a.price === null) return 1;
      if (b.price === null) return -1;
      return sort === "Price: low to high" ? a.price - b.price : b.price - a.price;
    });
  }

  const clearFilters = () => {
    setSelectedWorlds([]);
    setSelectedStyles([]);
    setCollection("All collections");
    setInspiration("All inspirations");
    setQuery("");
    setSort("Featured");
  };
  const chooseWorld = (name: string) => {
    clearFilters();
    setSelectedWorlds([name]);
  };
  return (
    <main className="rift-home" id="main-content" tabIndex={-1}>
      <RiftExperience />

      <section className="rift-collection rift-shop" id="shop" aria-labelledby="shop-heading">
        <BrandBackdrop ambient light />
        <span id="collection" className="rift-anchor-alias" aria-hidden="true" />
        <div className="rift-collection-intro"><div><p className="rift-kicker">02 / Every piece, one place</p><h2 id="shop-heading">THE SHOP<span>.</span></h2></div><div><p>Browse the worlds, choose your volume, and find the collection that speaks to you.</p><CollectionSpotlight collections={loaderData.collections} /></div></div>

        <div className="rift-shop-tools">
          <label className="rift-shop-search"><span>SEARCH PIECES</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, world or keyword…" /></label>
          <label><span>COLLECTION</span><select value={collection} onChange={(event) => setCollection(event.target.value)}><option>All collections</option>{collections.map((value) => <option key={value}>{value}</option>)}</select></label>
          <label><span>INSPIRATION</span><select value={inspiration} onChange={(event) => setInspiration(event.target.value)}><option>All inspirations</option>{inspirations.map((value) => <option key={value}>{value}</option>)}</select></label>
          <label><span>SORT BY</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>Name A–Z</option><option>Price: low to high</option><option>Price: high to low</option></select></label>
        </div>

        <div className="rift-shop-facet" role="group" aria-label="Filter by world"><span>WORLDS</span><button type="button" aria-pressed={selectedWorlds.length === 0} onClick={() => setSelectedWorlds([])}>All</button>{worldChoices.map((value) => <button type="button" key={value} aria-pressed={selectedWorlds.includes(value)} onClick={() => setSelectedWorlds((current) => toggleChoice(current, value))}>{value}</button>)}</div>
        <div className="rift-shop-facet" role="group" aria-label="Filter by style"><span>STYLE</span><button type="button" aria-pressed={selectedStyles.length === 0} onClick={() => setSelectedStyles([])}>All</button>{styleChoices.map((value) => <button type="button" key={value} aria-pressed={selectedStyles.includes(value)} onClick={() => setSelectedStyles((current) => toggleChoice(current, value))}>{value}</button>)}</div>
        <div className="rift-shop-result" aria-live="polite"><strong>{visible.length} {visible.length === 1 ? "piece" : "pieces"}</strong><button type="button" onClick={clearFilters}>Clear filters ↗</button></div>
        {visible.length > 0 ? <div className="rift-shop-grid">{visible.map((item) => <div className="rift-shop-item" key={item.key}><span className="rift-shop-item-category">{item.collection}</span>{item.card}</div>)}</div> : <p className="rift-shop-empty">No pieces match those filters yet. Try another world or clear the search.</p>}
        <Link className="rift-shop-all-link" to="/shop">Browse all designs <span aria-hidden="true">↗</span></Link>
      </section>

      <AboutCarousel />

      <section className="rift-worlds-v2" id="worlds" aria-labelledby="worlds-heading">
        <BrandBackdrop ambient />
        <div className="rift-worlds-heading"><div><p className="rift-kicker">04 / Find your starting point</p><h2 id="worlds-heading">THREE WORLDS.<br/><em>ONE WARDROBE.</em></h2></div><p>Open a world to see what inspires us. Then find its pieces in the shop.</p></div>
        <div className={`rift-world-grid ${openWorld ? `has-selection selected-${openWorld.toLowerCase()}` : ""}`}>
          {worldCards.map((item, index) => (
            <article className={`rift-world-card world-${item.name.toLowerCase()} ${openWorld === item.name ? "is-selected" : ""}`} key={item.name}>
              <img className="rift-world-art" src={`${import.meta.env.BASE_URL}${item.image.slice(1)}`} alt="" loading="lazy" decoding="async" />
              <button type="button" className="rift-world-trigger" aria-expanded={openWorld === item.name} aria-controls={`world-${item.name.toLowerCase()}-story`} onClick={() => setOpenWorld((current) => current === item.name ? null : item.name)}>
                <span className="rift-world-index">0{index + 1} / RIFTLINE WORLDS</span>
                <span className="rift-world-card-bottom"><span className="rift-world-line">{item.line}</span><span className="rift-world-name">{item.name}<span aria-hidden="true">{openWorld === item.name ? "−" : "+"}</span></span><span className="rift-world-summary">{item.detail}</span></span>
              </button>
              <div id={`world-${item.name.toLowerCase()}-story`} className="rift-world-expanded" aria-hidden={openWorld !== item.name}><span>{item.cues}</span><p>{item.story}</p><a href="#shop" tabIndex={openWorld === item.name ? 0 : -1} onClick={() => chooseWorld(item.name)}>Shop this world <span aria-hidden="true">↗</span></a></div>
            </article>
          ))}
        </div>
      </section>

      <section className="rift-end" id="philosophy" aria-labelledby="philosophy-heading">
        <BrandBackdrop ambient />
        <p className="rift-kicker">05 / What we carry forward</p>
        <h2 id="philosophy-heading">THE WORLD DOESN'T<br />END AT THE SCREEN<span>.</span></h2>
        <p>Clothes for the stories you carry: original details, a clear point of view and space for every kind of fan. Start with a symbol. Stay for the world behind it.</p>
        <div className="rift-values"><div><span>01 / IDENTITY</span><strong>Recognisable to the right people.</strong></div><div><span>02 / EXPRESSION</span><strong>A quiet mark or a full reveal.</strong></div><div><span>03 / COMMUNITY</span><strong>Made for shared worlds.</strong></div></div>
        <a className="rift-button rift-button-outline" href="#experience">Back to the beginning ↑</a>
      </section>
    </main>
  );
}
