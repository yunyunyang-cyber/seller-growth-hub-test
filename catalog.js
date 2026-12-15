/* 保留原有 17 列，末尾可追加 brand、itemImgUrl；imgUrl 保留作规格图片。 */
(function(root){
  const cleanId=value=>String(value||'').replace(/^['+]+/,'').replace(/["=\t]/g,'').trim();
  const escape=value=>String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const safeUrl=value=>{try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:'';}catch{return '';}};
  const unique=values=>[...new Set(values.filter(Boolean))];
  function parseCsv(text){const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const char=text[i];if(char==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(char===','&&!quoted){row.push(cell);cell='';}else if((char==='\n'||char==='\r')&&!quoted){if(char==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell='';}else cell+=char;}row.push(cell);if(row.some(Boolean))rows.push(row);return rows;}
  function itemKey(row){if(row.itemId)return row.itemId;const id=row.link.match(/\/product\/\d+\/(\d+)/)?.[1]||row.link.match(/-i\.\d+\.(\d+)/)?.[1];return id||(row.link?`link:${row.link}`:`invite:${row.inviteId}`);}
  function readData(text){
    const matrix=parseCsv(text),headers=(matrix.shift()||[]).map(x=>x.replace(/^\uFEFF/,'').trim().toLowerCase());
    const brandColumn=headers.findIndex(x=>['brand','品牌','品牌名称','brand_name'].includes(x));
    const sourceTypeColumn = headers.indexOf('source_type_new');
    const similarPriceColumn = headers.indexOf('similarprice');
    const itemImageColumn=headers.findIndex(x=>['itemimgurl','item_image','itemimage','item_image_url','item图','商品主图'].includes(x));
    const inviteModelColumn=headers.findIndex(x=>['邀请model id','邀请modelid','邀请商品规格id','invitemodelid','invite_model_id'].includes(x));
    const developableColumn=headers.findIndex(x=>['是否可开发','developable','is_developable'].includes(x));const aspColumn=headers.findIndex(x=>['asp_tag','asp_tag_by_l1','asp tag'].includes(x));
    const quotaColumn=headers.findIndex(x=>['累计quota','累计quota情况','quota','累计配额'].includes(x));
    const rows=matrix.map((arr,index)=>{const row={title:arr[0]||'',variant:arr[1]||'',price:Number.parseFloat(arr[2]),imgUrl:safeUrl(arr[3]),link:safeUrl(arr[4]),l2:arr[5]||'',l3:arr[6]||'',inviteId:cleanId(arr[7]),modelId:cleanId(arr[8]),inviteModelId:inviteModelColumn>=0?cleanId(arr[inviteModelColumn]):'',developable:developableColumn>=0?(arr[developableColumn]||'').trim().toUpperCase():'',aspTag:aspColumn>=0?(arr[aspColumn]||'').trim():'',date:arr[11]||'',itemId:cleanId(arr[12]),match:arr[14]||'',l4:arr[16]||'',brand: (arr[brandColumn] || '').trim() || '无品牌', sourceType: (arr[sourceTypeColumn] || '').trim().toUpperCase(), supplierUrl: safeUrl(arr[9]), similarPrice: Number(arr[similarPriceColumn]),itemImgUrl:itemImageColumn>=0?safeUrl(arr[itemImageColumn]):'',quota:(()=>{if(quotaColumn<0)return null;const raw=(arr[quotaColumn]||'').trim();const num=Number.parseFloat(raw);return Number.isFinite(num)?num:null;})(),index};row.key=itemKey(row);return row;}).filter(row=>row.title&&row.inviteId&&Number.isFinite(row.price)&&row.price>0);
    const grouped=new Map();rows.forEach(row=>{if(!grouped.has(row.key))grouped.set(row.key,[]);grouped.get(row.key).push(row);});
    const items=[...grouped].map(([key,models])=>{const top = models.some(model => model.sourceType === 'A'); const seen=new Set();models=models.filter(row=>{const id=JSON.stringify([row.modelId||row.variant,row.inviteId,row.price]);if(seen.has(id))return false;seen.add(id);return true;});return {...models[0],key,models,top,developable:models.some(x=>x.developable==='Y'),highValue:models.some(x=>x.aspTag.includes('高价品')),quotaFull:models.filter(x=>Number.isFinite(x.quota)&&x.quota<=0).length,quotaAvail:models.filter(x=>!Number.isFinite(x.quota)||x.quota>0).length,quotaTight:models.some(x=>Number.isFinite(x.quota)&&x.quota===1),quotaState:(models.filter(x=>!Number.isFinite(x.quota)||x.quota>0).length?(models.some(x=>Number.isFinite(x.quota)&&x.quota===1)?'tight':'ok'):'full'),aspTags:unique(models.map(x=>x.aspTag).filter(Boolean)),supplierUrl:models.find(model=>model.supplierUrl)?.supplierUrl||'',itemImgUrl:models.find(model=>model.itemImgUrl)?.itemImgUrl||'',brands:unique(models.map(x=>x.brand)),matches:unique(models.map(x=>x.match)),inviteIds:unique(models.map(x=>x.inviteId)),minPrice:Math.min(...models.map(x=>x.price)),maxPrice:Math.max(...models.map(x=>x.price)),date:models.map(x=>x.date).sort((a,b)=>new Date(b)-new Date(a))[0]||''};});
    return {rows,items,hasMatch:rows.some(x=>x.match)};
  }
  function sameImageCandidates(item, items) {
    if (!item.itemImgUrl) return [];
    const imageKey = value => { try { return value ? new URL(value).pathname : ''; } catch { return ''; } };
    const key = imageKey(item.itemImgUrl);
    if (!key) return [];
    return items.filter(candidate => candidate.key !== item.key && imageKey(candidate.itemImgUrl) === key);
  }
  async function load(){const response=await fetch('data.csv',{cache:'no-store'});if(!response.ok)throw new Error(`HTTP ${response.status}`);return readData(await response.text());}
  const money=value=>`¥${value.toFixed(2).replace(/\.00$/,'')}`;
  const priceRange=item=>item.minPrice===item.maxPrice?money(item.minPrice):`${money(item.minPrice)}–${money(item.maxPrice)}`;
  const itemImage=item=>item.itemImgUrl||item.imgUrl||'';
  const modelImage=(model,item)=>model.imgUrl||itemImage(item);
  async function copy(text){try{await navigator.clipboard.writeText(text);}catch{const area=document.createElement('textarea');area.value=text;document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();if(!ok)throw new Error('copy failed');}}
  root.Catalog={cleanId,escape,safeUrl,parseCsv,readData,load,unique,money,priceRange,itemImage,modelImage,sameImageCandidates,copy};
})(typeof window==='undefined'?globalThis:window);
