"use strict";(()=>{var f=()=>{let t=document.querySelector(".connect-trigger"),e=document.querySelector(".footer-connect-wrapper"),o=t?.querySelector(".connect-icon"),n=document.querySelector(".footer-main-wrapper");if(!t||!e){console.warn("Connect trigger or wrapper not found");return}let i=!1;e.style.opacity="0",e.style.display="none",e.style.transition="opacity 0.4s ease-out",o&&(o.style.transition="transform 0.3s ease-out");let s=()=>{e.style.display="flex",e.offsetHeight,e.style.opacity="1",o&&(o.style.transform="rotate(45deg)"),requestAnimationFrame(()=>{let u=e.getBoundingClientRect().top+window.pageYOffset-20;window.scrollTo({top:u,behavior:"smooth"})}),i=!0},a=()=>{e.style.opacity="0",o&&(o.style.transform="rotate(0deg)");let c=(n?n.getBoundingClientRect():t.getBoundingClientRect()).bottom+window.pageYOffset,u=window.innerHeight,l=c-u;window.scrollTo({top:Math.max(0,l),behavior:"smooth"}),setTimeout(()=>{e.style.display="none"},400),i=!1};t.addEventListener("click",d=>{d.preventDefault(),i?a():s()})};var L=".collection-list-wrapper.gridghost",v=".collection-list-wrapper.w-dyn-list .product-list",g=`
  /* Anchor the ghost grid to the collection so it is clipped to the real grid's height */
  .collection {
    position: relative;
  }
  .collection-list-wrapper.gridghost {
    top: 0;
    left: 0;
    pointer-events: none;
  }
`,O=t=>{let e=getComputedStyle(t).gridTemplateColumns.trim();return!e||e==="none"?1:Math.max(1,e.split(/\s+/).length)},q=t=>Array.from(t.children).filter(e=>getComputedStyle(e).display!=="none").length,A=(t,e)=>{let o=t.querySelector(".product-list");if(!o)return;let n=o.querySelector(".product-item"),i=n?n.cloneNode(!1):Object.assign(document.createElement("div"),{className:"product-container-2 product-item"});i.classList.remove("extra"),i.removeAttribute("id");let s=-1,a=()=>{let u=q(e),l=O(e),r=Math.ceil(u/l)*l;if(r===s)return;s=r;let p=document.createDocumentFragment();for(let m=0;m<r;m+=1)p.appendChild(i.cloneNode(!1));o.replaceChildren(p)},d=0,c=()=>{d||(d=requestAnimationFrame(()=>{d=0,a()}))};a(),new ResizeObserver(c).observe(e),new MutationObserver(c).observe(e,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["style","class"]})},h=()=>{document.querySelectorAll(L).forEach(t=>{let e=t.parentElement?.querySelector(v);e&&A(t,e)})};var S=".splide.related-products",E=`${S} .splide__slide`,M=".addtl-details-item",H="[data-related-price]",P="/products/",_="Sold Out",C=t=>t.replace(/\/+$/,"")||"/",x=t=>{let e=t.querySelector("a[href]")?.getAttribute("href");return!e||e==="#"?null:C(new URL(e,window.location.origin).pathname)},R=(t,e,o)=>{let n=t.getAttribute("sf-product");return e&&n?n===e:x(t)===o},k=t=>{let e=t.getAttribute("data-product-slug");e&&t.querySelectorAll("a").forEach(o=>{let n=o.getAttribute("href");(!n||n==="#")&&o.setAttribute("href",`${P}${e}`)})},y=t=>{let e=t.querySelector(H);if(!e)return;e.dataset.originalPrice===void 0&&(e.dataset.originalPrice=e.textContent??"");let n=t.hasAttribute("sf-out-of-stock")||t.classList.contains("sf-out-of-stock")?_:e.dataset.originalPrice;e.textContent!==n&&(e.textContent=n)},b=()=>{let t=document.querySelector(S);if(!t)return;let e=t.closest("[sf-product]")?.getAttribute("sf-product")??null,o=C(window.location.pathname);document.querySelectorAll(E).forEach(s=>{if(R(s,e,o)){s.remove();return}k(s),y(s)});let n=document.querySelectorAll(E);if(!n.length){let s=t.closest(M)??t;s.style.display="none";return}let i=new MutationObserver(s=>{s.forEach(a=>y(a.target))});n.forEach(s=>i.observe(s,{attributes:!0,attributeFilter:["sf-out-of-stock","class"]}))};var T=document.createElement("style");T.textContent=`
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
${g}`;document.head.appendChild(T);function I(){let t=document.querySelectorAll(".product-image-thumbnail");t.length&&t.forEach((e,o)=>{setTimeout(()=>{e.classList.add("fade-in")},o*50)})}function F(){let t=document.querySelector(".splide.product-images");t&&setTimeout(()=>{t.classList.add("images-loaded")},150)}function w(t,e,o=!1){let n=document.querySelectorAll(t);n.length&&n.forEach((i,s)=>{let a=`${t.replace(/\./g,"")}-${s}`;if(i.setAttribute("id",a),!i.querySelector(".splide__track")){console.error(`Splide track element missing for ${t}. Creating it.`);let r=document.createElement("div");for(r.className="splide__track";i.firstChild;)r.appendChild(i.firstChild);i.appendChild(r)}let c=i.querySelector(".splide__track"),u=c?.querySelector(".splide__list");if(c&&!u){console.error(`Splide list element missing for ${t}. Creating it.`);let r=document.createElement("div");for(r.className="splide__list";c.firstChild;)r.appendChild(c.firstChild);c.appendChild(r)}let l=new window.Splide(i,{...e});l.on("mounted",()=>{if(t===".splide.related-products"){requestAnimationFrame(()=>{i.classList.add("is-visible")});return}if(t===".splide.product-images"&&setTimeout(()=>{F()},100),l.Components&&l.Components.Elements){let{slides:r}=l.Components.Elements;r.forEach((p,m)=>{p.addEventListener("click",()=>{l.go(m)})})}}),o&&window.splide?.Extensions?l.mount(window.splide.Extensions):l.mount()})}document.addEventListener("DOMContentLoaded",()=>{f(),h(),setTimeout(()=>{I()},400);let t=[{selector:".splide.product-images",options:{type:"slide",autoWidth:!0,gap:"0px",arrows:!1,pagination:!1,drag:"free",focus:"left",snap:!0},useAutoScroll:!1}];b(),t.forEach(e=>{w(e.selector,e.options,e.useAutoScroll)}),setTimeout(()=>{w(".splide.related-products",{type:"slide",autoWidth:!0,gap:"0px",arrows:!1,pagination:!1,drag:"free",focus:"left",snap:!0},!1)},500)});})();
