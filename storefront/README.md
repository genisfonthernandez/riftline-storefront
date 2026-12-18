# Storefront development

This folder contains the RIFTLINE storefront. It uses React Router for routing and server rendering, Hydrogen 2026-10 for Shopify integration, and React Three Fiber for the 3D introduction.

## Local setup

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Without a private Storefront API token, the app uses `mock.shop` sample products. Set `MOCK_SHOP=1` in `.env` to force this mode. To use the connected development store instead:

```powershell
npx shopify hydrogen link --shop riftline-development.myshopify.com
npx shopify hydrogen env pull
npm run dev
```

The pulled `.env` and `.shopify` state are ignored by Git. Customer account features also need the values described in `.env.example` and an HTTPS origin.

## Routes and data

`app/routes/` contains the home page, shop, worlds, collections, product pages, cart, account and policy pages. `app/lib/` contains Storefront API queries, product and collection mapping, cart handling and environment selection. Shopify owns product prices, variants, availability and checkout. Product cards in Hydrogen update from Shopify when products are published to the storefront channel; they are not hard coded into the site.

The home page combines the 3D scene in `app/components/RiftScene.tsx`, the backdrop in `BrandBackdrop.tsx`, the About carousel, world panels and the shop. The scene is loaded on demand, has a text fallback and respects reduced motion. The shop uses tags such as `World:Anime`, `Style:Quiet`, `Franchise:Name` and `Collection:Name` for its filters.

## Build and preview

```powershell
npm run build
npx react-router typegen
npx tsc --noEmit
```

The ordinary Hydrogen build uses a non-video treatment. `npm run build:private-preview` enables the video texture and copies full-quality clips from the ignored `video-study/web/` folder. `video-clips.json` lists the required names. It fails if a clip is missing. `npm run deploy:private-preview` targets an Oxygen preview and requires access to the linked Shopify store.

The existing Oxygen preview requires an authorised Shopify login. It is not a public demo or a commercial storefront.

## Public portfolio demo

`npm run build:demo` builds the read-only version published at [RIFTLINE on GitHub Pages](https://genisfonthernandez.github.io/riftline-storefront/). It reuses the home experience, including the video texture, and product cards with a local catalog snapshot in `demo/catalog.json`. Its compressed clips live in `public/video-study/` and product previews in `public/images/demo-products/`; orders, accounts and checkout are intentionally absent. The snapshot does not update automatically when Shopify products change.
