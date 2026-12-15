"use strict";(()=>{var f=()=>{let e=document.querySelector(".connect-trigger"),t=document.querySelector(".footer-connect-wrapper"),o=e?.querySelector(".connect-icon"),n=document.querySelector(".footer-main-wrapper");if(!e||!t){console.warn("Connect trigger or wrapper not found");return}let i=!1;t.style.opacity="0",t.style.display="none",t.style.transition="opacity 0.4s ease-out",o&&(o.style.transition="transform 0.3s ease-out");let s=()=>{t.style.display="flex",t.offsetHeight,t.style.opacity="1",o&&(o.style.transform="rotate(45deg)"),requestAnimationFrame(()=>{let u=t.getBoundingClientRect().top+window.pageYOffset-20;window.scrollTo({top:u,behavior:"smooth"})}),i=!0},a=()=>{t.style.opacity="0",o&&(o.style.transform="rotate(0deg)");let c=(n?n.getBoundingClientRect():e.getBoundingClientRect()).bottom+window.pageYOffset,u=window.innerHeight,l=c-u;window.scrollTo({top:Math.max(0,l),behavior:"smooth"}),setTimeout(()=>{t.style.display="none"},400),i=!1};e.addEventListener("click",d=>{d.preventDefault(),i?a():s()})};var v=".collection-list-wrapper.gridghost",O=".collection-list-wrapper.w-dyn-list .product-list",g=`
  /* Anchor the ghost grid to the collection so it is clipped to the real grid's height */
  .collection {
    position: relative;
  }
  .collection-list-wrapper.gridghost {
    top: 0;
    left: 0;
    pointer-events: none;
  }
`,q=e=>{let t=getComputedStyle(e).gridTemplateColumns.trim();return!t||t==="none"?1:Math.max(1,t.split(/\s+/).length)},A=e=>Array.from(e.children).filter(t=>getComputedStyle(t).display!=="none").length,M=(e,t)=>{let o=e.querySelector(".product-list");if(!o)return;let n=o.querySelector(".product-item"),i=n?n.cloneNode(!1):Object.assign(document.createElement("div"),{className:"product-container-2 product-item"});i.classList.remove("extra"),i.removeAttribute("id");let s=-1,a=()=>{let u=A(t),l=q(t),r=Math.ceil(u/l)*l;if(r===s)return;s=r;let p=document.createDocumentFragment();for(let m=0;m<r;m+=1)p.appendChild(i.cloneNode(!1));o.replaceChildren(p)},d=0,c=()=>{d||(d=requestAnimationFrame(()=>{d=0,a()}))};a(),new ResizeObserver(c).observe(t),new MutationObserver(c).observe(t,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["style","class"]})},h=()=>{document.querySelectorAll(v).forEach(e=>{let t=e.parentElement?.querySelector(O);t&&M(e,t)})};var S=".splide.related-products",y=`${S} .splide__slide`,x=".addtl-details-item",H="[data-related-price]",P="/products/",_="Sold Out",C=e=>e.replace(/\/+$/,"")||"/",R=e=>{let t=e.querySelector("a[href]")?.getAttribute("href");return!t||t==="#"?null:C(new URL(t,window.location.origin).pathname)},k=(e,t,o)=>{let n=e.getAttribute("sf-product");return t&&n?n===t:R(e)===o},I=e=>{let t=e.getAttribute("data-product-slug");t&&e.querySelectorAll("a").forEach(o=>{let n=o.getAttribute("href");(!n||n==="#")&&o.setAttribute("href",`${P}${t}`)})},E=e=>{let t=e.querySelector(H);if(!t)return;t.dataset.originalPrice===void 0&&(t.dataset.originalPrice=t.textContent??"");let n=e.hasAttribute("sf-out-of-stock")||e.classList.contains("sf-out-of-stock")?_:t.dataset.originalPrice;t.textContent!==n&&(t.textContent=n)},b=()=>{let e=document.querySelector(S);if(!e)return;let t=e.closest("[sf-product]")?.getAttribute("sf-product")??null,o=C(window.location.pathname);document.querySelectorAll(y).forEach(s=>{if(k(s,t,o)){s.remove();return}I(s),E(s)});let n=document.querySelectorAll(y);if(!n.length){let s=e.closest(x)??e;s.style.display="none";return}let i=new MutationObserver(s=>{s.forEach(a=>E(a.target))});n.forEach(s=>i.observe(s,{attributes:!0,attributeFilter:["sf-out-of-stock","class"]}))};var w=`
  @media (hover: none) {
    .product-info-section-2 {
      display: flex !important;
      opacity: 0 !important;
    }
  }
`;var L=document.createElement("style");L.textContent=`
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
${g}${w}`;document.head.appendChild(L);function F(){let e=document.querySelectorAll(".product-image-thumbnail");e.length&&e.forEach((t,o)=>{setTimeout(()=>{t.classList.add("fade-in")},o*50)})}function $(){let e=document.querySelector(".splide.product-images");e&&setTimeout(()=>{e.classList.add("images-loaded")},150)}function T(e,t,o=!1){let n=document.querySelectorAll(e);n.length&&n.forEach((i,s)=>{let a=`${e.replace(/\./g,"")}-${s}`;if(i.setAttribute("id",a),!i.querySelector(".splide__track")){console.error(`Splide track element missing for ${e}. Creating it.`);let r=document.createElement("div");for(r.className="splide__track";i.firstChild;)r.appendChild(i.firstChild);i.appendChild(r)}let c=i.querySelector(".splide__track"),u=c?.querySelector(".splide__list");if(c&&!u){console.error(`Splide list element missing for ${e}. Creating it.`);let r=document.createElement("div");for(r.className="splide__list";c.firstChild;)r.appendChild(c.firstChild);c.appendChild(r)}let l=new window.Splide(i,{...t});l.on("mounted",()=>{if(e===".splide.related-products"){requestAnimationFrame(()=>{i.classList.add("is-visible")});return}if(e===".splide.product-images"&&setTimeout(()=>{$()},100),l.Components&&l.Components.Elements){let{slides:r}=l.Components.Elements;r.forEach((p,m)=>{p.addEventListener("click",()=>{l.go(m)})})}}),o&&window.splide?.Extensions?l.mount(window.splide.Extensions):l.mount()})}document.addEventListener("DOMContentLoaded",()=>{f(),h(),setTimeout(()=>{F()},400);let e=[{selector:".splide.product-images",options:{type:"slide",autoWidth:!0,gap:"0px",arrows:!1,pagination:!1,drag:"free",focus:"left",snap:!0},useAutoScroll:!1}];b(),e.forEach(t=>{T(t.selector,t.options,t.useAutoScroll)}),setTimeout(()=>{T(".splide.related-products",{type:"slide",autoWidth:!0,gap:"0px",arrows:!1,pagination:!1,drag:"free",focus:"left",snap:!0},!1)},500)});})();
