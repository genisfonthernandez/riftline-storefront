import { useEffect, useState } from "react";
import { Link } from "react-router";

export type SpotlightCollection = {
  handle: string;
  title: string;
  image: { url: string; altText: string | null } | null;
  products: { nodes: { featuredImage: { url: string; altText: string | null } | null }[] };
};

export function CollectionSpotlight({ collections }: { collections: SpotlightCollection[] }) {
  const available = collections.filter((item) => item.products.nodes.length > 0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (available.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % available.length), 6500);
    return () => window.clearInterval(timer);
  }, [available.length]);

  if (available.length === 0) return null;
  const current = available[active % available.length];
  const images = current.products.nodes.map((product) => product.featuredImage).filter((image) => image !== null);
  if (images.length === 0 && current.image) images.push(current.image);

  return (
    <div className="rift-collection-spotlight" aria-label="Explore clothing collections">
      <Link to={`/collections/${current.handle}`} className="rift-collection-spotlight-link" key={current.handle}>
        <span className="rift-collection-spotlight-images" aria-hidden="true">
          {images.slice(0, 3).map((image, index) => <img key={`${image.url}-${index}`} src={image.url} alt="" loading="lazy" decoding="async" />)}
        </span>
        <span className="rift-collection-spotlight-copy"><small>COLLECTION {String(active + 1).padStart(2, "0")} / {String(available.length).padStart(2, "0")}</small><strong>{current.title}</strong><span>Explore collection ↗</span></span>
      </Link>
      {available.length > 1 ? <div className="rift-collection-spotlight-controls" role="group" aria-label="Select collection">{available.map((item, index) => <button type="button" key={item.handle} onClick={() => setActive(index)} aria-label={`Show ${item.title}`} aria-pressed={index === active} />)}</div> : null}
    </div>
  );
}
