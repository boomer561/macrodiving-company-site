(() => {
  'use strict';
  const photos = window.tawaliPhotos;
  if (!Array.isArray(photos) || !photos.length) return;
  const local = /^assets\/gallery\/[a-z0-9-]+\.(?:webp|jpg|jpeg|png)$/;
  if (!photos.every(photo => photo && ['alt','caption','credit','large','thumb'].every(
      k => typeof photo[k] === 'string' && photo[k].trim()) && local.test(photo.large) && local.test(photo.thumb))) return;
  const el = id => document.getElementById(id);
  const gallery = el('gallery'), strip = el('strip'), mosaic = el('mosaic'), full = el('full');
  const all = photos.map((_,i) => i);
  let active = 0, prior, gesture, sequence = all;
  function show(number) {
    if (number < 0 || number >= sequence.length) return;
    active = number;
    const item = photos[sequence[active]];
    el('failed').hidden = true;
    full.alt = item.alt;
    full.hidden = false;
    full.src = item.large;
    el('count').textContent = (active+1)+' / '+sequence.length;
    el('caption').textContent = item.caption;
    el('credit').textContent = item.credit;
    el('prev').disabled = active === 0;
    el('next').disabled = active === sequence.length-1;
    [...strip.children].forEach((b,i) => {
      const selected=sequence[active]===i;
      b.setAttribute('aria-pressed',String(selected));
      b.tabIndex=selected?0:-1;
    });
    const thumb=strip.children[sequence[active]];
    strip.scrollLeft=thumb.offsetLeft-(strip.clientWidth-thumb.offsetWidth)/2;
  }
  full.addEventListener('error',()=>{if(gallery.open){full.hidden=true;el('failed').hidden=false;}});
  const originalClose = [...el('close').childNodes];
  function open(i,from,indices=all){
    prior=from;
    sequence=indices;
    const visible=new Map(indices.map((id,position)=>[id,position+1]));
    [...strip.children].forEach((button,index)=>{
      button.hidden=!visible.has(index);
      if(!button.hidden)button.setAttribute('aria-label','Show photo '+visible.get(index)+' of '+indices.length+', '+photos[index].alt);
    });
    if(album.open)el('close').textContent='← Back to grid';
    else el('close').replaceChildren(...originalClose);
    gallery.showModal();
    document.body.classList.add('viewing');
    show(sequence.indexOf(i));
    el('close').focus({preventScroll:true});
  }
  function tile(photo,i,feature){
    const button = document.createElement('button'), image=document.createElement('img');
    button.type='button';
    button.setAttribute('aria-label',(feature?'Open':'Show')+' photo '+(i+1)+' of '+photos.length+', '+photo.alt);
    if(feature)button.setAttribute('aria-haspopup','dialog');
    image.alt='';
    if(!feature||i>0)image.loading='lazy';
    else image.fetchPriority='high';
    image.decoding='async';
    image.src=feature && i===0?photo.large:photo.thumb;
    image.onerror=()=>{image.hidden=true;button.textContent='Photo '+(i+1)+' unavailable';};
    button.append(image);
    if(feature)button.setAttribute('aria-describedby','familycredit');
    button.onclick=()=>feature?open(i,button):show(sequence.indexOf(i));
    return button;
  }
  photos.forEach((photo,i)=>{
    if(i<4)mosaic.append(tile(photo,i,true));
    strip.append(tile(photo,i,false));
  });
  mosaic.dataset.count=String(Math.min(photos.length,4));
  el('leadcredit').textContent=photos[0].caption;
  const family=document.createElement('span');family.id='familycredit';family.textContent='Photos courtesy of Tawali';
  el('leadcredit').append(family);
  el('see').textContent='View all photos ('+photos.length+')';
  // A separate native dialog keeps the active filter, scroll position and focus
  // underneath the full-frame viewer. Mosaic buttons still open the viewer directly.
  function node(tag,parent,id,label){
    const n=document.createElement(tag);
    if(id)n.id=id;
    if(label)n.textContent=label;
    if(tag==='button')n.type='button';
    parent.append(n);
    return n;
  }
  const album=node('dialog',document.body,'album');
  album.setAttribute('aria-labelledby','albumTitle');
  const bar=node('div',album,'albumBar');
  const heading=node('div',bar);
  heading.className='head';
  node('h2',heading,'albumTitle','Tawali photos');
  const exit=node('button',heading,'albumClose','Close ×');
  exit.autofocus=true;
  exit.setAttribute('aria-label','Close photo grid');
  exit.onclick=()=>album.close();
  const filters=node('div',bar,'albumFilters');
  filters.setAttribute('role','group');
  filters.setAttribute('aria-label','Photo categories');
  const summary=node('p',album,'albumCount');
  summary.setAttribute('role','status');
  const cards=node('div',album,'albumCards');
  const categories=photos.map(p => typeof p.category==='string'?p.category.trim():'');
  const labels=['Resort','Rooms','Macro life','Reefs & fish','On the water','Exploring','Alternate versions'].filter(c=>categories.includes(c));
  filters.hidden=photos.length<8 || labels.length<2;
  const pick = node('select',bar,'albumPicker');
  pick.setAttribute('aria-label','Photo category');
  pick.hidden=filters.hidden;
  function choose(category,control){
    pick.value=category;
    const indices=category?all.filter(i=>categories[i]===category):all;
    for(const b of filters.children)b.setAttribute('aria-pressed',String(b===control));
    cards.replaceChildren();
    for(const [position,i] of indices.entries()){
      const photo=photos[i];
      const b=node('button',cards);
      b.setAttribute('aria-haspopup','dialog');
      b.setAttribute('aria-label',photo.caption+' · Open photo '+(position+1)+' of '+indices.length+', '+photo.alt);
      const frame=node('span',b);
      const img=node('img',frame);
      img.loading='lazy';
      img.decoding='async';
      img.alt='';
      img.onerror=()=>{frame.textContent='Preview unavailable';};
      img.src=photo.thumb;
      node('span',b,null,photo.caption);
      const credit=node('small',b,null,photo.credit);
      credit.id='albumCredit'+i;
      b.setAttribute('aria-describedby',credit.id);
      b.onclick=()=>open(i,b,indices);
    }
    summary.textContent=(category?category+' · ':'')+indices.length+(indices.length===1?' photo':' photos');
    album.scrollTop=0;
    if(control && control.offsetWidth)control.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  if(!filters.hidden){
    for(const label of ['',...labels]){
      const b=node('button',filters,null,label||'All photos');
      const option=node('option',pick,null,label||'All photos');
      option.value=label;
      b.onclick=()=>choose(label,b);
    }
  }
  pick.onchange=()=>choose(pick.value,filters.children[pick.selectedIndex]);
  for(const button of document.querySelectorAll('[data-scene]')){
    const pos=photos.findIndex(i=>i.large===button.querySelector('img').getAttribute('src'));
    if(pos!==-1)button.onclick=()=>open(pos,button);
  }
  el('see').onclick=()=>{
    album.showModal();
    document.body.classList.add('viewing');
    choose('',filters.firstElementChild);
    filters.scrollLeft=0;
    exit.focus({preventScroll:true});
  };
  album.addEventListener('close',()=>{
    if(album.open||gallery.open)return;
    document.body.classList.remove('viewing');
    el('see').focus({preventScroll:true});
  });
  el('close').onclick=()=>gallery.close();
  el('prev').onclick=()=>show(active-1);
  el('next').onclick=()=>show(active+1);
  gallery.addEventListener('close',()=>{
    if(gallery.open)return;
    gesture=null;
    if(!album.open)document.body.classList.remove('viewing');
    full.removeAttribute('src');
    if(!album.contains(prior)||album.open)prior?.focus({preventScroll:true});
  });
  gallery.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const dest={ArrowLeft:active-1,ArrowRight:active+1,Home:0,End:sequence.length-1};
    if(!Object.hasOwn(dest,e.key))return;
    e.preventDefault();
    show(dest[e.key]);
    if(strip.contains(e.target))strip.children[sequence[active]].focus({preventScroll:true});
  });
  full.addEventListener('touchstart',e=>{
    gesture=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
  },{passive:true});
  full.addEventListener('touchcancel',()=>{gesture=null;});
  full.addEventListener('touchend',e=>{
    if(!gesture||e.touches.length)return;
    const dx=e.changedTouches[0].clientX-gesture.x,dy=e.changedTouches[0].clientY-gesture.y;
    gesture=null;
    if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(dy)*1.6)show(active+(dx<0?1:-1));
  },{passive:true});
  el('photos').hidden=false;
})();
