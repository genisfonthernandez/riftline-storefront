import { gql, type StorefrontApi } from "@shopify/hydrogen";
import { Link } from "react-router";

import { compareMoney, formatPrice } from "~/lib/money";

export const PRODUCT_CARD_FRAGMENT = gql(`
  fragment ProductCard on Product {
    handle
    title
    description
    tags
    featuredImage {
      url
      altText
      width
      height
    }
    images(first: 12) {
      nodes {
        url
        altText
      }
    }
    availableForSale
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
  }
`);

const PRODUCT_CARD_SHAPE_QUERY = gql(
  `query ProductCardShape { products(first: 1) { nodes { ...ProductCard } } }`,
  [PRODUCT_CARD_FRAGMENT],
);

export type ProductCardData = StorefrontApi.ResultOf<
  typeof PRODUCT_CARD_SHAPE_QUERY
>["products"]["nodes"][number];

type ProductCardProps = {
  product: ProductCardData;
  priority?: boolean;
};

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const images = product.images.nodes;
  const isBack = (image: { url: string; altText: string | null }) => /[-_]back[-_.]/i.test(image.url) || /back view/i.test(image.altText ?? "");
  const isFront = (image: { url: string; altText: string | null }) => /[-_]front[-_.]/i.test(image.url) || /front view/i.test(image.altText ?? "");
  const primaryImage = images.find(isBack) ?? product.featuredImage ?? images[0] ?? null;
  const matchingFront = primaryImage?.url.split(/-back-/i)[0];
  const hoverImage = images.find((image) => isFront(image) && matchingFront && image.url.startsWith(`${matchingFront}-front-`))
    ?? images.find((image) => isFront(image) && image.url !== primaryImage?.url)
    ?? images.find((image) => image.url !== primaryImage?.url)
    ?? null;
  const price = product.priceRange.minVariantPrice;
  const compareAt = product.compareAtPriceRange.minVariantPrice;
  const onSale = compareMoney(compareAt, price) > 0;
  const badge = !product.availableForSale ? "Sold out" : onSale ? "Sale" : null;
  const badgeClass = !product.availableForSale ? "badge-soldout" : "badge-sale";

  return (
    <article
      className="rift-catalog-card"
      aria-label={product.title}
      data-testid="product-card"
    >
      <Link className="rift-catalog-visual" to={`/products/${product.handle}`} aria-label={`View ${product.title}`}>
        <span className="rift-catalog-visual-label" aria-hidden="true">{primaryImage && isBack(primaryImage) ? "BACK PRINT" : "THE DESIGN"}</span>
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={`${product.title}, ${primaryImage && isBack(primaryImage) ? "back view" : "product view"}`}
            className="rift-catalog-image rift-catalog-image-primary"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
          />
        ) : (
          <span className="rift-catalog-image-missing">{product.title}</span>
        )}
        {hoverImage ? (
          <img
            src={hoverImage.url}
            alt=""
            className="rift-catalog-image rift-catalog-image-hover"
            loading="lazy"
          />
        ) : null}
        <span className="rift-catalog-visual-action" aria-hidden="true">VIEW PIECE ↗</span>
        {badge ? (
          <span
            className={`${badgeClass} rift-catalog-badge`}
          >
            {badge}
          </span>
        ) : null}
      </Link>
      <div className="rift-catalog-meta">
        <div className="rift-catalog-meta-title"><h3>
          <Link to={`/products/${product.handle}`}>{product.title}</Link>
        </h3><span aria-hidden="true">↗</span></div>
        <div className="rift-catalog-price">
          {onSale ? (
            <>
              <span className="text-sale font-medium">
                <span className="sr-only">Sale price: </span>
                {formatPrice(price)}
              </span>
              <s className="text-compare text-sm">
                <span className="sr-only">Regular price: </span>
                {formatPrice(compareAt)}
              </s>
            </>
          ) : (
            <span>
              <span className="sr-only">Price: </span>
              {formatPrice(price)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
