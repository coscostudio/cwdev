/**
 * Product grid "ghost" filler.
 *
 * The grid lines on the product grid are the `.collection` background showing
 * through the 1px gaps between product cells. Empty slots in the last row would
 * show that background as a solid block, so Webflow has a second, absolutely
 * positioned list (`.collection-list-wrapper.gridghost`) of empty cells behind
 * the real one that paints those slots as blank framed cells.
 *
 * Webflow's ghost has a fixed number of cells, which only matches some product
 * counts. This keeps the ghost at exactly as many cells as fill the rows the
 * real grid uses: it re-counts on resize (column count changes per breakpoint)
 * and whenever StoreSynk re-renders or hides items in the list.
 */

const GHOST_SELECTOR = '.collection-list-wrapper.gridghost';
const REAL_LIST_SELECTOR = '.collection-list-wrapper.w-dyn-list .product-list';

export const productGridStyles = `
  /* Anchor the ghost grid to the collection so it is clipped to the real grid's height */
  .collection {
    position: relative;
  }
  .collection-list-wrapper.gridghost {
    top: 0;
    left: 0;
    pointer-events: none;
  }
`;

const countColumns = (list: HTMLElement) => {
  const columns = getComputedStyle(list).gridTemplateColumns.trim();
  if (!columns || columns === 'none') return 1;
  return Math.max(1, columns.split(/\s+/).length);
};

export const countVisibleItems = (list: HTMLElement) =>
  Array.from(list.children).filter((el) => getComputedStyle(el).display !== 'none').length;

const initGrid = (ghostWrapper: HTMLElement, realList: HTMLElement) => {
  const ghostList = ghostWrapper.querySelector<HTMLElement>('.product-list');
  if (!ghostList) return;

  // Use one of Webflow's ghost cells as the template so its classes stay in sync with the Designer
  const templateSource = ghostList.querySelector<HTMLElement>('.product-item');
  const template = templateSource
    ? (templateSource.cloneNode(false) as HTMLElement)
    : Object.assign(document.createElement('div'), {
        className: 'product-container-2 product-item',
      });
  template.classList.remove('extra');
  template.removeAttribute('id');

  let lastCount = -1;

  const update = () => {
    const items = countVisibleItems(realList);
    const columns = countColumns(realList);
    const cells = Math.ceil(items / columns) * columns;
    if (cells === lastCount) return;
    lastCount = cells;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < cells; i += 1) {
      fragment.appendChild(template.cloneNode(false));
    }
    ghostList.replaceChildren(fragment);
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

  new ResizeObserver(scheduleUpdate).observe(realList);
  new MutationObserver(scheduleUpdate).observe(realList, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class'],
  });
};

export const initProductGrid = () => {
  document.querySelectorAll<HTMLElement>(GHOST_SELECTOR).forEach((ghostWrapper) => {
    const realList = ghostWrapper.parentElement?.querySelector<HTMLElement>(REAL_LIST_SELECTOR);
    if (realList) initGrid(ghostWrapper, realList);
  });
};
