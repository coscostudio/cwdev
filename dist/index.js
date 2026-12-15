"use strict";(()=>{var f=()=>{let t=document.querySelector(".connect-trigger"),e=document.querySelector(".footer-connect-wrapper"),i=t?.querySelector(".connect-icon"),l=document.querySelector(".footer-main-wrapper");if(!t||!e){console.warn("Connect trigger or wrapper not found");return}let o=!1;e.style.opacity="0",e.style.display="none",e.style.transition="opacity 0.4s ease-out",i&&(i.style.transition="transform 0.3s ease-out");let d=()=>{e.style.display="flex",e.offsetHeight,e.style.opacity="1",i&&(i.style.transform="rotate(45deg)"),requestAnimationFrame(()=>{let c=e.getBoundingClientRect().top+window.pageYOffset-20;window.scrollTo({top:c,behavior:"smooth"})}),o=!0},p=()=>{e.style.opacity="0",i&&(i.style.transform="rotate(0deg)");let r=(l?l.getBoundingClientRect():t.getBoundingClientRect()).bottom+window.pageYOffset,c=window.innerHeight,s=r-c;window.scrollTo({top:Math.max(0,s),behavior:"smooth"}),setTimeout(()=>{e.style.display="none"},400),o=!1};t.addEventListener("click",a=>{a.preventDefault(),o?p():d()})};var S=".collection-list-wrapper.gridghost",w=".collection-list-wrapper.w-dyn-list .product-list",g=`
  /* Anchor the ghost grid to the collection so it is clipped to the real grid's height */
  .collection {
    position: relative;
  }
  .collection-list-wrapper.gridghost {
    top: 0;
    left: 0;
    pointer-events: none;
  }
`,C=t=>{let e=getComputedStyle(t).gridTemplateColumns.trim();return!e||e==="none"?1:Math.max(1,e.split(/\s+/).length)},b=t=>Array.from(t.children).filter(e=>getComputedStyle(e).display!=="none").length,T=(t,e)=>{let i=t.querySelector(".product-list");if(!i)return;let l=i.querySelector(".product-item"),o=l?l.cloneNode(!1):Object.assign(document.createElement("div"),{className:"product-container-2 product-item"});o.classList.remove("extra"),o.removeAttribute("id");let d=-1,p=()=>{let c=b(e),s=C(e),n=Math.ceil(c/s)*s;if(n===d)return;d=n;let u=document.createDocumentFragment();for(let m=0;m<n;m+=1)u.appendChild(o.cloneNode(!1));i.replaceChildren(u)},a=0,r=()=>{a||(a=requestAnimationFrame(()=>{a=0,p()}))};p(),new ResizeObserver(r).observe(e),new MutationObserver(r).observe(e,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["style","class"]})},y=()=>{document.querySelectorAll(S).forEach(t=>{let e=t.parentElement?.querySelector(w);e&&T(t,e)})};var E=document.createElement("style");E.textContent=`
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
${g}`;document.head.appendChild(E);function v(){let t=document.querySelectorAll(".product-image-thumbnail");t.length&&t.forEach((e,i)=>{setTimeout(()=>{e.classList.add("fade-in")},i*50)})}function L(){let t=document.querySelector(".splide.product-images");t&&setTimeout(()=>{t.classList.add("images-loaded")},150)}function h(t,e,i=!1){let l=document.querySelectorAll(t);l.length&&l.forEach((o,d)=>{let p=`${t.replace(/\./g,"")}-${d}`;if(o.setAttribute("id",p),!o.querySelector(".splide__track")){console.error(`Splide track element missing for ${t}. Creating it.`);let n=document.createElement("div");for(n.className="splide__track";o.firstChild;)n.appendChild(o.firstChild);o.appendChild(n)}let r=o.querySelector(".splide__track"),c=r?.querySelector(".splide__list");if(r&&!c){console.error(`Splide list element missing for ${t}. Creating it.`);let n=document.createElement("div");for(n.className="splide__list";r.firstChild;)n.appendChild(r.firstChild);r.appendChild(n)}let s=new window.Splide(o,{...e});s.on("mounted",()=>{if(t===".splide.related-products"){requestAnimationFrame(()=>{o.classList.add("is-visible")});return}if(t===".splide.product-images"&&setTimeout(()=>{L()},100),s.Components&&s.Components.Elements){let{slides:n}=s.Components.Elements;n.forEach((u,m)=>{u.addEventListener("click",()=>{s.go(m)})})}}),i&&window.splide?.Extensions?s.mount(window.splide.Extensions):s.mount()})}document.addEventListener("DOMContentLoaded",()=>{f(),y(),setTimeout(()=>{v()},400),[{selector:".splide.product-images",options:{type:"slide",autoWidth:!0,gap:"0px",arrows:!1,pagination:!1,drag:"free",focus:"left",snap:!0},useAutoScroll:!1}].forEach(e=>{h(e.selector,e.options,e.useAutoScroll)}),setTimeout(()=>{h(".splide.related-products",{type:"slide",autoWidth:!0,gap:"0px",arrows:!1,pagination:!1,drag:"free",focus:"left",snap:!0},!1)},500)});})();
