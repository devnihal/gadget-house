(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const categories = window.CATEGORIES, products = window.PRODUCTS;
  const product = id => products.find(p => p.id === id);
  const money = amount => 'AED ' + amount.toLocaleString('en-US');
  const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const icon = name => `<svg aria-hidden="true" class="i"><use href="#${name}"/></svg>`;
  const picture = (name,alt='',extra='') => `<img src="assets/products/${name}.webp" alt="${escape(alt)}" ${extra} draggable="false">`;
  const external = 'target="_blank" rel="noopener noreferrer"';
  const wa = msg => 'https://wa.me/' + window.WHATSAPP_NUMBER.replace(/\D/g,'') + '?text=' + encodeURIComponent(msg);
  const chat = wa("Hi Gadget House! I'd like some help choosing a product. Are you available?");
  const qty = val => Math.min(9999, Math.max(1, parseInt(val,10) || 1));
  const keyFor = (id,i=0) => id + ':' + i;
  const variant = (p,i=0) => p.variants?.[i] || {image:p.id, gallery:p.gallery};
  const fullname = (p,i=0) => [p.brand,p.name,variant(p,i).name].filter(Boolean).join(' · ');
  const byKey = key => {
    const [id,i] = key.split(':');
    return {p:product(id),i:Number(i)};
  };
  const request = (p,i,wholesale,count) => {
    const title = fullname(p,i);
    if (wholesale) return wa("Hello Gadget House! I'd like a wholesale quote for " + title +
      (count ? "\nQuantity requested: " + count : '') +
      ".\nPlease share your minimum order, volume pricing, availability and UAE delivery options.");
    return wa("Hello Gadget House! I'd like to buy " + title + ".\nQuantity: " + (count || 1) +
      "\nListed unit price: " + money(p.price) + "\nPlease confirm availability, total and delivery options in the UAE.");
  };
  const buyLinks = (p,i,detail=false,quantity) => `<div class="buy-links${detail?' full':''}">
    <a class="btn primary" data-retail href="${request(p,i,false,quantity)}" ${external}
      aria-label="Buy ${escape(fullname(p,i))} on WhatsApp">${icon('wa')}${detail?'Buy on WhatsApp':'Buy now'}</a>
    <a class="btn outline" data-bulk href="${request(p,i,true,quantity)}" ${external}
      aria-label="Request a wholesale quote for ${escape(fullname(p,i))} on WhatsApp">${icon('wa')}${detail?'Wholesale enquiry':'Wholesale'}</a>
  </div>`;

  const panel = $('#panel'), box = $('#search-box'), query = $('#query'), suggestions = $('#suggest');
  const blank = () => ({category:'',brands:[],max:null,q:''});
  let state=blank(),slide=0,selected,inTrade=false,compact=false;
  const choices={};
  const storeKeys={saved:'gh-saved-v2',order:'gh-bulk-v2',last:'gh-previous-v2'};
  const loadList=name=>{
    const list={};
    try{
      const stored=JSON.parse(localStorage.getItem(storeKeys[name])||'{}');
      for(const [k,n] of Object.entries(stored)){
        const {p,i}=byKey(k);
        if(p&&k===keyFor(p.id,i)&&(i===0||p.variants?.[i]))list[k]=qty(n);
      }
    }catch{}
    return list;
  };
  const persist=(name,data)=>{try{localStorage.setItem(storeKeys[name],JSON.stringify(data))}catch{}};
  let saved=loadList('saved'),order=loadList('order'),previous=loadList('last');
  const savedIcon = (p,i) => `<button class="heart icon-btn" data-action="save" data-key="${keyFor(p.id,i)}" aria-label="Save ${escape(fullname(p,i))}" aria-pressed="${!!saved[keyFor(p.id,i)]}">${icon('heart')}</button>`;
  function syncSaved(){
    persist('saved',saved);
    const count = Object.keys(saved).length;
    $('#counter').hidden = !count;
    $('#counter').textContent = count;
    $$('[data-action=save]').forEach(el=>el.setAttribute('aria-pressed',!!saved[el.dataset.key]));
  }
  let timer;
  function toast(text) {
    const t = $('#toast');
    t.textContent=text;
    t.classList.add('show');
    clearTimeout(timer);
    timer=setTimeout(()=>t.classList.remove('show'),2000);
  }
  function chooseSaved(k) {
    if(saved[k]) { delete saved[k]; if(!panel.open) toast('Removed from saved products'); }
    else {
      saved[k] = selected && selected.p.id===byKey(k).p.id ? selected.count : 1;
      if(!panel.open) toast('Added to saved products');
    }
    syncSaved();
  }

  // Each finish uses an actual controller photograph. Reuse the same design
  // across finishes by shifting only the hue of the fabric behind the product.
  const controller = product('dualsense');
  const heroFinishes = [
    {variant:3, image:'volcanic', tone:'red'},
    {variant:2, image:'cobalt', tone:'blue'},
    {variant:1, image:'midnight', tone:'black'},
    {variant:0, image:'white', tone:'white'},
    {variant:4, image:'sterling', tone:'steel'}
  ];
  const showcase=$('.feature'),shot=$('.hero-shot');
  const colours=heroFinishes.map(({variant:i})=>variant(controller,i));
  $('#paints').innerHTML=colours.map((v,n)=>`<button aria-label="Preview ${v.name}" style="--paint:${v.hex}" data-index="${n}" data-action="paint" title="${v.name}"></button>`).join('');
  $('#hero-price').textContent=money(controller.price);
  function paint(n){
    slide=(n+heroFinishes.length)%heroFinishes.length;
    const finish=heroFinishes[slide],v=colours[slide];
    showcase.dataset.tone=finish.tone;
    $('#colour-name').textContent=v.name;
    shot.setAttribute('aria-label','View DualSense in '+v.name);
    shot.innerHTML=picture(finish.image,v.name+' DualSense wireless controller','fetchpriority="high"');
    $$('#paints button').forEach((el,i)=>el.setAttribute('aria-pressed',slide===i));
  }
  let swipe;
  showcase.addEventListener('touchstart',e=>{swipe=e.touches[0]},{passive:true});
  showcase.addEventListener('touchend',e=>{
    if(!swipe)return;
    const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
    if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.4)paint(slide+(dx<0?1:-1));
    swipe=null;
  },{passive:true});

  const categoryIcons=['game','console','plug','power','sound','mouse'];
  $('#category-row').innerHTML=`<button class="cat" data-cat="" data-action="all">${icon('tiles')}Shop all</button>`+
    categories.map((c,i)=>`<button data-action="category" data-cat="${c.name}" class="cat">${icon(categoryIcons[i])}${c.name}</button>`).join('');
  const clean = s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
  const terms = q => q.toLowerCase().replace(/[®™]/g,'').replace(/usb[- ]?c/g,'usbc').replace(/play\s+station/g,'playstation').replace(/x\s+box/g,'xbox').replace(/ps\s+5/g,'ps5').replace(/dual\s+sense/g,'dualsense').replace(/,/g,'').split(/\s+/).map(clean).filter(Boolean);
  function matches(p,q){
    if(!q)return true;
    const hay=terms([p.brand,p.name,p.category,p.tags,...p.specs,...p.specs.map(s=>s.replace(/[|&/]/g," ")),...(p.variants||[]).map(v=>v.name)].join(' '));
    const tokens=terms(q);
    return tokens.length && tokens.every(t=>{
      if(t==='car')return hay.includes('car')||hay.includes('cars');
      const singular=t.length>3 && t.endsWith('s')?t.slice(0,-1):t;
      return hay.some(w=>w.startsWith(singular));
    });
  }
  function initialVariant(p,q){
    const i=p.variants?.findIndex(v=>terms(v.name).some(t=>terms(q).includes(t)));
    return i>=0?i:(choices[p.id]||0);
  }
  const resultFor = s=>products.filter(p=>(!s.category || s.category===p.category) && (!s.brands.length || s.brands.includes(p.brand)) &&
    (s.max===null || p.price<=s.max) && matches(p,s.q));
  const swatches = (p,i,detail=false) => p.variants?`<div class="swatches">${p.variants.map((v,j)=>`<button aria-label="${escape(v.name)}" title="${escape(v.name)}" data-action="${detail?'finish':'swatch'}" data-key="${keyFor(p.id,j)}" style="--paint:${v.hex}" aria-pressed="${i===j}"></button>`).join('')}</div>`:'';
  function card(p) {
    const i=choices[p.id]||0,v=variant(p,i),k=keyFor(p.id,i);
    const added=p.variants?.filter((_,idx)=>order[keyFor(p.id,idx)]).length||0;
    const brandLine=`<span>${p.brand}</span>`+(v.name&&inTrade?`<span> · ${v.name}</span>`:'');
    return `<article class="product" id="card-${p.id}">
      <div class="photo">
        <button data-action="detail" data-key="${k}" aria-label="View ${escape(p.name)}">${picture(v.image,fullname(p,i),'loading="lazy"')}</button>
        ${inTrade?'':savedIcon(p,i)}
      </div>
      <div class="product-info">
        <div class="row brand"><div>${brandLine}</div>${swatches(p,i)}</div>
        <h3><button data-action="detail" data-key="${k}">${p.name}</button></h3>
        <div class="spec-line">${p.specs.join(' &nbsp;·&nbsp; ')}</div>
      </div>
      ${inTrade?`<div class="order-col">${stepper(k,order[k]||0,0,fullname(p,i))}<span class="variant-count">${added?added+(added===1?' colour selected':' colours selected'):''}</span></div>`:
      `<div class="price">${money(p.price)}</div>${buyLinks(p,i)}`}
    </article>`;
  }
  function catalogue() {
    const active=!!(state.q||state.category||state.brands.length||state.max!==null);
    const list=resultFor(state);
    const sort=$('#order').value;
    if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
    if(sort==='up'||sort==='down')list.sort((a,b)=>(a.price-b.price)*(sort==='up'?1:-1));
    const marked=$('#category-row .cat[aria-pressed=true]');
    $$('.cat').forEach(el=>el.setAttribute('aria-pressed',el.dataset.cat===state.category));
    const current=$('#category-row .cat[aria-pressed=true]');
    if(current && marked!==current) {
      const nav=$('#category-row');
      nav.scrollLeft=current.offsetLeft-(nav.clientWidth-current.offsetWidth)/2;
    }
    $('#shop-title').textContent=state.q?'Search results':state.category||'All products';
    $('#result-count').textContent=list.length;
    $('.campaigns').hidden=inTrade||active;
    $('#trade-heading').hidden=!inTrade;
    $('#quote-bar').hidden=!inTrade;
    document.body.classList.toggle('trade',inTrade);
    $('.trade-link').setAttribute('aria-pressed',inTrade);
    $('#grid').classList.toggle('compact',compact||inTrade);
    $('[data-action=grid-view]').setAttribute('aria-pressed',!compact);
    $('[data-action=list-view]').setAttribute('aria-pressed',compact);
    $('#applied').hidden=!active||(state.category&&!state.q&&!state.brands.length&&state.max===null);
    $('#applied').innerHTML=(state.q?`<span>“${escape(state.q)}”</span>`:'')+
      (state.brands.length?`<span>${state.brands.join(', ')}</span>`:'')+(state.max!==null?`<span>Up to ${money(state.max)}</span>`:'')+
      (state.q && state.category?`<span>${state.category}</span>`:'')+'<button class="link" data-action="all">Clear all</button>';
    const total=state.brands.length+Number(!!state.category)+Number(state.max!==null);
    $('#filter-count').textContent=total;$('#filter-count').hidden=!total;
    $('#grid').innerHTML=list.map(card).join('')||`<div class="empty">${icon('search')}<h3>No matches found</h3><p>Try a shorter search or remove some filters.</p><button class="btn primary" data-action="all">View all products</button></div>`;
    if(inTrade)syncOrder();
  }
  function goShop(){
    $('#shop-title').focus({preventScroll:true});
    if($('.campaigns').hidden)window.scrollTo({top:0});
    else $('#shop').scrollIntoView({block:'start'});
  }
  function browse(category='',q='') {
    closeDialog();closePops();
    state={...blank(),category,q};
    $('#order').value='default';
    if(q)for(const p of products)choices[p.id]=initialVariant(p,q);
    query.value=q;toggleClear();catalogue();goShop();
  }
  function closePops(){
    suggestions.hidden=true;box.classList.remove('expanded');
    query.value=state.q;toggleClear();
  }
  function toggleClear() {
    const button=$('[data-action=clear-search]');
    button.hidden=!query.value;
    $('kbd',box).hidden=!!query.value;
    button.setAttribute('aria-label',query.value?'Clear search':'Close search');
  }
  function suggest(){

    const q=query.value.trim(), list=products.filter(p=>matches(p,q));
    suggestions.hidden=false;toggleClear();
    suggestions.innerHTML=`<span class="caption">${q?'Matching products':'Popular products'}</span>` +
      list.slice(0,5).map(p=>{
        const i=initialVariant(p,q);
        return `<button type="button" class="hit" data-action="detail" data-key="${keyFor(p.id,i)}">
        ${picture(variant(p,i).image)}<span>${p.name}</span><b>${money(p.price)}</b></button>`;
      }).join('')+(list.length?`<button class="show-results link" type="submit">${list.length===1?'Show 1 result':'View all '+list.length+' results'}</button>`:
        '<p>No products found. Try “Xbox”, “charger” or “audio”.</p>');
  }
  query.addEventListener('focus',suggest);
  query.addEventListener('input',suggest);
  query.addEventListener('click',suggest);
  box.addEventListener('submit',e=>{e.preventDefault();browse('',query.value.trim())});
  document.addEventListener('focusin',e=>{
    if(!panel.open && !box.contains(e.target)&&!suggestions.hidden)closePops();
  });
  document.addEventListener('keydown',e=>{
    if(panel.open)return;
    if(e.key==='Escape'){document.activeElement.blur();closePops();}
    if(e.key==='/'&&e.target!==query&&!e.ctrlKey&&!e.metaKey){e.preventDefault();openSearch();}
    if(['ArrowDown','ArrowUp'].includes(e.key)&&!suggestions.hidden){
      const opts=[query,...$$('button',suggestions)];
      const pos=opts.indexOf(document.activeElement);
      if(pos>=0){e.preventDefault();opts[(pos+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length].focus();}
    }
  });
  function openSearch(){box.classList.add('expanded');query.focus();suggest();}
  function closeDialog(){
    if(panel.open)panel.close();
    document.documentElement.classList.remove('locked');
    selected=null;
  }
  function showDialog(type,html) {
    closePops();
    panel.className=type;
    panel.innerHTML=html;
    if(!panel.open)panel.showModal();
    document.documentElement.classList.add('locked');
    panel.scrollTop=0;
    $('#panel-title',panel)?.focus({preventScroll:true});
  }
  const closeBtn=`<button class="icon-btn close" data-action="dismiss" aria-label="Close">${icon('close')}</button>`;
  const dialogTop=title=>`<div class="panel-head row"><h2 id="panel-title" tabindex="-1">${title}</h2>${closeBtn}</div>`;
  panel.addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
  panel.addEventListener('click',e=>{
    if(e.target===panel){
      const r=panel.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();
    }
  });
  const stepper=(k,n,min=1,title='')=>`<div class="stepper" data-counter="${k}">
    <button data-action="less" aria-label="Decrease quantity ${escape(title)}" ${n<=min?'disabled':''}>${icon('minus')}</button>
    <input type="number" min="${min}" max="9999" step="1" inputmode="numeric" aria-label="Quantity ${escape(title)}" value="${n}">
    <button data-action="add" aria-label="Increase quantity ${escape(title)}" ${n>=9999?'disabled':''}>${icon('plus')}</button></div>`;
  function showProduct(key,change=false) {
    const {p,i}=byKey(key),v=variant(p,i);
    const count=inTrade?(order[key]||1):(change?selected.count:1);
    const pics=[v.image,...(v.gallery||[])];
    const oldScroll=panel.scrollTop;
    selected={p,i,count,chosen:change&&!inTrade?selected.chosen:count>1};
    if(p.variants && choices[p.id]!==i) {
      choices[p.id]=i;
      const tile=$("#card-"+p.id);
      if(tile)tile.outerHTML=card(p);
      if(inTrade)syncOrder();
    }
    showDialog('detail',`${closeBtn}
      <div class="visuals">
        <div class="main-shot">${picture(v.image,fullname(p,i))}</div>
        ${pics.length>1?`<div class="thumbs">${pics.map((img,index)=>`<button data-action="photo" data-img="${img}" aria-pressed="${!index}" aria-label="View photo ${index+1}">${picture(img)}</button>`).join('')}</div>`:''}
      </div>
      <div class="details">
        <div class="eyebrow">${p.brand} <span>·</span> ${p.category}</div>
        <h2 id="panel-title" tabindex="-1">${p.name}</h2>
        <div class="row detail-price"><b>${money(p.price)}</b>${savedIcon(p,i)}</div>
        <p>${p.description}</p>
        <div class="specs">${p.specs.map(s=>`<span>${s}</span>`).join('')}</div>
        ${v.name?`<div class="row colour"><div>Colour <strong>${v.name}</strong></div>${swatches(p,i,true)}</div>`:''}
        <div class="row quantity"><span>Quantity</span>${stepper('product',count)}</div>
        ${inTrade?`<button class="btn dark add-order" data-key="${key}" data-action="detail-order">${order[key]?'Update bulk quantity':'Add to bulk order'}</button>`:''}
        ${buyLinks(p,i,true,selected.chosen?count:undefined)}
        <p class="fine">Confirm stock, pricing and delivery on WhatsApp.</p>
      </div>`);
    if(change) {
      panel.scrollTop=oldScroll;
      $('.swatches [aria-pressed=true]',panel)?.focus({preventScroll:true});
    }
  }
  // Favourites and wholesale requests have different uses and storage keys.
  // Quantities are keyed by product and finish, so colours can be mixed.
  function syncOrder(){
    persist('order',order);
    const count=Object.keys(order).length, units=Object.values(order).reduce((a,b)=>a+b,0);
    $('#bulk-counter').hidden=!count;
    $('#bulk-counter').textContent=count;
    $('#summary').textContent=count?count+(count===1?' item':' items'):'Choose quantities';
    $('#pieces').textContent=count?' · '+units+(units===1?' unit':' units'):'';
    $('[data-action=review]').disabled=!count;
    $('[data-action=reorder]').hidden=count>0||!Object.keys(previous).length;
    $$('#grid .stepper').forEach(step=>{
      const k=step.dataset.counter,input=$('input',step);
      const n=order[k]||0;
      if(document.activeElement!==input)input.value=n;
      $('[data-action=less]',step).disabled=!n;
      $('[data-action=add]',step).disabled=n===9999;
      const {p}=byKey(k);
      const count=p.variants?.filter((_,i)=>order[keyFor(p.id,i)]).length;
      const tile=step.closest('article');
      tile.classList.toggle('ordered',!!(n||count));
      $('.variant-count',tile).textContent=count?count+(count===1?' colour selected':' colours selected'):'';
    });
  }
  function startOrder(){
    if(inTrade){
      if(Object.keys(order).length)showList(true);
      else {browse();$('#trade-heading').scrollIntoView({block:'start'});}
      return;
    }
    inTrade=true;
    for (const key of Object.keys(order)) {
      const {p,i}=byKey(key);choices[p.id]=i;
    }
    $('#order').value='default';catalogue();goShop();
  }
  function listHref(items,isQuote){
    const lines=Object.entries(items).map(([k,n])=>{
      const {p,i}=byKey(k);
      return n+' × '+fullname(p,i);
    }).join('\n');
    if(isQuote)return wa("Hi Gadget House! I'd like a wholesale quote for the following items.\n\n"+lines+"\n\nPlease confirm minimum quantities, unit prices, available stock and UAE delivery options.");
    return wa("Hi Gadget House! I'd like to buy these items.\n\n"+lines+"\n\nPlease confirm the total and UAE delivery options.");
  }
  function updateListLinks(){
    const items=panel.classList.contains('quotation')?order:saved;
    for(const el of $$('.list-buttons [data-bulk],.list-buttons [data-retail]',panel)) el.href=listHref(items,el.hasAttribute('data-bulk'));
    const total=$('#saved-total',panel);
    if(total)total.textContent=money(Object.entries(saved).reduce((sum,[k,n])=>sum+n*byKey(k).p.price,0));
  }
  function showList(wholesale=false,keep=false){
    const y=$('.list-body',panel)?.scrollTop||0;
    const items=wholesale?order:saved, keys=Object.keys(items);
    const list=keys.map(k=>{
      const {p,i}=byKey(k);
      return `<div class="listed">
        <div class="small-shot">${picture(variant(p,i).image)}</div>
        <div><h3>${p.name}</h3><div class="caption">${p.brand} ${variant(p,i).name?'· '+variant(p,i).name:''} ${wholesale?'':'· '+money(p.price)}</div>
        ${stepper(k,items[k],1,fullname(p,i))}</div>
        <button class="icon-btn" data-action="remove" aria-label="Remove ${escape(fullname(p,i))}" data-key="${k}">${icon('bin')}</button>
      </div>`;
    }).join('');
    showDialog('drawer list'+(wholesale?' quotation':''),dialogTop(wholesale?'Review bulk order':'Saved products')+`
      <div class="inside list-body">
        ${wholesale?'<p>Confirm colours and quantities before requesting prices on WhatsApp.</p>':''}
        ${list||`<div class="empty">${icon(wholesale?'parcels':'heart')}<h3>Your list is empty</h3><p>${wholesale?'Set a quantity next to each product you want to include.':'Use the heart on a product to save a particular colour.'}</p><button class="btn primary" data-action="${wholesale?'dismiss':'all'}">Browse products</button></div>`}
      </div>
      ${keys.length?`<div class="list-buttons">
        ${wholesale?
          `<a class="btn primary" data-bulk data-action="submit-quote" ${external}>${icon('wa')}Request quote on WhatsApp</a>
          <div class="row"><button class="text-link" data-action="dismiss">Keep editing</button><button class="text-link" data-action="clear-order">Clear list</button></div>`:
          `<div class="row"><span>Retail subtotal</span><strong id="saved-total"></strong></div>
          <a class="btn primary" data-retail ${external}>${icon('wa')}Buy on WhatsApp</a>
          <a class="btn outline" data-bulk ${external}>${icon('wa')}Request wholesale quote</a>
          <button class="text-link" data-action="copy-saved">Add saved products to bulk order</button>`}
      </div>`:''}
    `);
    if(keep)$('.list-body',panel).scrollTop=y;
    updateListLinks();
  }
  function updateQty(step,value){
    const key=step.dataset.counter,input=$('input',step), min=+input.min;
    const n=Math.min(9999,Math.max(min,parseInt(value,10)||0));
    if(input.value!=='')input.value=n;
    $('[data-action=less]',step).disabled=n<=min;
    $('[data-action=add]',step).disabled=n>=9999;
    if(key==='product'){
      selected.count=n;selected.chosen=true;
      const {p,i}=selected;
      $('[data-retail]',panel).href=request(p,i,false,n);
      $('[data-bulk]',panel).href=request(p,i,true,n);
      const button=$('[data-action=detail-order]',panel);
      if(button)button.textContent=order[button.dataset.key]?'Update bulk quantity':'Add to bulk order';
    }else{
      if(step.closest('.list:not(.quotation)')){saved[key]=n;syncSaved();}
      else{
        if(n)order[key]=n;else delete order[key];
        syncOrder();
      }
      if(panel.open)updateListLinks();
    }
  }
  document.addEventListener('input',e=>{
    const step=e.target.closest('.stepper');
    if(step)updateQty(step,e.target.value);
    if(e.target.closest('#filters'))filterCount();
  });
  document.addEventListener('change',e=>{
    if(e.target.closest('.stepper')&&e.target.value==='')e.target.value=e.target.min;
  });
  document.addEventListener('focusin',e=>{
    if(e.target.closest('.stepper') && e.target.tagName==='INPUT')e.target.select();
  });
  function filters(){
    const brands=Array.from(new Set(products.map(p=>p.brand))).sort();
    const limit=Math.ceil(Math.max(...products.map(p=>p.price))/100)*100;
    showDialog('drawer',dialogTop('Filters')+`<form id="filters">
      <div class="inside list-body">
        <fieldset><legend>Category</legend>
          <label class="tool"><select name="category" aria-label="Category"><option value="">All categories</option>${categories.map(c=>`<option ${state.category===c.name?'selected':''}>${c.name}</option>`).join('')}</select>${icon('down')}</label>
        </fieldset>
        <fieldset><legend>Maximum price</legend><div class="row"><span>AED 0</span><output></output></div>
          <input aria-label="Maximum price in AED" type="range" name="max" min="0" max="${limit}" step="25" value="${state.max??limit}">
        </fieldset>
        <fieldset><legend>Brands</legend>${brands.map(b=>`<label class="check"><input type="checkbox" name="brand" value="${escape(b)}" ${state.brands.includes(b)?'checked':''}>${b}</label>`).join('')}</fieldset>
      </div>
      <div class="list-buttons"><button class="btn primary" type="submit"></button><button class="link" type="button" data-action="reset">Reset filters</button></div>
    </form>`);
    filterCount();
  }
  function readFilters() {
    const form=$('#filters'),data=new FormData(form);
    const max=Number(data.get('max'));
    return {...state,category:data.get('category'),brands:data.getAll('brand'),max:max===+form.elements.max.max?null:max};
  }
  function filterCount(){
    const n=resultFor(readFilters()).length;
    $('#filters output').textContent=money(+$('#filters input[type=range]').value);
    $('#filters .primary').textContent='Show '+n+(n===1?' product':' products');
  }
  panel.addEventListener('submit',e=>{
    e.preventDefault();
    if(e.target.id==='filters'){
      state=readFilters();closeDialog();catalogue();goShop();
    }
  });
  $('#order').addEventListener('change',()=>{catalogue()});
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-action]');
    if(!box.contains(e.target)&&!e.target.closest('[data-action=search]')&&(!suggestions.hidden||box.classList.contains('expanded')))closePops();
    if(!btn)return;
    const {action,key,cat,index,img}=btn.dataset;
    switch(action){
      case 'home':
        e.preventDefault();inTrade=false;state=blank();
        closePops();$('#order').value='default';catalogue();paint(0);window.scrollTo({top:0});break;
      case 'featured':showProduct(keyFor(controller.id,heroFinishes[slide].variant));break;
      case 'paint':paint(Number(index));break;
      case 'grid-view':case 'list-view':compact=action==='list-view';catalogue();break;
      case 'search':openSearch();break;
      case 'clear-search':
        if(!query.value) {closePops();query.blur();break;}
        if(state.q){state.q='';catalogue();}
        query.value='';query.focus();suggest();break;
      case 'all':browse();break;
      case 'category':browse(cat);break;
      case 'filter':filters();break;
      case 'reset':{
        const f=$('#filters');f.elements.category.value='';f.elements.max.value=f.elements.max.max;
        $$('input[type=checkbox]',f).forEach(c=>c.checked=false);filterCount();break;
      }
      case 'detail':showProduct(key);break;
      case 'photo':
        $('.main-shot img').src='assets/products/'+img+'.webp';
        $$('.thumbs button').forEach(b=>b.setAttribute('aria-pressed',btn===b));break;
      case 'swatch':{
        const {p,i}=byKey(key);choices[p.id]=i;
        $('#card-'+p.id).outerHTML=card(p);
        if(inTrade)syncOrder();
        $('#card-'+p.id+' [data-action=swatch][aria-pressed=true]').focus({preventScroll:true});break;
      }
      case 'finish':showProduct(key,true);break;
      case 'save':chooseSaved(key);break;
      case 'saved':showList();break;
      case 'wholesale':startOrder();break;
      case 'review':showList(true);break;
      case 'exit-trade':inTrade=false;catalogue();goShop();break;
      case 'detail-order':{
        const {p,i,count}=selected;
        order[key]=count;choices[p.id]=i;
        closeDialog();catalogue();toast('Bulk order updated');break;
      }
      case 'copy-saved':
        for(const [k,n] of Object.entries(saved))order[k]=Math.max(n,order[k]||0);
        closeDialog();syncOrder();inTrade=false;startOrder();break;
      case 'submit-quote':previous={...order};persist('last',previous);break;
      case 'clear-order':
        previous={...order};persist('last',previous);order={};
        closeDialog();syncOrder();break;
      case 'reorder':
        order={...previous};
        for(const k of Object.keys(order)){
          const {p,i}=byKey(k);choices[p.id]=i;
        }
        catalogue();showList(true);break;
      case 'remove':{
        const wholesale=panel.classList.contains('quotation');
        if(wholesale){delete order[key];syncOrder();}
        else{delete saved[key];syncSaved();}
        showList(wholesale,true);break;
      }
      case 'less':case 'add':{
        const step=btn.closest('.stepper'),input=$('input',step);
        input.value=(Number(input.value)||Number(input.min))+(action==='add'?1:-1);
        updateQty(step,input.value);break;
      }
      case 'dismiss':closeDialog();break;
    }
  });
  $$('[data-chat]').forEach(a=>a.href=chat);
  $('#year').textContent=new Date().getFullYear();
  paint(0);catalogue();syncSaved();syncOrder();
})();
