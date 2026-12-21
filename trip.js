/* Uses only the small visitor projection in discovery-data.js. */
(() => {
'use strict';
const $=id=>document.getElementById(id), rows=tripGuides, byId=new Map(rows.map(d=>[d.id,d]));
const STORE='macro-diving.trip-map.stops.v1';
const make=(tag,text,style)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(style)node.className=style;return node};
const link=(name,url)=>{const a=make('a',name);a.href=url;return a};
const control=(label,action,id)=>{const el=make('button',label);el.type='button';el.dataset.act=action;el.dataset.id=id;return el};
const normal=s=>(s||'').normalize('NFKD').replace(/[\u0300-\u036f’']/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const monthNames='January February March April May June July August September October November December'.split(' ');
const sortAZ=(a,b)=>a.label.localeCompare(b.label,'en');
const unique=arr=>[...new Set(arr)];
const habitats=unique(rows.flatMap(d=>d.habitats)).sort();
const species=[...new Map(rows.flatMap(d=>d.species.map(s=>[s.id,s]))).values()].sort(sortAZ);
const q=$('tm-q'),ani=$('tm-animal'),mo=$('tm-month'),hab=$('tm-habitat'),order=$('tm-order'),panel=$('tm-panel'),items=$('tm-items');
for(const s of species)ani.add(new Option(s.label,s.id));
for(const h of habitats)hab.add(new Option(h,h));
monthNames.forEach((name,i)=>mo.add(new Option(name,i+1)));
let active='explore',compare=[],stops=[],region=null,limit=12,areaRows=[],matches=[],stored=true;
const search=new Map(rows.map(d=>[d.id,normal([d.label,d.country,d.region,...d.species.map(s=>s.label),...d.habitats].join(' '))]));
function loadStops(){
 try{
  const saved=JSON.parse(localStorage.getItem(STORE)||'[]');
  if(Array.isArray(saved))stops=unique(saved.filter(k=>byId.has(k)));
 }catch{stored=false}
}
function saveStops(){
 try{
  if(stops.length)localStorage.setItem(STORE,JSON.stringify(stops));
  else localStorage.removeItem(STORE);
  stored=true;
 }catch{stored=false}
}
function sync(){
 $('tm-storage').textContent=stored?'My trip saves destination names in this browser only. Comparisons last until you reload. Your guide notebooks stay separate.':'Browser storage is unavailable. Changes to this trip last only on this page. Previously stored trips may still be on the device.';
 $('savedTotal').textContent=stops.length;
 $('compTotal').textContent=compare.length;
 $('tm-float').hidden=active!=='explore'||!(compare.length||stops.length);
 $('tm-note').textContent=compare.length===3?'Limit reached · 3 of 3':compare.length?compare.length+' of 3 selected':stops.length+' saved';
 $('tm-check').hidden=!compare.length;
 $('tm-itinerary').hidden=!stops.length;
 document.querySelectorAll('[data-act="save"],[data-act="compare"]').forEach(btn=>{
  const save=btn.dataset.act==='save',id=btn.dataset.id,on=(save?stops:compare).includes(id);
  btn.textContent=save?(on?'✓ Saved':'+ Save'):(on?'✓ Compare':'Compare');
  btn.setAttribute('aria-label',(save?(on?'Remove from trip':'Save to trip'):(on?'Remove from comparison':'Compare'))+' · '+byId.get(id).label);
  btn.setAttribute('aria-pressed',String(on));
  if(!save)btn.setAttribute('aria-disabled',String(!on&&compare.length>=3));
 });
}
function say(text){$('tm-message').textContent=text}
const matchSeason=d=>d.seasons.filter(s=>!mo.value||s.months.includes(Number(mo.value)));
function find(){
 const words=normal(q.value).split(' ');
 return rows.filter(d=>words.every(w=>search.get(d.id).includes(w))&&
 (!ani.value||d.species.some(s=>s.id===ani.value))&&
 (!hab.value||d.habitats.includes(hab.value))&&(!mo.value||matchSeason(d).length));
}
function nameArea(part){
 const names=unique(part.map(d=>d.country||d.region||d.label));
 return names.length<3?names.join(' · '):names[0]+' + '+(names.length-1)+' areas';
}
function groupPoints(){
 const width=$('tm-canvas').clientWidth||530;
 let groups=matches.filter(d=>d.point).map(d=>({x:(180+d.point[1])/360,y:(90-d.point[0])/180,data:[d]}));
 const minDist=width>435?44:38;
 const fit=(x,max)=>Math.max(12,Math.min(max-12,x*max));
 const xy=g=>[fit(g.x,width),fit(g.y,width/2)];
 // Merge close destinations into a single accessible control at this width.
 while(groups.length>1){
  let pair=null,best=minDist;
  const pos=groups.map(xy);
  for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){
   const dist=Math.hypot(pos[i][0]-pos[j][0],pos[i][1]-pos[j][1]);
   if(dist<best){best=dist;pair=[i,j]}
  }
  if(!pair)break;
  const [i,j]=pair,left=groups[i],right=groups[j],w=left.data.length/(left.data.length+right.data.length);
  left.x=left.x*w+right.x*(1-w);left.y=left.y*w+right.y*(1-w);
  left.data.push(...right.data);groups.splice(j,1);
 }
 return groups.map(g=>({pos:xy(g),data:g.data}));
}
function drawMap(){
 const markers=$('tm-markers');markers.replaceChildren();
 let count=0;
 for(const group of groupPoints()){
  const part=group.data;count+=part.length;
  const label=part.length===1?part[0].label:nameArea(part);
  const btn=make('button'),[x,y]=group.pos;
  btn.type='button';btn.style.left=x+'px';btn.style.top=y+'px';
  btn.className=x<110?'tm-west':x>$('tm-canvas').clientWidth-110?'tm-east':'';
  btn.setAttribute('aria-label',label+' · '+part.length+(part.length===1?' guide':' guides'));
  btn.dataset.tip=label;
  btn.setAttribute('aria-pressed',String(!!region&&region.size===part.length&&part.every(d=>region.has(d.id))));
  btn.append(make('span',part.length));
  btn.addEventListener('click',()=>{
   region=btn.getAttribute('aria-pressed')==='true'?null:new Set(part.map(d=>d.id));limit=12;
   update();$('tm-list').focus({preventScroll:true});
   if(matchMedia('(max-width:820px)').matches)$('tm-list').scrollIntoView();
  });
  markers.append(btn);
 }
 $('tm-extent').textContent=count+' of '+matches.length+' matches mapped';
 $('tm-zone').textContent=region?nameArea(areaRows):'Worldwide';
 $('tm-all').hidden=!region;
 $('tm-pin-note').textContent=!count?'No broad markers for these filters. Use the list.':region?'Selected area shown in the list.':'Select a number to see nearby guides.';
}
function evidence(d,node){
 const field=(name)=>{const box=make('div',null,'tm-field');box.append(make('strong',name));node.append(box);return box};
 const habitat=field('Habitat');habitat.append(d.habitats.join(' · ')||'No habitat listed');
 const animals=field('Species in the guide');
 if(d.species.length){
  const selection=d.species.slice().sort((a,b)=>Number(b.id===ani.value)-Number(a.id===ani.value));
  const rest=make('details');rest.append(make('summary','All '+selection.length+' links'));
  selection.forEach((s,i)=>{const p=make('p');p.append(link(s.label,s.guidePath));if(s.scope)p.append(make('small',s.scope));(i<2?animals:rest).append(p)});
  if(selection.length>2){rest.firstChild.textContent='Show '+(selection.length-2)+' more';animals.append(rest)}
 }else animals.append('No species links listed');
 const seasons=field('Season notes');
 if(!d.seasons.length)seasons.append('No monthly notes listed');
 const calendar=make('details');calendar.append(make('summary','Other months'));
 const relevant=mo.value?matchSeason(d)[0]:d.seasons[0];
 if(!relevant&&d.seasons.length)seasons.append('No note for '+monthNames[Number(mo.value)-1]);
 for(const s of d.seasons){
  const labels=s.months.map(m=>monthNames[m-1].slice(0,3)).join(', ');
  const p=make('p',labels+' · '+s.summary);
  if(s.qualification)p.append(make('small',s.qualification));
  (s===relevant?seasons:calendar).append(p);
 }
 if(calendar.childElementCount>1)seasons.append(calendar);
}
function controls(d,where){
 const box=make('div',null,'tm-buttons');
 if(where!=='trip')box.append(control('','compare',d.id));
 if(where!=='trip')box.append(control('','save',d.id));
 else{
  const at=stops.indexOf(d.id);
  for(const [code,label] of [['up','↑ Earlier'],['down','↓ Later'],['remove','Remove']]){
   const b=control(label,code,d.id);b.setAttribute('aria-label',label+' · '+d.label);
   b.disabled=(code==='up'&&!at)||(code==='down'&&at===stops.length-1);box.append(b);
  }
 }
 return box;
}
function card(d,where='explore'){
 const el=make('article',null,where==='explore'?'tm-result':where==='trip'?'tm-stop':'tm-side');
 el.id='row-'+d.id;
 if(where==='trip')el.append(make('span',stops.indexOf(d.id)+1,'tm-number'));
 if(d.photo){
  const img=make('img',null,'tm-img');img.src=d.photo.path;img.alt=d.photo.alt;img.loading='lazy';el.append(img);
 }else if(where!=='compare')el.append(make('div'));
 const content=make('div'),title=make('h3'),details=make('details');
 title.append(link(d.label,d.guidePath));content.append(title);
 content.append(make('p',(d.region?.includes(d.country)?d.region:unique([d.country,d.region].filter(Boolean)).join(' · '))||'Regional details unavailable','tm-country'));
 if(!d.point)content.append(make('p','List only · no regional marker'));
 if(where==='explore'){
  if(ani.value){const s=d.species.find(x=>x.id===ani.value);content.append(make('p',s.label+' · '+s.scope,'tm-match'))}
  if(mo.value)content.append(make('p',matchSeason(d)[0].summary,'tm-match'));
  if(hab.value)content.append(make('p',hab.value,'tm-match'));
 }
 content.append(controls(d,where));
 if(d.photo){
  const p=make('div',null,'tm-by');p.append(link('Photo · '+d.photo.credit,d.photo.notes));content.append(p);
 }
 if(where==='compare')evidence(d,content);
 else{details.append(make('summary','Guide details'));evidence(d,details);content.append(details)}
 if(d.connections.length){const tools=make('div',null,'tm-links');for(const c of d.connections){const a=link(c.label,c.guidePath);if(c.guidePath.startsWith('guide-')){a.textContent='Related lesson';a.setAttribute('aria-label',c.label)}tools.append(a)};content.append(tools)}
 el.append(content);
 return el;
}

function showResults(){
 items.replaceChildren(...areaRows.slice(0,limit).map(d=>card(d)));
 const n=areaRows.length;
 $('tm-empty').hidden=!!n;
 $('tm-count').textContent=n+(n===1?' destination':' destinations');
 $('tm-more').hidden=n<=limit;
 $('tm-more').textContent='Show more · '+Math.min(limit,n)+' of '+n;
 sync();
}
function update(){
 matches=find();
 areaRows=matches.filter(d=>!region||region.has(d.id));
 if(order.value==='az')areaRows.sort(sortAZ);
 $('tm-context').hidden=!ani.value&&!hab.value&&!mo.value;
 $('tm-context').textContent='Only documented matches appear. Species links can be regional. Month notes include cautions as well as favorable periods.';
 drawMap();showResults();
}
function renderPanel(){
 const trip=active==='trip',ids=trip?stops:compare;
 $('tm-panel-title').textContent=trip?'My trip':'Compare destinations';
 $('tm-panel-intro').textContent=trip?'Arrange your saved stops in the order you want to visit them. Use each guide to plan the details.':'Choose up to three places on the map. Check the guide for local conditions and regional species records.';
 const result=$('tm-panel-rows');result.className=trip?'':'tm-scroll';
 result.replaceChildren(...ids.map(id=>card(byId.get(id),active)));
 if(!ids.length){
  const empty=make('div',null,'tm-empty');
  const go=make('button','Explore destinations');go.type='button';go.dataset.mode='explore';
  empty.append(make('h3',trip?'No saved stops yet':'No places selected'),make('p',trip?'Select Save beside a guide to add a stop.':'Select Compare beside each guide you want to see here.'),go);
  result.append(empty);
 }
 $('tm-erase').hidden=!trip||!stops.length;
 confirmClear(false);sync();
}
function confirmClear(on){$('tm-clear').hidden=on;$('tm-confirm').hidden=!on}
function mode(key){
 active=key;say('');
 document.querySelectorAll('.tm-tabs button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===key)));
 panel.hidden=key==='explore';$('tm-explore').hidden=!panel.hidden;
 if(panel.hidden){$('tm-panel-rows').replaceChildren();update()}
 else{items.replaceChildren();renderPanel()}
 document.querySelector('.tm-tabs [aria-pressed=true]').focus({preventScroll:true});
 window.scrollTo(0,0);
}
function reset(){
 q.value=ani.value=mo.value=hab.value='';order.value='picks';region=null;limit=12;update();say('');q.focus();
}
function apply(action,key){
 if(!byId.has(key))return;
 const name=byId.get(key).label;
 if(action==='compare'){
  if(compare.includes(key))compare=compare.filter(k=>k!==key);
  else if(compare.length<3)compare.push(key);
  else{say('Three places selected. Remove one to add another.');return}
 }else{
  const at=stops.indexOf(key);
  if(action==='save'||action==='remove'){
   if(at>=0)stops.splice(at,1);else if(action==='save')stops.push(key);
  }else if(action==='up'||action==='down'){
   const next=at+(action==='up'?-1:1);
   if(at<0||next<0||next>=stops.length)return;
   stops.splice(at,1);stops.splice(next,0,key);
  }else return;
  saveStops();
 }
 if(active==='explore')sync();
 else{
  renderPanel();
  const block=$('row-'+key);
  const target=block&&[...block.querySelectorAll('button')].find(b=>!b.disabled&&b.dataset.act===action);
  (target||block?.querySelector('a')||$('tm-panel-title')).focus({preventScroll:true});
 }
 if(active==='explore'&&compare.length===3)$('tm-note').textContent='3 of 3 · Remove one to swap';
 say(action==='compare'?name+(compare.includes(key)?' added to comparison.':' removed from comparison.'):name+(stops.includes(key)?' is stop '+(stops.indexOf(key)+1)+' in My trip.':' removed from My trip.'));
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.mode)mode(b.dataset.mode);
 if(b.dataset.act)apply(b.dataset.act,b.dataset.id);
 if(b.hasAttribute('data-reset'))reset();
});
$('tm-reset').onclick=reset;
$('tm-all').onclick=()=>{region=null;limit=12;update();$('tm-list').focus({preventScroll:true})};
$('tm-more').onclick=()=>{
 const next=limit;limit+=12;showResults();
 items.children[next]?.querySelector('a')?.focus();
};
$('tm-clear').onclick=()=>{confirmClear(true);$('tm-no').focus()};
$('tm-no').onclick=()=>{confirmClear(false);$('tm-clear').focus()};
$('tm-yes').onclick=()=>{
 stops=[];saveStops();renderPanel();$('tm-panel-title').focus();
 say(stored?'Trip cleared in this browser.':'Cleared for this page only. Browser storage is unavailable.');
};
for(const input of [q,ani,hab,mo,order]){
 input.addEventListener(input===q?'input':'change',()=>{
  if(input!==order)region=null;
  limit=12;say('');update();
 });
}
window.addEventListener('pageshow',ev=>{
 if(!ev.persisted)return;
 if(stored)loadStops();
 if(active==='explore')sync();else renderPanel();
});
window.addEventListener('storage',e=>{
 if(e.key!==STORE)return;
 loadStops();if(active==='explore')sync();else renderPanel();
});
// Keep the originating list, filters and clicked guide on ordinary browser Back.
$('tm-items').addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 const row=a.closest('article');
 history.replaceState({...history.state,mapReturn:{q:q.value,animal:ani.value,habitat:hab.value,month:mo.value,order:order.value,
  limit,region:region?[...region]:null,row:row.id}},'');
});
function returnToList(){
 const past=history.state?.mapReturn;if(!past)return;
 const from=byId.get(past.row.slice(4));if(!from)return;
 q.value=past.q;ani.value=past.animal;hab.value=past.habitat;mo.value=past.month;order.value=past.order;
 region=past.region?new Set(past.region):null;limit=past.limit;
 update();$(past.row)?.querySelector('a')?.focus({preventScroll:true});
 history.replaceState({...history.state,mapReturn:null},'');
}
loadStops();update();window.addEventListener('pageshow',returnToList);
new ResizeObserver(()=>{if(active==='explore')drawMap()}).observe($('tm-canvas'));
})();