# RIFTLINE

RIFTLINE is a personal web development project: a clothing storefront built around anime, games and fantasy. I used it to learn how to design a distinctive front end while keeping the ordinary parts of a shop—products, variants, cart and checkout—connected to a commerce platform.

## Explore the live demo

**[Open the interactive RIFTLINE demo ↗](https://genisfonthernandez.github.io/riftline-storefront/)**

This public version lets you scroll through the 3D introduction, browse the shop, filter designs, open collections and look at product pages. It uses a frozen, web-sized snapshot of the development catalog. Checkout is disabled, so it does not place orders or take payments. The connected Shopify store remains a separate development environment.

| 3D introduction | Shop and product cards |
| --- | --- |
| ![RIFTLINE 3D wordmark with moving brand backdrop](docs/screenshots/hero.png) | ![RIFTLINE shop showing graphic tee designs](docs/screenshots/shop.png) |
| About carousel | Three worlds |
| ![About carousel explaining the design philosophy](docs/screenshots/about.png) | ![Anime, gaming and fantasy world panels](docs/screenshots/worlds.png) |

**Status:** completed as a development case study. This repository is not an operating clothing business. The connected Shopify store was used for development and test orders; payments and fulfilment are not set up for public sales.

## What I built

- A responsive storefront with a scroll driven 3D RIFTLINE wordmark, a moving brand backdrop, and sections for Anime, Gaming and Fantasy.
- A shop that reads products and collections from Shopify, with search, filters, sorting, product pages, variants and a cart.
- A visual system that adapts to mobile screens and respects reduced motion settings. The 3D scene loads only when needed.
- A private visual study that maps short video clips onto the faces of the 3D letters.
- A small 3D laboratory, a deterministic trend radar and a simulated print on demand operations model developed alongside the storefront.

The front end is **React Router, TypeScript, Shopify Hydrogen 2026-10, React Three Fiber and Three.js**. Shopify supplies the catalog, cart and checkout through its APIs; Printful was connected to the development store for product experiments. There is no custom payment processor or order database in this repository. Oxygen hosted a private preview of the Hydrogen app.

## Run it locally

Node.js 22.12+ or 24 is required. The repository builds without a Shopify account by using Hydrogen's `mock.shop` fallback. Its sample catalog is different from the RIFTLINE catalog in the development store.

```powershell
cd storefront
npm ci
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173/`. For a connected Shopify development store, link the Hydrogen storefront and pull its environment into the ignored `.env` file. See [the storefront guide](storefront/README.md) for the exact commands.

To build the public demo without Shopify credentials, run `npm run build:demo` inside `storefront/`. The build output is `storefront/dist/demo/`.

## Checks

```powershell
cd storefront
npm run build
npx react-router typegen
npx tsc --noEmit

cd ..
python -m unittest operations.test_model radar.test_core -v
```

GitHub Actions runs the build, TypeScript check and Python tests for each push and pull request. A separate workflow builds and publishes the static demo to GitHub Pages from `main`. Neither workflow uses store credentials.

## Repository map

| Path | Purpose |
| --- | --- |
| `storefront/` | The Hydrogen storefront, its routes, components, styles and static assets |
| `storefront/demo/` | Public, read-only catalog snapshot and static demo entry point |
| `docs/screenshots/` | Screenshots of the published experience |
| `lab/` | Early scroll and 3D experiments |
| `commerce/` | Shared commerce data contracts |
| `operations/` | Local print on demand cost and order simulations |
| `radar/` | Rule based trend experiment using AniList data |
| `tools/` | Scripts used during the experiments |

## Media and limits

The normal build uses a non-video treatment for the 3D letters. The video version was a private design study: its third-party clips are not committed. The source code for the treatment is here, but the clips must be supplied locally for `npm run build:private-preview`. Several background logos and world images are third-party references. Their origins are recorded in [logo sources](storefront/public/images/brand-logos/SOURCES.md) and [world image sources](storefront/public/images/worlds/SOURCES.md). The marks and images remain the property of their respective owners; their presence here does not grant permission to reuse them.

The demo includes compressed product previews so it can be explored without access to the private Shopify store. It does not include credentials, customer records, orders or the large production print files. Its catalog is a snapshot; the actual Hydrogen storefront reads current products from Shopify.

## What I learned

The most useful decision was to keep the visual experience in Hydrogen while letting Shopify own product and checkout data. It made the storefront easier to change without rebuilding commerce logic. The harder parts were integrating real product media, keeping a 3D scene responsive, and making development assets safe to share. I stopped this project at a working development prototype and kept the code as a reference for future web work.
