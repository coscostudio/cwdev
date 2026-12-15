import { countVisibleItems } from './product-grid';

/**
 * Homepage product count: writes the number of product cards showing in the grid into the
 * "N Products" heading, and keeps it current when StoreSynk re-sorts or hides items.
 */

const LIST_SELECTOR = '.collection-list-wrapper.w-dyn-list .product-list';
const HEADING_SELECTOR = '.shop-heading-wrapper h1';

const formatCount = (count: number) => `${count} ${count === 1 ? 'Product' : 'Products'}`;

export const initProductCount = () => {
  const list = document.querySelector<HTMLElement>(LIST_SELECTOR);
  const heading = document.querySelector<HTMLElement>(HEADING_SELECTOR);
  if (!list || !heading) return;

  const update = () => {
    const text = formatCount(countVisibleItems(list));
    if (heading.textContent !== text) heading.textContent = text;
  };

  let frame = 0;
  const scheduleUpdate = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };

  update();
  new MutationObserver(scheduleUpdate).observe(list, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class'],
  });
};
