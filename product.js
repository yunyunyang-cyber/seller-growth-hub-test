const detailState={item:null,selected:0,lastFocus:null};
const detail$=id=>document.getElementById(id);
const {escape:detailEscape,money:detailMoney}=Catalog;
function detailToast(message){detail$('toast').textContent=message;detail$('toast').classList.add('show');clearTimeout(detailToast.timer);detailToast.timer=setTimeout(()=>detail$('toast').classList.remove('show'),1800);}
function modelBlocked(model){return Number.isFinite(model.quota)&&model.quota<=0;}
function modelQuotaTag(model){if(!Number.isFinite(model.quota))return '';if(model.quota<=0)return '<em class="mo-quota full">名额已满</em>';if(model.quota===1)return '<em class="mo-quota tight">仅剩 1 个名额</em>';return '';}
function availableIds(item){return [...new Set(item.models.filter(model=>!modelBlocked(model)).map(model=>model.inviteId).filter(Boolean))];}
async function copyDetail(ids){try{await Catalog.copy(ids.join('\n'));detailToast(`已复制 ${ids.length} 个邀请 ID`);}catch{detailToast('复制失败，请选中邀请 ID 手动复制');}}
function selectModel(index){
  detailState.selected=index;const model=detailState.item.models[index];
  detail$('mainProductImage').src=Catalog.itemImage(detailState.item);
  detail$('mainProductImage').alt=`${detailState.item.title} · 商品图片`;
  detail$('selectedModelImage').src=Catalog.modelImage(model,detailState.item);
  detail$('selectedModelImage').alt=model.variant||'当前规格图片';
  detail$('selectedVariant').textContent=model.variant||'默认规格';
  detail$('selectedPrice').textContent=detailMoney(model.price);
  detail$('selectedInvite').textContent=model.inviteId;
  detail$('selectedInviteModel').textContent=model.inviteModelId||'未提供';
  detail$('selectedModel').textContent=model.modelId||'未提供';
  detail$('selectedMatch').textContent=model.match||'以机会要求为准';
  const original=detail$('originalProduct');original.href=model.link||'#';original.hidden=!model.link;
  detail$('similarOffer').hidden = model.match !== '优先寻100%同款';
  const hasPrice = Number.isFinite(model.similarPrice) && model.similarPrice > 0;
  detail$('similarPriceLine').hidden = !hasPrice;
  detail$('similarPrice').textContent = hasPrice ? detailMoney(model.similarPrice) : '';
  const supplierLink = detail$('sourceLink'), sourceBar = detail$('sourceLinkBar'), supplierUrl = model.supplierUrl || detailState.item.supplierUrl;
  if (supplierUrl) supplierLink.href = supplierUrl;
  sourceBar.hidden = !supplierUrl;
  document.querySelectorAll('[data-model]').forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===index));});
  const blocked=modelBlocked(model);
  ['copyInvite','copyModel'].forEach(id=>{const button=detail$(id);button.disabled=blocked;button.textContent=blocked?'名额已满':'复制';});
}
function recommendations(item, related, back) {
  if (!related.length) return "";
  const cards = related.map(entry => {
    const candidate = entry.item;
    const href = `product.html?item=${encodeURIComponent(candidate.key)}&return=${encodeURIComponent(back)}`;
    return `<a class="related-card" href="${detailEscape(href)}"><img src="${detailEscape(Catalog.itemImage(candidate))}" alt="" loading="lazy"><span>${detailEscape(candidate.brands.join(' / ') || '无品牌')}</span><span class="related-title">${detailEscape(candidate.title)}</span><strong>${Catalog.priceRange(candidate)}</strong></a>`;
  }).join("");
  const ids = related.reduce((sum, entry) => sum + entry.item.inviteIds.length, 0);
  return `<section class="detail-recommendations" aria-labelledby="relatedTitle"><div class="rec-head"><h2 id="relatedTitle">查看更多相似款热销机会品</h2><button class="button button-outline rec-copy" id="copyGroup" type="button">复制这一组同款的邀请 ID（${ids}）</button></div><div class="related-grid">${cards}</div></section>`;
}
function copyGroupIds() {
  const ids = (detailState.related || []).flatMap(entry => entry.item.inviteIds);
  if (ids.length) copyDetail(ids);
}
function relatedByImage(item, items, index) {
  const pool = new Map(items.map(candidate => [candidate.key, candidate]));
  const entries = ((index && index.items) ? index.items[item.key] : []) || [];
  const picked = entries.map(entry => {
    const key = typeof entry === 'string' ? entry : entry.k;
    const score = typeof entry === 'string' ? 0 : Number(entry.s) || 0;
    const candidate = pool.get(key);
    return candidate && candidate.key !== item.key ? { item: candidate, score } : null;
  }).filter(Boolean);
  if (picked.length) return picked.slice(0, 8);
  return Catalog.sameImageCandidates(item, items).map(candidate => ({ item: candidate, score: 1 })).slice(0, 8);
}
function renderDetail(item, items, index){
  detailState.related = relatedByImage(item, items, index);
  document.title=`${item.title} · 商品机会`;
  detail$('productDetail').innerHTML=`<div class="product-detail-layout">
    <section class="detail-gallery" aria-label="商品图片"><div class="detail-image-button detail-static-image"><img id="mainProductImage" alt="商品图片"></div><a id="originalProduct" class="detail-original" target="_blank" rel="noopener noreferrer">查看热销原品</a><div class="detail-item-id">Item ID：${detailEscape(item.itemId||'未提供')}</div></section>
    <section class="detail-info"><span class="source-pill dark">Shopee 前台热销商品</span><p class="detail-brand">${detailEscape(item.brands.join(' / ')||'无品牌')}</p><h1>${detailEscape(item.title)}</h1><p class="detail-category">${detailEscape([item.l2,item.l3,item.l4].filter(Boolean).join(' / '))}</p>
      <div class="detail-price-range"><span>商品目标参考价</span><strong>${Catalog.priceRange(item)}</strong><small>不同规格价格不同，请选择规格查看对应目标价</small></div>
      <div class="detail-variant-heading"><h2>全部 ${item.models.length} 个规格</h2><span>色号 / 容量 / 套装</span></div>
      <p class="detail-help">选择下方规格，查看对应色号图片、目标价和邀请 ID。左侧展示商品主图。</p>
      <div class="model-picker" role="group" aria-label="全部商品规格">${item.models.map((model,index)=>`<button class="model-option${modelBlocked(model)?' is-full':''}" type="button" data-model="${index}" aria-pressed="false"><img src="${detailEscape(Catalog.modelImage(model,item))}" alt="" loading="lazy"><span><b>${detailEscape(model.variant||'默认规格')}</b><strong>${detailMoney(model.price)}</strong>${modelQuotaTag(model)}</span></button>`).join('')}</div>
      <section class="selected-model" aria-live="polite" aria-label="已选规格详情"><div class="selected-model-head"><span>当前规格</span><strong id="selectedPrice"></strong></div><div class="selected-model-preview"><img id="selectedModelImage" alt="当前规格图片"><h3 id="selectedVariant"></h3></div><dl><div><dt>同款要求</dt><dd id="selectedMatch"></dd></div><div><dt>Model ID</dt><dd id="selectedModel"></dd></div></dl><div id="similarOffer" class="similar-offer" hidden><p class="similar-offer-lead">实在没有品牌货源？相似款也有机会</p><p id="similarPriceLine">相似款参考价 <strong id="similarPrice"></strong></p><p>相似款名额有限，价优品优者得。提报相似款前请咨询买手。</p></div></section>
      <div class="invite-panel"><div class="invite-row"><span>邀请 ID</span><b id="selectedInvite"></b><button class="copy-inline" id="copyInvite" type="button">复制</button></div><div class="invite-row"><span>邀请规格 ID</span><b id="selectedInviteModel"></b><button class="copy-inline" id="copyModel" type="button">复制</button></div><div class="source-link-bar" id="sourceLinkBar" hidden><a id="sourceLink" target="_blank" rel="noopener noreferrer">1688 找相似货源 →</a></div></div>
      <p class="detail-price-notice">目标价为商品提报参考，最终核价以平台审核为准。同一邀请 ID 可对应多个规格，请按实际可售规格提报。</p>
    </section></div>${recommendations(item, detailState.related, detail$('backToPool').getAttribute('href'))}<section class="how-to-report detail-report"><div><span class="section-kicker">准备好商品后</span><h2><a class="scs-link" href="https://seller.scs.shopee.cn/login" target="_blank" rel="noopener noreferrer">进入 SCS 完成报名</a></h2></div><ol><li><b>01</b><span><strong>核对商品规格</strong>确认同款要求与目标参考价</span></li><li><b>02</b><span><strong>复制邀请 ID</strong>选择可承接的规格</span></li><li><b>03</b><span><strong><a class="scs-link" href="https://seller.scs.shopee.cn/login" target="_blank" rel="noopener noreferrer">进入 SCS 报名</a></strong>商品管理 → 机会商品 → 输入 ID</span></li></ol></section>`;
  detail$('productDetail').hidden=false;detail$('detailState').hidden=true;
  const firstOpen=item.models.findIndex(model=>!modelBlocked(model));selectModel(firstOpen>=0?firstOpen:0);
  detail$('productDetail').addEventListener('click',event=>{const button=event.target.closest('[data-model]');if(button)selectModel(Number(button.dataset.model));});
  detail$('copyInvite').addEventListener('click',async()=>{const model=detailState.item.models[detailState.selected];if(modelBlocked(model))return detailToast('该规格名额已满，暂不可提报');const id=model.inviteId;if(!id)return detailToast('该规格暂无邀请 ID');try{await Catalog.copy(id);detailToast('已复制邀请 ID');}catch{detailToast('复制失败，请手动复制');}});
  detail$('copyModel').addEventListener('click',async()=>{const model=detailState.item.models[detailState.selected];if(modelBlocked(model))return detailToast('该规格名额已满，暂不可提报');const id=model.inviteModelId;if(!id)return detailToast('该规格暂无邀请规格 ID');try{await Catalog.copy(id);detailToast('已复制邀请规格 ID');}catch{detailToast('复制失败，请手动复制');}});
  const copyGroup = detail$('copyGroup');
  if (copyGroup) copyGroup.addEventListener('click', copyGroupIds);
}
let similarIndexCache = null;
async function loadSimilarIndex() {
  if (similarIndexCache) return similarIndexCache;
  try {
    const response = await fetch('similar.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    similarIndexCache = await response.json();
  } catch { similarIndexCache = { items: {} }; }
  return similarIndexCache;
}
async function initDetail(){
  const params=new URLSearchParams(location.search),key=params.get('item'),back=params.get('return');
  if(back&&/^index\.html(?:[?#]|$)/.test(back))detail$('backToPool').href=back;
  try{const {items}=await Catalog.load();const raw=Catalog.cleanId(key);const item=items.find(item=>item.key===raw)||items.find(item=>item.inviteIds.includes(raw))||items.find(item=>item.models.some(model=>Catalog.cleanId(model.modelId)===raw));if(!item){detail$('detailState').textContent='此商品已下线或链接无效，请返回机会池查看最新商品。';return;}detailState.item=item;const index=await loadSimilarIndex();renderDetail(item, items, index);}catch(error){detail$('detailState').textContent='商品读取失败，请刷新重试或返回机会池。';console.error(error);}
}
document.addEventListener('DOMContentLoaded',initDetail);
