import { useState } from "react";
import { Link } from "react-router";

import { BrandBackdrop } from "~/components/BrandBackdrop";
import { ProductCard, type ProductCardData } from "~/components/ProductCard";
import { SHOP_QUERY } from "~/lib/home-catalog";
import { storefrontClientContext } from "~/lib/storefront";
import type { Route } from "./+types/shop";

export function meta() {
  return [
    { title: "Shop all designs — RIFTLINE" },
    { name: "description", content: "Explore every RIFTLINE design and collection in one place." },
  ];
}

export async function loader({ context }: Route.LoaderArgs) {
  const { data } = await context.get(storefrontClientContext).graphql(SHOP_QUERY);
  return { products: data?.products.nodes ?? [], collections: data?.collections.nodes ?? [] };
}

export default function Shop({ loaderData }: Route.ComponentProps) {
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState("all");
  const [world, setWorld] = useState("all");
  const [sort, setSort] = useState("featured");
  const products = loaderData.products as ProductCardData[];
  const collectionNames = loaderData.collections.filter((item) => item.products.nodes.length > 0);
  const query = search.trim().toLocaleLowerCase();
  const visible = products.filter((product) => {
    const tags = product.tags.map((tag) => tag.toLocaleLowerCase());
    const text = `${product.title} ${product.description} ${tags.join(" ")}`.toLocaleLowerCase();
    const matchesCollection = collection === "all" || collectionNames.some((item) =>
      item.handle === collection && item.products.nodes.some((member) => member.handle === product.handle),
    );
    const matchesWorld = world === "all" || tags.includes(world) || tags.includes(`world:${world}`);
    return matchesCollection && matchesWorld && (!query || text.includes(query));
  });
  if (sort === "name") visible.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "price-low" || sort === "price-high") visible.sort((a, b) => {
    const difference = Number(a.priceRange.minVariantPrice.amount) - Number(b.priceRange.minVariantPrice.amount);
    return sort === "price-low" ? difference : -difference;
  });

  return (
    <main className="rift-home rift-catalog-page" id="main-content" tabIndex={-1}>
      <section className="rift-collection rift-shop" aria-labelledby="all-designs-heading">
        <BrandBackdrop ambient light />
        <nav className="rift-catalog-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Shop</span></nav>
        <div className="rift-collection-intro"><div><p className="rift-kicker">THE COMPLETE CATALOGUE</p><h1 id="all-designs-heading">ALL DESIGNS<span>.</span></h1></div><p>Every world, every collection, every way to wear it.</p></div>
        {collectionNames.length > 0 ? <div className="rift-catalog-collections" aria-label="Browse by collection"><span>COLLECTIONS</span>{collectionNames.map((item) => <Link key={item.handle} to={`/collections/${item.handle}`}>{item.title} ↗</Link>)}</div> : null}
        <div className="rift-shop-tools rift-catalog-tools">
          <label className="rift-shop-search"><span>SEARCH DESIGNS</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, world or keyword…" /></label>
          <label><span>COLLECTION</span><select value={collection} onChange={(event) => setCollection(event.target.value)}><option value="all">All collections</option>{collectionNames.map((item) => <option key={item.handle} value={item.handle}>{item.title}</option>)}</select></label>
          <label><span>WORLD</span><select value={world} onChange={(event) => setWorld(event.target.value)}><option value="all">All worlds</option><option value="anime">Anime</option><option value="gaming">Gaming</option><option value="fantasy">Fantasy</option></select></label>
          <label><span>SORT BY</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="name">Name A–Z</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
        </div>
        <div className="rift-shop-result" aria-live="polite"><strong>{visible.length} {visible.length === 1 ? "design" : "designs"}</strong><button type="button" onClick={() => { setSearch(""); setCollection("all"); setWorld("all"); setSort("featured"); }}>Clear filters ↗</button></div>
        {visible.length > 0 ? <div className="rift-shop-grid">{visible.map((product) => <div className="rift-shop-item" key={product.handle}><ProductCard product={product} /></div>)}</div> : <p className="rift-shop-empty">No designs match these filters. Try another search.</p>}
      </section>
    </main>
  );
}
