/** Data boundaries for the future storefront and simulated operations. */
export type World = 'anime' | 'gaming' | 'fantasy';
export type DesignIntensity = 'quiet' | 'loud';
export type Garment = 'tshirt' | 'hoodie';
export type AssetKind = 'image' | 'video' | 'glb' | 'poster';

export interface Money {
  /** Integer in the currency's smallest unit; no floating point arithmetic. */
  minor: number;
  currencyCode: string;
}

export interface AssetRef {
  url: string;
  kind: AssetKind;
  alt: string;
  source: string;
  permission: 'original' | 'licensed' | 'pending';
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  world: World;
  intensity: DesignIntensity;
  garment: Garment;
  status: 'draft' | 'active' | 'archived';
  assets: AssetRef[];
  variants: Variant[];
}

export interface Variant {
  id: string;
  sku: string;
  color: string;
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
  available: boolean;
  /** Only present in local fixtures. Shopify holds live market prices. */
  previewPrice?: Money;
}

export interface MarketContext {
  countryCode: string;
  languageCode: string;
  currencyCode: string;
  shippingAvailable: boolean;
}

export interface CartLine {
  variantId: string;
  quantity: number;
}

export interface Cart {
  id: string;
  market: MarketContext;
  lines: CartLine[];
  subtotal: Money;
  estimatedShipping?: Money;
  total: Money;
  checkoutUrl?: string;
}

export type OrderState =
  | 'placed_test'
  | 'production_queued'
  | 'in_production'
  | 'shipped_simulated'
  | 'delivered_simulated'
  | 'return_requested'
  | 'returned_simulated'
  | 'cancelled';

export interface OrderRecord {
  id: string;
  cartId: string;
  market: MarketContext;
  lines: CartLine[];
  state: OrderState;
  productCost: Money;
  shippingCost: Money;
  licenseCost: Money;
  revenue: Money;
  createdAt: string;
  events: Array<{ at: string; state: OrderState; reason: string }>;
}

export interface ProviderJob {
  id: string;
  orderId: string;
  providerCode: string;
  status: 'queued' | 'accepted' | 'produced' | 'shipped' | 'cancelled' | 'failed';
  trackingCode?: string;
  simulated: true;
}
