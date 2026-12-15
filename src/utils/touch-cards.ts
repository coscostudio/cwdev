/**
 * Tappable product cards on touch devices.
 *
 * The product grid cards (`.product-container-2`) and related cards (`.product-card`) reveal their
 * link overlay (`.product-info-section-2`) with a Webflow hover interaction that toggles the
 * overlay's display on every mouseover, and the overlay's own `:hover` style changes its
 * opacity. iOS Safari fires a simulated mouseover on tap, and when that changes what's on
 * screen it treats the tap as a hover and drops the click, so the products could never be
 * opened on an iPhone.
 *
 * On devices without hover, keep the overlay laid out over the card but invisible. A tap then
 * lands on the link and nothing visible changes, so one tap opens the product.
 */
export const touchCardStyles = `
  @media (hover: none) {
    .product-info-section-2 {
      display: flex !important;
      opacity: 0 !important;
    }
  }
`;
