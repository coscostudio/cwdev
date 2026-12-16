/**
 * Related products on the product template.
 *
 * The slider is a Webflow Collection List of every product, and its cards are rendered from CMS
 * fields (name, price, image), not by StoreSynk. The slider sits inside the page's main
 * `.product-wrapper[sf-product]`, so the cards must not carry StoreSynk attributes: an
 * `sf-show-*` would be filled with the current product's data, and an `sf-product` makes StoreSynk
 * warn about a nested product container. Each slide carries its Shopify product id in
 * `data-product-id` instead.
 *
 * This module:
 * - removes the slide for the product being viewed (and hides the Related block if none remain)
 * - points card links at `/products/<slug>` when Webflow rendered them as `#`
 * - shows "Sold Out" in place of the price when every variant of the product is unavailable,
 *   from StoreSynk's product data (`Shopyflow.fetchProduct`)
 *
 * Run before the related slider is mounted so Splide never counts the removed slide.
 */

const SLIDER_SELECTOR = '.splide.related-products';
const SLIDE_SELECTOR = `${SLIDER_SELECTOR} .splide__slide`;
const SECTION_SELECTOR = '.addtl-details-item';
const PAGE_PRODUCT_SELECTOR = '.product-wrapper[sf-product]';
const PRICE_SELECTOR = '[data-related-price]';
const PRODUCT_PATH = '/products/';
const SOLD_OUT_TEXT = 'Sold Out';

/** How long to wait for StoreSynk's script to load before giving up on sold-out labels. */
const STORESYNK_WAIT_MS = 20000;
const STORESYNK_POLL_MS = 250;

interface StoreSynkVariant {
  availableForSale?: boolean;
}

interface StoreSynkProduct {
  variants?: StoreSynkVariant[];
}

interface StoreSynk {
  fetchProduct?: (productId: string) => Promise<StoreSynkProduct | undefined>;
}

declare global {
  interface Window {
    Shopyflow?: StoreSynk;
  }
}

const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/';

// `sf-product` is the older markup; kept so pages published before the change still work
const getSlideId = (slide: Element) =>
  slide.getAttribute('data-product-id') || slide.getAttribute('sf-product');

const getSlidePath = (slide: Element) => {
  const href = slide.querySelector('a[href]')?.getAttribute('href');
  if (!href || href === '#') return null;
  return normalizePath(new URL(href, window.location.origin).pathname);
};

const isCurrentProduct = (slide: Element, currentId: string | null, currentPath: string) => {
  const slideId = getSlideId(slide);
  if (currentId && slideId) return slideId === currentId;
  return getSlidePath(slide) === currentPath;
};

const fixSlideLink = (slide: Element) => {
  const slug = slide.getAttribute('data-product-slug');
  if (!slug) return;
  slide.querySelectorAll('a').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href === '#') link.setAttribute('href', `${PRODUCT_PATH}${slug}`);
  });
};

const setSoldOut = (slide: Element, soldOut: boolean) => {
  const price = slide.querySelector<HTMLElement>(PRICE_SELECTOR);
  if (!price) return;
  if (price.dataset.originalPrice === undefined)
    price.dataset.originalPrice = price.textContent ?? '';

  const text = soldOut ? SOLD_OUT_TEXT : price.dataset.originalPrice;
  if (price.textContent !== text) price.textContent = text;
};

const waitForStoreSynk = async () => {
  for (let waited = 0; waited < STORESYNK_WAIT_MS; waited += STORESYNK_POLL_MS) {
    const fetchProduct = window.Shopyflow?.fetchProduct;
    if (fetchProduct) return fetchProduct.bind(window.Shopyflow);
    await new Promise((resolve) => setTimeout(resolve, STORESYNK_POLL_MS));
  }
  return null;
};

/** Sold out only when no variant can be bought: one sold-out size doesn't count. */
const isSoldOut = (product: StoreSynkProduct | undefined) => {
  const variants = product?.variants ?? [];
  return variants.length > 0 && variants.every((variant) => variant.availableForSale === false);
};

const syncSoldOut = async (slides: Element[]) => {
  const fetchProduct = await waitForStoreSynk();
  if (!fetchProduct) return;

  await Promise.allSettled(
    slides.map(async (slide) => {
      const id = getSlideId(slide);
      if (!id) return;
      setSoldOut(slide, isSoldOut(await fetchProduct(id)));
    })
  );
};

export const initRelatedProducts = () => {
  const slider = document.querySelector<HTMLElement>(SLIDER_SELECTOR);
  if (!slider) return;

  const pageProduct =
    slider.closest('[sf-product]') ?? document.querySelector(PAGE_PRODUCT_SELECTOR);
  const currentId = pageProduct?.getAttribute('sf-product') ?? null;
  const currentPath = normalizePath(window.location.pathname);

  document.querySelectorAll(SLIDE_SELECTOR).forEach((slide) => {
    if (isCurrentProduct(slide, currentId, currentPath)) {
      slide.remove();
      return;
    }
    fixSlideLink(slide);
  });

  const slides = Array.from(document.querySelectorAll(SLIDE_SELECTOR));
  if (!slides.length) {
    const section = slider.closest<HTMLElement>(SECTION_SELECTOR) ?? slider;
    section.style.display = 'none';
    return;
  }

  syncSoldOut(slides);
};
