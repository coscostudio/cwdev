/**
 * Put the homepage grid in StoreSynk's sort order before anything is shown.
 *
 * The grid is a StoreSynk collection (`[sf-collection]` / `[sf-list]`) with a sort dropdown
 * (`[sf-sort]`, first option "Price: High"). Webflow renders the products in the Collection
 * List's own order, then StoreSynk re-sorts them by the dropdown once it has loaded, so the
 * products visibly jumped around after the page appeared. The CMS price is plain text ("$80.00"),
 * so the Collection List can't be sorted by it in Webflow without "$100.00" landing below
 * "$40.00".
 *
 * So the grid is sorted here, right after the page is parsed and before the images fade in,
 * using the dropdown's value. The sort is stable (equal prices keep Webflow's order), like
 * StoreSynk's, so when StoreSynk sorts later nothing moves. Sorts this can't reproduce
 * (Popularity, Best Selling) are left to StoreSynk.
 */

const LIST_SELECTOR = '[sf-collection] [sf-list]';
const SORT_SELECTOR = '[sf-sort]';
const PRICE_SELECTOR = '[sf-show-price], .card-price-wrapper .product-card-text';

const PRICE_SORTS: Record<string, 1 | -1> = {
  'PRICE:asc': 1,
  'PRICE:desc': -1,
};

const readPrice = (item: Element) => {
  const price = item.querySelector<HTMLElement>(PRICE_SELECTOR);
  // The footer's sold-out script keeps the real price in data-original-price
  const text = price?.dataset.originalPrice ?? price?.textContent ?? '';
  const value = parseFloat(text.replace(/[^0-9.]/g, ''));
  return Number.isNaN(value) ? null : value;
};

export const sortProductGrid = () => {
  const list = document.querySelector<HTMLElement>(LIST_SELECTOR);
  const select = document.querySelector<HTMLSelectElement>(SORT_SELECTOR);
  if (!list || !select) return;

  const direction = PRICE_SORTS[select.value];
  if (!direction) return;

  const items = Array.from(list.children).map((item, index) => ({
    item,
    index,
    price: readPrice(item),
  }));

  const sorted = [...items].sort((a, b) => {
    // Items without a readable price go last, in their original order
    if (a.price === null || b.price === null) {
      if (a.price === b.price) return a.index - b.index;
      return a.price === null ? 1 : -1;
    }
    return (a.price - b.price) * direction || a.index - b.index;
  });

  if (sorted.every(({ item }, i) => item === items[i].item)) return;
  list.append(...sorted.map(({ item }) => item));
};
