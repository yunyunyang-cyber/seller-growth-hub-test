const detailState={item:null,selected:0,lastFocus:null};
const detail$=id=>document.getElementById(id);
const {escape:detailEscape,money:detailMoney}=Catalog;
function detailToast(message){detail$('toast').textContent=message;detail$('toast').classList.add('show');clearTimeout(detailToast.timer);detailToast.timer=setTimeout(()=>detail$('toast').classList.remove('show'),1800);}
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
  detail$('selectedModel').textContent=model.modelId||'未提供';
  detail$('selectedMatch').textContent=model.match||'以机会要求为准';
  detail$('selectedDate').textContent=model.date||'未提供';
  const original=detail$('originalProduct');original.href=model.link||'#';original.hidden=!model.link;
  detail$('similarOffer').hidden = model.match !== '优先寻100%同款';
  const hasPrice = Number.isFinite(model.similarPrice) && model.similarPrice > 0;
  detail$('similarPriceLine').hidden = !hasPrice;
  detail$('similarPrice').textContent = hasPrice ? detailMoney(model.similarPrice) : '';
  document.querySelectorAll('[data-model]').forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===index));});
}
function recommendations(item, related, back) {
  const cards = related.map(candidate => {
    const href = `product.html?item=${encodeURIComponent(candidate.key)}&return=${encodeURIComponent(back)}`;
    return `<a class="related-card" href="${detailEscape(href)}"><img src="${detailEscape(candidate.itemImgUrl)}" alt="" loading="lazy"><span>${detailEscape(candidate.title)}</span><strong>${Catalog.priceRange(candidate)}</strong></a>`;
  }).join("");
  const pool = cards ? `<section class="detail-recommendations" aria-labelledby="relatedTitle"><h2 id="relatedTitle">查看更多同款热销</h2><div class="related-grid">${cards}</div></section>` : "";
  const supplier = item.supplierUrl ? `<section class="detail-recommendations supplier-reference"><a href="${detailEscape(item.supplierUrl)}" target="_blank" rel="noopener noreferrer">没有寻品灵感？查看 1688 相似款</a><p>仅供找款参考，提报请以本页同款要求为准。</p></section>` : "";
  return pool + supplier;
}
function renderDetail(item, items){
  const related = Catalog.relatedItems(item, items);
  document.title=`${item.title} · 商品机会`;
  detail$('productDetail').innerHTML=`<div class="product-detail-layout">
    <section class="detail-gallery" aria-label="商品图片"><div class="detail-image-button detail-static-image"><img id="mainProductImage" alt="商品图片"></div><a id="originalProduct" class="detail-original" target="_blank" rel="noopener noreferrer">查看热销原品</a><div class="detail-item-id">Item ID：${detailEscape(item.itemId||'未提供')}</div></section>
    <section class="detail-info"><span class="source-pill dark">Shopee 前台热销商品</span><p class="detail-brand">${detailEscape(item.brands.join(' / ')||'无品牌')}</p><h1>${detailEscape(item.title)}</h1><p class="detail-category">${detailEscape([item.l2,item.l3,item.l4].filter(Boolean).join(' / '))}</p>
      <div class="detail-price-range"><span>商品目标参考价</span><strong>${Catalog.priceRange(item)}</strong><small>不同规格价格不同，请选择规格查看对应目标价</small></div>
      <div class="detail-variant-heading"><h2>全部 ${item.models.length} 个规格</h2><span>色号 / 容量 / 套装</span></div>
      <p class="detail-help">选择下方规格，查看对应色号图片、目标价和邀请 ID。左侧展示商品主图。</p>
      <div class="model-picker" role="group" aria-label="全部商品规格">${item.models.map((model,index)=>`<button class="model-option" type="button" data-model="${index}" aria-pressed="false"><img src="${detailEscape(Catalog.modelImage(model,item))}" alt="" loading="lazy"><span><b>${detailEscape(model.variant||'默认规格')}</b><strong>${detailMoney(model.price)}</strong></span></button>`).join('')}</div>
      <section class="selected-model" aria-live="polite" aria-label="已选规格详情"><div class="selected-model-head"><span>当前规格</span><strong id="selectedPrice"></strong></div><div class="selected-model-preview"><img id="selectedModelImage" alt="当前规格图片"><h3 id="selectedVariant"></h3></div><dl><div><dt>同款要求</dt><dd id="selectedMatch"></dd></div><div><dt>Model ID</dt><dd id="selectedModel"></dd></div><div><dt>更新时间</dt><dd id="selectedDate"></dd></div></dl><div id="similarOffer" class="similar-offer" hidden><p id="similarPriceLine">相似款参考价 <strong id="similarPrice"></strong></p><p>相似款名额有限，价优品优者得。</p></div><div class="selected-invite"><span>邀请 ID</span><b id="selectedInvite"></b></div><div class="detail-actions"><button id="copyCurrent" type="button" class="button button-primary">复制此规格邀请 ID</button></div></section>
      <div class="detail-all-actions"><button id="copyAll" class="button button-outline" type="button">复制此商品全部邀请 ID（${item.inviteIds.length}）</button></div><p class="detail-price-notice">目标价为商品提报参考，最终核价以平台审核为准。同一邀请 ID 可对应多个规格，请按实际可售规格提报。</p>
    </section></div>${recommendations(item, related, detail$('backToPool').getAttribute('href'))}<section class="how-to-report detail-report"><div><span class="section-kicker">准备好商品后</span><h2>进入 SCS 完成报名</h2></div><ol><li><b>01</b><span><strong>核对商品规格</strong>确认同款要求与目标参考价</span></li><li><b>02</b><span><strong>复制邀请 ID</strong>选择可承接的规格</span></li><li><b>03</b><span><strong>进入 SCS 报名</strong>商品管理 → 机会商品 → 输入 ID</span></li></ol></section>`;
  detail$('productDetail').hidden=false;detail$('detailState').hidden=true;
  selectModel(0);
  detail$('productDetail').addEventListener('click',event=>{const button=event.target.closest('[data-model]');if(button)selectModel(Number(button.dataset.model));});
  detail$('copyCurrent').addEventListener('click',()=>copyDetail([item.models[detailState.selected].inviteId]));
  detail$('copyAll').addEventListener('click',()=>copyDetail(item.inviteIds));
}
async function initDetail(){
  const params=new URLSearchParams(location.search),key=params.get('item'),back=params.get('return');
  if(back&&/^index\.html(?:[?#]|$)/.test(back))detail$('backToPool').href=back;
  try{const {items}=await Catalog.load();const item=items.find(item=>item.key===key);if(!item){detail$('detailState').textContent='此商品已下线或链接无效，请返回机会池查看最新商品。';return;}detailState.item=item;renderDetail(item, items);}catch(error){detail$('detailState').textContent='商品读取失败，请刷新重试或返回机会池。';console.error(error);}
}
document.addEventListener('DOMContentLoaded',initDetail);
