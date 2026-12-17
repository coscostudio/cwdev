"use strict";
(() => {
  // bin/live-reload.js
  var liveReloadScript = document.currentScript;
  var liveReloadUrl = liveReloadScript instanceof HTMLScriptElement && liveReloadScript.src ? new URL(liveReloadScript.src) : new URL(`${"http://localhost:3000"}/index.js`);
  if (liveReloadUrl.hostname.endsWith(".trycloudflare.com")) {
    let lastBundle;
    const poll = async () => {
      try {
        const response = await fetch(liveReloadUrl.href, { cache: "no-store" });
        const bundle = await response.text();
        if (lastBundle !== void 0 && bundle !== lastBundle) {
          location.reload();
          return;
        }
        lastBundle = bundle;
      } catch {
      }
      setTimeout(poll, 1e3);
    };
    poll();
  } else {
    new EventSource(`${liveReloadUrl.origin}/esbuild`).addEventListener(
      "change",
      () => location.reload()
    );
  }

  // src/utils/connect-accordion.ts
  var initConnectTrigger = () => {
    const connectTrigger = document.querySelector(".connect-trigger");
    const connectWrapper = document.querySelector(".footer-connect-wrapper");
    const connectIcon = connectTrigger?.querySelector(".connect-icon");
    const mainFooter = document.querySelector(".footer-main-wrapper");
    if (!connectTrigger || !connectWrapper) {
      console.warn("Connect trigger or wrapper not found");
      return;
    }
    let isVisible = false;
    connectWrapper.style.opacity = "0";
    connectWrapper.style.display = "none";
    connectWrapper.style.transition = "opacity 0.4s ease-out";
    if (connectIcon) {
      connectIcon.style.transition = "transform 0.3s ease-out";
    }
    const showConnect = () => {
      connectWrapper.style.display = "flex";
      connectWrapper.offsetHeight;
      connectWrapper.style.opacity = "1";
      if (connectIcon) {
        connectIcon.style.transform = "rotate(45deg)";
      }
      requestAnimationFrame(() => {
        const elementPosition = connectWrapper.getBoundingClientRect().top + window.pageYOffset;
        const offset = 20;
        const targetPosition = elementPosition - offset;
        window.scrollTo({
          top: targetPosition,
          behavior: "smooth"
        });
      });
      isVisible = true;
    };
    const hideConnect = () => {
      connectWrapper.style.opacity = "0";
      if (connectIcon) {
        connectIcon.style.transform = "rotate(0deg)";
      }
      const mainFooterRect = mainFooter ? mainFooter.getBoundingClientRect() : connectTrigger.getBoundingClientRect();
      const mainFooterBottom = mainFooterRect.bottom + window.pageYOffset;
      const viewportHeight = window.innerHeight;
      const targetScrollPosition = mainFooterBottom - viewportHeight;
      window.scrollTo({
        top: Math.max(0, targetScrollPosition),
        // Don't scroll past top of page
        behavior: "smooth"
      });
      setTimeout(() => {
        connectWrapper.style.display = "none";
      }, 400);
      isVisible = false;
    };
    connectTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      if (isVisible) {
        hideConnect();
      } else {
        showConnect();
      }
    });
  };

  // src/utils/product-grid.ts
  var GHOST_SELECTOR = ".collection-list-wrapper.gridghost";
  var REAL_LIST_SELECTOR = ".collection-list-wrapper.w-dyn-list .product-list";
  var productGridStyles = `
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
  var countColumns = (list) => {
    const columns = getComputedStyle(list).gridTemplateColumns.trim();
    if (!columns || columns === "none") return 1;
    return Math.max(1, columns.split(/\s+/).length);
  };
  var countVisibleItems = (list) => Array.from(list.children).filter((el) => getComputedStyle(el).display !== "none").length;
  var initGrid = (ghostWrapper, realList) => {
    const ghostList = ghostWrapper.querySelector(".product-list");
    if (!ghostList) return;
    const templateSource = ghostList.querySelector(".product-item");
    const template = templateSource ? templateSource.cloneNode(false) : Object.assign(document.createElement("div"), {
      className: "product-container-2 product-item"
    });
    template.classList.remove("extra");
    template.removeAttribute("id");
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
      attributeFilter: ["style", "class"]
    });
  };
  var initProductGrid = () => {
    document.querySelectorAll(GHOST_SELECTOR).forEach((ghostWrapper) => {
      const realList = ghostWrapper.parentElement?.querySelector(REAL_LIST_SELECTOR);
      if (realList) initGrid(ghostWrapper, realList);
    });
  };

  // src/utils/product-count.ts
  var LIST_SELECTOR = ".collection-list-wrapper.w-dyn-list .product-list";
  var HEADING_SELECTOR = ".shop-heading-wrapper h1";
  var formatCount = (count) => `${count} ${count === 1 ? "Product" : "Products"}`;
  var initProductCount = () => {
    const list = document.querySelector(LIST_SELECTOR);
    const heading = document.querySelector(HEADING_SELECTOR);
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
      attributeFilter: ["style", "class"]
    });
  };

  // src/utils/product-sort.ts
  var LIST_SELECTOR2 = "[sf-collection] [sf-list]";
  var SORT_SELECTOR = "[sf-sort]";
  var PRICE_SELECTOR = "[sf-show-price], .card-price-wrapper .product-card-text";
  var PRICE_SORTS = {
    "PRICE:asc": 1,
    "PRICE:desc": -1
  };
  var readPrice = (item) => {
    const price = item.querySelector(PRICE_SELECTOR);
    const text = price?.dataset.originalPrice ?? price?.textContent ?? "";
    const value = parseFloat(text.replace(/[^0-9.]/g, ""));
    return Number.isNaN(value) ? null : value;
  };
  var sortProductGrid = () => {
    const list = document.querySelector(LIST_SELECTOR2);
    const select = document.querySelector(SORT_SELECTOR);
    if (!list || !select) return;
    const direction = PRICE_SORTS[select.value];
    if (!direction) return;
    const items = Array.from(list.children).map((item, index) => ({
      item,
      index,
      price: readPrice(item)
    }));
    const sorted = [...items].sort((a, b) => {
      if (a.price === null || b.price === null) {
        if (a.price === b.price) return a.index - b.index;
        return a.price === null ? 1 : -1;
      }
      return (a.price - b.price) * direction || a.index - b.index;
    });
    if (sorted.every(({ item }, i) => item === items[i].item)) return;
    list.append(...sorted.map(({ item }) => item));
  };

  // src/utils/related-products.ts
  var SLIDER_SELECTOR = ".splide.related-products";
  var SLIDE_SELECTOR = `${SLIDER_SELECTOR} .splide__slide`;
  var SECTION_SELECTOR = ".addtl-details-item";
  var PAGE_PRODUCT_SELECTOR = ".product-wrapper[sf-product]";
  var PRICE_SELECTOR2 = "[data-related-price]";
  var PRODUCT_PATH = "/products/";
  var SOLD_OUT_TEXT = "Sold Out";
  var STORESYNK_WAIT_MS = 2e4;
  var STORESYNK_POLL_MS = 250;
  var normalizePath = (path) => path.replace(/\/+$/, "") || "/";
  var getSlideId = (slide) => slide.getAttribute("data-product-id") || slide.getAttribute("sf-product");
  var getSlidePath = (slide) => {
    const href = slide.querySelector("a[href]")?.getAttribute("href");
    if (!href || href === "#") return null;
    return normalizePath(new URL(href, window.location.origin).pathname);
  };
  var isCurrentProduct = (slide, currentId, currentPath) => {
    const slideId = getSlideId(slide);
    if (currentId && slideId) return slideId === currentId;
    return getSlidePath(slide) === currentPath;
  };
  var fixSlideLink = (slide) => {
    const slug = slide.getAttribute("data-product-slug");
    if (!slug) return;
    slide.querySelectorAll("a").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") link.setAttribute("href", `${PRODUCT_PATH}${slug}`);
    });
  };
  var setSoldOut = (slide, soldOut) => {
    const price = slide.querySelector(PRICE_SELECTOR2);
    if (!price) return;
    if (price.dataset.originalPrice === void 0)
      price.dataset.originalPrice = price.textContent ?? "";
    const text = soldOut ? SOLD_OUT_TEXT : price.dataset.originalPrice;
    if (price.textContent !== text) price.textContent = text;
  };
  var waitForStoreSynk = async () => {
    for (let waited = 0; waited < STORESYNK_WAIT_MS; waited += STORESYNK_POLL_MS) {
      const fetchProduct = window.Shopyflow?.fetchProduct;
      if (fetchProduct) return fetchProduct.bind(window.Shopyflow);
      await new Promise((resolve) => setTimeout(resolve, STORESYNK_POLL_MS));
    }
    return null;
  };
  var isSoldOut = (product) => {
    const variants = product?.variants ?? [];
    return variants.length > 0 && variants.every((variant) => variant.availableForSale === false);
  };
  var syncSoldOut = async (slides) => {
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
  var initRelatedProducts = () => {
    const slider = document.querySelector(SLIDER_SELECTOR);
    if (!slider) return;
    const pageProduct = slider.closest("[sf-product]") ?? document.querySelector(PAGE_PRODUCT_SELECTOR);
    const currentId = pageProduct?.getAttribute("sf-product") ?? null;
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
      const section = slider.closest(SECTION_SELECTOR) ?? slider;
      section.style.display = "none";
      return;
    }
    syncSoldOut(slides);
  };

  // src/utils/touch-cards.ts
  var CARD_SELECTOR = ".product-container-2, .product-card";
  var LINK_SELECTOR = "a.product-info-section-2[href]";
  var TOUCHED_CLASS = "is-touched";
  var REVEAL_DELAY_MS = 80;
  var MOVE_TOLERANCE_PX = 10;
  var SCROLL_SETTLE_MS = 150;
  var touchCardStyles = `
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
  var initTouchCards = () => {
    let active = null;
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
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener(
      "touchstart",
      (event) => {
        release();
        if (event.touches.length !== 1) return;
        if (performance.now() - lastScroll < SCROLL_SETTLE_MS) return;
        const { target } = event;
        if (!(target instanceof Element)) return;
        const card = target.closest(CARD_SELECTOR);
        const link = card?.querySelector(LINK_SELECTOR);
        if (!card || !link) return;
        const [touch] = event.touches;
        const timer = window.setTimeout(() => card.classList.add(TOUCHED_CLASS), REVEAL_DELAY_MS);
        active = { card, link, x: touch.clientX, y: touch.clientY, timer };
      },
      { passive: true }
    );
    document.addEventListener(
      "touchmove",
      (event) => {
        if (!active) return;
        const [touch] = event.touches;
        if (Math.hypot(touch.clientX - active.x, touch.clientY - active.y) > MOVE_TOLERANCE_PX) {
          release();
        }
      },
      { passive: true }
    );
    document.addEventListener("touchcancel", release, { passive: true });
    document.addEventListener(
      "touchend",
      (event) => {
        if (!active) return;
        const { card, link, timer } = active;
        window.clearTimeout(timer);
        active = null;
        event.preventDefault();
        card.classList.add(TOUCHED_CLASS);
        window.location.assign(link.href);
      },
      { passive: false }
    );
    window.addEventListener("pageshow", () => {
      document.querySelectorAll(`.${TOUCHED_CLASS}`).forEach((el) => el.classList.remove(TOUCHED_CLASS));
    });
  };

  // src/index.ts
  var style = document.createElement("style");
  style.textContent = `
  .splide.related-products {
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.5s ease-in, visibility 0.5s ease-in;
  }
  .splide.related-products.is-visible {
    opacity: 1;
    visibility: visible;
  }

  /* Product grid image fade-in styles */
  .product-image-thumbnail {
    opacity: 0;
    transition: opacity 0.6s ease-out;
  }
  .product-image-thumbnail.fade-in {
    opacity: 1;
  }

  /* Product page slider image fade-in styles */
  .splide.product-images .image {
    opacity: 0;
    transition: opacity 0.5s ease-out;
  }
  .splide.product-images.images-loaded .image {
    opacity: 1;
  }
${productGridStyles}${touchCardStyles}`;
  document.head.appendChild(style);
  function animateProductGridImages() {
    const productImages = document.querySelectorAll(".product-image-thumbnail");
    if (!productImages.length) return;
    productImages.forEach((image, index) => {
      setTimeout(() => {
        image.classList.add("fade-in");
      }, index * 50);
    });
  }
  function animateProductSliderImages() {
    const productSlider = document.querySelector(".splide.product-images");
    if (!productSlider) return;
    setTimeout(() => {
      productSlider.classList.add("images-loaded");
    }, 150);
  }
  function initSplide(selector, options, useAutoScroll = false) {
    const splideElements = document.querySelectorAll(selector);
    if (!splideElements.length) return;
    splideElements.forEach((element, index) => {
      const uniqueId = `${selector.replace(/\./g, "")}-${index}`;
      element.setAttribute("id", uniqueId);
      const track = element.querySelector(".splide__track");
      if (!track) {
        console.error(`Splide track element missing for ${selector}. Creating it.`);
        const trackElement = document.createElement("div");
        trackElement.className = "splide__track";
        while (element.firstChild) {
          trackElement.appendChild(element.firstChild);
        }
        element.appendChild(trackElement);
      }
      const track2 = element.querySelector(".splide__track");
      const list = track2?.querySelector(".splide__list");
      if (track2 && !list) {
        console.error(`Splide list element missing for ${selector}. Creating it.`);
        const listElement = document.createElement("div");
        listElement.className = "splide__list";
        while (track2.firstChild) {
          listElement.appendChild(track2.firstChild);
        }
        track2.appendChild(listElement);
      }
      const splide = new window.Splide(element, {
        ...options
      });
      splide.on("mounted", () => {
        if (selector === ".splide.related-products") {
          requestAnimationFrame(() => {
            element.classList.add("is-visible");
          });
          return;
        }
        if (selector === ".splide.product-images") {
          setTimeout(() => {
            animateProductSliderImages();
          }, 100);
        }
        if (splide.Components && splide.Components.Elements) {
          const { slides } = splide.Components.Elements;
          slides.forEach((slide, slideIndex) => {
            slide.addEventListener("click", () => {
              splide.go(slideIndex);
            });
          });
        }
      });
      if (useAutoScroll && window.splide?.Extensions) {
        splide.mount(window.splide.Extensions);
      } else {
        splide.mount();
      }
    });
  }
  document.addEventListener("DOMContentLoaded", () => {
    initConnectTrigger();
    sortProductGrid();
    initProductGrid();
    initProductCount();
    initTouchCards();
    setTimeout(() => {
      animateProductGridImages();
    }, 400);
    const splideConfigs = [
      {
        selector: ".splide.product-images",
        options: {
          type: "slide",
          autoWidth: true,
          gap: "0px",
          arrows: false,
          pagination: false,
          drag: "free",
          focus: "left",
          snap: true
        },
        useAutoScroll: false
      }
    ];
    initRelatedProducts();
    splideConfigs.forEach((config) => {
      initSplide(config.selector, config.options, config.useAutoScroll);
    });
    setTimeout(() => {
      initSplide(
        ".splide.related-products",
        {
          type: "slide",
          autoWidth: true,
          gap: "0px",
          arrows: false,
          pagination: false,
          drag: "free",
          focus: "left",
          snap: true
        },
        false
      );
    }, 500);
  });
})();
//# sourceMappingURL=index.js.map
