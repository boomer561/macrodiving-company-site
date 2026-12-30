/* Uses only the small visitor projection in discovery-data.js. */
(() => {
'use strict';
const $=id=>document.getElementById(id), dd=diveDiscovery;
const rows=tripGuides.map(row=>{
 const ref=dd.record(row.id);
 const d={...row,label:dd.canonical(row.id)||dd.related(row.id).length>1?ref.placeLabel:row.label,guidePath:ref.guidePath};
 if(dd.canonical(row.id)){
  d.connections=row.connections.map(c=>c.guidePath.startsWith(row.guidePath+'#')?
    {...c,guidePath:ref.guidePath+'#trip-planner'}:c);
 }
 return d;
});
const byId=new Map(rows.map(d=>[d.id,d]));
const existing=(ids,key)=>ids.includes(key)?key:ids.find(id=>dd.place(id)===dd.place(key));
let matchIds=new Set();
const scoreCopy=id=>$('oc-'+id).content.firstElementChild.cloneNode(true);
const STORE='macro-diving.trip-map.stops.v1';
const make=(tag,text,style)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(style)node.className=style;return node};
const link=(name,url)=>{const a=make('a',name);a.href=url;return a};
const control=(label,action,id)=>{const el=make('button',label);el.type='button';el.dataset.act=action;el.dataset.id=id;return el};
const normal=s=>(s||'').normalize('NFKD').replace(/[\u0300-\u036f’']/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const monthNames='January February March April May June July August September October November December'.split(' ');
const sortAZ=(a,b)=>a.label.localeCompare(b.label,'en');
const unique=arr=>[...new Set(arr)];
const water=waterFilters, dive=water.dive,animal=water.animal;
const params=new URLSearchParams(location.search);
const sort=destinationTools.map(params);
const requestedPlace=params.get('place');
let place=byId.has(requestedPlace)?requestedPlace:rows.find(d=>dd.place(d.id)===requestedPlace)?.id||'';
water.restore(params);
const species=[...new Map(rows.flatMap(d=>d.species.map(s=>[s.id,s]))).values()].sort(sortAZ);
const q=$('tm-q'),ani=$('tm-animal'),mo=$('tm-month'),hab=$('tm-habitat'),order=$('tm-order'),panel=$('tm-panel'),items=$('tm-items');
for(const s of species)ani.add(new Option(s.label,s.id));
const requested=params.get('species')||(!animal.value && params.get('animal'));
if(requested && species.some(s=>s.id===requested))ani.value=requested;

monthNames.forEach((name,i)=>mo.add(new Option(name,i+1)));
q.value=(params.get('q')||'').slice(0,90);
if(/^(?:[1-9]|1[0-2])$/.test(params.get('month')))mo.value=params.get('month');
let active='explore',compare=[],stops=[],region=null,limit=12,areaRows=[],matches=[],stored=true;
const search=new Map(rows.map(d=>[d.id,normal([d.label,d.country,d.region,...d.species.map(s=>s.label),...water.settings(d.id),...water.styles(d.id)].join(' '))]));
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
// Keep the selection local to this page and its internal return links.
function fromPicks(ids){
 const picked=[];
 for(const id of ids){
   if(byId.has(id)&&!existing(picked,id)&&picked.length<3)picked.push(id);
 }
 return picked;
}
function bindScores(){
 dd.shortlist(areaRows.map(d=>d.id), dd.search(), compare);
 for(const link of document.querySelectorAll('.pilot-ref a')){
   const href=new URL(link.href);
   if(compare.length)href.searchParams.set('cmp',compare.join(','));
   else href.searchParams.delete('cmp');
   if(active!=='explore')href.searchParams.set('panel',active);
   else href.searchParams.delete('panel');
   link.href=href.href;
 }
}
function restorePanel(which,id,why=false){
 if((which==='compare'?compare:which==='trip'?stops:[]).includes(id)){
   mode(which);
   const row=$('row-'+id);
   const anchor=(why&&row?.querySelector('.pilot-ref a'))||row?.querySelector('h3 a');
   anchor?.focus({preventScroll:true});
   anchor?.scrollIntoView({block:'center'});
   // Initial fragment navigation may reset focus to the body after the
   // panel is drawn. Respect any intervening choice or a later Back.
   if(document.readyState!=='complete'){
     window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
       if(!anchor?.isConnected || active!==which || location.hash!=='#row-'+id)return;
       if(document.activeElement===document.body || document.activeElement===anchor.closest('article')){
         anchor.focus({preventScroll:true});
         anchor.scrollIntoView({block:'center'});
       }
     }),{once:true});
   }
   return true;
 }
 return false;
}

function sync(){
 bindScores();
 $('tm-storage').textContent=stored?'My trip saves destinations in this browser only. Use App transfer to move a list of places. Notes and comparisons stay separate.':'Browser storage is unavailable. Changes to this trip last only on this page. Previously stored trips may still be on the device.';
 $('savedTotal').textContent=stops.length;
 $('compTotal').textContent=compare.length;
 $('tm-float').hidden=active!=='explore'||!(compare.length||stops.length);
 $('tm-note').textContent=compare.length===3?'Limit reached · 3 of 3':compare.length?compare.length+' of 3 selected':stops.length+' saved';
 $('tm-check').hidden=!compare.length;
 $('tm-itinerary').hidden=!stops.length;
 document.querySelectorAll('[data-act="save"],[data-act="compare"]').forEach(btn=>{
  const save=btn.dataset.act==='save',id=btn.dataset.id,on=!!existing(save?stops:compare,id);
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
 const pool=rows.filter(d=>(!place||place===d.id)&&words.every(w=>search.get(d.id).includes(w))&&
 (!ani.value||d.species.some(s=>s.id===ani.value))&&
 (!mo.value||matchSeason(d).length));
 water.refresh(pool.filter(d=>!region||region.has(d.id)).map(d=>d.id));
 matchIds=new Set(pool.filter(d=>water.accepts(d.id)).map(d=>d.id));
 const picked=dd.select(matchIds,dive.value);
 return pool.filter(d=>picked.has(d.id));
}
function nameArea(part){
 const names=unique(part.map(d=>d.country||d.region||d.label));
 return names.length<3?names.join(' · '):names[0]+' + '+(names.length-1)+' areas';
}
// The primary dive-style control and the tucked-away options share one filter model.
const refine=$('refine'), extra=$('tm-options'), pills=$('tm-chips');
const optional=[dive,animal,hab,ani,mo];
function toggleExtras(open) {
  extra.hidden=!open;
  refine.setAttribute('aria-expanded',String(open));
}
refine.addEventListener('click',()=>toggleExtras(extra.hidden));
extra.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'){ev.preventDefault();toggleExtras(false);refine.focus();}
});
function refreshExtras(){
  const chosen=optional.filter(input=>input.value);
  $('refine-count').textContent=chosen.length||'';
  $('tm-reset').hidden=!chosen.length&&!q.value&&!region&&!place&&!canvasState();
  refine.setAttribute('aria-label',chosen.length?'Filters, '+chosen.length+' active':'Filters');
  pills.replaceChildren();
  for(const input of chosen){
    const text=input.selectedOptions[0].textContent.replace(/\s*\(\d+\)$/,'');
    const btn=make('button',text+'  ×');
    btn.type='button';
    btn.setAttribute('aria-label','Remove '+text);
    btn.addEventListener('click',()=>{
      input.value='';
      input.dispatchEvent(new Event('change',{bubbles:true}));
      refine.focus();
    });
    pills.append(btn);
  }
  const destination=$('style-shortcut');
  destination.hidden=!dive.value;
  if(dive.value){
    destination.href=document.querySelector('.uw-read').href;
    destination.textContent=dive.value==='blackwater'?'Explore blackwater dives →':'Compare muck dives →';
  }
}
// Fixed order is the unchanged visitor guide order. Keep every geographic member
// in history, even if the current animal hides it or a zoom splits the marker.
function encodeArea(){
  if(!region)return '';
  return rows.map(d=>region.has(d.id)?'1':'0').join('').match(/.{4}/g).map(x=>parseInt(x,2).toString(16)).join('');
}
function readArea(value){
  if(!/^[0-9a-f]{36,37}$/.test(value||''))return null;
  const names=rows.filter((row,i)=>parseInt(value[Math.floor(i/4)],16)&(8>>(i%4))).map(d=>d.id);
  return names.length?new Set(names):null;
}
function pilotLink(score,sourceId,filters){
 const a=score.querySelector('.pilot-ref a');
 if(!a)return;
 const url=new URL(a.getAttribute('href'),location.href);
 url.search='';
 for(const k of ['q','animal','species','env','dive','ocean','sort','month','area','place','members','atlas']){
   if(filters.get(k))url.searchParams.set(k,filters.get(k));
 }
 url.searchParams.set('from','map');url.searchParams.set('guide',sourceId);
 a.href=url.href;
}

// Keep the map's geographic families separate from the active guide for each place.
const tripCanvas = (() => {
 const canvas=$('tm-canvas'), land=$('tm-geo'), pins=$('tm-markers');
 const places=new Map(window.pilotMapPlaces.map(p=>[p.sourceId,p]));
 const details=d=>places.get(d.id);
 const pointKey=d=>details(d).point.join(',');
 const anchors=new Map();
 for(const d of rows){
  if(!details(d).point)continue;
  const key=pointKey(d);
  if(!anchors.has(key))anchors.set(key,[]);
  anchors.get(key).push(d);
 }
 const atSamePoint=d=>distinct(anchors.get(pointKey(d)))>1;
 const family=part=>new Set(part.flatMap(d=>dd.related(d.id)));
 const title=d=>details(d).choiceLabel;
 const distinct=part=>dd.count(part.map(d=>d.id));
 const maxZoom=512, gap=46, edge=24;
 const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
 let zoom=1, cx=.5, cy=.5;
 function move(z,x,y){
  zoom=clamp(z,1,maxZoom);
  const span=.5/zoom;
  cx=clamp(x,span,1-span);
  cy=clamp(y,span,1-span);
 }
 function reset(){move(1,.5,.5)}
 function state(){
  return zoom===1?'':[Math.round(zoom*1000),Math.round(cx*1e6),Math.round(cy*1e6)].join('.');
 }
 function restore(raw){
  reset();
  if(!/^\d{4,6}\.\d{1,7}\.\d{1,7}$/.test(raw||''))return;
  const [z,x,y]=raw.split('.').map(Number);
  if(z>=1000&&z<=maxZoom*1000&&x<=1e6&&y<=1e6)move(z/1000,x/1e6,y/1e6);
 }
 const project=d=>{
  const [lat,lon]=details(d).point;
  return {x:(180+lon)/360,y:(90-lat)/180};
 };
 function dimensions(){
  const w=canvas.clientWidth||530,h=canvas.clientHeight||265;
  return {w,h,dx:Math.max(1,w-2*edge),dy:Math.max(1,h-2*edge)};
 }

 // Build once per viewport. Leaves are real shared anchors. Each zoom step
 // can only split existing branches, never shuffle destinations between them.
 let forest,shape;
 function branches(dx,dy){
  if(shape===dx+'x'+dy)return forest;
  shape=dx+'x'+dy;
  forest=[...anchors.values()].map(data=>({...project(data[0]),data,weight:1}));
  while(forest.length>1){
   let left,right,best=gap*gap;
   for(let a=0;a<forest.length;a++)for(let b=a+1;b<forest.length;b++){
    const x=dx*(forest[a].x-forest[b].x),y=dy*(forest[a].y-forest[b].y);
    if(x*x+y*y<best){best=x*x+y*y;left=a;right=b}
   }
   if(left===undefined)break;
   const a=forest[left],b=forest[right],weight=a.weight+b.weight;
   forest[left]={
    x:(a.x*a.weight+b.x*b.weight)/weight,y:(a.y*a.weight+b.y*b.weight)/weight,
    data:a.data.concat(b.data),weight,children:[a,b],
    split:Math.min(gap/Math.sqrt(best),a.split||Infinity,b.split||Infinity)
   };
   forest.splice(right,1);
  }
  return forest;
 }
 function groups(){
  const {w,h,dx,dy}=dimensions(),out=[];
  function collect(branch){
   if(branch.children&&zoom>=branch.split){branch.children.forEach(collect);return}
   const x=w/2+dx*zoom*(branch.x-cx),y=h/2+dy*zoom*(branch.y-cy);
   out.push({pos:[x,y],data:branch.data});
  }
  branches(dx,dy).forEach(collect);
  return out;
 }
 function fit(part){
  const points=part.filter(d=>details(d).point).map(project);
  if(!points.length){reset();return}
  const xx=points.map(p=>p.x),yy=points.map(p=>p.y);
  const a=Math.min(...xx),b=Math.max(...xx),c=Math.min(...yy),d=Math.max(...yy);
  const level=a===b&&c===d?Math.max(zoom,16):Math.min(maxZoom,.82/(b-a),.82/(d-c));
  move(level,(a+b)/2,(c+d)/2);
 }
 function changeZoom(factor,x=0,y=0){
  const {dx,dy}=dimensions(),z=clamp(zoom*factor,1,maxZoom);
  move(z,cx+x*(1/zoom-1/z)/dx,cy+y*(1/zoom-1/z)/dy);
 }
 function button(text,label,handler){
  const b=make('button',text);
  b.type='button';
  if(label)b.setAttribute('aria-label',label);
  b.addEventListener('click',handler);
  return b;
 }
 function goToResults(){
  const first=$('tm-items').querySelector('h3 a')||$('tm-list');
  first.focus({preventScroll:true});
  first.scrollIntoView({block:matchMedia('(max-width:820px)').matches?'center':'nearest'});
 }
 function select(part,one=false){
  // Retain all original guide IDs, even for families temporarily hidden
  // by an animal filter or represented by a specialist page.
  region=family(part);
  limit=12;
  if(one||distinct(part)===1){
   fit(part);
   update();goToResults();
   return;
  }
  if(new Set(part.map(pointKey)).size>1)fit(part);
  update();
  pickerTitle.focus({preventScroll:true});
  picker.scrollIntoView({block:'nearest'});
 }

 const tools=make('div',null,'tm-map-tools');
 tools.setAttribute('role','group');tools.setAttribute('aria-label','Map view');
 const meter=make('span',null,'tm-zoom-level');
 const smaller=button('−','Zoom out',()=>{changeZoom(.5);update()});
 const larger=button('+','Zoom in',()=>{changeZoom(2);update()});
 const fitButton=button('Fit places','Fit places matching all current filters',()=>{fit(matches);update()});
 const world=button('World','World view',()=>{reset();update()});
 tools.append(smaller,meter,larger,fitButton,world);
 for(const b of [smaller,larger,fitButton,world])b.setAttribute('aria-controls','tm-canvas');
 $('tm-zone').parentElement.append(tools);
 const skip=make('a','Skip map to the results','tm-map-skip');
 skip.href='#tm-list';
 const help=make('span','Use plus and minus to zoom, arrow keys to pan, Home for the world. Select a number to choose nearby places.','tm-a11y');
 help.id='tm-map-keys';
 const feedback=make('span',null,'tm-a11y');
 feedback.setAttribute('role','status');
 canvas.before(skip,help,feedback);
 canvas.tabIndex=0;
 canvas.setAttribute('role','group');
 canvas.setAttribute('aria-label','Interactive map of broad dive areas');
 canvas.setAttribute('aria-describedby',help.id);

 const picker=make('section',null,'tm-place-picker');
 picker.id='tm-place-picker';picker.hidden=true;
 const pickerTitle=make('h3');
 pickerTitle.id='tm-choose-place';pickerTitle.tabIndex=-1;
 picker.setAttribute('aria-labelledby',pickerTitle.id);
 const header=make('div',null,'tm-picker-head');
 header.append(pickerTitle,button('See results ↓',null,goToResults));
 const pickerNote=make('p'),options=make('ul');
 picker.append(header,pickerNote,options);
 $('tm-atlas').after(picker);
 let lastSelection='';
 function drawPicker(){
  const all=region?rows.filter(d=>region.has(d.id)):[];
  const n=distinct(all);
  $('tm-zone').textContent=n===0?'Worldwide':n===1?all[0].label:nameArea(all);
  $('tm-all').hidden=!region;
  const choices=region?matches.filter(d=>region.has(d.id)):[];
  const key=all.map(d=>d.id).join(',')+'|'+choices.map(d=>d.id).join(',');
  if(lastSelection===key)return;
  lastSelection=key;
  picker.hidden=n<2;
  options.replaceChildren();
  if(picker.hidden)return;
  const same=new Set(all.map(pointKey)).size===1;
  pickerTitle.textContent=same?'Places at this point':'Choose a place';
  const scope=same?'These places share an approximate map point.':'Numbers count places. Zoom in to separate nearby points.';
  pickerNote.textContent=choices.length===n?scope:choices.length+' of '+n+' places match your filters. '+scope;
  for(const d of choices.slice().sort(sortAZ)){
   const b=button(null,null,()=>select([d],true));
   const line=make('strong',title(d));
   b.append(line,make('span',details(d).scope));
   const notes=[];
   if(!same&&atSamePoint(d))notes.push('Shared map point');
   if(dd.related(d.id).length>1)notes.push(dd.related(d.id).length+' guides for this place');
   if(notes.length)b.append(make('small',notes.join(' · ')));
   const li=make('li');li.append(b);options.append(li);
  }
  options.scrollTop=0;
 }

 function draw(){
  if(active!=='explore')return;
  const {w,h,dx,dy}=dimensions();
  const vx=1000*w/(dx*zoom),vy=500*h/(dy*zoom);
  land.setAttribute('viewBox',[cx*1000-vx/2,cy*500-vy/2,vx,vy].join(' '));
  const step=(1000/12)/2**Math.floor(Math.log2(zoom));
  const grid=$('meridian');
  grid.setAttribute('width',step);grid.setAttribute('height',step);
  grid.firstElementChild.setAttribute('d','M0 '+step+'V0H'+step);
  const inView=new Set(),current=new Set(matches.map(d=>d.id));
  const kept=document.activeElement?.closest('#tm-markers button')?.dataset.place;
  let next,count=0;
  const controls=document.createDocumentFragment();
  for(const {pos:[x,y],data} of groups()){
   if(x<15||y<15||x>w-15||y>h-15)continue;
   const part=data.filter(d=>current.has(d.id));
   if(!part.length)continue;
   count+=part.length;part.forEach(x=>{if(x.country)inView.add(x.country)});
   const label=part.length<=3?part.map(title).join(' · '):nameArea(part);
   const total=part.length+(part.length===1?' place':' places');
   const shared=distinct(data)>1&&new Set(data.map(pointKey)).size===1;
   const b=button(null,label+' · '+total+(shared?' at one map point':''),()=>select(data));
   b.dataset.place=part[0].id;b.dataset.tip=label;
   b.style.left=x+'px';b.style.top=y+'px';
   if(x<110)b.classList.add('tm-west');
   else if(x>w-110)b.classList.add('tm-east');
   if(y<90)b.classList.add('tm-top-edge');
   if(shared)b.classList.add('tm-same-point');
   if(distinct(data)>1)b.setAttribute('aria-controls',picker.id);
   b.setAttribute('aria-pressed',String(!!region&&part.some(d=>region.has(d.id))));
   b.append(make('span',part.length));
   if(kept&&data.some(d=>d.id===kept))next=b;
   controls.append(b);
  }
  pins.replaceChildren(controls);
  const countries=Array.from(inView).sort();
  $('compass').textContent=!count?(matches.length?'No markers in view. Use Fit places.':'No matches · clear a filter to explore.'):(countries.length>3?countries.length+' countries and areas in view':countries.join(' · ')||'Regional overview')+'  /  '+count+(count===1?' place':' places');

  if(kept)(next||canvas).focus({preventScroll:true});
  const scale=Math.round(zoom*10)/10;
  meter.textContent=scale+'×';
  smaller.disabled=zoom<=1;larger.disabled=zoom>=maxZoom;
  fitButton.disabled=!matches.length;
  const extent=count+' of '+matches.length+(matches.length===1?' matching place':' matching places')+' in view';
  $('tm-extent').textContent=extent;
  if(!pointers.size)feedback.textContent='Map zoom '+scale+' times. '+extent+'.';
  $('tm-pin-note').textContent=!matches.length?'No matches. Try clearing a filter.':
   !count?'Use Fit places to see your matches.':'Choose a number. Drag to move or use two fingers to move and zoom.';
  drawPicker();
 }

 // Leave vertical page scrolling and browser shortcuts alone. A mouse or
 // pen drags directly. A second touch starts a combined pan and pinch.
 const pointers=new Map();
 let start=null,moving=false,frame=0,suppressClick=false;
 function sample(){
  const [a,b=a]=pointers.values();
  const rect=canvas.getBoundingClientRect();
  return {x:(a.x+b.x-rect.left-rect.right)/2,y:(a.y+b.y-rect.top-rect.bottom)/2,
   separation:Math.max(5,Math.hypot(a.x-b.x,a.y-b.y)),cx,cy,zoom};
 }
 function claimPinch(e){
  if(e.cancelable&&e.touches.length>1&&Array.from(e.touches).filter(t=>canvas.contains(t.target)).length>1)e.preventDefault();
 }
 canvas.addEventListener('touchstart',claimPinch,{passive:false});
 canvas.addEventListener('touchmove',claimPinch,{passive:false});
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointers.size>=2)return;
  if(!pointers.size)suppressClick=false;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  start=sample();
  if(pointers.size===2)suppressClick=true;
 });
 function drag(e){
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(e.pointerType==='touch'&&pointers.size===1)return;
  const at=sample();
  if(!moving&&pointers.size===1&&Math.hypot(at.x-start.x,at.y-start.y)<5)return;
  if(!moving){
   for(const id of pointers.keys())if(canvas.hasPointerCapture(id)===false&&e.isTrusted)canvas.setPointerCapture(id);
   moving=suppressClick=true;canvas.classList.add('tm-moving');
  }
  const {dx,dy}=dimensions();
  const z=clamp(start.zoom*at.separation/start.separation,1,maxZoom);
  move(z,start.cx+(start.x/start.zoom-at.x/z)/dx,start.cy+(start.y/start.zoom-at.y/z)/dy);
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()});
 }
 function finish(e){
  if(!pointers.delete(e.pointerId))return;
  if(pointers.size){start=sample();return}
  if(!moving)return;
  moving=false;canvas.classList.remove('tm-moving');
  cancelAnimationFrame(frame);frame=0;
  update();
 }
 window.addEventListener('pointermove',drag);
 window.addEventListener('pointerup',finish);
 window.addEventListener('pointercancel',finish);
 window.addEventListener('blur',()=>{for(const pointerId of pointers.keys())finish({pointerId})});
 canvas.addEventListener('click',e=>{
  if(suppressClick&&e.detail){e.preventDefault();e.stopPropagation()}
 },true);
 canvas.addEventListener('dblclick',e=>{
  if(e.target.closest('button')||suppressClick)return;
  const r=canvas.getBoundingClientRect();
  changeZoom(2,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
  update();
 });
 canvas.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  const distance=.25/zoom;
  switch(e.key){
   case '+':case '=':changeZoom(2);break;
   case '-':case '_':changeZoom(.5);break;
   case 'ArrowUp':move(zoom,cx,cy-distance);break;
   case 'ArrowDown':move(zoom,cx,cy+distance);break;
   case 'ArrowLeft':move(zoom,cx-distance,cy);break;
   case 'ArrowRight':move(zoom,cx+distance,cy);break;
   case 'Home':reset();break;
   default:return;
  }
  e.preventDefault();
  canvas.focus({preventScroll:true});update();
 });
 return {state,restore,reset,groups,draw};
})();
function canvasState(){return tripCanvas.state()}
function restoreCanvas(raw){tripCanvas.restore(raw)}
function resetCanvas(){tripCanvas.reset()}
function groupPoints(){return tripCanvas.groups()}
function drawMap(){tripCanvas.draw()}

function evidence(d,node){
 const field=(name)=>{const box=make('div',null,'tm-field');box.append(make('strong',name));node.append(box);return box};
 const habitat=field('Habitat or setting');
 habitat.append(water.settings(d.id).join(' · ')||'No specific setting documented');
 const styles=water.styles(d.id);
 if(styles.length)field('Dive style').append(styles.join(' · '));
 if(water.context(d.id))habitat.append(make('p',water.context(d.id)));
 const animalRecord=field('Animal records in this guide area');
 animalRecord.append(water.groups(d.id).join(' · ')||'No confirmed group matches yet');
 animalRecord.append(make('p',water.animalContext(d.id)));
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
 const context=dd.search();
 title.append(link(d.label,dd.canonical(d.id)?dd.page(d.id,context):d.guidePath));content.append(title);
 content.append(make('p',(d.region?.includes(d.country)?d.region:unique([d.country,d.region].filter(Boolean)).join(' · '))||'Regional details unavailable','tm-country'));
 if(!d.point)content.append(make('p','List only · no regional marker'));
 if(where==='explore'){
  if(ani.value){const s=d.species.find(x=>x.id===ani.value);content.append(make('p',s.label+' · '+s.scope,'tm-match'))}
  if(mo.value)content.append(make('p',matchSeason(d)[0].summary,'tm-match'));
  if(water.selected().length)content.append(make('p',water.selected().join(' · '),'tm-match'));
  if(animal.value)content.append(make('p',water.animalContext(d.id),'uw-note'));
 }
 const guideScore=scoreCopy(d.id);pilotLink(guideScore,d.id,context);
 if(where==='explore')destinationTools.specialty(guideScore,d.id,order.value);
 content.append(guideScore,controls(d,where));
 dd.decorate(d.id,guideScore,context,where==='explore'?matchIds:new Set(dd.related(d.id)),scoreCopy);
 if(d.photo){
  const p=make('div',null,'tm-by');p.append(link('Photo · '+d.photo.credit,d.photo.notes));content.append(p);
 }
 if(where==='compare')evidence(d,content);
 else{details.append(make('summary','Guide details'));evidence(d,details);content.append(details)}
 if(d.connections.length){const tools=make('div',null,'tm-links');for(const c of d.connections){const a=link(c.label,dd.canonical(d.id)&&c.guidePath.endsWith('#trip-planner')?
    dd.page(d.id,context,'#trip-planner'):c.guidePath);if(c.guidePath.startsWith('guide-')){a.textContent='Related lesson';a.setAttribute('aria-label',c.label)}tools.append(a)};content.append(tools)}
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
 destinationTools.arrange(areaRows,d=>d.id,order.value,sort.value,$('overall-note'));
 document.body.dataset.ocOrder=order.value;
 $('tm-context').hidden=!ani.value&&!mo.value;
 $('tm-place-label').parentElement.hidden=!place;
 $('tm-place-label').textContent=place?'Viewing '+byId.get(place).label:'';
 const url=new URL(location.href);
 for(const k of ['panel','cmp','aim'])url.searchParams.delete(k);
 for(const [key,value] of [['q',q.value],['month',mo.value],['area',region?[...region][0]:''],['members',encodeArea()],['atlas',canvasState()],['place',place],['animal',animal.value],['species',ani.value],['env',hab.value],['dive',dive.value],['ocean',order.value],['sort',sort.value]]){
  if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
 }
 if(url.href!==location.href)history.replaceState(history.state,'',url);
 dd.navigation(url.searchParams);refreshExtras();
 $('tm-context').textContent='Only documented matches appear. Species links can be regional. Month notes include cautions as well as favorable periods.';
 drawMap();showResults();
}
function renderPanel(){
 const moving=$('handoff-stops');if(moving)moving.hidden=active!=='trip';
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
 resetCanvas();toggleExtras(false);
 place=q.value=ani.value=mo.value=hab.value=dive.value=animal.value='';region=null;limit=12;update();say('');q.focus();
}
function apply(action,key){
 if(!byId.has(key))return;
 // A previous specialist stop keeps its original ID, even when the
 // same place is reached through a different guide. Never add it twice.
 if(action==='compare'||action==='save')key=existing(action==='save'?stops:compare,key)||key;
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
$('tm-release-place').onclick=()=>{place='';region=null;limit=12;update();q.focus()};
$('tm-all').onclick=()=>{resetCanvas();region=null;limit=12;update();$('tm-list').focus({preventScroll:true})};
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
for(const input of [q,ani,hab,dive,animal,mo,order,sort]){
 input.addEventListener(input===q?'input':'change',()=>{
  if(input===q)place='';
  if(![order,sort,animal,dive,hab].includes(input))region=null;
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
for(const container of [items,$('tm-panel-rows')])container.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 const row=a.closest('article');
 history.replaceState({...history.state,mapReturn:{q:q.value,animal:ani.value,group:animal.value,habitat:hab.value,dive:dive.value,place,month:mo.value,order:order.value,sort:sort.value,
  compare:[...compare],panel:active,limit,atlas:canvasState(),options:!extra.hidden,region:region?[...region]:null,row:row.id,why:!!a.closest(".pilot-ref")}},'');
});
function returnToList(){
 const past=history.state?.mapReturn;if(!past)return;
 if(past.compare)compare=fromPicks(past.compare);
 const from=byId.get(past.row.slice(4));if(!from)return;
 q.value=past.q;ani.value=past.animal;animal.value=past.group||'';hab.value=past.habitat;dive.value=past.dive||'';place=byId.has(past.place)?past.place:'';mo.value=past.month;const restored=destinationTools.parse(new URLSearchParams({ocean:past.order||'',sort:past.sort||''}));
 order.value=restored.axis;sort.value=restored.sort;
 restoreCanvas(past.atlas||'');toggleExtras(!!past.options);
 region=past.region?new Set(past.region):null;limit=past.limit;
 if(restorePanel(past.panel,from.id,past.why===true)){
   history.replaceState({...history.state,mapReturn:null},'');return;
 }
 update();$(past.row)?.querySelector(past.why?'.pilot-ref a':'h3 a')?.focus({preventScroll:true});
 history.replaceState({...history.state,mapReturn:null},'');
}
// Explicit guide returns restore the region and reveal a result even
// when its card is past the first page. Browser Back uses the fuller state.
restoreCanvas(params.get('atlas')||'');
const area=params.get('area'),members=readArea(params.get('members'));
if(area&&byId.has(area)&&members?.has(area)){region=members}
else if(area&&byId.has(area)){
 const group=groupPoints().find(g=>g.data.some(d=>d.id===area));
 if(group)region=new Set(group.data.map(d=>d.id));
}
compare=fromPicks((params.get('cmp')||'').split(','));
loadStops();update();
const anchor=location.hash.startsWith('#row-')?location.hash.slice(5):'';
if(anchor&&byId.has(anchor)&&!history.state?.mapReturn&&!restorePanel(params.get('panel'),anchor,params.get('aim')==='score')){
 const idx=areaRows.findIndex(d=>dd.place(d.id)===dd.place(anchor));
 if(idx!==-1){
   if(idx>=limit){limit=12*Math.ceil((idx+1)/12);showResults()}
   const row=$('row-'+areaRows[idx].id);
   // WebKit and Chromium can move focus during native #row navigation.
   // Focus the actual title after the first fragment scroll, unless another
   // control has already been chosen. History returns are handled below.
   row.scrollIntoView({block:'center'});
   window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
     if(!row.isConnected || location.hash!=='#row-'+anchor) return;
     if(document.activeElement===document.body || document.activeElement===row){
       (params.get('aim')==='score'&&row.querySelector('.pilot-ref a')||row.querySelector('h3 a'))?.focus({preventScroll:true});
     }
   }),{once:true});
 }
}
$('pilot-entry').addEventListener('click',()=>{
 history.replaceState({...history.state,cmpReturn:[...compare]},'');
});
window.addEventListener('pageshow',()=>{
 const picks=history.state?.cmpReturn;
 if(picks){
   compare=fromPicks(picks);sync();
   history.replaceState({...history.state,cmpReturn:null},'');
 }
 returnToList();
});
function tripStopPort(optionsInput) {
  "use strict";
  const {catalog,read,write,current=()=>null,changed=()=>{}}=optionsInput;
  // Compact, public *place* IDs only. A saved specialist guide stays unchanged in the store.
  const guides=new Map(),places=new Map();
  for(const [id,place,name] of catalog) {
    if (!/^[a-z0-9][a-z0-9-]{0,90}$/.test(id)||!/^[a-z0-9][a-z0-9-]{0,90}$/.test(place)||guides.has(id)||!name)
      throw new Error("Invalid public catalog.");
    guides.set(id,place);
    if(!places.has(place)||id===place) places.set(place,{id,place,name});
  }
  // Some comparison places are represented only by their specialist article.
  // Exports and imports use place ids. Keep existing article ids readable too.
  for (const place of places.keys()) if (!guides.has(place)) guides.set(place,place);
  if (!places.size) throw new Error("Public catalog unavailable.");
  let revision=0, staged=null, uncertain=false;
  const nope=status=>({status});
  const rows=ids=>ids.map(id=>places.get(guides.get(id)));
  const valid=ids=>Array.isArray(ids)&&ids.length<=guides.size&&ids.every(id=>guides.has(id));
  function snapshot() {
    if (uncertain) return nope("uncertain");
    try {
      const raw=read();
      if(raw!==null&&(typeof raw!=="string"||raw.length>20000)) return nope("blocked");
      const ids=raw===null?[]:JSON.parse(raw);
      if(!valid(ids)) return nope("blocked");
      const inView=current();
      if(inView!==null&&(!valid(inView)||JSON.stringify(ids)!==JSON.stringify(inView))) return nope("stale");
      return {status:"ok",raw,ids};
    } catch {return nope("blocked");}
  }
  function cancel() {staged=null;revision++;}
  function list(){
    const old=snapshot();return old.status==="ok"?{status:"ok",saved:rows(old.ids)}:old;
  }
  function exportCode() {
    cancel();
    const s=list();if(s.status!=="ok")return s;
    const unique=[...new Set(s.saved.map(row=>row.place))];
    return unique.length?{status:"export",text:"MD1 "+unique.join(","),count:unique.length,stops:unique.map(key=>places.get(key))}:nope("empty");
  }
  function review(text) {
    cancel();
    if(typeof text!=="string"||text.length>16000||!/^(?:MD1 )[a-z0-9-]+(?:,[a-z0-9-]+)*$/.test(text)||/[\r\n]/.test(text))
      return nope("invalid");
    const spec=text.slice(4).split(",");
    if(spec.length>guides.size||spec.some(key=>!places.has(key)))return nope("invalid");
    const old=snapshot();if(old.status!=="ok")return old;
    const existing=rows(old.ids),present=new Set(existing.map(item=>item.place));
    const additions=[],seen=new Set(),skipped=[];
    for(const key of spec) {
      if(seen.has(key)||present.has(key)) skipped.push(places.get(key));
      else additions.push(places.get(key));
      seen.add(key);
    }
    if(old.ids.length+additions.length>guides.size)return nope("blocked");
    const next=[...old.ids,...additions.map(x=>x.id)];
    if(additions.length) staged={revision,before:old.raw,next};
    return {status:additions.length?"review":"same",existing,additions,skipped,revision};
  }
  function confirm(id) {
    if(!staged || staged.revision!==id) return nope("invalidated");
    const {before,next}=staged;cancel();
    const check=snapshot();
    if(check.status!=="ok")return check;
    if(check.raw!==before)return nope("stale");
    const raw=JSON.stringify(next);
    try { write(raw); }
    catch {
      try {if(read()===before)return nope("failed");}catch{}
      uncertain=true;return nope("uncertain");
    }
    try {
      if(read()!==raw){uncertain=true;return nope("uncertain");}
      changed(next.slice());
    } catch {uncertain=true;return nope("uncertain");}
    const last=snapshot();
    if(last.status!=="ok"||last.raw!==raw){uncertain=true;return nope("uncertain");}
    return {status:"saved",saved:rows(next)};
  }
  const options=[...places.values()].sort((a,b)=>a.name.localeCompare(b.name,"en"));
  return {options,list,exportCode,review,confirm,cancel};
}

function mountTripPort(doc,box,api,where) {
  "use strict";
  const msg={
    blocked:"Can’t read every saved stop. Nothing was written. Reopen your existing list before trying again.",
    stale:"Your list changed. Reload it and review the stops again. Nothing was added.",
    invalid:"Enter a complete MD1 list containing only known destination IDs. No links, names or notes.",
    invalidated:"This review is no longer current. Review the list again to continue.",
    same:"All these places are already in your list. Nothing changed.",
    empty:"Save at least one stop here first.",
    failed:"Storage refused the change. Your saved list is unchanged.",
    uncertain:"Couldn’t confirm the saved list. Reopen it before taking any further action.",
    saved:"Stops saved on this device. Existing stops kept their order."
  };
  const node=(tag,text,cls)=>{
    const a=doc.createElement(tag);if(text)a.textContent=text;if(cls)a.className=cls;return a;
  };
  const btn=(label,act,cls="")=>{
    const a=node("button",label,cls);a.type="button";
    a.addEventListener("click",()=>{if(a.isConnected&&box.contains(a)) act();});
    return a;
  };
  box.classList.add("md-transfer");
  const area=node("div");
  const sub=node("p","Only public place IDs move. No dates, notes, accounts or automatic sync. Anyone using this browser or app on this device can see the local stops.");
  const status=node("p","","transfer-status");status.setAttribute("role","status");status.tabIndex=-1;
  const notice=node("h3",where);
  const names=(label,list)=>{
    const group=node("div",null,"transfer-list");
    group.append(node("strong",label+" ("+list.length+")"));
    const ul=node("ol");
    for(const it of list) ul.append(node("li",it.name));
    if(list.length)group.append(ul);
    return group;
  };
  function announce(text) {status.textContent=text||"";status.focus?.({preventScroll:true});}
  function reset() {api.cancel();area.replaceChildren();status.textContent="";}
  function hide() {
    reset();box.replaceChildren(btn("My stops · review or transfer",()=>home(),"transfer-trigger"));
  }
  function home(result=null) {
    reset();
    box.replaceChildren(notice,sub,status,area);
    const state=result?.status==="saved"?result:api.list();
    if(state.status==="ok" || state.status==="saved") {
      area.append(names("On this device",state.saved));
      const add=node("select"); add.setAttribute("aria-label","Destination to add");
      for(const p of api.options){const o=node("option",p.name);o.value=p.place;add.append(o);}
      area.append(add,btn("Review a stop",()=>review("MD1 "+add.value)),
        btn("Show my code",()=>showExport()),btn("Enter a code",()=>start()),btn("Close",hide));
    } else area.append(btn("Close",hide));
    announce(msg[result?.status]||msg[state.status]||"");
  }
  function showExport() {
    reset();const r=api.exportCode();
    if(r.status!=="export")return home(r);
    const output=node("textarea");output.readOnly=true;output.setAttribute("readonly","");
    output.setAttribute("aria-label","Destination code");output.value=r.text;output.rows=3;
    area.append(node("p","Look for “Enter a code” on the other Trip Map. If it’s missing, use the place names below. Anyone who sees the code can read your stops. Nothing has been sent."),output,names("Places in this code",r.stops),btn("Done",()=>home()));
    announce(r.count+" distinct places");
  }
  function start() {
    reset();
    const input=node("textarea");input.rows=4;input.maxLength=16000;input.autocomplete="off";input.spellcheck=false;
    input.setAttribute("autocorrect","off");input.setAttribute("autocapitalize","none");
    input.placeholder="MD1 lembeh,anilao";input.setAttribute("aria-label","Enter destination code");
    area.append(node("p","Enter the full code. You’ll see exactly what would be added."),input,btn("Review stops",()=>review(input.value)),btn("Cancel",()=>home()));
    input.focus?.();
  }
  function review(text) {
    reset();const change=api.review(text);
    if(change.status!=="review") return home(change);
    const n=change.additions.length;
    area.append(names("Keep",change.existing),names("Add at the end",change.additions));
    if(change.skipped.length)area.append(names("Skip duplicates",change.skipped));
    area.append(btn("Add "+n+(n===1?" stop":" stops"),()=>home(api.confirm(change.revision)),"transfer-accept"),btn("Cancel",()=>home()));
    announce("Review changes. Nothing saved yet.");
  }
  hide();
  return {hide};
}
const hand=make('section');hand.id='handoff-stops';hand.hidden=active!=='trip';
$('tm-panel-intro').after(hand);
const adapter=tripStopPort({
 catalog:rows.map(row=>[row.id,dd.place(row.id),dd.record(row.id).placeLabel||row.label]),
 read:()=>localStorage.getItem(STORE),
 write:value=>localStorage.setItem(STORE,value),
 current:()=>{if(!stored)throw new Error("No storage");return stops;},
 changed:ids=>{stops=ids;stored=true;confirmClear(false);sync();if(active==='trip')renderPanel()}
});
mountTripPort(document,hand,adapter,"Move stops between the app and the web");
$('swap-stops').onclick=()=>{
 $('savedTotal').closest('button').click();
 hand.hidden=false;
 hand.querySelector('.transfer-trigger')?.click();
 hand.scrollIntoView({block:'center'});
 hand.querySelector('select')?.focus({preventScroll:true});
};
new ResizeObserver(()=>{if(active==='explore')drawMap()}).observe($('tm-canvas'));
})();