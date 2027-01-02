// Map and directory state remain in links. Never read or send a visitor's notes.
(() => {
 const params=new URLSearchParams(location.search);
 const link=document.querySelector('[data-pilot-origin]');
 if(!link)return;
 const from=params.get('from'), source=params.get('guide');
 if(!['map','directory'].includes(from)||!link.dataset.pilotOrigin.split(' ').includes(source))return;
 const map=from==='map',url=new URL(map?'/trip-map.html':'/destinations.html',location.href);
 for(const key of ['q','dive','animal','species','env','ocean','sort',...(map?['month','area','place','members','atlas']:['country','kind'])]){
   const v=params.get(key);if(v&&v.length<=120)url.searchParams.set(key,v);
 }
 url.searchParams.set('aim','score');
 if(map){
   const picked=params.get('cmp')||'';
   if(/^[a-z0-9-]{1,50}(,[a-z0-9-]{1,50}){0,2}$/.test(picked))url.searchParams.set('cmp',picked);
   if(['compare','trip'].includes(params.get('panel')))url.searchParams.set('panel',params.get('panel'));
 }
 url.hash=(map?'row-':'place-')+source;
 const text=map?'← Back to Trip Map':'← Back to destinations';
 for(const a of document.querySelectorAll('[data-night-chapter]')){
   const next=new URL(a.href),filters=new URLSearchParams(url.search);
   filters.delete('aim');filters.set('guide',source);filters.set('from',from);
   next.search=filters.toString();a.href=next.href;
 }
 link.href=url.href;link.textContent=text;link.parentElement.hidden=false;
 for(const b of document.querySelectorAll('a[data-oc-back]')){b.href=link.href;b.textContent=text}
})();