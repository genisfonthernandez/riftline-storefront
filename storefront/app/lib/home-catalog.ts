import { gql } from "@shopify/hydrogen";
import { PRODUCT_CARD_FRAGMENT } from "~/components/ProductCard";

export const HOME_QUERY = gql(
  `query RiftHome {
    products(first: 100) { nodes { ...ProductCard } }
    collections(first: 100) {
      nodes {
        handle
        title
        image { url altText }
        products(first: 3) { nodes { featuredImage { url altText } } }
      }
    }
  }`,
  [PRODUCT_CARD_FRAGMENT],
);

export const SHOP_QUERY = gql(
  `query RiftShop {
    products(first: 100) { nodes { ...ProductCard } }
    collections(first: 100) {
      nodes {
        handle
        title
        products(first: 100) { nodes { handle } }
      }
    }
  }`,
  [PRODUCT_CARD_FRAGMENT],
);
