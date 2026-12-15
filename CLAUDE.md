# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Custom front-end code for the **CHASEWEST** storefront (chasewest.com). The site is built in **Webflow**. Products, cart and checkout come from **Shopify**, and **StoreSynk** (Shopyflow's new name) links Shopify to Webflow. This repo is a single esbuild-bundled script that runs on top of that markup. It was started from the Finsweet developer-starter template, so the README and `package.json` metadata are still the template's.

## Commands

```bash
pnpm dev        # esbuild watch + serve dist/ at http://localhost:3000 (live reload injected)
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
- To test against the live Webflow page before releasing, run `pnpm dev` and temporarily point the head script at `http://localhost:3000/index.js`.

Changesets and the `release.yml` workflow come from the template's npm-publish flow. The site doesn't use them.

## Runtime environment the code depends on

`src/index.ts` runs inside Webflow-generated HTML. It relies on globals and markup that are defined in Webflow's custom code, not in this repo:

- **Splide 4.1.4** and the **auto-scroll extension** are loaded from CDNs in the site **footer** custom code. They're available as `window.Splide` and `window.splide.Extensions`. `index.ts` writes minimal ambient types for them by hand, and no Splide npm package is installed.
- **Finsweet Attributes v2** (`fs-scrolldisable`) is loaded in the head.
- **StoreSynk (formerly Shopyflow):** renders the cart, stock state and prices on the client after page load. It marks elements with `sf-*` classes and attributes, such as `sf-out-of-stock`, `sf-stock-exceeded` and `[sf-show-price]`. Older comments in the code and in the Webflow scripts still say "Shopyflow" or "Shoppyflow"; it's the same tool. That timing is why the code uses deliberate delays: product grid fade-in at 400 ms, related-products slider init at 500 ms "to allow Shopyflow to render". Don't remove these delays without checking that the content has rendered.
- The Webflow footer custom code also contains inline **out-of-stock scripts**, which are not in this repo. They use MutationObservers to swap the add-to-cart button text and price to "Sold Out". If you move or change that behavior, keep it in step with what the Webflow footer code does.

Selectors are Webflow class names, such as `.splide.product-images`, `.splide.related-products`, `.product-image-thumbnail`, `.connect-trigger` and `.footer-connect-wrapper`. Renaming a class in Webflow breaks the script without any error, so check class names in the Designer (or with the Webflow MCP) before changing a selector.

## Code layout

- `src/index.ts` is the entry point and the only esbuild entry (`bin/build.js` `ENTRY_POINTS`). On load it adds a `<style>` block for the fade-in states. On `DOMContentLoaded` it starts the footer "connect" toggle, the product grid fade-in and the Splide sliders. `initSplide` builds missing `.splide__track` and `.splide__list` wrappers when Webflow markup doesn't include them. It also adds click-to-go on slides for every slider except related products.
- `src/utils/` holds feature modules, such as `connect-accordion.ts`, which is the footer connect show/hide with scroll. Import them with the `$utils/*` path alias. `greet.ts` is unused template code.
- To add a second bundled file, add it to `ENTRY_POINTS` in `bin/build.js`.

## Webflow MCP

A project-scoped MCP server, `webflow-cw`, is set up for this repo and authorized only for the CHASEWEST site (site ID `681a1ac54dc5f312d5c9c2d4`). Use it to read the site's custom code, pages and classes. Don't use the account-wide claude.ai Webflow connector for this repo.
