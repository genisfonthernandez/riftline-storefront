import { Link } from "react-router";
import { WorldSymbol } from "~/components/RiftGarmentArt";
import { ProductCard } from "~/components/ProductCard";
import { HOME_QUERY } from "~/lib/home-catalog";
import { storefrontClientContext } from "~/lib/storefront";
import type { Route } from "./+types/world";

const worlds = {
  anime: { name: "Anime", symbol: "portal", title: "BEYOND THE FRAME.", description: "For the worlds that stay with you long after the credits. Subtle symbols and bold statements, drawn into everyday life." },
  gaming: { name: "Gaming", symbol: "star", title: "A WORLD WITHOUT PAUSE.", description: "One more level. One more story. Pieces for the moments between adventures, with a signal only your people recognise." },
  fantasy: { name: "Fantasy", symbol: "seal", title: "WEAR A LITTLE LEGEND.", description: "Ancient marks. New stories. Take something extraordinary into the everyday, from a quiet seal to a whole new kingdom." },
};
export async function loader(args: Route.LoaderArgs) {
  const world = worlds[args.params.world as keyof typeof worlds];
  if (!world) throw new Response("World not found", { status: 404 });
  const { data } = await args.context.get(storefrontClientContext).graphql(HOME_QUERY);
  return { products: data?.products.nodes ?? [], world };
}
export function meta({data}: Route.MetaArgs) {
  return [{title: `${data?.world.name ?? "Worlds"} — RIFTLINE`}, {name:"description",content:data?.world.description}];
}
export default function World({loaderData}: Route.ComponentProps) {
  const {world, products} = loaderData;
  const selected = products.filter((product) => product.tags.some((tag) => tag.toLowerCase() === `world:${world.name.toLowerCase()}`));
  return <main className="rift-home rift-world-page" id="main-content" tabIndex={-1}>
    <section className={`rift-world-hero world-${world.name.toLowerCase()}`}>
      <Link to="/#worlds" className="rift-back-link">← All worlds</Link>
      <div><p className="rift-kicker">THE {world.name.toUpperCase()} EDIT / DROP 001</p><h1>{world.title}</h1><p>{world.description}</p><a href="#world-collection" className="rift-button">Explore the pieces ↓</a></div>
      <div className="rift-world-hero-symbol"><WorldSymbol kind={world.symbol}/></div>
    </section>
    <section className="rift-collection" id="world-collection"><div className="rift-collection-intro"><div><p className="rift-kicker">Quiet signals. Loud statements.</p><h2>{world.name} EDIT<span>.</span></h2></div><p>Choose how you wear your world.</p></div>{selected.length ? <div className="rift-shop-grid">{selected.map(product => <ProductCard key={product.handle} product={product}/>)}</div> : <p className="rift-shop-empty">New pieces are on their way. <Link to="/#shop">Explore the shop ↗</Link></p>}</section>
    <nav className="rift-world-next" aria-label="Explore other worlds">{Object.entries(worlds).filter(([,w])=>w.name!==world.name).map(([key,w])=><Link to={`/worlds/${key}`} key={key}>{w.name} <span>↗</span></Link>)}</nav>
  </main>;
}
