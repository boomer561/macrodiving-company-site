'use strict';
const $=id=>document.getElementById(id), all=(s,p=document)=>[...p.querySelectorAll(s)], pressed=(b,x)=>b.setAttribute('aria-pressed',String(x)), show=(b,x)=>b.hidden=!x;
function jump(el){if(window.guideJump)return window.guideJump(el);el.scrollIntoView({block:'start',behavior:'instant'})}
const dlg=document.querySelector('dialog');let opener,slide,photos;
function project(n){
 slide=(n+photos.length)%photos.length;
 const a=photos[slide],img=a.querySelector('img');
 $('full').src=img.src;$('full').alt=img.alt;
 $('credit').replaceChildren(...[...$('credit-'+a.dataset.key).childNodes].map(x=>x.cloneNode(true)));
 $('counter').textContent=({species:'Identification photo',posts:'Archive photo',sites:'Dive site',local:'Lembeh Strait'})[a.dataset.family]||'Field notes';
 if(photos.length>1)$('counter').textContent+=' · '+(slide+1)+' of '+photos.length;
 show($('step'),photos.length>1);dlg.scrollTop=0;
}
for(const b of all('.photo'))b.onclick=()=>{
 opener=b; photos=all('button.photo').filter(x=>x.dataset.family===b.dataset.family && !x.closest('[hidden]'));
 project(photos.indexOf(b));dlg.showModal()
};
$('close').onclick=()=>dlg.close();$('next').onclick=()=>project(slide+1);$('prev').onclick=()=>project(slide-1);
dlg.onclose=()=>{opener.focus({preventScroll:true});$('full').removeAttribute('src')};
dlg.onkeydown=e=>{if(e.key==='ArrowLeft')project(slide-1);if(e.key==='ArrowRight')project(slide+1)};
dlg.onclick=e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dlg.close()}};
const q=$('q'),group=$('group'),items=all('#animals>li'), cards=new Map(items.map(i=>[i.dataset.k,i]));
let expanded=false, pairKeys=null,goBack=null;
const norm=t=>t.normalize('NFKD').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function filter(){
 if(window.paintAnimals)return window.paintAnimals()
 const words=norm(q.value).split(' '),active=!!(pairKeys||group.value||norm(q.value));
 let n=0,s=0;
 for(const li of items){
  const ok=(!pairKeys||pairKeys.includes(li.dataset.k))&&(!group.value||group.value===li.dataset.group)&&words.every(w=>norm(li.dataset.query).includes(w));
  show(li,ok&&(expanded||active||n<6));if(ok)n++;if(!li.hidden)s++
 }
 $('found').textContent=s?(s===n?s+' species':s+' of '+n+' species'):'No match. Check the name or clear the filters.';
 for(const b of [$('more'),$('showTop')]){show(b,!active);b.textContent=expanded?'Show first six':'Show all 45 species'}
 show($('backsearch'),active||expanded);show($('origin').parentNode,!!goBack); all('[data-pair]').forEach(b=>pressed(b,!!pairKeys&&b.dataset.pair===pairKeys.join(',')));$('animals').classList.toggle('duo',!!pairKeys)
}
q.oninput=group.onchange=()=>{pairKeys=null;filter()};
$('reset').onclick=()=>{pairKeys=null;goBack=null;q.value=group.value='';expanded=false;filter();q.focus()};
for(const b of [$('more'),$('showTop')])b.onclick=()=>{expanded=!expanded;filter();if(!expanded){jump($('wildlife'));q.focus({preventScroll:true})}else if(b===$('more')&&window.changeGallery){window.changeGallery()}};
for(const b of all('[data-find]'))b.onclick=()=>{
 goBack=b; pairKeys=null; const row=cards.get(b.dataset.find);q.value=row.querySelector('i')?.textContent||row.querySelector('h3').textContent;group.value='';filter();jump($('wildlife'));q.focus({preventScroll:true})
};
for(const b of all('[data-survey]'))b.onclick=()=>$('survey').open=true;
const keep=new Set(), posts=all('[data-post]');
let mode='all';
function drawFeed(message=''){
 let count=0; refreshPins();
 for (const p of posts){
  const key=p.dataset.post;
  const ok=(mode==='all'||mode===p.dataset.kind||(mode==='stories'&&p.dataset.story==='yes')||mode===(p.dataset.tag||(p.dataset.kind==='photo'?'animal':'film'))||(mode==='saved'&&keep.has(key)));
  show(p,ok);if(ok)count++;
  if(!ok&&key==='night')$('night').pause()
 }
 if(window.pagePhotos)window.pagePhotos();for (const b of all('[data-keep]')){pressed(b,keep.has(b.dataset.keep));b.title=keep.has(b.dataset.keep)?'Remove from saved':'Save in this guide'}
 for(const b of all('[data-mode]'))pressed(b,b.dataset.mode===mode);
 $('savedN').textContent=keep.size;
 $('feedStatus').textContent=message||(count?'':'No saved examples yet. Use the bookmark on any photo or film.')
}
for(const b of all('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;drawFeed()};
for(const b of all('[data-keep]'))b.onclick=()=>{
 let k=b.dataset.keep;
 if(keep.has(k))keep.delete(k);else keep.add(k);
 drawFeed(keep.has(k)?'Saved for this guide.':mode==='saved'&&keep.size===0?'Your saved list is empty.':'Removed from saved.');
 if(mode==='saved')document.querySelector('[data-mode="saved"]').focus({preventScroll:true})
};
const chosen=new Set(),siteNames={"hairball": "Hairball", "falls": "Nudi Falls", "retreat": "Nudi Retreat", "tk": "Teluk Kembahu", "air": "Air Prang", "window": "Angel\u2019s Window", "parigi": "Pantai Parigi", "cali": "California Dreaming"};
const nameFor=k=>siteNames[k]||cards.get(k).querySelector('h3').textContent;
let route="mainland",brief=false,link="";
function setChoice(k,flag){if(flag)chosen.add(k);else chosen.delete(k);update()}
function paragraph(node,txt,tag='p'){let x=document.createElement(tag);x.textContent=txt;node.append(x);return x}
function localDate(t){return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(t)}
function update(){
 if($('guests').value)$('people').value=$('guests').value;
 $('resetNotice').textContent='';
 for(let b of all('[data-plan]')){
  const yes=chosen.has(b.dataset.plan);pressed(b,yes);b.querySelector('span').textContent=yes?'Added · remove':b.dataset.label
 }
 for(let c of all('[data-box]'))c.checked=chosen.has(c.dataset.box);
 for(let b of all('button[data-base]'))pressed(b,route===b.dataset.base);
 for(let c of all('[data-route]'))show(c,c.dataset.route===route);
 $('planCount').textContent=chosen.size?'· '+chosen.size:'';
 const sites=[...chosen].filter(k=>siteNames[k]),wish=[...chosen].filter(k=>!siteNames[k]);

 const n=Number($('nights').value)||7,people=Number($('people').value),date=$('arrDate').valueAsDate;
 const start=date&&$('arrDate').validity.valid?localDate(date)+' – '+localDate(new Date(+date+n*86400000)):'Dates open';
 const label=document.querySelector('button[data-base="'+route+'"] span').textContent;
 const overview=n+(n===1?' night':' nights')+' · '+people+(people===1?' traveler':' travelers');
 $('tripHeadline').textContent=overview;
 const inner=$('summary');inner.replaceChildren();
 paragraph(inner,start+' · '+label);
 function list(h,keys,fallback){
  paragraph(inner,h,'h4');
  if(!keys.length){paragraph(inner,fallback);return}
  let panel=document.createElement('div');panel.className='choices';
  for(let k of keys){let btn=paragraph(panel,nameFor(k)+' ×','button');btn.setAttribute('aria-label','Remove '+nameFor(k));btn.onclick=()=>{setChoice(k,false);$('make').focus({preventScroll:true})}}
  inner.append(panel)
 }
 list('Sites to discuss',sites,'Save a site in the directory to start your list.');
 list('Animals to look for',wish,'Use the species list to choose your favorites.');
 paragraph(inner,'Dive goal','h4');paragraph(inner,$('interest').selectedOptions[0].textContent);
 const lines=['Lembeh Strait · practice trip brief',start+' · '+overview,label,'','My dive goal', $('interest').selectedOptions[0].textContent,'','Places to ask about'];
 
 if(!sites.length)lines.push('Open to suggestions from the local team.');
 for(let k of sites)lines.push(nameFor(k)+' · '+(document.querySelector('#site-'+CSS.escape(k)+' .hab')?.textContent.trim()||'Check access and conditions with your local guide'));
 lines.push('','Animals on my wish list');
 if(!wish.length)lines.push('Open to suggestions.');
 for(let k of wish){const latin=cards.get(k).querySelector('i')?.textContent;lines.push(nameFor(k)+(latin?' · '+latin:''))}
 lines.push('','Questions for the dive team',document.querySelector('[data-route="'+route+'"] p:last-child').textContent,'Which sites suit the group and conditions? What is included in the total cost?','How much time should I allow between diving and travel?','','Please leave all wildlife and shelter in place. Sightings are never guaranteed.','Personal planning example only. No reservation has been made.');
 enhancePlan(lines,inner);if(brief){
  $('briefText').textContent=lines.join('\n');
  if(link)URL.revokeObjectURL(link);
  link=URL.createObjectURL(new Blob([$('briefText').textContent+'\n'],{type:'text/plain;charset=utf-8'}));$('download').href=link
 }
 show($('brief'),brief)
}
for(let b of all('[data-plan]'))b.onclick=()=>setChoice(b.dataset.plan,!chosen.has(b.dataset.plan));
for(let b of all('[data-box]'))b.onchange=()=>setChoice(b.dataset.box,b.checked);
for(let b of all('button[data-base]'))b.onclick=()=>{if(route!==b.dataset.base){$('packageCost').value='';}route=b.dataset.base;update()};
for(let k of ['arrDate','nights','people','interest'])$(k).onchange=update;
$('make').onclick=()=>{if(!$('arrDate').reportValidity())return;brief=true;update();jump($('brief'));$('brief').focus({preventScroll:true})};
$('hideBrief').onclick=$('editBrief').onclick=()=>{brief=false;update();jump($('itinerary'));$('arrDate').focus({preventScroll:true})};
$('clearPlan').onclick=()=>{chosen.clear();resetExtra();route='mainland';$('arrDate').value='';$('interest').selectedIndex=0;brief=false;update();$('resetNotice').textContent='Trip choices reset.'};




const lembehMonths=[{"name": "January", "waterKey": "warm", "visKey": "lower", "rideKey": "first", "rainDays": 14, "mm": 236, "inch": "9.3"}, {"name": "February", "waterKey": "warm", "visKey": "lower", "rideKey": "first", "rainDays": 12, "mm": 213, "inch": "8.4"}, {"name": "March", "waterKey": "warm", "visKey": "general", "rideKey": "first", "rainDays": 12, "mm": 194, "inch": "7.6"}, {"name": "April", "waterKey": "general", "visKey": "general", "rideKey": "first", "rainDays": 11, "mm": 180, "inch": "7.1"}, {"name": "May", "waterKey": "general", "visKey": "general", "rideKey": "first", "rainDays": 12, "mm": 182, "inch": "7.2"}, {"name": "June", "waterKey": "general", "visKey": "general", "rideKey": "first", "rainDays": 11, "mm": 168, "inch": "6.6"}, {"name": "July", "waterKey": "cool", "visKey": "general", "rideKey": "second", "rainDays": 8, "mm": 124, "inch": "4.9"}, {"name": "August", "waterKey": "cool", "visKey": "general", "rideKey": "second", "rainDays": 6, "mm": 74, "inch": "2.9"}, {"name": "September", "waterKey": "sept", "visKey": "general", "rideKey": "second", "rainDays": 5, "mm": 59, "inch": "2.3"}, {"name": "October", "waterKey": "warm", "visKey": "clearer", "rideKey": "second", "rainDays": 8, "mm": 121, "inch": "4.8"}, {"name": "November", "waterKey": "warm", "visKey": "clearer", "rideKey": "second", "rainDays": 11, "mm": 177, "inch": "7.0"}, {"name": "December", "waterKey": "warm", "visKey": "clearer", "rideKey": "second", "rainDays": 12, "mm": 185, "inch": "7.3"}]
const localMonth=()=>Number(new Intl.DateTimeFormat('en-US',{month:'numeric',timeZone:'Asia/Makassar'}).format(new Date()))-1
let month=localMonth(), carryMonth=-1, savedPlace=false, bookLink='', pending=null
const monthName=i=>lembehMonths[i].name
function selectMonth(i){
 month=i
 $('takeMonth').textContent=carryMonth===i?'Remove '+monthName(i)+' from brief':'Add '+monthName(i)+' to my brief'
 pressed($('takeMonth'),carryMonth===i)
 $('picked').textContent=carryMonth===-1?'':monthName(carryMonth)+' saved as an idea. Your arrival date stays separate.'
}
$('takeMonth').onclick=()=>{carryMonth=carryMonth===month?-1:month;selectMonth(month);update()}
window.monthChanged=selectMonth
for(const b of all('[data-field-sources]'))b.addEventListener('click',()=>{$('fieldSources').open=true})


function setMenu(on){show($('chapters'),on);$('contents').setAttribute('aria-expanded',String(on))}
$('contents').onclick=()=>setMenu($('chapters').hidden)
document.addEventListener('click',e=>{if(e.target.closest('#contents'))return;setMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('chapters').hidden){setMenu(false);$('contents').focus()}})
$('chapters').onfocusout=e=>{if(e.relatedTarget&&!e.relatedTarget.closest('header'))setMenu(false)}

all('a[href="#moreSites"], a[href="#faq-2"],a[href="#survey"]').forEach(b=>b.addEventListener('click',()=>{$(b.hash.substring(1)).open=true}))

for (const b of all('[data-pair]'))b.onclick=()=>{
 const key=b.dataset.pair
 pairKeys=pairKeys?.join(',')===key?null:key.split(',')
 q.value='';group.value='';goBack=null;expanded=false;filter()
 if(pairKeys)jump($('found').parentNode)
}
$('origin').onclick=()=>{
 if(!goBack)return
 const target=goBack
 $('reset').click()
 jump(target.closest('article,details,#elsewhere')||target)
 target.focus({preventScroll:true})
}
for (const b of all('[data-look]'))b.onclick=()=>{
 mode='all';window.unfoldMedia?.();drawFeed();const t=$(b.dataset.look);jump(t);t.querySelector('button').focus({preventScroll:true})
}
for (const b of all('[data-wish]'))b.onclick=()=>setChoice(b.dataset.wish,!chosen.has(b.dataset.wish))
for(const btn of [$('watch'),$('toFilm')])btn.onclick=()=>{
 mode='film';drawFeed();jump($('film'));$('night').focus({preventScroll:true})
 $('night').play().catch(()=>{$('feedStatus').textContent='Press play on the film to start it.'})
}
for(const b of all('[data-stay]'))b.onclick=()=>{
 document.querySelector('button[data-base="'+b.dataset.stay+'"]').click();jump($('itinerary'))
 document.querySelector('button[data-base="'+b.dataset.stay+'"]').focus({preventScroll:true})
}
const itineraries={3:'Ask for a gentle introduction to muck diving. Leave room for travel and a change of site.',5:'Compare a sandy slope with a reef edge. Which outlines were hardest to spot?',7:'Ask to revisit one habitat and note how it changes with the time of day. Leave travel days flexible.'}
all('[data-days]').forEach(b=>b.onclick=()=>{
 $('nights').value=b.dataset.days
 window.tripBudget?.refresh()
 $('interest').selectedIndex=Number(b.dataset.goal)
 $('themeChosen').textContent=itineraries[b.dataset.days]
 update()
})
for (const k of ['nights','interest'])$(k).addEventListener('change',()=>{$('themeChosen').textContent='';update()})
const costs=['packageCost','flightCost','extraCost']
for(const k of costs)$(k).oninput=update
const formatCost=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'})
function budget(){
 if(costs.some(k=>!$(k).validity.valid))return 'Enter non-negative amounts up to 1,000,000 with at most two decimal places.'
 const count=costs.filter(k=>$(k).value!=='').length
 if(count===0)return ''
 const [stay,air,other]=costs.map(k=>Math.round(Number($(k).value)*100))
 return 'Group subtotal · '+formatCost(((stay+air)*Number($('people').value)+other)/100)+' USD · '+count+' of 3 estimates entered. No quote.'
}
function enhancePlan(lines,inner){
 const calc=window.tripBudget?.summary()||''
 const extras=[]
 if(carryMonth!==-1)extras.push('Month to compare · '+monthName(carryMonth))
 if($('themeChosen').textContent)extras.push($('themeChosen').textContent)
 if(calc)extras.push(calc);if(window.refreshDirectory)window.refreshDirectory()
 extras.forEach(v=>paragraph(inner,v))
 if(extras.length)lines.push('','Planning notes',...extras)
 for (const b of all('[data-wish]')){
  const active=chosen.has(b.dataset.wish)
  b.textContent=active?'Remove from wish list':'Add to wish list'
  pressed(b,active)
 }
}
function refreshPins(){
 let names=posts.filter(p=>keep.has(p.dataset.post)).map(p=>p.querySelector('h3').textContent)
 $('pinsList').textContent=names.length?names.join(' · '):'Save a photograph in the gallery to remember it here.'
}
function markPlace(val){
 savedPlace=val;pressed($('savePlace'),val)
 $('savePlace').querySelector('span').textContent=val?'Destination saved':'Save destination'
 $('placeNote').replaceChildren()
 if(val){$('placeNote').append('Saved for this visit. ');let a=document.createElement('a');a.href='#journal';a.textContent='Download the notebook to keep it.';$('placeNote').append(a)}
}
$('savePlace').onclick=()=>markPlace(!savedPlace)
function resetExtra(){
 costs.forEach(k=>$(k).value='')
 $('themeChosen').textContent=''
 carryMonth=-1;selectMonth(month)
}
// Read old files without guessing new marks. Legacy readers still recognize their own 13 checks.
// These three choices store only preparation progress. Earlier exports omit readyV1.
const readyTasks=all('input[data-ready]')
const connectionTasks=all('input[data-connect]')
const prepTasks=all('input[data-prep]')
const tasks=[...all('input[data-task]')].sort((a,b)=>Number(a.dataset.task)-Number(b.dataset.task)), keys=['nights','people','arrDate','interest',...costs]
const saveable=posts.map(p=>p.dataset.post)
function state(){
 return {guide:'MD-Lembeh-1',estimateV2:window.tripBudget?.snapshot(),encounters:[...(window.sighted||[])],savedPlace,route,choices:[...chosen],inspiration:[...keep].filter(k=>saveable.includes(k)),carryMonth,
 values:Object.fromEntries(keys.map(k=>[k,$(k).value])),readyV1:readyTasks.filter(b=>b.checked).map(b=>b.dataset.ready),connectV1:connectionTasks.filter(b=>b.checked).map(b=>b.dataset.connect),preTripV1:prepTasks.filter(b=>b.checked).map(b=>b.dataset.prep),packed:tasks.map(t=>t.checked),saw:$('saw').value,nextDive:$('nextDive').value,
 theme:($('themeChosen').textContent&&itineraries[$('nights').value])?$('nights').value:''}
}
function valid(v){
 const text=t=>typeof t==='string'&&t.length<=1500
 return v&&v.guide==='MD-Lembeh-1'&&(!v.encounters||(Array.isArray(v.encounters)&&v.encounters.every(k=>cards.has(k))))&&
 (!v.estimateV2||window.tripBudget?.valid(v.estimateV2))&&
 typeof v.values?.people==='string'&&/^(?:[1-9]|1[0-2])$/.test(v.values.people)&&typeof v.savedPlace==='boolean'&&['mainland','island','boat'].includes(v.route)&&
 Number.isInteger(v.carryMonth)&&v.carryMonth>=-1&&v.carryMonth<12&&Array.isArray(v.choices)&&v.choices.every(k=>typeof k==='string'&&(Object.hasOwn(siteNames,k)||cards.has(k)))&&
 Array.isArray(v.inspiration)&&v.inspiration.every(k=>saveable.includes(k))&&
 (v.readyV1===undefined||(Array.isArray(v.readyV1)&&v.readyV1.length<=readyTasks.length&&new Set(v.readyV1).size===v.readyV1.length&&v.readyV1.every(k=>readyTasks.some(b=>b.dataset.ready===k))))&&
 (v.connectV1===undefined||(Array.isArray(v.connectV1)&&v.connectV1.length<=connectionTasks.length&&new Set(v.connectV1).size===v.connectV1.length&&v.connectV1.every(k=>connectionTasks.some(b=>b.dataset.connect===k))))&&
 (v.preTripV1===undefined||(Array.isArray(v.preTripV1)&&v.preTripV1.length<=prepTasks.length&&new Set(v.preTripV1).size===v.preTripV1.length&&v.preTripV1.every(k=>prepTasks.some(b=>b.dataset.prep===k))))&&
 Array.isArray(v.packed)&&v.packed.length===tasks.length&&v.packed.every(k=>typeof k==='boolean')&&
 text(v.saw)&&text(v.nextDive)&&v.values&&keys.every(k=>{let input=$(k).cloneNode(true),t=v.values[k];if(typeof t!=='string')return false;input.value=t;return input.value===t&&input.validity.valid&&(input.tagName!=='SELECT'||t!=='')})&&
 (v.theme===''||(['3','5','7'].includes(v.theme)&&v.theme===v.values.nights))
}
$('getBook').href='#journal'
$('getBook').onclick=e=>{
 const v=state()
 if(!valid(v)||keys.some(k=>!$(k).validity.valid)){
 e.preventDefault();$('bookStatus').textContent='Check your trip date and budget entries before downloading.';return
 }
 if(bookLink)URL.revokeObjectURL(bookLink)
 bookLink=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:'application/json'}))
 $('getBook').href=bookLink
 $('bookStatus').textContent='Keep the downloaded file private. The trip brief is separate. '
}
function promptBook(v){
 pending=v;show($('askBook'),true);$('yesBook').textContent=v?'Reopen and replace':'Clear session'
 $('bookStatus').textContent=v?'Replace this practice session with the selected notebook?':'Clear all choices and notes here? Downloaded files stay on your device.'
}
$('loadBook').onclick=()=>{$('bookInput').value='';$('bookInput').click()}
$('bookInput').onchange=async()=>{
 const file=$('bookInput').files[0];if(!file)return
 show($('askBook'),false);pending=null
 try{if(file.size>100000)throw Error();const v=JSON.parse(await file.text());if(!valid(v))throw Error();promptBook(v)}
 catch{$('bookStatus').textContent='Choose a Lembeh notebook downloaded from this guide. Your current notes are unchanged.'}
}
$('wipe').onclick=()=>promptBook(null)
$('noBook').onclick=()=>{pending=null;show($('askBook'),false);$('bookStatus').textContent='Current session kept.'}
$('yesBook').onclick=()=>{
 const v=pending
 
 $('night').pause();$('night').currentTime=0;
 mode='all';keep.clear();$('clearPlan').click();markPlace(false)
 readyTasks.forEach(b=>b.checked=!!v?.readyV1?.includes(b.dataset.ready))
 connectionTasks.forEach(b=>b.checked=!!v?.connectV1?.includes(b.dataset.connect))
 prepTasks.forEach(b=>b.checked=!!v?.preTripV1?.includes(b.dataset.prep))
 tasks.forEach(c=>c.checked=false);$('saw').value=$('nextDive').value='';q.value=group.value='';expanded=false;pairKeys=goBack=null;filter()
 if(v){
  route=v.route;v.choices.forEach(k=>chosen.add(k));v.inspiration.forEach(k=>keep.add(k))
  v.packed.forEach((f,i)=>tasks[i].checked=f);keys.forEach(k=>$(k).value=v.values[k])
  $('saw').value=v.saw;$('nextDive').value=v.nextDive;carryMonth=v.carryMonth;markPlace(v.savedPlace)
  if(v.theme)$('themeChosen').textContent=itineraries[v.theme]
 }
 window.sighted.clear();(v?.encounters||[]).forEach(k=>window.sighted.add(k));window.clearAnimalState()
 window.tripBudget.restore(v?.estimateV2,v?.values)
 drawFeed();selectMonth(Number($('goMonth').value));update()
 show($('askBook'),false);pending=null;$('bookStatus').textContent=v?'Notebook reopened. Review your choices in Plan a trip.':'Session cleared.'
 jump($('journal'))
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.open)$('night').pause()})
filter();drawFeed();selectMonth(2);update()



for(const el of all('a[href="#fieldSources"]'))el.addEventListener('click',()=>{$('fieldSources').open=true});
;(()=>{
 const back=$('origin'),original=back.onclick;
 const inheritedInput=q.oninput;
 q.oninput=group.onchange=()=>{
   const part=norm(q.value).match(/^(hairball|nudi retreat) (?:sector )?(iii?|i|[123])$/);
   if(!part)return inheritedInput();
   const sector=({'1':'i','2':'ii','3':'iii'})[part[2]]||part[2];
   pairKeys=items.filter(el=>norm(el.dataset.recordedAt||'')===part[1]+' '+sector).map(el=>el.dataset.k);
   const initial=q.value;
   q.value=part[1];filter();q.value=initial
 };
 const openResult=()=>{
   jump(back.parentNode);
   back.focus({preventScroll:true})
 };
 for(const b of all('[data-site-set]')){
   b.setAttribute('aria-controls','animals');
   b.onclick=()=>{
     goBack=b;pairKeys=null;q.value=b.dataset.siteSet;group.value='';expanded=!q.value;
     filter();openResult()
   }
 }
 for(const b of all('#sites [data-find]')){
   b.setAttribute('aria-controls','animals');
   b.addEventListener('click',openResult)
 }
 back.textContent='Return to where I was';
 back.onclick=()=>{
   const trigger=goBack;
   if(!trigger?.closest('#sites,#directory,#community,#wildlife'))return original();
   $('reset').click();
   jump(trigger);
   trigger.focus({preventScroll:true})
 }
})();

