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
  let state = {category:'',brands:[],max:null,q:'',all:false}, slide = 0, selected, saved = {}, quoteMode = false;
  const choices = {};
  const savedKey = 'gadget-house:favourites:v1';
  try {
    const stored = JSON.parse(localStorage.getItem(savedKey) || '{}');
    for(const [k,n] of Object.entries(stored)) {
      const {p,i} = byKey(k);
      if (p && k === keyFor(p.id,i) && (i === 0 || p.variants?.[i])) saved[k] = qty(n);
    }
  } catch { /* The list still works in memory in private browsing. */ }
  const savedIcon = (p,i) => `<button class="heart icon-btn" data-action="save" data-key="${keyFor(p.id,i)}" aria-label="Save ${escape(fullname(p,i))}" aria-pressed="${!!saved[keyFor(p.id,i)]}">${icon('heart')}</button>`;
  function syncSaved(){
    try { localStorage.setItem(savedKey,JSON.stringify(saved)); } catch {}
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

  // Manual carousel. The product stays still while the visitor reads.
  const stories = [
    {id:'dualsense', brand:icon('ps')+'PlayStation', title:'Feel every <br>move', subtitle:'PS5 DualSense™ Wireless Controller', art:['triangle','round','square','cross']},
    {id:'studio', brand:icon('bt')+'Beats', title:'Hear every <br>detail', subtitle:'Beats Studio Pro Wireless Headphones',art:['round','round','round']},
    {id:'prime160', brand:'ANKER', title:'Power in <br>your palm', subtitle:'Anker Prime 160W GaN Charger',art:['bolt','bolt','bolt']}
  ];
  function showSlide(n) {
    slide = (n+stories.length)%stories.length;
    const s=stories[slide],p=product(s.id);
    $('.hero').dataset.slide=slide;
    $('#story').innerHTML=`
      <div class="story-copy">
        <div class="maker">${s.brand}</div>
        <h1>${s.title}<span>.</span></h1>
        <p>${s.subtitle}</p>
        <div class="hero-actions"><button class="btn dark" data-action="detail" data-key="${keyFor(p.id)}">Shop now</button><span>${money(p.price)}</span></div>
      </div>
      <div class="scene">
        ${s.art.map((v,j)=>`<img class="prop prop-${j}" src="assets/art/${v}.webp" alt="" draggable="false">`).join('')}
        <button class="star" data-action="detail" data-key="${keyFor(p.id)}" aria-label="View ${escape(p.name)}">${picture(p.id,p.name,'fetchpriority="high"')}</button>
      </div>`;
    $$('.dots button').forEach((el,index)=>el.setAttribute('aria-pressed',index===slide));
  }
  $('.dots').innerHTML=stories.map((s,i)=>`<button data-action="slide" data-index="${i}" aria-label="Show ${s.subtitle}"></button>`).join('');
  let swipe;
  $('.hero').addEventListener('touchstart',e=>{swipe=e.touches[0]},{passive:true});
  $('.hero').addEventListener('touchend',e=>{
    if(!swipe) return;
    const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
    if(Math.abs(dx)>52 && Math.abs(dx)>Math.abs(dy)*1.4)showSlide(slide+(dx<0?1:-1));
    swipe=null;
  },{passive:true});
  const categoryMenu = categories.map(c=>`<button class="menu-item" data-action="category" data-cat="${c.name}">${picture(c.image)}${c.name}</button>`).join('');
  $('#category-pop').innerHTML=categoryMenu;
  $('#category-row').innerHTML=categories.map(c=>`<button data-action="category" data-cat="${c.name}" class="cat"><span>${picture(c.image)}</span>${c.name}</button>`).join('');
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
    const i=initialVariant(p,''),v=variant(p,i),k=keyFor(p.id,i);
    return `<article class="product" id="card-${p.id}">
      <div class="photo">
        <button data-action="detail" data-key="${k}" aria-label="View ${escape(p.name)}">${picture(v.image,fullname(p,i),'loading="lazy"')}</button>
        ${savedIcon(p,i)}
      </div>
      <div class="row brand"><span>${p.brand}</span>${swatches(p,i)}</div>
      <h3><button data-action="detail" data-key="${k}">${p.name}</button></h3>
      <div class="price">${money(p.price)}</div>
      ${buyLinks(p,i)}
    </article>`;
  }
  function catalogue() {
    const active=!!(state.q||state.category||state.brands.length||state.max!==null);
    const list=resultFor(state);
    const sort=$('#order').value;
    if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
    if(sort==='up'||sort==='down')list.sort((a,b)=>(a.price-b.price)*(sort==='up'?1:-1));
    $('#shop-title').textContent=state.q?'Search results':state.category||(!active&&!state.all?'Popular picks':'All products');
    $('#applied').hidden=!active;
    $('#applied').innerHTML=`<span>${list.length} ${list.length===1?'product':'products'}${state.q?' for “'+escape(state.q)+'”':''}</span>`+
      (state.brands.length?`<span>${state.brands.join(', ')}</span>`:'')+(state.max!==null?`<span>Up to ${money(state.max)}</span>`:'')+
      (state.q&&state.category?`<span>${state.category}</span>`:'')+'<button class="link" data-action="all">Clear all</button>';
    const total=state.brands.length+Number(!!state.category)+Number(state.max!==null);
    $('#filter-count').textContent=total;$('#filter-count').hidden=!total;
    $$('.cat').forEach(el=>el.setAttribute('aria-pressed',el.dataset.cat===state.category));
    const visible=state.all||active?list:list.slice(0,8);
    $('#grid').innerHTML=visible.map(card).join('')||`<div class="empty">${icon('search')}<h3>No matches found</h3><p>Try a brand, a shorter search or fewer filters.</p><button class="btn primary" data-action="all">View all products</button></div>`;
    $('#more').innerHTML=list.length>visible.length?`<button class="btn outline" data-action="expand">View all ${list.length} products</button>`:'';
  }
  function goShop(){
    $('#shop-title').focus({preventScroll:true});
    $('#shop').scrollIntoView({block:'start'});
  }
  function browse(category='',q='') {
    closeDialog(); closePops();
    state={category,brands:[],max:null,q,all:true};
    $('#order').value='default';
    if(q) for(const p of products) choices[p.id]=initialVariant(p,q);
    query.value=q; toggleClear();
    catalogue(); goShop();
  }
  const pop=$('#category-pop');
  const popToggle=$('[data-action=categories]');
  function closePops(){
    pop.hidden=true; popToggle.setAttribute('aria-expanded','false');
    suggestions.hidden=true;box.classList.remove('expanded');
    query.value=state.q;toggleClear();
  }
  function toggleClear() {
    const button=$('[data-action=clear-search]');
    button.hidden=!query.value;
    button.setAttribute('aria-label',query.value?'Clear search':'Close search');
  }
  function suggest(){
    pop.hidden=true;popToggle.setAttribute('aria-expanded','false');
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
    if(!panel.open && !box.contains(e.target) && !e.target.closest('.nav-categories')) closePops();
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
  function menu() {
    showDialog('drawer',dialogTop('Menu')+`<div class="inside menu-links">
    <button class="all" data-action="all">Shop all products</button>${categoryMenu}
    <button class="all" data-action="wholesale">${icon('case')}Wholesale</button>
    <a href="${chat}" ${external} class="btn dark">${icon('wa')} Chat with us</a></div>`);
  }
  const stepper = (k,n) => `<div class="stepper" data-counter="${k}">
    <button data-action="less" aria-label="Decrease quantity" ${n<=1?'disabled':''}>${icon('minus')}</button>
    <input type="number" min="1" max="9999" step="1" inputmode="numeric" aria-label="Quantity" value="${n}">
    <button data-action="add" aria-label="Increase quantity" ${n>=9999?'disabled':''}>${icon('plus')}</button></div>`;
  function showProduct(key,change=false) {
    const {p,i}=byKey(key),v=variant(p,i);
    const count=change?selected.count:(panel.classList.contains('list') && panel.open ? saved[key]||1 : 1);
    const pics=[v.image,...(v.gallery||[])];
    const oldScroll=panel.scrollTop;
    selected={p,i,count,chosen:change?selected.chosen:count>1};
    if(p.variants && change) {
      choices[p.id]=i;
      const tile=$("#card-"+p.id);
      if(tile)tile.outerHTML=card(p);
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
        ${buyLinks(p,i,true,selected.chosen?count:undefined)}
        <p class="fine">Confirm stock, pricing and delivery on WhatsApp.</p>
      </div>`);
    if(change) {
      panel.scrollTop=oldScroll;
      $('.swatches [aria-pressed=true]',panel)?.focus({preventScroll:true});
    }
  }
  function updateListLinks(){
    const entries=Object.entries(saved);
    const lines=entries.map(([k,n])=>{
      const {p,i}=byKey(k);
      return n+' × '+fullname(p,i);
    }).join('\n');
    if(entries.length) {
      $('.list-buttons [data-bulk]').href=wa("Hi Gadget House! I'd like a wholesale quote for the following items.\n\n"+lines+"\n\nPlease confirm minimum quantities, unit prices, available stock and UAE delivery options.");
      const retail=$('.list-buttons [data-retail]');
      if(retail)retail.href=wa("Hi Gadget House! I'd like to buy the following items.\n\n"+lines+"\n\nPlease confirm the total and UAE delivery options.");
    }
  }
  function showList(wholesale=false,keep=false){
    const y=$('.list-body',panel)?.scrollTop || 0;
    quoteMode=wholesale;
    const keys=Object.keys(saved);
    const list=keys.map(k=>{
      const {p,i}=byKey(k);
      return `<div class="listed">
        <button data-action="detail" data-key="${k}" class="small-shot" aria-label="View ${escape(p.name)}">${picture(variant(p,i).image)}</button>
        <div><h3>${p.name}</h3><div class="caption">${p.brand} ${variant(p,i).name?'· '+variant(p,i).name:''} ${wholesale?'':'· '+money(p.price)}</div>
        ${stepper(k,saved[k])}</div><button class="icon-btn" data-action="remove" aria-label="Remove ${escape(p.name)}" data-key="${k}">${icon('close')}</button></div>`;
    }).join('');
    let options=products.map(p=>(p.variants||[{}]).map((_,i)=>`<option value="${keyFor(p.id,i)}">${escape(fullname(p,i))}</option>`).join('')).join('');
    showDialog('drawer list',dialogTop(wholesale?'Wholesale enquiry':'Saved products')+`
      <div class="inside list-body">
        ${wholesale?`<p>Add products to your saved list and choose quantities to get one quote on WhatsApp.</p>
          <label class="tool add-item"><select id="quote-select" aria-label="Add a product"><option value="">Add a product</option>${options}</select>${icon('plus')}</label>`:''}
        ${list || (!wholesale?`<div class="empty">${icon('heart')}<h3>Your list is empty</h3><p>Tap the heart on a product to save your preferred colour and request a quote later.</p><button class="btn primary" data-action="all">Browse products</button></div>`:'')}
      </div>
      ${keys.length?`<div class="list-buttons">
        ${!wholesale?`<a class="btn primary" data-retail ${external}>${icon('wa')}Buy on WhatsApp</a>`:''}
        <a class="btn ${wholesale?'primary':'outline'}" data-bulk ${external}>${icon('wa')}Request wholesale quote</a>
      </div>`:wholesale?`<div class="list-buttons"><a class="btn primary" href="${wa("Hello Gadget House! I'm interested in wholesale orders. Please share your trade catalogue, minimum quantities and UAE delivery terms.")}" ${external}>${icon('wa')}General wholesale enquiry</a></div>`:''}
    `);
    if(keep)$('.list-body',panel).scrollTop=y;
    updateListLinks();
  }
  function updateQty(step,value){
    const key=step.dataset.counter, n=qty(value);
    const input=$('input',step);
    if(input.value!=='')input.value=n;
    $('[data-action=less]',step).disabled=n===1;
    $('[data-action=add]',step).disabled=n===9999;
    if(key==='product'){
      selected.count=n;selected.chosen=true;
      const {p,i}=selected;
      $('[data-retail]',panel).href=request(p,i,false,n);
      $('[data-bulk]',panel).href=request(p,i,true,n);
    } else {
      saved[key]=n;
      syncSaved();updateListLinks();
    }
  }
  panel.addEventListener('input',e=>{
    if(e.target.closest('.stepper'))updateQty(e.target.closest('.stepper'),e.target.value);
    if(e.target.closest('#filters'))filterCount();
  });
  panel.addEventListener('change',e=>{
    if(e.target.closest('.stepper'))e.target.value=qty(e.target.value);
    if(e.target.id==='quote-select'&&e.target.value){
      const k=e.target.value;
      saved[k]=qty((saved[k]||0)+1);syncSaved();showList(true,true);
      $('#quote-select').focus();
    }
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
    return {...state,category:data.get('category'),brands:data.getAll('brand'),max:max===+form.elements.max.max?null:max,all:true};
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
  $('#order').addEventListener('change',()=>{state.all=true;catalogue()});
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-action]');
    if(!e.target.closest('.nav-categories') && !box.contains(e.target) && !e.target.closest('[data-action=search]')) closePops();
    if(!btn)return;
    const {action,key,cat,index,img}=btn.dataset;
    switch(action){
      case 'home':
        e.preventDefault();state={category:'',brands:[],q:'',max:null,all:false};
        closePops();$('#order').value='default';catalogue();showSlide(0);window.scrollTo({top:0});break;
      case 'categories':{
        const opening=pop.hidden;closePops();pop.hidden=!opening;popToggle.setAttribute('aria-expanded',opening);break;
      }
      case 'menu':menu();break;
      case 'search':openSearch();break;
      case 'clear-search':
        if(!query.value) {closePops();query.blur();break;}
        if(state.q){state.q='';catalogue();}
        query.value='';query.focus();suggest();break;
      case 'prev':showSlide(slide-1);break;
      case 'next':showSlide(slide+1);break;
      case 'slide':showSlide(Number(index));break;
      case 'all':browse();break;
      case 'category':browse(cat);break;
      case 'expand':
        state.all=true;catalogue();$('#grid .product:nth-child(9) .photo button')?.focus({preventScroll:true});break;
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
        $('#card-'+p.id+' [data-action=swatch][aria-pressed=true]').focus({preventScroll:true});break;
      }
      case 'finish':showProduct(key,true);break;
      case 'save':chooseSaved(key);break;
      case 'saved':showList();break;
      case 'wholesale':showList(true);break;
      case 'remove':delete saved[key];syncSaved();showList(quoteMode,true);break;
      case 'less':case 'add':{
        const step=btn.closest('.stepper'),input=$('input',step);
        input.value=qty(input.value)+(action==='add'?1:-1);
        updateQty(step,input.value);break;
      }
      case 'dismiss':closeDialog();break;
    }
  });
  $$('[data-chat]').forEach(a=>a.href=chat);
  $('#year').textContent=new Date().getFullYear();
  showSlide(0);catalogue();syncSaved();
})();
