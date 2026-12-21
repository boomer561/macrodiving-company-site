'use strict';
(() => {
 const input=document.querySelector('#find-place'),list=document.querySelector('#direct-guides');
 const panel=document.querySelector('#matches'),reset=document.querySelector('#clear-place');
 const item=list.firstElementChild.cloneNode(true);
 const text=document.querySelector('#match-head'),notice=document.querySelector('#match-status');
 function hit(title,desc,href) {
  const li=item.cloneNode(true),link=li.querySelector('a');
  for(const attr of ['data-key','data-terms'])li.removeAttribute(attr);
  link.removeAttribute('target');link.removeAttribute('aria-label');
  link.href=href;link.querySelector('strong').textContent=title;
  link.querySelector('small').textContent=desc;list.append(li);
 }
 function show(){
  const term=input.value.trim(),q=guideSearch.normalize(term);
  list.replaceChildren();list.scrollTop=0;reset.hidden=!input.value;
  panel.hidden=!q;notice.textContent='';
  if(!q)return;
  const found=guideSearch.ranked(allResults,term),n=found.length;
  const line=n?'Showing '+Math.min(n,8)+' of '+n+(n===1?' match':' matches'):'No matches. Try a country, animal or camera technique.';
  text.textContent=line;notice.textContent=line;list.hidden=n===0;
  for(const r of found.slice(0,8))hit(r.name,r.group+(r.subtitle?' · '+r.subtitle:''),r.url);
  if(n>8)for(const [group,file] of Object.entries({'Destinations':'destinations.html','Marine Life':'marine-life.html','Learn':'learn.html','Gear':'learn.html'})){
   const count=found.filter(x=>x.group===group).length;
   if(count)hit('See all in '+group+' ('+count+')','Keep this search',file+'?'+(group==='Gear'?'topic=gear&':'')+'q='+encodeURIComponent(term)+(group=='Marine Life'||group=='Destinations'?'#library':'#tools'));
  }
 }
 const clear=()=>{input.value='';show();input.focus()};
 const finder=document.querySelector('.finder');
 finder.hidden=false;
 input.addEventListener('input',show);
 reset.addEventListener('click',clear);
 input.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();clear()}
  if((e.key==='ArrowDown'||e.key==='Enter')&&list.querySelector('a')){
   e.preventDefault();list.querySelector('a').focus();
  }
 });
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();clear();return}
  const li=e.target.closest('li');
  if(!li||!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();
  const next=e.key==='ArrowUp'?li.previousElementSibling:li.nextElementSibling;
  if(next)next.querySelector('a').focus();else if(e.key==='ArrowUp')input.focus();
 });
 list.addEventListener('click',e=>{
  const link=e.target.closest('a');if(!link)return;
  history.replaceState({...history.state,homeTerm:input.value,chosen:link.href},'');
 });
 function resume(){
  if(history.state?.homeTerm)input.value=history.state.homeTerm;
  show();
  const row=Array.from(list.querySelectorAll('a')).find(a=>a.href===history.state?.chosen);
  if(row){row.focus({preventScroll:true});list.scrollTop=row.offsetTop-list.offsetTop;history.replaceState(null,'')}
 }
 resume();addEventListener('pageshow',e=>{if(e.persisted)resume()});
 if(location.hash==='#find')input.focus();
})();