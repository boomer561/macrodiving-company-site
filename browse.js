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
 for(const k of ['q','group','habitat','place','country','kind','animal'])if(data[k])sp.set(k,data[k]);
 return sp.size?'?'+sp.toString():'';
}
(()=>{
 const box=document.getElementById('directory');
 if(!box)return;
 const controls=Array.from(box.querySelectorAll('[data-control]'));
 const rows=Array.from(box.querySelectorAll('[data-entry]'));
 const search=controls[0],reset=box.querySelector('button[data-clear]');
 const state=new URLSearchParams(location.hash==='#directory'?'':location.search);
 if(location.hash.startsWith('#filter:')){
   const previous=new URLSearchParams(location.hash.slice(8));for(const it of controls)state.set(it.name,previous.get(it.name)||'');
 }
 for(const el of controls){
   const v=(state.get(el.name)||'').slice(0,120);
   if(el.tagName==='INPUT'||Array.from(el.options).some(o=>o.value===v))el.value=v;
 }
 const region=box.querySelector('[role=status]');
 const list=box.querySelector('ul');
 function show(changed=false){
   const data={};for(const el of controls)data[el.name]=el.value.trim();
   let n=0;
   const qs=queryFor(data);
   const order=new Map(guideSearch.ranked(allResults,data.q).map((x,i)=>[x.url,i]));
   const score=row=>order.get(row.querySelector('a.read').getAttribute('href').split('?')[0]);
   const visible=[];
   for(const row of rows){
     const a=row.querySelector('a.read');
     if(!a.dataset.base)a.dataset.base=a.getAttribute('href').split('?')[0];
     row.hidden=!(order.has(a.dataset.base)&&fits(row.dataset,data));
     if(!row.hidden){n++;visible.push(row)}
     a.href=a.dataset.base+qs;
     if(!a.dataset.readerPage){
       a.removeAttribute('target');
       if(a.hasAttribute('aria-label'))a.setAttribute('aria-label',a.getAttribute('aria-label').split(' · open')[0]);
     }
   }
   if(guideSearch.normalize(data.q))visible.sort((a,b)=>score(a)-score(b));
   for(const row of visible)row.parentElement.append(row);
   reset.disabled=!qs;
   box.querySelector('[data-zero]').hidden=n!==0;
   region.textContent=qs?n+' of '+rows.length+' guides':rows.length+' guides';
   if(changed){
    const newHash=location.pathname+qs+'#library';
    try{history.replaceState(null,'',newHash)}catch(ignore){}
   }
 }
 function clear(){for(const el of controls)el.value='';show(true);search.focus()}
 for(const b of box.querySelectorAll('[data-clear]'))b.addEventListener('click',clear);
 for(const el of controls)el.addEventListener(el===search?'input':'change',()=>show(true));
 search.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=list.querySelector('li:not([hidden]) a');if(a)a.focus()}});
 for(const b of box.querySelectorAll('button[data-suggestion]'))b.addEventListener('click',()=>{
   for(const el of controls)el.value='';const dest=controls.find(c=>c.name===b.dataset.field);
   dest.value=b.dataset.suggestion;show(true);dest.focus();
 });
 show();box.querySelector('[data-tools]').hidden=false;
 const comingBack=document.getElementById(location.hash.slice(1));
 if(comingBack&&comingBack.hasAttribute('data-entry')&&!comingBack.hidden){
  comingBack.querySelector('a').focus({preventScroll:true});comingBack.scrollIntoView({block:'center'});
 }
 box.addEventListener('click',e=>{
  const row=e.target.closest('[data-entry]');
  if(row&&e.target.closest('a'))history.replaceState({card:row.id},'');
 });
 const refocus=()=>{
  const row=document.getElementById(history.state?.card||'');
  if(row&&!row.hidden){row.querySelector('a').focus({preventScroll:true});row.scrollIntoView({block:'center'});history.replaceState(null,'')}
 };
 addEventListener('pageshow',e=>{if(e.persisted)show();refocus()});
})();

;(() => {
 function resume(){
   const item = document.getElementById(location.hash.slice(1));
   if (!item || !item.matches('[data-entry], [data-record]') || item.hidden) return;
   const link=item.querySelector('a');
   if(link){link.focus({preventScroll:true});item.scrollIntoView({block:'center'});}
 }
 window.addEventListener('pageshow',()=>requestAnimationFrame(()=>requestAnimationFrame(resume)));
})();
