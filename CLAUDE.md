# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Custom front-end code for the **CHASEWEST** storefront (chasewest.com). The site is built in **Webflow**. Products, cart and checkout come from **Shopify**, and **StoreSynk** (Shopyflow's new name) links Shopify to Webflow. This repo is a single esbuild-bundled script that runs on top of that markup. It was started from the Finsweet developer-starter template, so the README and `package.json` metadata are still the template's.

## Domains

- **Production:** https://www.chasewest.com/
- **Staging:** https://chasewest-dev.webflow.io/ (the Webflow subdomain; publish here first to check a change before publishing to production)

Both load the same head script, so a new tag reaches both once the Webflow head script points at it and the site is published to each domain.

## Commands

```bash
pnpm dev        # esbuild watch + serve dist/ at http://localhost:3000 (live reload injected)
pnpm dev:tunnel # pnpm dev + a Cloudflare quick tunnel; prints a public https <script> tag for testing on phones
pnpm build      # production bundle → dist/index.js (minified, es2020)
pnpm lint       # eslint + prettier --check on src/
pnpm lint:fix
pnpm check      # tsc --noEmit
pnpm format
pnpm test       # Playwright (chromium/firefox/webkit); starts `pnpm dev` as webServer
pnpm test tests/example.spec.ts -g "has title" --project=chromium   # single test
```

`tests/example.spec.ts` is still the template's demo. It visits playwright.dev, and no real tests exist yet.

## How the code reaches the site (deploy flow)

The site does **not** use an npm release. In Webflow **Site settings → Custom code → Head**, the bundle is loaded straight from this GitHub repo through jsDelivr, pinned to a git tag:

```html
<script defer src="https://cdn.jsdelivr.net/gh/coscostudio/cwdev@v1.0.04/dist/index.js"></script>
```

So:
- **`dist/` is committed on purpose.** Run `pnpm build` and commit `dist/index.js` (and its `.map`) along with the `src/` change.
- Release by creating a new tag, `v1.0.NN`, following the existing tags, and pushing it. Then change the tag in the Webflow head script and publish the site. A pushed tag is effectively immutable on jsDelivr, so ship a fix as a new tag instead of moving an old one.
- To test against the live Webflow page before releasing, run `pnpm dev` and temporarily point the head script at `http://localhost:3000/index.js`. To test on a phone, run `pnpm dev:tunnel` instead (`bin/dev-tunnel.js`, needs `brew install cloudflared`, no Cloudflare account). It prints a `https://<random>.trycloudflare.com/index.js` script tag to paste into the head code and publish to staging. The address changes every run. Quick tunnels hold back esbuild's live-reload event stream, so `bin/live-reload.js` polls the bundle instead when it's loaded from a tunnel.
- `pnpm dev` and `pnpm dev:tunnel` write the unminified dev build to `dist/`. Run `pnpm build` before committing `dist/`.

Changesets and the `release.yml` workflow come from the template's npm-publish flow. The site doesn't use them.

## Runtime environment the code depends on

`src/index.ts` runs inside Webflow-generated HTML. It relies on globals and markup that are defined in Webflow's custom code, not in this repo:

- **Splide 4.1.4** and the **auto-scroll extension** are loaded from CDNs in the site **footer** custom code. They're available as `window.Splide` and `window.splide.Extensions`. `index.ts` writes minimal ambient types for them by hand, and no Splide npm package is installed.
- **Finsweet Attributes v2** (`fs-scrolldisable`) is loaded in the head.
- **StoreSynk (formerly Shopyflow):** renders the cart, stock state and prices on the client after page load. It marks elements with `sf-*` classes and attributes, such as `sf-out-of-stock`, `sf-stock-exceeded` and `[sf-show-price]`. Older comments in the code and in the Webflow scripts still say "Shopyflow" or "Shoppyflow"; it's the same tool. That timing is why the code uses deliberate delays: product grid fade-in at 400 ms, related-products slider init at 500 ms so StoreSynk can fill in the slides' images and prices. Don't remove these delays without checking that the content has rendered.
- The Webflow footer custom code also contains inline **out-of-stock scripts**, which are not in this repo. They use MutationObservers to swap the add-to-cart button text and price to "Sold Out". If you move or change that behavior, keep it in step with what the Webflow footer code does.

Selectors are Webflow class names, such as `.splide.product-images`, `.splide.related-products`, `.product-image-thumbnail`, `.connect-trigger` and `.footer-connect-wrapper`. Renaming a class in Webflow breaks the script without any error, so check class names in the Designer (or with the Webflow MCP) before changing a selector.

## Code layout

- `src/index.ts` is the entry point and the only esbuild entry (`bin/build.js` `ENTRY_POINTS`). On load it adds a `<style>` block for the fade-in states and the grid ghost. On `DOMContentLoaded` it starts the footer "connect" toggle, the product grid ghost sizing, the product grid fade-in, the related-products filter and the Splide sliders. `initSplide` builds missing `.splide__track` and `.splide__list` wrappers when Webflow markup doesn't include them. It also adds click-to-go on slides for every slider except related products.
- `src/utils/` holds feature modules, such as `connect-accordion.ts` (the footer connect show/hide with scroll), `product-grid.ts` (sizes the product grid's ghost layer) and `related-products.ts` (filters, links and sold-out state for the related slider); see below. Import them with the `$utils/*` path alias. `greet.ts` is unused template code.
- **Product grid lines:** the 1px lines are the `.collection` background showing through the gaps in `.product-list`. Empty slots in the last row would show as solid blocks, so Webflow has a second list, `.collection-list-wrapper.gridghost`, of blank cells behind the real one. `product-grid.ts` rebuilds the ghost cells to fill exactly the rows the real grid uses (it re-counts on resize and on StoreSynk re-renders) and anchors the ghost to `.collection` so it can't hang past the grid. The ghost cells in the Designer serve only as a class template.
- **Related products:** the slider on the product template (`.splide.related-products`) is a Webflow Collection List of the whole Products collection, not StoreSynk's `sf-related-products` block (that one only shows products attached by hand in Shopify's Search & Discovery app). The collection list carries the `splide__track` class, its list `splide__list` and its items `splide__slide related-products`. The cards render from CMS fields (Name, Product Price, Compare Price, main image) and **must not use any `sf-*` attributes**: the slider sits inside the page's main `.product-wrapper[sf-product]`, so StoreSynk would fill `sf-show-*` with the current product, and an `sf-product` on the items makes StoreSynk's debugger warn about nested product containers. Each item has `data-product-id` (bound to Product ID) and `data-product-slug` instead. `related-products.ts` removes the current product's slide (matched by product ID), builds `/products/<slug>` links where Webflow rendered `#`, swaps `[data-related-price]` to "Sold Out" only when every variant is unavailable (variant data from StoreSynk's `Shopyflow.fetchProduct`), and hides the Related block if nothing is left. It runs before the slider mounts.
- **Grid sort order:** the homepage grid is a StoreSynk collection (`[sf-collection]` / `[sf-list]`) with a sort dropdown (`[sf-sort]`, default "Price: High"). Webflow renders the Collection List's own order and StoreSynk re-sorts after it loads, which made the cards jump. `product-sort.ts` sorts the grid by the dropdown's price sort at `DOMContentLoaded` (stable, so equal prices keep Webflow's order like StoreSynk does), so StoreSynk's later sort moves nothing. The CMS price is plain text, so the Collection List can't be sorted by price in Webflow reliably.
- **Product count:** the homepage heading (`.shop-heading-wrapper h1`) is plain text in Webflow. `product-count.ts` overwrites it with the number of visible cards in the grid ("N Products"), and updates it when the list changes.
- **Card taps on phones:** the grid and related cards reveal the title and price (`.product-info-section-2`, the card's link) with a CSS `:hover` opacity fade, and an older Webflow interaction on `.product-container-2` / `.product-card` also toggles its display on mouseover. On iOS a tap whose simulated mouseover makes something appear can be treated as a hover and the click dropped, so taps were unreliable. `touch-cards.ts` handles touch itself: finger down shows the title (`.is-touched` on the card, after 80 ms), lifting without moving opens the product (it calls `preventDefault` on `touchend`, so no simulated mouse events or click), and moving the finger or tapping to stop a scroll cancels. Mouse and keyboard are untouched. Test changes here on a real iPhone (`pnpm dev:tunnel`).
- To add a second bundled file, add it to `ENTRY_POINTS` in `bin/build.js`.

## Webflow MCP

A project-scoped MCP server, `webflow-cw`, is set up for this repo and authorized only for the CHASEWEST site (site ID `681a1ac54dc5f312d5c9c2d4`). Use it to read the site's custom code, pages and classes. Don't use the account-wide claude.ai Webflow connector for this repo.
