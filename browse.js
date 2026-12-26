'use strict';
function plain(text){
 return String(text||'').normalize('NFD').replace(/[\u0300-\u036f’']/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
function fits(data,criteria){

 for(const key of ['group','habitat','place','country','kind','animal']) {
   if(criteria[key]&&!(data[key]||'').split('|').includes(criteria[key]))return false;
 }
 return true;
}
function queryFor(data){
 const sp=new URLSearchParams();
 for(const k of ['q','group','habitat','place','country','kind','animal','species','ocean','sort','env','dive'])if(data[k])sp.set(k,data[k]);
 return sp.size?'?'+sp.toString():'';
}
(()=>{
 const box=document.getElementById('directory');
 if(!box)return;
 const ui=box.querySelector("#oc-order") ? destinationTools.directory(box) : null;
 const controls=Array.from(box.querySelectorAll('[data-control]'));
 const rows=Array.from(box.querySelectorAll('[data-entry]'));
 const search=controls[0],reset=box.querySelector('button[data-clear]');
 const state=new URLSearchParams(location.search);
 if(location.hash.startsWith('#filter:')){
   const previous=new URLSearchParams(location.hash.slice(8));for(const it of controls)state.set(it.name,previous.get(it.name)||'');
 }
 if(ui){
   const initial=destinationTools.parse(state);
   state.set('ocean',initial.axis);state.set('sort',initial.sort);
   if(history.state?.card && history.state?.expanded)ui.advanced.show(true);
 }
 const dd=box.querySelector('#underwater') ? diveDiscovery : null;
 if(dd&&['Blackwater','Blackwater pilot'].includes(state.get('kind'))){
   if(!state.has('dive'))state.set('dive','blackwater');
   if(state.get('kind')==='Blackwater pilot'){
     controls.find(el=>el.name==='kind').add(new Option('Original offshore pair','Blackwater pilot'));
   }else state.delete('kind');
 }
 // Older directory URLs stored a linked species under animal.
 const exactSpecies=controls.find(el=>el.name==='species');
 if(exactSpecies && !state.has('species') && state.get('animal') &&
    [...exactSpecies.options].some(o=>o.value===state.get('animal'))){
   state.set('species',state.get('animal'));
   state.delete('animal');
 }
 for(const el of controls){
   const v=(state.get(el.name)||'').slice(0,120);
   if(el.tagName==='INPUT'||Array.from(el.options).some(o=>o.value===v))el.value=v;
 }
 const water=box.querySelector('#underwater') ? waterFilters : null;
 if(water)water.restore(state);
 const sourceRows=new Map(rows.map(row=>[row.id.slice(6),row]));
 const bodyScore=row=>row.querySelector(':scope > .oc-card');
 const region=box.querySelector('[role=status]');
 const list=box.querySelector('ul');
 function show(changed=false){
   const data={};for(const el of controls)data[el.name]=el.value.trim();
   let n=0;
   const qs=queryFor(data);
   const order=new Map(guideSearch.ranked(allResults,data.q).map((x,i)=>[x.url,i]));
   const params=new URLSearchParams(qs);
   const score=row=>{
     const id=row.id.slice(6);
     const base=row.querySelector('a.read').dataset.base;
     if(!dd||!dd.canonical(id))return order.get(base);
     return order.get(base)??order.get(base+'#blackwater')??order.get('destinations/guides/'+id+'.html');
   };
   const visible=[],candidates=[];
   const criteria=water?{...data,animal:data.species}:data;
   for(const row of rows){
     const a=row.querySelector('a.read');
     if(!a.dataset.base)a.dataset.base=a.getAttribute('href').split('?')[0];
     if(dd)row.querySelectorAll(':scope > .ds-related,:scope > .ds-context').forEach(n=>n.remove());
     const match=(score(row)!==undefined||(dd&&!guideSearch.normalize(data.q)))&&fits(row.dataset,criteria);
     const guide=water ? row.id.slice(6) : '';
     if(water&&match)candidates.push(guide);
     row.hidden=!match || (water&&!water.accepts(guide));
     if(!row.hidden){
       n++;visible.push(row);
       if(water){
         let note=row.querySelector('.uw-note');
         if(water.animal.value){
           if(!note){
             note=document.createElement('p');note.className='uw-note';
             row.querySelector('.oc-card').before(note);
           }
           const name=document.createElement('strong');
           name.textContent=water.label(water.animal.value)+' · Area records';
           note.replaceChildren(name,water.animalContext(guide));
         }else note?.remove();
       }
     }
     a.href=dd&&dd.canonical(guide)?dd.page(guide,params):a.dataset.base+qs;
     if(!a.dataset.readerPage){
       a.removeAttribute('target');
       if(a.hasAttribute('aria-label'))a.setAttribute('aria-label',a.getAttribute('aria-label').split(' · open')[0]);
     }
   }
   if(dd){
     const matched=new Set(visible.map(r=>r.id.slice(6)));
     const picked=dd.select(matched,data.dive);
     for(let i=visible.length-1;i>=0;i--){
       const row=visible[i],id=row.id.slice(6);
       if(!picked.has(id)){row.hidden=true;visible.splice(i,1);continue}
       dd.decorate(id,bodyScore(row),params,matched,key=>bodyScore(sourceRows.get(key)).cloneNode(true));
       const badge=bodyScore(row).querySelector('.pilot-ref a');
       if(badge){
         const href=new URL(badge.href);href.search=qs;
         href.searchParams.set('from','directory');href.searchParams.set('guide',id);
         badge.href=href.href;
       }
     }
     dd.navigation(params);
     dd.shortlist(visible.map(row=>row.id.slice(6)),params);
   }
   if(ui && data.sort==='picks' && guideSearch.normalize(data.q))visible.sort((a,b)=>score(a)-score(b));
   if(ui)ui.show(data,visible);
   else if(guideSearch.normalize(data.q))visible.sort((a,b)=>score(a)-score(b));
   for(const row of visible)row.parentElement.append(row);
   if(water)water.refresh(candidates);
   if(!ui)reset.disabled=!qs;
   box.querySelector('[data-zero]').hidden=n!==0;
   const guideCount=(ui?n!==rows.length:qs)?n+' of '+rows.length+' guides':rows.length+' guides';
   region.textContent=dd?visible.length+(visible.length===1?' place':' places')+' · '+guideCount:guideCount;
   if(changed){
    const newHash=location.pathname+qs+(ui?'':'#library');
    try{history.replaceState(null,'',newHash)}catch(ignore){}
   }
 }
 function clearInputs(){
  for(const el of controls)if(!ui||!['ocean','sort'].includes(el.name))el.value='';
 }
 function clear(){clearInputs();ui?.close();show(true);search.focus()}
 for(const b of box.querySelectorAll('[data-clear]'))b.addEventListener('click',clear);
 for(const el of controls)el.addEventListener(el===search?'input':'change',()=>show(true));
 search.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=list.querySelector('li:not([hidden]) a');if(a)a.focus()}});
 for(const b of box.querySelectorAll('button[data-suggestion]'))b.addEventListener('click',()=>{
   clearInputs();const dest=controls.find(c=>c.name===b.dataset.field);
   dest.value=b.dataset.suggestion;show(true);dest.focus();
 });
 show();box.querySelector('[data-tools]').hidden=false;
 function origin(id){
  const row=document.getElementById(id);
  if(!dd||!row?.hidden||!row.hasAttribute('data-entry'))return row;
  return dd.related(id.slice(6)).map(key=>sourceRows.get(key)).find(r=>!r.hidden);
 }
 const comingBack=origin(location.hash.slice(1));
 if(comingBack&&comingBack.hasAttribute('data-entry')&&!comingBack.hidden){
  (state.get('aim')==='score'&&comingBack.querySelector('.pilot-ref a')||comingBack.querySelector('a')).focus({preventScroll:true});comingBack.scrollIntoView({block:'center'});
 }
 box.addEventListener('click',e=>{
  const row=e.target.closest('[data-entry]');
  if(row&&e.target.closest('a'))history.replaceState({card:row.id,expanded:ui?.advanced ? !document.querySelector('#dt-options').hidden : false,why:!!e.target.closest('.pilot-ref')},'');
 });
 const refocus=()=>{
  const row=origin(history.state?.card||'');
  if(row&&!row.hidden){row.querySelector(history.state?.why?'.pilot-ref a':'a').focus({preventScroll:true});row.scrollIntoView({block:'center'});history.replaceState(null,'')}
 };
 addEventListener('pageshow',e=>{if(e.persisted)show();refocus()});
})();

;(() => {
 function resume(){
   const item = document.getElementById(location.hash.slice(1));
   if (!item || !item.matches('[data-entry], [data-record]') || item.hidden) return;
   if(document.activeElement?.closest('[data-entry]'))return; const link=new URLSearchParams(location.search).get('aim')==='score'&&item.querySelector('.pilot-ref a')||item.querySelector('a');
   if(link){link.focus({preventScroll:true});item.scrollIntoView({block:'center'});}
 }
 window.addEventListener('pageshow',()=>requestAnimationFrame(()=>requestAnimationFrame(resume)));
})();
