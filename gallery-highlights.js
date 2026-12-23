(() => {
  'use strict';
  const record = document.getElementById('mdgh-data');
  if (!record) return;
  const {kind, images, context} = JSON.parse(record.getAttribute('data-selection'));
  const n = images.length;
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className='gh-'+cls;
    if (text) node.textContent=text;
    return node;
  };
  function button(cls,label,accessible){
    const b=el('button',cls,label);
    b.type='button';
    if (accessible) b.setAttribute('aria-label',accessible);
    return b;
  }
  function link(text,url) {
    const a=el('a','',text);
    a.href=url;
    a.target='_blank';
    a.rel='noopener noreferrer';
    return a;
  }
  function source(x){
    const host=el('div','byline'),pos=x.credit.lastIndexOf(x.license);
    const by=x.credit.slice(0,pos).replace(/\s*·\s*$/,'');
    host.append(link(by,x.sourceURL),' · ',link(x.license,x.licenseURL));
    const tail=x.credit.slice(pos+x.license.length);
    if(tail) host.append(tail);
    return host;
  }
  const viewer=el('dialog','viewer');
  viewer.id='mdgh-view';
  viewer.setAttribute('aria-labelledby','mdgh-label');
  const head=el('div','head'),status=el('div','label'),close=button('close','Close ×','Close photograph');
  status.id='mdgh-label';status.setAttribute('aria-live','polite');
  head.append(status,close);
  const full=el('img','main-image');
  const bar=el('div','foot'),arrows=el('div','steps'),original=link('Original photo ↗','#');
  original.className='gh-original';
  const previous=button('previous','←','Previous full photograph'),next=button('next','→','Next full photograph');
  arrows.append(previous,next);
  arrows.hidden=n===1;
  bar.append(original,arrows);
  const role=el('div','context'),caption=el('div','caption'),scope=el('div','scope'),attribution=el('div');
  viewer.append(head,full,bar,role,caption,scope,attribution);
  document.body.append(viewer);
  let last=null,current=0;
  function show(i){
    current=(i+n)%n;
    const x=images[current];
    full.alt=x.alt;full.src=x.src;
    original.href=x.src;
    status.textContent='Highlight '+(current+1)+' of '+n;
    role.textContent=x.photoRole||context;
    caption.textContent=x.caption;
    const where=x.scope.startsWith(x.caption)?x.scope.slice(x.caption.length).replace(/^\s*·\s*/,''):x.scope;
    scope.textContent=where&& !x.caption.includes(where)?where:'';
    scope.hidden=!scope.textContent;
    attribution.replaceChildren(source(x));
    viewer.scrollTop=0;
  }
  function open(i,trigger){
    last=trigger;show(i);viewer.showModal();close.focus({preventScroll:true});
  }
  close.onclick=()=>viewer.close();
  previous.onclick=()=>show(current-1);
  next.onclick=()=>show(current+1);
  viewer.addEventListener('keydown',e=>{
    if (n>1 && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key==='ArrowLeft'||e.key==='ArrowRight')){
      e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1));
    }
    e.stopPropagation();
  });
  viewer.addEventListener('click',e=>e.stopPropagation());
  viewer.addEventListener('close',()=>{
    if(last?.isConnected && last.getClientRects().length) last.focus({preventScroll:true});
    last=null;
  });
  const block=el('div','block');
  block.id='mdgh';block.setAttribute('role','region');block.setAttribute('aria-labelledby','mdgh-title');
  block.addEventListener('click',e=>e.stopPropagation());
  const intro=el('div','head'),label=el('div'),title=el('div','heading','Gallery Highlights');
  title.id='mdgh-title';title.setAttribute('role','heading');title.setAttribute('aria-level','2');
  label.append(el('span','context',context),title);
  const all=button('all',kind==='study'?'Full photograph':'Full gallery ↓');
  intro.append(label,all);block.append(intro);
  let target=null;
  if(kind==='study'){
    // The single scientific plate already occupies its correct place. Reuse it.
    block.classList.add('gh-study');
    all.onclick=()=>open(0,all);
  }else{
    all.onclick=()=>{
      if(!target?.isConnected)return;
      if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    };
    const strip=el('div','strip');strip.dataset.n=n;
    const foot=el('div','foot'),progress=el('span','progress'),steps=el('div','steps');
    const prev=button('previous','←','Previous highlight'),more=button('next','→','Next highlight');
    progress.setAttribute('aria-live','polite');progress.setAttribute('aria-atomic','true');
    steps.append(prev,more);foot.append(progress,steps);foot.hidden=true;
    images.forEach((x,i)=>{
      const card=el('div','shot'),launch=button('open','','Open highlight '+(i+1)+' of '+n+' · '+x.alt);
      const image=el('img');image.alt=x.alt;image.src=x.src;image.loading='lazy';
      const detail=el('span','openline',x.photoRole&&x.photoRole!==context?x.photoRole:'View full photo');
      launch.append(image,detail);launch.onclick=()=>open(i,launch);
      card.append(launch,source(x));strip.append(card);
    });
    block.append(strip,foot);
    function measure(){
      const step=strip.firstElementChild.getBoundingClientRect().width+16;
      const count=Math.min(n,Math.max(1,Math.round((strip.clientWidth+6)/step)));
      const start=Math.min(n-count,Math.max(0,Math.round(strip.scrollLeft/step)));
      return {step,count,start};
    }
    function update(){
      if(!strip.clientWidth)return;
      const {start,count}=measure();
      foot.hidden=n<=count;
      progress.textContent=(count===1?String(start+1):(start+1)+'–'+(start+count))+' of '+n;
      prev.setAttribute('aria-disabled',String(start===0));
      more.setAttribute('aria-disabled',String(start+count>=n));
    }
    function move(dir){
      const {step,start,count}=measure();
      strip.scrollLeft=step*Math.min(n-count,Math.max(0,start+dir));
      update();
    }
    prev.onclick=()=>move(-1);more.onclick=()=>move(1);
    strip.addEventListener('scroll',update,{passive:true});
    new ResizeObserver(update).observe(strip);
  }
  function mount(){
    if(block.isConnected)return;
    if(viewer.open) viewer.close();
    if(kind==='album'){
      const list=document.querySelector('#page #morePhotos');
      if(!list)return;
      target=list.parentElement.querySelector(':scope > .pairs') || list.previousElementSibling;
    }else{
      target=document.querySelector(({place:'#gallery-view > .pgItems',strait:'#community > .wrap > .galleryPath',study:'#community > .twocol'})[kind]);
    }
    if(target) target.before(block);
  }
  if(kind==='album'){
    new MutationObserver(mount).observe(document.getElementById('page'),{childList:true});
  }
  window.addEventListener('hashchange',()=>{if(viewer.open)viewer.close();mount()});
  mount();
})();