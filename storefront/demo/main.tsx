import { useEffect, useState, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from "react-router";

import Home from "~/routes/home";
import { BrandBackdrop } from "~/components/BrandBackdrop";
import { ProductCard, type ProductCardData } from "~/components/ProductCard";
import type { SpotlightCollection } from "~/components/CollectionSpotlight";
import catalog from "./catalog.json";
import "~/app.css";
import "./style.css";

const products = catalog.map((item) => ({
  ...item,
  featuredImage: item.featuredImage && { ...item.featuredImage, url: `${import.meta.env.BASE_URL}${item.featuredImage.url.slice(1)}` },
  images: { nodes: item.images.nodes.map((image) => ({ ...image, url: `${import.meta.env.BASE_URL}${image.url.slice(1)}` })) },
})) as ProductCardData[];
const collectionNames = [...new Set(products.map((product) => product.tags.find((tag) => tag.startsWith("Collection:"))?.slice(11)).filter((name): name is string => Boolean(name)))];
const collections: SpotlightCollection[] = collectionNames.map((title) => {
  const members = products.filter((product) => product.tags.includes(`Collection:${title}`));
  return {
    title,
    handle: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    image: members[0]?.featuredImage ?? null,
    products: { nodes: members.map((product) => ({ featuredImage: product.featuredImage })) },
  };
});
const DemoHome = Home as unknown as ComponentType<{ loaderData: { products: ProductCardData[]; collections: SpotlightCollection[] } }>;

function ScrollPosition() {
  const location = useLocation();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const target = location.hash ? document.getElementById(location.hash.slice(1)) : location.pathname.endsWith("/shop") ? document.getElementById("shop") : null;
      if (target) target.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.hash]);
  return null;
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setMenuOpen(false), [location.pathname, location.hash]);
  return <>
    <div className="demo-notice">INTERACTIVE CONCEPT <span aria-hidden="true">/</span> CHECKOUT DISABLED</div>
    <header className="demo-header">
      <Link to="/" className="demo-logo" aria-label="RIFTLINE home">◈ RIFTLINE</Link>
      <button className="demo-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="demo-nav" onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? "Close" : "Menu"}</button>
      <nav className={menuOpen ? "demo-nav is-open" : "demo-nav"} id="demo-nav" aria-label="Main navigation">
        <Link to="/#shop">Shop</Link><Link to="/#about">About</Link><Link to="/#worlds">Worlds</Link>
      </nav>
      <span className="demo-header-aside">DESIGN STUDY / 2026</span>
    </header>
  </>;
}

function ProductPage() {
  const { handle } = useParams();
  const product = products.find((item) => item.handle === handle);
  const [imageIndex, setImageIndex] = useState(0);
  useEffect(() => setImageIndex(0), [handle]);
  if (!product) return <NotFound />;
  const images = product.images.nodes;
  const collection = product.tags.find((tag) => tag.startsWith("Collection:"))?.slice(11) ?? "RIFTLINE";
  const selected = images[imageIndex] ?? product.featuredImage;
  return <main className="demo-inner-page">
    <BrandBackdrop ambient light />
    <nav className="demo-breadcrumb" aria-label="Breadcrumb"><Link to="/#shop">Shop</Link><span>/</span><Link to={`/collections/${collection.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>{collection}</Link><span>/</span><span>{product.title}</span></nav>
    <div className="demo-product-layout">
      <div className="demo-product-media"><img src={selected.url} alt={selected.altText ?? `${product.title} mockup`} /><div className="demo-thumbs">{images.map((image, index) => <button type="button" key={image.url} className={index === imageIndex ? "is-selected" : ""} onClick={() => setImageIndex(index)} aria-label={`View image ${index + 1}`}><img src={image.url} alt="" /></button>)}</div></div>
      <div className="demo-product-copy"><p className="rift-kicker">{collection} / DESIGN STUDY</p><h1>{product.title}<span>.</span></h1><p>{product.description}</p><p className="demo-product-meta">FRONT & BACK GRAPHIC TEE<br />EXPLORE THE MOCKUPS AND ART DIRECTION</p><p className="demo-product-disclaimer">This is a portfolio preview. Orders and payments are disabled.</p><Link className="rift-button rift-button-outline" to="/#shop">Explore more designs ↗</Link></div>
    </div>
  </main>;
}

function CollectionPage() {
  const { handle } = useParams();
  const collection = collections.find((item) => item.handle === handle);
  if (!collection) return <NotFound />;
  const members = products.filter((product) => product.tags.includes(`Collection:${collection.title}`));
  return <main className="demo-inner-page">
    <BrandBackdrop ambient light />
    <nav className="demo-breadcrumb" aria-label="Breadcrumb"><Link to="/#shop">Shop</Link><span>/</span><span>{collection.title}</span></nav>
    <p className="rift-kicker">COLLECTION / {String(collections.indexOf(collection) + 1).padStart(2, "0")}</p>
    <h1 className="demo-collection-title">{collection.title}<span>.</span></h1>
    <p className="demo-collection-lead">A focused look at the {collection.title} pieces in the RIFTLINE design study.</p>
    <div className="rift-shop-grid">{members.map((product) => <div className="rift-shop-item" key={product.handle}><ProductCard product={product} /></div>)}</div>
  </main>;
}

function NotFound() {
  return <main className="demo-inner-page demo-not-found"><h1>That page isn't here.</h1><Link to="/">Back to RIFTLINE ↗</Link></main>;
}

function Footer() {
  return <footer className="demo-footer"><span>RIFTLINE / A PERSONAL WEB DESIGN PROJECT</span><Link to="/#experience">BACK TO TOP ↑</Link><span>NO ORDERS OR PAYMENTS ON THIS DEMO</span></footer>;
}

function App() {
  return <BrowserRouter basename="/riftline-storefront"><ScrollPosition /><Header /><Routes><Route path="/" element={<DemoHome loaderData={{ products, collections }} />} /><Route path="/shop" element={<DemoHome loaderData={{ products, collections }} />} /><Route path="/products/:handle" element={<ProductPage />} /><Route path="/collections/:handle" element={<CollectionPage />} /><Route path="*" element={<NotFound />} /></Routes><Footer /></BrowserRouter>;
}

createRoot(document.getElementById("root")!).render(<App />);
