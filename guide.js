const guideEscape=value=>String(value??"").replace(/[&<>'"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]));
const asset=name=>`assets/ppt/${name}`;
const mediaSrc=name=>/^(assets|listing-video)/.test(name)?name:asset(name);

function renderSelection(){const data=window.GUIDE_CONTENT.selection;const categories=document.getElementById("categoryCards");if(categories)categories.innerHTML=data.categories.map(item=>`<article class="visual-category"><div class="visual-pair">${item.images.map((image,index)=>`<img src="${asset(image)}" alt="${guideEscape(item.name)}商品示例${index+1}" loading="lazy">`).join("")}</div><div class="visual-copy"><div class="visual-meta"><span>${guideEscape(item.name)}</span><b>${guideEscape(item.range)}</b></div><h3>${guideEscape(item.tag)}</h3><p>${guideEscape(item.summary)}</p><ul>${item.points.map(point=>`<li>${guideEscape(point)}</li>`).join("")}</ul></div></article>`).join("");const premium=document.getElementById("selectionPremium");if(premium)premium.innerHTML=data.premium.map(item=>`<article class="premium-visual"><img src="${asset(item.image)}" alt="${guideEscape(item.title)}示例" loading="lazy"><div><span>高价品判断</span><h3>${guideEscape(item.title)}</h3><p>${guideEscape(item.answer)}</p><ul>${item.check.map(point=>`<li>${guideEscape(point)}</li>`).join("")}</ul></div></article>`).join("");}

const galleryFor=item=>{
  if(item.videos&&item.videos.length){
    return `<div class="video-gallery">${item.videos.map((video,index)=>{
      const mark=video.verdict==="do"?'<span class="case-badge do">✓ 照着做</span>':video.verdict==="dont"?'<span class="case-badge dont">× 不要这样</span>':'';
      return `<figure class="video-card verdict-${video.verdict||"plain"}"><video controls playsinline preload="metadata" poster="${mediaSrc(video.poster||"assets/video/poster1.jpg")}" aria-label="${guideEscape(item.title)}案例视频${index+1}"><source src="${mediaSrc(video.src)}" type="video/mp4"></video>${mark}<figcaption>视频 ${index+1}</figcaption></figure>`;
    }).join("")}</div>`;
  }
  return `<div class="listing-gallery">${item.images.map((image,index)=>{const src=typeof image==="string"?image:image.src;const verdict=typeof image==="string"?"":image.verdict;const mark=verdict==="do"?'<span class="case-badge do">✓ 照着做</span>':verdict==="dont"?'<span class="case-badge dont">× 不要这样</span>':'';return `<button type="button" class="zoomable${verdict?' verdict-'+verdict:''}" data-zoom="${asset(src)}" aria-label="放大查看案例 ${index+1}"><img src="${asset(src)}" alt="${guideEscape(item.title)}案例${index+1}" loading="lazy">${mark}<span class="image-hint">点击查看完整案例</span></button>`;}).join("")}</div>`;
};

function renderListing(){const data=window.GUIDE_CONTENT.listing;const steps=document.getElementById("listingSteps");if(steps)steps.innerHTML=data.steps.map(item=>`<article class="listing-step"><header><span>${item.num}</span><div><h2>${guideEscape(item.title)}</h2><p>${guideEscape(item.why)}</p></div></header>${galleryFor(item)}<div class="do-dont"><div class="do"><b>✓ 照着做</b><p>${guideEscape(item.good)}</p></div><div class="dont"><b>× 不要这样</b><p>${guideEscape(item.bad)}</p></div></div></article>`).join("");const premium=document.getElementById("listingPremium");if(premium)premium.innerHTML=data.premium.map(item=>`<article class="premium-listing-card"><button class="zoomable" type="button" data-zoom="${asset(item.image)}" aria-label="放大查看${guideEscape(item.title)}"><img src="${asset(item.image)}" alt="${guideEscape(item.title)}示例" loading="lazy"><span class="image-hint">点击查看完整案例</span></button><div><span>${guideEscape(item.title)}</span><h3>${guideEscape(item.headline)}</h3><code>${guideEscape(item.formula)}</code></div></article>`).join("");}

function initGuideZoom(){
  const modal=document.getElementById("guideModal"),image=document.getElementById("guideModalImage");
  if(!modal||!image)return;
  let lastFocus=null;
  modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.setAttribute("aria-label","完整图片案例");
  const close=()=>{modal.hidden=true;lastFocus?.focus();};
  document.addEventListener("click",event=>{
    const button=event.target.closest("[data-zoom]");
    if(button){lastFocus=button;image.src=button.dataset.zoom;modal.hidden=false;modal.querySelector("button").focus();}
    if(event.target===modal||event.target.closest("[data-close-guide]"))close();
  });
  document.addEventListener("keydown",event=>{if(modal.hidden)return;if(event.key==="Escape")close();if(event.key==="Tab"){event.preventDefault();modal.querySelector("button").focus();}});
}
document.addEventListener("DOMContentLoaded",()=>{renderSelection();renderListing();initGuideZoom();});
