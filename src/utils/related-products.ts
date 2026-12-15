/**
 * Related products on the product template.
 *
 * The slider is a Webflow Collection List of every product, and its cards are rendered from CMS
 * fields (name, price, image), not by StoreSynk. The slider sits inside the page's main
 * `[sf-product]` element, so any `sf-show-*` attribute in a card would be filled with the
 * current product's data. That's why the cards have none. Each slide still carries its own
 * `sf-product` id, so StoreSynk marks sold-out slides with `sf-out-of-stock`.
 *
 * This module:
 * - removes the slide for the product being viewed (and hides the Related block if none remain)
 * - points card links at `/products/<slug>` when Webflow rendered them as `#`
 * - swaps a sold-out slide's price for "Sold Out"
 *
 * Run before the related slider is mounted so Splide never counts the removed slide.
 */

const SLIDER_SELECTOR = '.splide.related-products';
const SLIDE_SELECTOR = `${SLIDER_SELECTOR} .splide__slide`;
const SECTION_SELECTOR = '.addtl-details-item';
const PRICE_SELECTOR = '[data-related-price]';
const PRODUCT_PATH = '/products/';
const SOLD_OUT_TEXT = 'Sold Out';

const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/';

const getSlidePath = (slide: Element) => {
  const href = slide.querySelector('a[href]')?.getAttribute('href');
  if (!href || href === '#') return null;
  return normalizePath(new URL(href, window.location.origin).pathname);
};

const isCurrentProduct = (slide: Element, currentId: string | null, currentPath: string) => {
  const slideId = slide.getAttribute('sf-product');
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

const syncSoldOut = (slide: Element) => {
  const price = slide.querySelector<HTMLElement>(PRICE_SELECTOR);
  if (!price) return;
  if (price.dataset.originalPrice === undefined)
    price.dataset.originalPrice = price.textContent ?? '';

  const soldOut =
    slide.hasAttribute('sf-out-of-stock') || slide.classList.contains('sf-out-of-stock');
  const text = soldOut ? SOLD_OUT_TEXT : price.dataset.originalPrice;
  if (price.textContent !== text) price.textContent = text;
};

export const initRelatedProducts = () => {
  const slider = document.querySelector<HTMLElement>(SLIDER_SELECTOR);
  if (!slider) return;

  const currentId = slider.closest('[sf-product]')?.getAttribute('sf-product') ?? null;
  const currentPath = normalizePath(window.location.pathname);

  document.querySelectorAll(SLIDE_SELECTOR).forEach((slide) => {
    if (isCurrentProduct(slide, currentId, currentPath)) {
      slide.remove();
      return;
    }
    fixSlideLink(slide);
    syncSoldOut(slide);
  });

  const slides = document.querySelectorAll(SLIDE_SELECTOR);
  if (!slides.length) {
    const section = slider.closest<HTMLElement>(SECTION_SELECTOR) ?? slider;
    section.style.display = 'none';
    return;
  }

  // StoreSynk sets sf-out-of-stock after it fetches each product
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => syncSoldOut(mutation.target as Element));
  });
  slides.forEach((slide) =>
    observer.observe(slide, { attributes: true, attributeFilter: ['sf-out-of-stock', 'class'] })
  );
};
