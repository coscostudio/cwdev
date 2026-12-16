/**
 * Product cards on touch screens: show the title and price under the finger, open on tap.
 *
 * The grid cards (`.product-container-2`) and related cards (`.product-card`) reveal their link
 * overlay (`.product-info-section-2`) on hover: a CSS `:hover` opacity fade, plus an older Webflow
 * interaction that toggles the overlay's display on mouseover. On a tap, iOS Safari fires a
 * simulated mouseover first, and when that makes something appear it may treat the tap as a hover
 * and drop the click, depending on timing. So taps opened the product only some of the time.
 *
 * Touch input is handled here instead. Finger down on a card shows its title and price (after a
 * short delay, so scrolling doesn't flash every card). Lifting the finger without moving opens
 * the product. Moving the finger (scrolling, swiping the related slider) cancels, and so does a
 * tap that only stops a scroll. Mouse and keyboard keep the normal hover and link behavior.
 */

const CARD_SELECTOR = '.product-container-2, .product-card';
const LINK_SELECTOR = 'a.product-info-section-2[href]';
const TOUCHED_CLASS = 'is-touched';

/** Wait before revealing, so a finger that starts a scroll doesn't flash the title. */
const REVEAL_DELAY_MS = 80;
/** How far the finger may drift and still count as a tap. */
const MOVE_TOLERANCE_PX = 10;
/** A touch this soon after the page scrolled is stopping the scroll, not choosing a product. */
const SCROLL_SETTLE_MS = 150;

export const touchCardStyles = `
  .${TOUCHED_CLASS} .product-info-section-2 {
    opacity: 1;
  }
  @media (hover: none) {
    /* Resting a thumb on a card shows its title instead of iOS's link preview or text selection */
    .product-info-section-2 {
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      user-select: none;
    }
  }
`;

interface ActiveTouch {
  card: HTMLElement;
  link: HTMLAnchorElement;
  x: number;
  y: number;
  timer: number;
}

export const initTouchCards = () => {
  let active: ActiveTouch | null = null;
  let lastScroll = 0;

  const release = () => {
    if (!active) return;
    window.clearTimeout(active.timer);
    active.card.classList.remove(TOUCHED_CLASS);
    active = null;
  };

  const onScroll = () => {
    lastScroll = performance.now();
  };
  window.addEventListener('scroll', onScroll, { passive: true, capture: true });

  document.addEventListener(
    'touchstart',
    (event) => {
      release();
      if (event.touches.length !== 1) return;
      if (performance.now() - lastScroll < SCROLL_SETTLE_MS) return;

      const { target } = event;
      if (!(target instanceof Element)) return;

      const card = target.closest<HTMLElement>(CARD_SELECTOR);
      const link = card?.querySelector<HTMLAnchorElement>(LINK_SELECTOR);
      if (!card || !link) return;

      const [touch] = event.touches;
      const timer = window.setTimeout(() => card.classList.add(TOUCHED_CLASS), REVEAL_DELAY_MS);
      active = { card, link, x: touch.clientX, y: touch.clientY, timer };
    },
    { passive: true }
  );

  document.addEventListener(
    'touchmove',
    (event) => {
      if (!active) return;
      const [touch] = event.touches;
      if (Math.hypot(touch.clientX - active.x, touch.clientY - active.y) > MOVE_TOLERANCE_PX) {
        release();
      }
    },
    { passive: true }
  );

  document.addEventListener('touchcancel', release, { passive: true });

  document.addEventListener(
    'touchend',
    (event) => {
      if (!active) return;
      const { card, link, timer } = active;
      window.clearTimeout(timer);
      active = null;

      // Skip the simulated mouse events and click (where iOS could swallow the tap): open it here
      event.preventDefault();
      card.classList.add(TOUCHED_CLASS);
      window.location.assign(link.href);
    },
    { passive: false }
  );

  // Back button restores this page from cache with the card still marked: clear it
  window.addEventListener('pageshow', () => {
    document
      .querySelectorAll(`.${TOUCHED_CLASS}`)
      .forEach((el) => el.classList.remove(TOUCHED_CLASS));
  });
};
