(function(){
  'use strict';
  const menus=Array.from(document.querySelectorAll('.mobile-menu'));
  function close(){menus.forEach(menu=>{menu.open=false;});}
  document.addEventListener('click',event=>{
    menus.forEach(menu=>{
      if(!menu.contains(event.target)||event.target.closest('a'))menu.open=false;
    });
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    const menu=menus.find(item=>item.open);
    if(menu){close();menu.querySelector('summary').focus();}
  });
  window.addEventListener('pageshow',close);
})();

// A directory card can pass local display state in the fragment. Only the same
// site's four directory files can be a return destination. External entries
// keep the standard links, including normal chapter and notebook anchors.
(() => {
  const allowed=['destinations.html','marine-life.html','learn.html','gear.html'];
  const detail=location.pathname.split('/').pop();
  if (allowed.includes(detail)) return;
  const params=new URLSearchParams(location.hash.slice(1));
  const from=params.get('from');
  const source=document.referrer ? new URL(document.referrer) : null;
  const target=new URL(location.href);
  const card=params.get('card');
  let list=history.state?.guideList;
  if (from && card===detail && allowed.includes(from) && source?.origin===location.origin &&
      source.pathname===new URL(from,target).pathname) {
    params.delete('from');
    const back=new URLSearchParams();
    for (const key of ['q','type','show','card','top']) {
      const value=params.get(key);
      if(value)back.set(key,value.slice(0,100));
    }
    list={from,hash:back.toString()};
    target.hash='';
    history.replaceState({...history.state,guideList:list},'',target);
  }
  if (!list || !allowed.includes(list.from)) return;
  const url=list.from+'#'+list.hash;
  const crumb=document.querySelector('main .crumb');
  const link=document.createElement('a');
  link.className='results-return';
  link.textContent='← Back to results';
  link.href=url;
  if (crumb) {
    const ordinary=crumb.querySelector('a[href="'+list.from+'"]');
    if (ordinary) ordinary.replaceWith(link);
    else crumb.append(' / ',link);
  } else {
    const nav=document.createElement('nav');
    nav.className='wrap results-way';
    nav.setAttribute('aria-label','Directory return');
    nav.append(link);
    document.querySelector('main')?.prepend(nav);
  }
  document.querySelectorAll('main .other-links a,main .reading-link').forEach(a=>{
    if (a.getAttribute('href')===list.from) {a.href=url;a.textContent='Back to results →';}
  });
})();

// Local review only. Offer a text copy of the 20 fixed choices.
// No reader-entered fields, storage reads, site data, or network requests.
(() => {
  const list=document.querySelector('[data-trip-book] .trip-checklist');
  if (!list || location.pathname.split('/').pop()!=='lembeh-notebook.html') return;
  const items=Array.from(list.querySelectorAll('label.trip-check'));
  if(items.length!==20) return;
  const box=document.createElement('details'), toggle=document.createElement('summary');
  toggle.textContent='Export my checklist';
  const help=document.createElement('p');
  help.textContent='Copy the text below or save it as a text file. Only the 20 items and their check marks are included.';
  const copy=document.createElement('textarea');
  copy.readOnly=true;copy.rows=7;copy.setAttribute('aria-label','Checklist text');
  const file=document.createElement('a');
  file.download='lembeh-checklist.txt';
  file.textContent='Save checklist as text';
  function update() {
    const lines=items.map(label=>(label.querySelector('input').checked?'[x] ':'[ ] ')+label.querySelector('span').textContent.trim());
    copy.value=lines.join('\n');
    file.href='data:text/plain;charset=utf-8,'+encodeURIComponent(copy.value+'\n');
  }
  function sync(){if(box.open)update();else {file.removeAttribute('href');copy.value='';}}
  box.className='checklist-export';
  box.append(toggle,help,copy,file);
  list.closest('[data-trip-book]').append(box);
  box.addEventListener('toggle',sync);
  list.addEventListener('change',sync);
  document.addEventListener('click',e=>{if(e.target.closest('[data-trip-clear]'))sync();});
  addEventListener('pageshow',()=>queueMicrotask(sync));
  addEventListener('storage',()=>queueMicrotask(sync));
})();
