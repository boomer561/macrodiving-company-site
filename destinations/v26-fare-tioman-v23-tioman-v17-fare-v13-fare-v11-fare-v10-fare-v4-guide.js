'use strict'
const $=id=>document.getElementById(id),E=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').replace(/[’']/g,'').toLowerCase(),P=$('page'),O=G.official,T=G.editorial,M='January February March April May June July August September October November December'.split(' ')
const lines={sites:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',life:'M2 12q8-11 16-1l4-4v10l-4-4Q9 23 2 12zm6-1h1M11 6l3-3 2 5',when:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',travel:'M2 11l20-8-8 19-3-8-9-3zm9 3L22 3',gallery:'M3 6h5l2-3h5l2 3h4v14H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',plan:'M3 7h18v14H3zM8 7V3h8v4M3 13h18M11 11v4h2v-4',book:'M12 5Q7 2 2 4v16q5-2 10 1 5-3 10-1V4q-5-2-10 1v16',save:'M12 21 4 13C-3 6 7-2 12 6 17-2 27 6 20 13Z',zoom:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'}
const icon=(k,c='')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${lines[k]}"/></svg>`
const pages=[['sites','Dive Sites','Picks & directory'],['life','Marine Life',G.life.length?G.life.length+' reported':G.fieldReview.records.length+' in records'],['when','When to Dive','Compare months'],['travel','Travel Guide','Arrival & health'],['gallery','Gallery','Photo archive'],['plan','Trip Planner','Costs & itinerary']]
const URLlink=(url,label)=>/^https?:\/\//.test(url||'')?`<a target="_blank" rel="noopener noreferrer" href="${E(url)}">${E(label)} ↗</a>`:E(label)
const refs=a=>`<ul class="ref">${(a||[]).map(s=>`<li>${URLlink(s.url||s,s.title||s.label||new URL(s.url||s).hostname)}${s.checked?' · '+E(s.checked):''}${s.fact?'<br>'+E(s.fact):''}</li>`).join('')}</ul>`
const fold=(title,b)=>`<details><summary>${E(title)}</summary>${b}</details>`,note=(b,w='')=>`<div class="note ${w}">${b}</div>`
const btn=(id,label,cls='')=>`<button class="${cls}" id="${id}">${label}</button>`,jump=(id,label)=>`<a href="#${id}">${label} →</a>`,opt=(v,t,sel)=>`<option value="${E(v)}" ${sel?'selected':''}>${E(t)}</option>`
const head=(name,desc='')=>`<div class="kicker">${E(G.name)} · ${E(G.country)}</div><h1>${E(name)}</h1>${desc?'<p class="lead">'+E(desc)+'</p>':''}`
const start=(s,c='')=>`<div class="wrap section ${c}">${s}</div>`
const memo={};const asset=i=>'../assets/'+i.src
function credit(i){return URLlink(i.sourceUrl,i.author)+' · '+URLlink(i.licenseUrl,i.license)}
function media(i,cls='',caption=true){
 if(!i)return ''
 memo[i.src]=i
 return `<figure class="${cls}"><button type="button" class="photoBtn" data-open="${i.src}" aria-label="Full photo · ${E(i.alt)}"><img class="${i.full?'entire':''}" src="${asset(i)}" loading="lazy" alt="${E(i.alt)}"></button><figcaption>${caption?E(i.caption)+'<br>':''}${credit(i)}</figcaption></figure>`
}
const plan0={month:2,divers:2,nights:7,days:5,dives:3,unit:O.currency,output:O.currency,rate:'',stay:'',dive:'',food:'',ride:'',extras:'',package:'',mode:'separate',fare:'',bags:''}
const checks=['Confirm the meeting point, pickup time and return.','Check access and recent conditions for each chosen site.','Confirm who will guide the outing and what experience they expect.','Ask about return crossings and a weather delay.','Weigh camera bags for the smallest aircraft or boat.','Verify entry, transit, permit and medicine requirements.','Check vaccines and regional health advice with a clinician.','Confirm cover for your dives, evacuation and equipment.','Review food, water and bite precautions.','Save the emergency plan and the local meeting point offline.','Confirm where the nearest suitable care is and how to reach it.','Check the final dive and onward travel timing with a qualified source.','Confirm roaming, local data, handset support and costs.','Save the pickup details and local map offline.','Confirm how the team will contact you and a fallback.','Prepare photo storage and an independent backup.','Check banking access, travel alerts and card limits.','Arrange backup payment and local currency.','Secure your documents and account recovery options separately.','Confirm package inclusions, one-time costs and the final quote.']
checks.push(G.visit.pickup,'Agree on a backup meeting point and receiving facility with the team.','Save a separate copy of assistance instructions and check who pays first.')
const fresh=()=>({guide:G.id,version:1,sites:[],wish:[],seen:[],photos:[],checks:[],notes:'',next:'',destination:false,estimate:{...plan0}})
let B=fresh(),other=8,dirty=false,timer=0,showEditor=false,lifeMode=G.life.length?'local':'possible',onlyLeft=false
const siteKeys=G.items.map(x=>x.key),animalKeys=[...G.life,...G.possible].map(x=>x.id),local=G.gallery.filter(i=>i.kind!=='ID portrait'&&!i.comparison&&!i.plateOnly)
for(const item of G.items)if(item.photo&&!item.photo.plateOnly&&!local.some(i=>i.src===item.photo.src))local.push(item.photo)
const roll=local.concat(G.gallery.filter(i=>i.comparison&&i.kind!=='ID portrait'))
const guidePhoto=local[0]||G.gallery[0]
function toast(message){
 const pane=document.querySelector('.toast');pane.hidden=false;pane.innerHTML=message;clearTimeout(timer);timer=setTimeout(()=>pane.hidden=true,7300)
}
function change(quiet=false){dirty=true;if($('dirty'))$('dirty').textContent='Changes since last download';if(!quiet)toast('Saved for this visit. <a href="#book">Download your notebook</a> to keep it.')}
function save(kind,key,off,on='Saved ✓'){
 const yes=kind==='destination'?B.destination:B[kind].includes(key)
 return `<button class="save" data-save="${kind}" data-key="${E(key)}" aria-pressed="${yes}">${kind==='destination'?icon('save'):''}${yes?on:off}</button>`
}
function asImg(i){return i?`<img src="${asset(i)}" alt="">`:''}
const F=G.field
let frameIndex=0
const shot=s=>roll.find(t=>t.src===s)
const shortKind=i=>({coast:'Coast',animal:'Wildlife',sea:'Underwater',travel:'Arrival',shore:'Shoreline',region:'Regional reference'})[i.category]||'Area view'
function scene(i){
 memo[i.src]=i
 return `<button type="button" data-open="${i.src}" aria-label="Open full photograph · ${E(i.alt)}"><img class="fill ${i.full||i.width<i.height*.96?'entire':''}" src="${asset(i)}" alt="${E(i.alt)}"></button><span class="expand">${icon('zoom')}</span>`
}
function sceneInfo(i){
 const item=G.items.find(x=>x.photo?.src===i.src)
 return `<div class="loc">${E(item?.name||i.scope||G.name)}</div><small>${credit(i)}</small>`
}
function thumb(k,i){
 const on=frameIndex===k
 return `<button class="filmthumb" aria-pressed="${on}" data-frameid="${k}" aria-label="Photo ${k+1} · ${E(i.alt)}"><img class="${i.full?'entire':''}" src="${asset(i)}" alt=""></button>`
}
function advance(n){
 frameIndex=(n+roll.length)%roll.length
 const p=roll[frameIndex]
 $('heroFrame').innerHTML=scene(p)
 $('photoAbout').innerHTML=sceneInfo(p)
 $('position').textContent=(frameIndex+1)+' / '+roll.length
 document.querySelectorAll('.filmthumb').forEach((v,i)=>v.setAttribute('aria-pressed',i===frameIndex))
 const s=$('roll'),b=s.children[frameIndex];s.scrollLeft=b.offsetLeft-s.offsetLeft-(s.clientWidth-b.clientWidth)/2
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-turn],[data-frameid]');if(!b)return
 advance(b.dataset.turn?frameIndex+Number(b.dataset.turn):Number(b.dataset.frameid))
})
function fieldNote(n){
 const [label,body,...links]=F.notes[n]
 return `<article class="field"><h3>${E(label)}</h3><p>${E(body)}</p><small>${links.map(m=>F.src[m-1]).filter(Boolean).map(([a,b])=>URLlink(b,a)).join(' · ')}</small></article>`
}
function localNotes(){
 return `<section class="reading" id="fieldNotes"><div class="kicker">Field notes · ${E(G.name)}</div><h2>${E(F.title)}</h2><p>${E(F.lede)}</p><div class="pairs">${F.notes.map((_,i)=>fieldNote(i)).join('')}</div><small>Sources reviewed ${E(F.checked.slice(0,10))}. Recheck access and local notices before travel.</small></section>`
}
function pairLabel(i){
 const labels={'gold-milne.png':'Adult male · East Cape','juvenile-milne.png':'Juvenile · East Cape','fig29.jpg':'Front view · Triton Bay','fig30.jpg':'Side view · Triton Bay'}
 return labels[i.original]||i.scope||shortKind(i)
}
function spread(ids,title,intro,kind=''){
 if(!ids.length)return ''
 return `<section class="reading"><h2>${E(title)}</h2>${intro?`<p>${E(intro)}</p>`:''}<div class="${ids.length===1?'one':'pairs'} ${kind}">${ids.map(shot).map(i=>`<article><div class="kicker">${E(pairLabel(i))}</div>${media(i,'uncut')}</article>`).join('')}</div></section>`
}
function wildlife(){
 if(G.id==='milne-bay')return spread(F.pairs.slice(0,2),'One species, two ages','Start with the line above each eye. Can you follow it across both fish? These East Cape photographs document the region. See the separate list of local reports below.','side')+fold('Two hiding places and a colour change',spread(F.pairs.slice(2,4),'A shell or a sea squirt?','Use the shelter to judge how small these gobies are.','side')+spread(F.pairs.slice(4),'Stripe or blotches?','Two views of the same species.','side'))
 if(G.id==='triton-bay')return spread(F.pairs.slice(0,2),'Look behind the gills','Compare these views of the walking shark Hemiscyllium henryi. Find the dark spot on the side, then follow the smaller markings along the body. The species list below is still under review.','side')+fold('A closer look at two gobies',spread(F.pairs.slice(2),'Start at the eye','Look for a white line in the first photograph and a ring of gold in the second.','side'))
 return spread(F.pairs,'In the frame','Open a photo for its source and full view. Each caption gives the location evidence for that image. Catalogue records are counted separately.')
}
function studyPair(){
 const choices={'liloan':['anna-chromodoris','bullocks-hypselodoris'],'puri-jati':['coconut-octopus','mimic-octopus']}[G.id]
 if(!choices)return ''
 return `<div class="compact"><div class="kicker">Identification practice · Photographed elsewhere</div><h2>${G.id==='liloan'?'Compare two sea slugs':'Compare two octopuses'}</h2><p>${G.id==='liloan'?'Look at the colour along each animal’s edge.':'Compare the patterns along the arms.'} These portraits illustrate animals reported in the area. The photographs come from other locations.</p><div class="pairs comparePics">${choices.map(key=>{const a=ANIMALS[key];return `<article><h3>${E(a.name)}</h3>${media(a.photo,'uncut',false)}<small>Photographed in ${E(a.photo.label||'an unconfirmed location')}</small></article>`}).join('')}</div></div>`
}
function home(){
 const img=roll[frameIndex],tiles=navigationCards()
 const alert=F.alert>=0?note((['blue-heron-bridge','edithburgh'].includes(G.id)?'<p>'+E(F.lede)+'</p>':'')+fieldNote(F.alert)+'<small>Source check · '+E(F.checked.slice(0,10))+' · Recheck current notices.</small>','warn'):''
 const controls=roll.length>1?`<div class="roll" id="roll">${roll.map((p,k)=>thumb(k,p)).join('')}</div><div class="switch"><button data-turn="-1" aria-label="Previous photograph">←</button><b id="position">${frameIndex+1} / ${roll.length}</b><button data-turn="1" aria-label="Next photograph">→</button></div>`:''
 const more=F.pairs.filter(src=>src!==guidePhoto.src).slice(0,2)
 return `<section class="hero opening"><div class="wrap"><article><div class="kicker">${E(G.country)} · ${E(G.kind)}</div><h1>${E(G.name)}</h1><p>${E(T.lead)}</p><div class="row">${save('destination','','Save destination','Saved ✓')}${jump('sites','Our pick')}</div></article><div class="heroImg" id="heroFrame">${scene(img)}</div></div></section>
 <div class="wrap photobar"><div id="photoAbout" aria-live="polite">${sceneInfo(img)}</div>${controls}</div>
 <div class="wrap routes">${alert}<div class="row between"><h2>Explore the guide</h2><a href="#credits">Photo credits ↗</a></div><div class="lgGrid">${tiles}</div>${G.id==='pondicherry'?'<p class="cardNote">Temple Reef is shown from the boat. The crab portraits are from the shoreline.</p>':G.id==='trincomalee'?'<p class="cardNote">The batfish is from Trincomalee. Pigeon Island is a regional comparison. The cliff view is from Swami Rock and shows the landscape above water.</p>':G.id==='scapa-flow'?'<p class="cardNote">Five underwater views of the Karlsruhe show the life on its outer surfaces. Check current access with the local team.</p>':''}</div>
 <section class="band">${start(`<div class="pairs"><article><div class="kicker">Our pick</div><h2>${E(T.pick)}</h2><p>${E(T.decision)}</p>${jump('sites','Browse dive settings')}</article><article><div class="kicker">Field notes</div><h2>${E(F.title)}</h2><p>${E(F.lede)}</p>${'<a href="#field-notes">Read the field notes →</a>'}</article></div>`)}</section>
 <div class="wrap">${more.length?spread(more,'Look closer',T.field):`<div class="compact"><h2>Look closer</h2><p>${E(T.field)}</p></div>`}${studyPair()}<div class="row bottomLinks">${jump('life','Marine life')}${jump('learn','Try the photo exercise')}${jump('book','My Notebook')}</div></div>`
}

function terrain(item){
 const n=G.id==='triton-bay'?['Little Komodo','Aquarium'].indexOf(item.name):G.id==='milne-bay'?G.items.indexOf(item):-1
 if(n<0)return ''
 const text=G.id==='triton-bay'?['Rounded boulders with soft corals','Reef wall and shallower coral heads'][n]:['Grass and rubble on a sand slope','Sea fan and sponges above a reef edge'][n]
 return `<figure><img class="still" src="../assets/${G.id}-${n}.svg" alt="${E(text)}"><figcaption>${E(text)} · Habitat sketch, no scale</figcaption></figure>`
}
function sites(){
 return start(head('Dive Sites',T.lead)+`<h2>${E(T.pick)}</h2><p>${E(T.field)}</p>${note(E(T.gap)+' '+jump('when','Currents and experience'),G.id==='edithburgh'?'warn':'')}
 ${G.visit.photoReading&&!G.items.some(i=>i.ref)?'<div class="photoContext"><h3>See below the surface</h3><p>The boat photograph shows the start of the outing. Open the local team’s underwater photographs or the separate research survey for a view below.</p>'+refs(G.visit.photoReading)+'</div>':''}<label>Find a site, setting or alternate name<input type="search" id="siteSearch" placeholder="${E(G.items[0].name)}"></label><small class="group" id="siteCount" role="status"></small>
 <div class="grid" id="siteRows">${G.items.map(x=>`<article class="rule" data-search="${E(norm([x.name,x.place,x.aka].join(' ')))}">${x.photo?(x.photo.plateOnly?'<p class="kicker">'+E(x.photo.scope)+'</p>'+media(x.photo,'fishFrame',true)+(x.approach?media(x.approach):''):media(x.photo)):x.approach?'<div class="photoContext"><b>'+E(x.approach.tidepool?'Nearby shore pool':'Surface view')+'</b>'+media(x.approach)+'</div>':terrain(x)}<div class="kicker">${x.accessNote?E(x.kind):x.scope==='feature'?'Guide setting':x.scope==='additional'?'Regional account':'Earlier reference'}</div><h3>${E(x.name)}</h3><p><b>${E(x.place)}</b></p><p>${E(x.why)}</p><p>${E(x.ask)}</p>${detailPlace(x)}${!x.photo?'<small>A matching underwater photograph is still missing.</small>':''}<div class="actions">${x.accessNote?'<p class="placeLimit">'+E(x.accessNote)+'</p>':save('sites',x.key,'Add to trip')}</div>${x.source.length?fold('Site notes and sources',refs(x.source)):''}</article>`).join('')}</div>${note('These settings include areas and older references. Check access, depth, experience and current with a local team before choosing a dive. A name is not an entry point.')}${jump('life','Explore marine life')} · ${jump('book','My Notebook')}`)
}
function animalResults(){
 const group=$('group').value,q=norm($('q').value.trim()),matches=(lifeMode==='local'?G.life:G.possible).filter(x=>{let t=ANIMALS[x.id];return t&&(!group||t.group===group)&&norm([t.sci,t.name,t.aliases,t.group,x.area].join(' ')).includes(q)})
 $('matches').textContent=matches.length+' '+(lifeMode==='local'?'listed records':'identification leads')
 $('animals').innerHTML=matches.map(r=>{
  const t=ANIMALS[r.id]
  return `<article class="portrait">${media(t.photo,'',false)}<h3>${E(t.name)}</h3><small><i>${E(t.sci)}</i></small><small>Identification photo · ${E(t.photo?.label||'location unconfirmed')}</small><div class="actions row">${save('wish',r.id,'Wish list','On list ✓')}${save('seen',r.id,'I saw this','Seen ✓')}</div>${fold(lifeMode==='local'?'Look closer & record':'Why check this ID?',`<p>${E(t.clue)}</p><p>${E(r.area.join(' · '))}</p>${refs(r.evidence)}`)}</article>`
 }).join('')||(q||group?'<p class="span">No match. Clear the search or select all groups.</p>':`<div class="span"><h2>Start with the habitat</h2><p>${E(T.field)}</p><p>${E(T.gap)}</p>${jump('sites','Explore local settings')}${F.pairs.length?'':'<div class="space">'+media(guidePhoto,'frame')+'</div>'}<p>Use the pictures for context and check the source for each record.</p></div>`)
}
function pairEditor(){
 if(!$('comparePictures'))return
 const z=G.life.map(r=>ANIMALS[r.id]),a=$('leftPicture').value,b=$('rightPicture').value
 const panel=x=>`<article class="portrait">${media(x.photo,'frame',false).replace('loading="lazy"','loading="eager"')}<h3>${E(x.name)}</h3><small><i>${E(x.sci)}</i></small><p>${E(x.clue)}</p><small>ID photo · ${E(x.photo?.label||'location unconfirmed')}</small></article>`
 $('comparePictures').innerHTML=a===b?'<p>Choose two different animals.</p>':panel(ANIMALS[a])+panel(ANIMALS[b])
}
function pairMenu(){
 if(lifeMode!=='local'||G.life.length<2)return ''
 const z=G.life.map(r=>ANIMALS[r.id])
 const selector=(label,id,defaultKey)=>`<label>${label}<select id="${id}">${z.map(t=>opt(t.id,t.name,t.id===defaultKey)).join('')}</select></label>`
 return fold('Compare two ID photos',`<p>Check shape, markings and habitat before colour. Tap a photo to see it in full.</p><div class="pairs filters">${selector('First animal','leftPicture',z[0].id)}${selector('Second animal','rightPicture',(z.find((v,i)=>i>0&&v.group===z[0].group)||z[1]).id)}</div><div class="pairs comparePics space" id="comparePictures"></div>`)
}
function life(){
 const reported=lifeMode==='local'
 return start(head('Marine Life')+`<p>${G.life.length?G.life.length+' species reported in the wider guide area. Portraits illustrate identification.':"The new field records are under review. The guide catalogue has no entries here yet."}</p>
 <div class="row">${G.life.length&&G.possible.length?`<button data-list="local" aria-pressed="${reported}">Reported · ${G.life.length}</button><button data-list="possible" aria-pressed="${!reported}">Under review · ${G.possible.length}</button>`:''}${jump('book','My sightings')}</div>
 ${!reported&&G.possible.length?note('Comparison photos only. These records still need identification or location checks. Personal notes do not change the guide.'):''}
 <div class="pairs compact filters" ${animalKeys.length?'':'hidden'}><label>Find an animal<input type=search id=q placeholder="Try a name"></label><label>Animal group<select id=group><option value="">All groups</option>${[...new Set(animalKeys.map(x=>ANIMALS[x]?.group))].map(x=>opt(x,x)).join('')}</select></label></div>${pairMenu()}<small id="matches" role="status" ${animalKeys.length?'':'hidden'}></small><div class="four portraits results" id="animals"></div><div class="group">${fold('Field notes',`<p>${E(T.field)}</p><p>${E(T.gap)}</p>${refs(T.sources)}`)}${jump('gallery','Browse the photo archive')}</div>`)
}
function when(){
 const sel=B.estimate.month,season=G.month
 const a=G.pilot.months?.[sel],b=G.pilot.months?.[other]
 const shared=a&&b?['water','visibility'].filter(k=>a[k]===b[k]):[]
 const part=i=>{
  const v=G.pilot.months?.[i],title=M[i],m=season.months[i]
  const both=z=>E(z).replace(/(\d+(?:\.\d+)?) mm/g,(s,k)=>s+' / '+(+k/25.4).toFixed(1)+' in')
  return `<article class="rule"><h3>${title}</h3>${v?`<p>${E(v.ride)} · ${E(v.rain)}</p>${shared.includes('water')?'':'<p><strong>Water</strong><br>'+E(v.water)+'</p>'}${shared.includes('visibility')?'':'<p><strong>Visibility</strong><br>'+E(v.visibility)+'</p>'}<p>${E(v.tip)}</p>`:`<p>${m?both(m):'No reliable month-specific difference documented. Check the regional pattern below.'}</p>`}</article>`
 }
 const context=(k,title,gap)=>{
  let t=G.climate[k]
  return `<article class="rule"><h3>${title}</h3><p>${['missing','gap','historical-only'].includes(t.status)?gap:E(t.summary)}</p>${t.sources?.length?fold('Area and evidence',E(t.area)+' '+E(t.period)+refs(t.sources.filter(x=>x.url))):''}</article>`
 }
 return start(head('When to Dive','Compare typical patterns before choosing dates. These are seasonal references. Conditions can change between sites on the same day.')+
 `${G.visit.season?note('<p>'+E(G.visit.season.advice)+'</p>'+URLlink(G.visit.season.url,G.visit.season.title)):''}<div class="months">${M.map((m,i)=>`<button aria-label="${m}" data-month="${i}" aria-pressed="${i===sel}">${m.slice(0,3)}</button>`).join('')}</div>
 <div class="row between"><b>Travel month · ${M[sel]}</b><label>Compare with<select id="other">${M.map((m,i)=>i!==sel?opt(i,m,i===other):'').join('')}</select></label></div>
 <div class="pairs monthCompare space">${part(sel)+part(other)}</div>${shared.length?note('<strong>Typical for both months</strong>'+shared.map(k=>'<div>'+(k==='water'?'Water':'Visibility')+' · '+E(a[k])+'</div>').join('')+'<small>Broad estimates. Ask for recent observations at your site.</small>'):''}<p>${E(season.note)}</p><p class="fine">Rain refers to land. It cannot tell you how far you’ll see underwater. A repeated range describes a broader season.</p>
 <div class="actions">${jump('plan','Plan for '+M[sel])}</div>
 ${fold('Calendar sources',refs(season.sources))}
 <h2 class="space">Currents & experience</h2><p>${E(T.decision)}</p>${note('Tell the local team about your recent dives. Ask which entry, depth, water movement and exit to expect. Confirm an alternative if the plan exceeds your training or comfort.')}
 <div class="pairs">${context('current','Water movement','No matched local current reading. Ask how flow changes at the site and when the boat can reach it.')+context('underwaterVisibility','Underwater visibility',G.pilot.seasonNote||'No reliable visibility series here. Ask about the most recent dive at the same site and depth.')+context('waterTemperature','Typical water',G.pilot.seasonNote||'No qualified water range. Ask for recent readings at the planned depth before packing exposure protection.')+context('rain','Regional weather','Review the regional outlook for the dates of your crossing.')}</div>
 <h2>Check before departure</h2><p>${E(G.water)} · ${E(G.zone)}</p>${G.marine.map(x=>refs(x.links)).join('')}<p class="fine">${E(G.boundaries.join(' '))} External links need a connection. No live forecasts, underwater measurements or diver reports are loaded here.</p>${jump('sites','Back to the site list')}`)
}
const help=()=>`<h2>Emergency help</h2><p>Alert the crew and call local emergency services first. Give your meeting point, symptoms and the time of your last dive.</p>
 ${note(`<strong>${E(G.country)} ${G.id==='nosy-be'?'(mobile)':G.id==='tofo'?'(combined emergency services)':''} · ${O.medical?'medical help <a href="tel:'+O.medical+'">'+E(O.medical)+'</a>':'see the local ambulance numbers below'}</strong><p>${URLlink(O.help,'Emergency contact guidance')} · Checked ${O.checked}</p>${G.country==='Indonesia'?'Indonesia’s Ministry of Health lists 119. UK travel advice also lists 118 for ambulance assistance.':''}`,'warn')}
 <p>Confirm who can call from the boat, where help can meet you and how to reach suitable care. A country number cannot guarantee a response on the water. Have the crew’s fallback plan before departure.</p><p>${URLlink('https://dan.org/safety-prevention/diver-safety/divers-blog/medical-emergencies-abroad/','DAN guidance for emergencies abroad')}</p>
 ${careNote()}<button id="emergencyCard">Download offline contact card</button>`
const bookLink=()=>`<div class="actions">${jump('book','My Notebook & checklist')}</div>`
function travel(){
 const topics=[
 ['Getting there',`<p>${E(G.visit.transfer)}</p><p>${E(G.route)}</p>${(G.pilot.arrival||[]).map(x=>`<p><strong>${E(x.title)}</strong> · ${E(x.body)}</p>`).join('')}<p>Use ${E(G.region)} for orientation. Confirm the final pickup with the local team. Arrival times are indicative.</p>${refs(G.routeLinks)}`],
 ['Transfers & camera bags',`<p><strong>${E(G.visit.pickup)}</strong></p><p>Count your checked bags and hard cases. Send the driver or boat crew the case sizes, arrival time and flight number. Ask what a delayed arrival costs and whether each leg is included.</p><p>Confirm weight limits, batteries and oversized baggage with every carrier. Check the return pickup as well.</p>${jump('plan','Add your transport quote')}`],
 ['Where to stay',`<p>${E(G.visit.base)}</p>${(G.pilot.stays||[]).map(x=>`<p><strong>${E(x.title)}</strong> · ${E(x.body)}</p>`).join('')}<p>Compare the time from your room to your meeting point. Confirm meals, safe storage, charging and a freshwater camera rinse. Check any extra crossing against early departures.</p>`],
 ['Entry & medicines',`<p>Verify your passport, visas, transit rules, local permits and any health documents for your exact route. Check medicine restrictions with the destination before packing.</p><p>${E(O.kind)}</p>${URLlink(O.e,'Entry requirements')} · ${URLlink(O.med,'Medicine guidance')}${refs(G.otherOfficial)}`],
 ['Health & vaccinations',`<p>Plan a travel health visit 4 to 6 weeks ahead if possible. Bring your itinerary, transit stops, medical history and dive plans. Ask which routine and travel vaccines make sense for you.</p><p>Check required proof of vaccination separately for each border and transit stop. ${URLlink(G.care.vaccine,'CDC travel planning')} · ${URLlink(O.e,'Entry rules')}</p>
 ${O.risk?`<p>Country guidance mentions ${E(O.risk)}. Ask which areas and dates matter to your itinerary. Regional mentions do not establish a risk at every site.</p>`:''}<p>Ask about bite prevention and remoteness. Confirm the nearest appropriate facility and transport plan with your local team.</p>${URLlink(O.h,'Health guidance')} · ${URLlink('https://www.cdc.gov/mosquitoes/prevention/preventing-mosquito-bites-while-traveling.html','CDC bite prevention')}`],
 ['Food & water',`<p>${E(G.visit.food)}</p><p>Check the drinking water source for both your stay and your boat. If safety is uncertain, choose sealed or appropriately treated water, avoid uncertain ice and favour freshly cooked food served hot. Agree dietary needs before boarding.</p>${URLlink(G.care.food,'CDC food and water precautions')}`],
 ['Insurance',insurance()],
 ['Paying & banking',`<p>Plan in ${E(O.currency)} and confirm the currency on your quote. Ask which charges require cash, whether your issuer wants a travel notice, how alerts arrive with a different SIM and what fees apply. Keep a backup way to pay separate.</p><p>${E(G.cost)}</p>${jump('plan','Make a trip estimate')}${refs([SUPPORT.notices,SUPPORT.bank,{title:'Finances abroad',url:'https://www.gov.uk/guidance/your-finances-when-travelling-abroad'}])}`],
 ['Staying connected',`<p>Check roaming charges, eSIM or local SIM eligibility and coverage at your base. Ask which messaging app your pickup team actually uses. Keep a second way to reach them, offline maps, a translator and the airline app ready.</p><p>Prepare an independent backup of your phone and camera cards. Confirm access to essential accounts without the handset. Keep codes and documents outside this notebook.</p><p>A VPN is optional. Check local rules and service terms first. It cannot promise access to a bank or your home streaming library. Download permitted viewing before departure.</p>${refs([SUPPORT.wifi,SUPPORT.apple,SUPPORT.android,SUPPORT.where,SUPPORT.vpnmedia,{title:'Phone and data planning',url:'https://travel.state.gov/en/international-travel/planning/guidance/communication-abroad.html'}])}`]]
 return start(head('Travel Guide')+`<div class="row">${jump('emergency','Emergency help')} ${jump('book','My checklist')}</div><p class="routeNote"><a href="#travel-4">Health and vaccinations</a> · <a href="#travel-6">Insurance</a> · <a href="#travel-8">Mobile service</a></p>${localVisit()}<h2>Trip essentials</h2><p class="fine">Pick a topic. Each one links to your private checklist.</p><div class="toc">${topics.map(([t],i)=>`<a href="#travel-${i}">${icon(i===8?'book':i<3?'travel':'plan')}${t}</a>`).join('')}</div><figure><img class="still" src="../assets/${G.id}-orientation.svg" alt="Regional coastline with a circle for the broad area"><figcaption>${E(G.region)} · The circle marks a general area. North is up. Coastlines from ${URLlink('https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/','Natural Earth')}. Use a local chart for navigation.</figcaption></figure>${topics.map(([t,body],i)=>`<details id="topic-${i}"><summary>${t}</summary>${body}${bookLink()}</details>`).join('')}<div class="space">${help()}</div><p class="fine space">Medical, entry, payment and travel links checked or supplied for reference. Verify current requirements with the authority that applies to your passport, route and provider. ${E(O.kind)}</p>`,'column')
}
function learn(){const t=G.exercise;return start(head('Photographing '+G.name)+cameraPair()+`<div class="pairs"><div>${media(G.exercisePhoto,'frame',false)}</div><div><div class="kicker">Look first</div><h2>${E(t.question)}</h2>${fold('Reveal the clue',E(t.answer))}<h3 class="space">Try it yourself</h3><p>${E(t.practice)}</p><p>Stay clear of the subject and habitat. Skip the frame if you cannot hold position without contact.</p><p>${jump('sites','Explore settings')} · ${jump('gallery','Photo archive')}</p></div></div>`)}
function gallery(){
 const first=local[0]
 return start(head('Gallery','Explore credited photographs from the guide archive.')+`<div class="pairs"><div>${media(first,'frame')}</div><div><div class="kicker">Destination archive · ${E(G.name)}</div><h2>${E(G.exercisePhoto?.src===first.src?G.exercise.question:'A view from the area')}</h2><p>${E(G.exercisePhoto?.src===first.src?G.exercise.answer:first.alt)}</p><p>This archive uses credited photographs. The publishing exercise stays on your device.</p>
 <div class="row">${save('photos',first.src,'Save photo')}${jump('learn','Photography exercise')}</div></div></div>
 <div class="row between rule"><h3>Photo archive · ${local.length}</h3>${btn('filterPhotos','Saved only')}</div>
 <div id="morePhotos" class="grid">${local.slice(1).map(t=>`<article>${media(t)}${save('photos',t.src,'Save photo')}</article>`).join('')}</div><div id="galleryState" role="status"></div>
 ${bookLink()}`)
}
const un=['USD','EUR','AUD','GBP','CAD','NZD','JPY','SGD','INR','IDR','PHP','PGK','MYR','THB','ZAR','CNY','CHF','HKD','TWD','NOK','BRL','MXN','AED','KRW','SEK','DKK','PLN','ILS','XPF','FJD','XCD','VUV','XCG','PEN','CLP','ARS','CRC','BBD','MVR','EGP','KYD','BSD','TTD','MGA','MZN','OMR','PAB','TZS','LKR','HNL']
const units=[...new Set([O.currency,...un])]
function input(k,label,choice,amount=false){
 const m=B.estimate,op=choice?(Array.isArray(choice)?choice.map(x=>opt(x,x,m[k]===x)):Array.from({length:choice},(_,i)=>opt(i+1,i+1,i+1===m[k]))):null
 return `<label>${label}${choice?'<select data-value="'+k+'" id="v-'+k+'">'+op.join('')+'</select>':`<input type="number" step="any" min="0" max="100000000000" inputmode="decimal" data-value="${k}" id="v-${k}" placeholder="${amount?'Enter rate':'Awaiting quote'}" value="${E(m[k])}">`}</label>`
}
function calculate(){
 const m=B.estimate,n=m.divers,dives=m.days*m.dives,pack=m.mode==='bundle',totalKeys=pack?['package','ride','extras','fare','bags']:['stay','dive','food','ride','extras','fare','bags']
 const blank=totalKeys.filter(k=>m[k]===''),problem=m.days>m.nights+1||totalKeys.some(k=>m[k]!==''&&(!Number.isFinite(+m[k])||+m[k]<0||+m[k]>1e11)),fx=m.unit!==m.output
 const a=k=>+m[k]||0,full=blank.length===0,ride=a('ride'),one=(pack?a('package'):(a('stay')*m.nights+a('food')*(m.nights+1)+a('dive')*dives))+ride/n+a('extras')+a('fare')+a('bags')
 const money=(z,c=m.unit)=>new Intl.NumberFormat('en',{style:'currency',currencyDisplay:'code',currency:c,maximumFractionDigits:2}).format(z)
 if(problem)return 'Check the cost fields and dive days. Plan no more than one dive day per calendar day.'
 const priced=blank.length<totalKeys.length
 return `<div class="kicker">${M[m.month]} · ${n} diver${n===1?'':'s'} · ${m.nights} nights · ${dives} dives each</div>
 ${priced?`<small>${full?'Estimated total':'Partial estimate'} · per person</small><b class="price num">${money(one)}</b><p class="num">${money(one*n)} for the party${m.dive!==''&&!pack?' · '+money(m.dive)+' per dive':''}</p>${fx?(+m.rate>0&&+m.rate<=1e11?`<p>At your rate · ${money(one*m.rate,m.output)} each · ${money(one*n*m.rate,m.output)} total</p>`:'<p>Add a positive exchange rate to convert this estimate.</p>'):''}<small>${full?'All fields supplied. Confirm your final quote.':blank.length+' costs unanswered. Only entered amounts are counted.'} ${ride?'The entire party transfer is counted once.':''}</small>`:'<h2>Start with your quote</h2><p>Enter costs below to see your personal and group totals. Blank amounts are unknown.</p>'}`
}
function price(){
 $('sum').innerHTML=calculate()
 $('fx').hidden=B.estimate.output===B.estimate.unit
 $('rateUnit').textContent='1 '+B.estimate.unit+' equals how many '+B.estimate.output+'?'
 $('together').hidden=B.estimate.mode!=='bundle';$('individual').hidden=B.estimate.mode==='bundle'
 $('quoteUnit').textContent=B.estimate.unit
 const fixed=G.id==='milne-bay'&&B.estimate.unit==='USD'&&B.estimate.mode==='bundle'&&B.estimate.package==='2900'&&B.estimate.ride==='0'
 $('v-ride').parentElement.firstChild.textContent=fixed?'Transfers included · enter only extra transport':'Return transfer for everyone'
 if($('pilotOffer'))$('pilotOffer').disabled=!(B.estimate.nights===7&&B.estimate.days*B.estimate.dives===15&&B.estimate.divers===2)
}
function plan(){
 const m=B.estimate
 return start(head('Trip Planner')+`<div class="dark compact"><div class="wrap" role="status" id="sum"></div></div>
 <div class="controls"><label>Travel month<select id="v-month" data-value="month">${M.map((t,i)=>opt(i,t,i===m.month)).join('')}</select></label>${input('divers','Divers',12)+input('nights','Nights',30)+input('days','Dive days',30)+input('dives','Dives per day',6)+input('unit','Quote currency',units)}</div>
 <div class="note"><b>Local planning reference · ${E(G.name)}</b><p>${E(G.cost)}</p><small>${E(G.costDates.join(' · '))} · Separate examples may have different travel dates, units and inclusions. Verify before booking.</small>${G.id==='milne-bay'?'<button id="pilotOffer" class="space">Use example for two sharing · 7 nights, 15 dives</button><small>For this example only. Choosing it replaces your amounts with the USD bundle. Add flights and extras yourself.</small>':''}</div>
 ${fold('Price and route sources',refs(G.costLinks)+refs(G.routeLinks))}
 <h2 class="space">Customize estimate · <span id="quoteUnit"></span></h2><p>Use one currency for all amounts. Enter 0 for anything included or not needed. Leave unknown prices blank.</p>
 <label>How is your quote priced?<select id="mode">${opt('separate','Separate prices',m.mode==='separate')+opt('bundle','One combined package',m.mode==='bundle')}</select></label>
 <div id="individual" class="controls">${input('stay','Stay per person per night')+input('dive','One dive per person')+input('food','Food per person daily')}</div>
 <div id="together" class="group">${input('package','Package per person for the entire trip')}<small>Include any items the package does not cover in extras. Recheck the package price if your dates or party change.</small></div>
 <div class="controls">${input('ride','Return transfer for everyone')+input('fare','Flights per person')+input('bags','All baggage per person')+input('extras','Other trip costs per person')+input('output','Also display in',units)}</div>
 <div id="fx"><p id="rateUnit"></p>${input('rate','Your exchange rate',null,true)}<small>Use a dated quote. No live conversion is fetched.</small></div>
 <p class="fine group">Add both transfer legs once for the whole party. If the price is one way, include the return in that number. Food uses nights plus one day. This worksheet does not validate a dive schedule.</p>
 <div class="row">${btn('savePlan','Save estimate','solid')}${jump('book','My trip brief')}${jump('when','Compare months')}</div>`,'column')
}
function checklist(){
 $('checks').innerHTML=checks.map((line,i)=>(onlyLeft&&B.checks.includes(i))?'':`<label class="check"><input type="checkbox" data-check="${i}" ${B.checks.includes(i)?'checked':''}> ${E(line)}</label>`).join('')||'<p>All checks complete.</p>'
 $('checkCount').textContent=B.checks.length+' of '+checks.length+' complete'
}
function notebook(){
 const itemNames=(a,how)=>a.map(k=>`<li>${E(how(k))}</li>`).join('')
 const ids=(a,mode,label)=>a.map(k=>`<div class="line"><span>${E(ANIMALS[k].name)}</span>${save(mode,k,label,'Remove')}</div>`).join('')
 return start(head('My Notebook')+`<p>Private to this visit. Download the file before closing this tab. Reopen it here to continue your trip.</p>
 <div class="row">${btn('export','Download notebook','solid')+btn('import','Reopen file')}<input id="openFile" type="file" accept="application/json,.json" hidden></div><small id="dirty" class="group">${dirty?'Changes since last download':'Keep sensitive information out of this file.'}</small>
 <h2>My trip brief</h2><div class="note">${calculate()}</div><p>${E(G.visit.transfer)}</p><p>${E(G.visit.base)}</p><p>${E(G.visit.food)}</p><p>${jump("travel","Travel Guide")} · ${jump("travel-6","Check insurance")}</p>
 <div class="row">${jump('plan','Edit estimate')}${jump('emergency','Emergency help')}${btn('print','Print brief')}</div>
 <div class="rule space"><div class="row between"><h3>Dive sites · ${B.sites.length}</h3>${jump('sites','Choose sites')}</div>${B.sites.map(key=>`<div class="line"><span>${E(G.items.find(s=>s.key===key)?.name)}</span>${save('sites',key,'Add','Remove')}</div>`).join('')}<small>Ideas only. No booking or live availability.</small></div>
 <div class="pairs rule"><div><h3>Wish list · ${B.wish.length}</h3>${ids(B.wish,'wish','Add')}</div><div><h3>Personal sightings · ${B.seen.length}</h3>${ids(B.seen,'seen','Mark')}</div></div>${jump('life','Marine life')}
 <div class="rule space"><h3>Saved photos · ${B.photos.length}</h3>${B.photos.map(key=>{const im=local.find(i=>i.src===key);return `<div class="line"><img class="thumb ${im.full?'entire':''}" alt="${E(im.alt)}" src="${asset(im)}"><span>${credit(im)}</span>${save('photos',key,'Save','Remove')}</div>`}).join('')}${jump('gallery','Choose photos')}</div>
 <div class="rule"><h2>Before you leave</h2><div class="row between"><b id="checkCount"></b>${btn('left',onlyLeft?'Show all':'What’s left')}</div><div id="checks"></div>${jump('travel','Travel guide')}</div>
 <h2 class="space">After the dive</h2><label>What did you notice?<textarea maxlength="2500" id="notes">${E(B.notes)}</textarea></label><label class="space">My next dive<textarea maxlength="2500" id="next">${E(B.next)}</textarea></label><p class="fine">Leave out personal details, access codes and precise wildlife locations.</p>
 <div class="row">${btn('keep','Download notebook','solid')}${btn('erase','Clear this session','text')}</div><div id="confirm" hidden>${note('Remove this session’s selections and notes? Download first to keep them.')}${btn('yes','Clear now')+' '+btn('no','Cancel')}</div>`,'column')
}
function safeFile(x){
 if(!x||x.guide!==G.id||x.version!==1||typeof x.destination!=='boolean'||!x.estimate)return false
 for(let k of ['notes','next'])if(typeof x[k]!=='string'||x[k].length>2500)return false
 for(let [k,set] of Object.entries({sites:siteKeys,photos:local.map(i=>i.src),seen:animalKeys,wish:animalKeys,checks:checks.map((v,i)=>i)}))if(!Array.isArray(x[k])||x[k].some(a=>!set.includes(a))||x[k].length!==new Set(x[k]).size)return false
 const v=x.estimate
 for(let [k,max] of Object.entries({month:11,nights:30,days:30,dives:6,divers:12}))if(!Number.isInteger(v[k])||v[k]<(k==='month'?0:1)||v[k]>max)return false
 if(!units.includes(v.unit)||!units.includes(v.output)||!['separate','bundle'].includes(v.mode))return false
 for(let k in plan0)if(plan0[k]===''&&!(typeof v[k]==='string'&&v[k].length<32&&(v[k]===''||Number.isFinite(+v[k])&&+v[k]>=0&&+v[k]<=1e11)))return false
 return Object.keys(x).every(k=>Object.hasOwn(fresh(),k))&&Object.keys(v).every(k=>Object.hasOwn(plan0,k))
}
function download(filename,content,mime='text/plain'){
 const a=document.createElement('a'),src=URL.createObjectURL(new Blob([content],{type:mime}));a.download=filename;a.href=src;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(src),2000)
}
function credits(){
 const used=new Map()
 for(let v of [...G.gallery,...local,...animalKeys.map(k=>ANIMALS[k]?.photo),...G.fieldReview.records.map(fieldPicture)])if(v)used.set(v.src,v)
 return start(head('Sources & credits','Each guide separates local records from illustrative photos. A photograph or previous report does not guarantee an encounter.')+
 `<h2>Practical information</h2>${refs([...G.visit.sources,...G.visit.dining])}${fold('Health and insurance references',refs([O.h,O.help,O.e,G.visit.contactSource,G.visit.facility[1],...Object.values(G.care)].filter(Boolean)))}<h2>Destination reading</h2>${refs(F.src.map(([title,url])=>({title,url,checked:F.checked.slice(0,10)})))}<h2>Field references</h2>${refs(T.sources)}${fold('More local reading',refs(G.research))}${fold('Travel and practical costs',refs([...G.routeLinks,...G.costLinks]))}<div class="space"><h2>Photography</h2><p>Navigation photos illustrate the guide. The month card shows a place, not current conditions. The gallery shows credited archive images.</p>${[...used.values()].map(i=>`<article class="line"><img class="thumb ${i.full?'entire':''}" loading="lazy" src="${asset(i)}" alt="${E(i.alt)}"><span><small>${E(i.scope||i.kind)} · ${E(i.title||i.sourceTitle||i.alt)}</small>${credit(i)}<small>${E(i.changes)} · ${E(i.checked||'Original credit')} · Navigation uses fitted views. The photo viewer shows the whole frame.</small></span></article>`).join('')}</div>`,'column')
}
function render(){
 const anchor=location.hash.slice(1),key=anchor==='field-notes'?'sites':anchor.startsWith('travel-')?'travel':anchor
 const map={home,sites,life,when,travel,gallery,plan,book:notebook,learn,credits,emergency:()=>start(help()+bookLink(),'column')}
 const k=Object.hasOwn(map,key)?key:'home'
 document.querySelector('.toast').hidden=true
 document.querySelector('nav').innerHTML=`<a href="../index.html" aria-label="All destinations"><img alt="Macro Diving" src="../assets/macro-diving-logo.svg"></a>${k==='home'?'<a href="../index.html">All guides</a>':'<a href="#home">← Guide<span class="long"> home</span></a>'}<a class="end btn solid" href="#book">${icon('book')}Notebook</a>`
 document.querySelector('footer').innerHTML=`<div class="foot">${jump('home','Guide home')} ${jump('credits','Sources & credits')} ${jump('emergency','Emergency help')}<a href="../index.html">All destinations</a></div>`
 P.innerHTML=map[k]()
 if(k==='sites'){
  const deck=P.querySelector('.section')
  if(['blue-heron-bridge','edithburgh'].includes(G.id))deck.querySelector('h1').insertAdjacentHTML('afterend',note(E(F.lede),'warn'))
  deck.insertAdjacentHTML('beforeend',spread(F.scene,'Around the area','Check the location under each picture. A wider regional view can help you recognise the setting, but surface views appear separately from underwater scenes.')+localNotes())
 }
 if(k==='life'&&F.pairs.length){
  P.querySelector('h1').insertAdjacentHTML('afterend',wildlife()+(['pondicherry','trincomalee','scapa-flow'].includes(G.id)?'<p>'+jump('learn','Compare two photographs')+'</p>':'')+'<h2>'+(G.life.length?'Species catalogue':G.possible.length?'Identification leads':'Reading the habitat')+'</h2>')
 }
 if(k==='travel'&&F.land.length)P.querySelector('.section').insertAdjacentHTML('beforeend',spread(F.land,'The approach','These photographs show the area at the time of capture. Confirm your current meeting point separately.'))
 if(k==='credits')P.querySelector('h1').insertAdjacentHTML('afterend','<p>Open the source and licence links for details. Full frames are available from the guide. If you adapt a ShareAlike image, keep the applicable licence and describe your changes.</p>')
 enhanceField(k);fourth(k);sightings10(k);sightings11(k);sightings13(k);sightings17(k);sightings23(k);routes23(k);sightings26(k);P.focus({preventScroll:true});window.scrollTo(0,0)
 if(k==='sites'){filterSites();if(anchor==='field-notes')$('fieldNotes').scrollIntoView()}
 if(k==='life'){animalResults();pairEditor();if(!animalKeys.length&&G.fieldReview.records.length)$('animals').hidden=true}
 
 if(k==='plan')price()
 if(k==='book')checklist()
 if(k==='travel'&&anchor.startsWith('travel-')){let node=$('topic-'+anchor.slice(7));if(node){node.open=true;node.scrollIntoView({block:'start'})}}
 document.title=G.name+' · '+(P.querySelector('h1,h2')?.textContent||'Guide')+' | Macro Diving'
}
function filterSites(){let n=0;const term=norm($('siteSearch').value.trim()),exact=G.items.findIndex(i=>norm(i.name)===term);for(const b of document.querySelectorAll('[data-search]')){b.hidden=exact>=0?b.id!=='stop'+exact:!b.dataset.search.includes(term);if(!b.hidden)n++}$('siteCount').textContent=n?n+' of '+G.items.length+' settings and references':'No match. Try part of a name or clear the search.'}
function repaint(){const y=scrollY;render();scrollTo(0,y)}
function month(val){
 B.estimate.month=val;if(other===val)other=(val+6)%12
 if(B.estimate.mode==='bundle'&&B.estimate.package!==''){B.estimate.package='';toast('New dates. Recheck the package price.')}
 change(true)
}
document.addEventListener('input',ev=>{
 const v=ev.target,m=B.estimate,k=v.dataset.value
 if(v.id==='leftPicture'||v.id==='rightPicture')pairEditor()
 if(v.id==='siteSearch')filterSites()
 if(v.id==='q'||v.id==='group')animalResults()
 if(v.id==='notes'||v.id==='next'){B[v.id]=v.value;change(true)}
 if(k){
  if(k==='month')month(+v.value)
  else if(k==='unit'){
   const old=m.unit;if(['dive','stay','food','extras','fare','bags','ride','package'].some(a=>m[a]!=='')&&!confirm('Changing the quote currency clears the existing costs. Choose “Also display in” to convert instead. Continue?')){v.value=old;return} m.unit=v.value;m.output=v.value;m.rate=''
   for(const a of ['dive','stay','food','extras','fare','bags','ride','package'])m[a]=''
   showEditor=true;change(true);repaint()
   toast('Starting a '+E(m.unit)+' quote. Previous '+E(old)+' amounts cleared to avoid mixing currencies.')
  }else if(k==='output'){m.output=v.value;m.rate='';$('v-rate').value=''}
  else if(['dives','divers','days','nights'].includes(k)){
   m[k]=+v.value;if(m.mode==='bundle'&&m.package!==''){m.package='';$('v-package').value='';toast('Trip changed. Enter a new package quote.')}
  }else m[k]=v.value
  change(true);price()
 }
 if(v.id==='mode'){m.mode=v.value;price();change(true)}
 if(v.dataset.check!==undefined){
  let i=+v.dataset.check;B.checks=B.checks.filter(t=>t!==i);if(v.checked)B.checks.push(i);change(true);if(onlyLeft)checklist();else $('checkCount').textContent=B.checks.length+' of '+checks.length+' complete'
 }
})
document.addEventListener('change',async ev=>{
 if(ev.target.id==='other'){other=+ev.target.value;repaint()}
 if(ev.target.id==='openFile'&&ev.target.files.length){
  try{
   const file=ev.target.files[0];if(file.size>150000)throw Error()
   let x=JSON.parse(await file.text());if(!safeFile(x))throw Error()
   if(dirty&&!confirm('Replace the current visit with the selected notebook?'))return
   B=x;dirty=false;onlyLeft=false;other=(B.estimate.month+6)%12;render();toast('Reopened your '+E(G.name)+' notebook.')
  }catch{toast('Choose a valid notebook file for '+E(G.name)+'. Your current notes are unchanged.')}
 }
})
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button')
 if(!b)return
 const d=b.dataset,m=B.estimate
 if(d.open){
  const i=memo[d.open],a=$('photo')
  a.innerHTML=`<div class="row between"><strong>${E(i.scope||i.kind)}</strong>${btn('dismiss','Close ×')}</div><img src="${asset(i)}" alt="${E(i.alt)}"><p>${E(i.caption)}</p><small>${credit(i)} · ${E(i.changes)}</small>`;a.showModal()
 }
 if(d.save){
  let yes=b.getAttribute('aria-pressed')!=='true'
  if(d.save==='destination')B.destination=yes
  else if(yes)B[d.save].push(d.key)
  else B[d.save]=B[d.save].filter(k=>k!==d.key)
  if($('checks'))repaint()
  else{
   b.setAttribute('aria-pressed',yes)
   const labels={sites:['Add to trip','Saved ✓'],wish:['Wish list','On list ✓'],seen:['I saw this','Seen ✓'],destination:['Save destination','Saved ✓'],photos:['Save photo','Saved ✓']}
   b.innerHTML=(d.save==='destination'?icon('save'):'')+labels[d.save][+yes]
   if(d.save==='photos'&&$('filterPhotos')?.getAttribute('aria-pressed')==='true')photoFilter(true)
  }
  change(true);toast((yes?'Saved for this visit. ':'Removed from this visit. ')+'<a href="#book">Download your notebook</a> to keep changes.')
 }
 if(d.list){lifeMode=d.list;repaint()}
 if(d.month!==undefined){month(+d.month);repaint()}
 switch(b.id){
 case 'dismiss':$('photo').close();break
 case 'filterPhotos':photoFilter(b.getAttribute('aria-pressed')!=='true');break
 case 'left':onlyLeft=!onlyLeft;b.textContent=onlyLeft?'Show all':'What’s left';checklist();break
 case 'savePlan':change();break
 case 'pilotOffer':
  if(G.id!=='milne-bay'||b.disabled)break
  if(['dive','stay','food','extras','fare','bags','ride','package'].some(a=>m[a]!=='')&&!confirm('Replace this estimate with the dated example?'))break
  B.estimate={...plan0,dives:m.dives,days:m.days,month:m.month,mode:'bundle',unit:'USD',output:'USD',package:'2900',ride:'0'};change(true);render();toast('One dated package example. Return transfers included. Confirm travel dates, fare and extras.');break
 case 'export':case 'keep':
  if(!safeFile(B)){toast('Check your cost fields before downloading. Use non-negative amounts.');break}
  download(G.id+'-notebook.json',JSON.stringify(B,null,2),'application/json');dirty=false;$('dirty').textContent='Download requested. Keep the file to reopen your trip.';break
 case 'emergencyCard':
  download(G.id+'-contacts.txt',[G.name+' • '+G.country,'Alert the crew and call local emergency services first.',O.medical?(G.id==='nosy-be'?'Ambulance by mobile • ':G.id==='tofo'?'Combined emergency services • ':'Medical help • ')+O.medical:'Ambulance dispatch varies by area.',G.visit.dispatch,G.visit.handoff,G.visit.facility.length?'Regional reference only • '+G.visit.facility.join('  '):'Receiving facility unconfirmed.','Check receiving care and the onward transfer with your team. Chamber access is unconfirmed.',G.visit.contactSource,'Medical sources checked 16 December 2026.',G.care.dan,O.help,'Source checked '+O.checked+'. Verify service and local availability.','Give the meeting place, your symptoms and time of your last dive.','Local team and backup __________________','Pickup pier or road __________________','Nearest suitable care and transfer plan __________________','Insurer assistance __________________'].join('\n'));break
 case 'print':window.print();break
 case 'import':$('openFile').value='';$('openFile').click();break
 case 'erase':$('confirm').hidden=false;$('confirm').scrollIntoView();break
 case 'no':$('confirm').hidden=true;break
 case 'yes':B=fresh();other=8;dirty=false;onlyLeft=false;render();toast('This visit has been cleared. Previously downloaded files are unchanged.');break
 }
})
function photoFilter(status){
 const f=$('filterPhotos')
 f.setAttribute('aria-pressed',status)
 f.textContent=status?'Show all':'Saved only'
 document.querySelectorAll('#morePhotos article').forEach((a,i)=>a.hidden=status&&!B.photos.includes(local[i+1].src))
 $('galleryState').textContent=status?B.photos.length+' saved, including any featured photo above.':''
}
window.addEventListener('hashchange',render);render()

function localVisit(){
 const v=G.visit
 const dining=v.dining.length?fold('Where to eat or pick up lunch',v.dining.map(d=>`<h3>${E(d.title)}</h3><p>${E(d.advice)}</p><small>${URLlink(d.url,'Local reference')} · ${E(d.checked)}</small>`).join('')):''
 return `<section class="firstDay"><div class="kicker">${E(G.name)} · Before you book</div>
 <div class="arrivalLine"><b>01</b><div><h3>Getting to the water</h3><p>${E(v.transfer)}</p><a href="#travel-1">Transfers and camera bags</a></div></div>
 <div class="arrivalLine"><b>02</b><div><h3>Where to stay</h3><p>${E(v.base)}</p><a href="#travel-2">Compare locations</a></div></div>
 <div class="arrivalLine"><b>03</b><div><h3>Eating locally</h3><p>${E(v.food)}</p>${dining}<a href="#travel-5">Food and water precautions</a></div></div>
 <aside class="takeAway"><small>Ask before leaving home</small><p>${E(v.pickup)}</p>${jump('book','See this in My Notebook')}</aside>
 ${fold('Local sources and dates',refs(v.sources)+'<p>Confirm the route, opening times and fare for your trip. Food and accommodation suggestions are planning ideas. No reservations are included.</p>')}</section>`
}
function careNote(){
 const v=G.visit,c=v.facility
 return `<div class="careNotes">${v.dispatch?'<p>'+E(v.dispatch)+'</p>':''}
 <p>${URLlink(v.contactSource,'Medical contact source')} · Checked 16 December 2026</p>
 <h3>From the water to shore</h3><p>${E(v.handoff)}</p>
 ${c?`<p><strong>Regional reference</strong> · ${URLlink(c[1],c[0])}. This listing confirms a facility in the region. Check the current receiving facility, hours and transfer plan with the local team.</p>`:'<p>Local receiving facility unconfirmed. Ask which facility can receive a diver, how to get there and who arranges the transfer.</p>'}
 <h3>Dive medical support</h3><p>Once emergency services are involved, ask the crew to contact dive medical support. The medical team decides on referral and recompression. A hospital listing alone cannot confirm chamber access.</p>
 <p>${URLlink(G.care.dan,'DAN emergency assistance')} · ${jump('travel-6','Insurance checklist')}</p></div>`
}
function insurance(){
 return `<h3>Check two kinds of cover</h3><p><b>Travel disruption.</b> Ask about missed connections, weather delays, unused dive days and equipment limits. Check the maximum payment for one camera or housing.</p>
 <p><b>Medical and dive cover.</b> Give the insurer your planned activities, depths, training level and boat route around ${E(G.name)}. Get written answers on exclusions and any required supervision.</p>
 <ul><li>Does the policy cover emergency treatment, specialist care and recompression?</li><li>Who arranges evacuation from the boat or shore, onward transfer and repatriation? Which costs need approval?</li><li>Who pays the hospital first? Check limits, excess, paperwork and claims deadlines.</li></ul>
 <p>Save the assistance number and policy separately offline. Check availability outside office hours. In an emergency, contact local emergency services first.</p>
 ${URLlink(G.care.insurance,'Travel insurance guidance')} · ${URLlink(G.care.cover,'DAN dive travel guidance')} · ${jump('emergency','Local contacts')}`
}

function cameraPair(){
 const o={
  'pondicherry':[[4,5],'Which outline disappears first?','Compare the two shore crabs. Start at the pale joints on the first crab, then look for a colour change where the second one meets the background.','Include a little of the surrounding rock in one frame. In the next, wait for a small change in pose. Leave the crab and its shelter alone.'],
  'scapa-flow':[[1,0],'Pattern or silhouette?','Start with the repeated openings in the sea squirts. Now notice how the pale coral fingers stand away from the green water. Both pictures show attached life at the Karlsruhe.','Choose one small detail, then look for a second composition with open water behind the subject. Keep clear of the surface and its growth.'],
  'trincomalee':[[0,1],'What gives the picture scale?','The dark stripe through the batfish’s eye draws attention to its face. In the Pigeon Island scene, the diver tells you how large the coral branches are. These pictures were taken in different places.','Look for one strong line in a portrait. For a wider view, wait for a familiar shape to enter the scene. Give marine life space.']
 }[G.id]
 if(!o)return ''
 const [ii,title,look,practice]=o
 return `<section class="reading" id="pictureLesson"><div class="kicker">Compare two photographs</div><h2>${title}</h2><div class="pairs">${ii.map(j=>`<article><h3>${E(G.id==='scapa-flow'?(j===1?'Sea squirts · Karlsruhe':'Soft corals · Karlsruhe'):G.gallery[j].scope)}</h3>${media(G.gallery[j],'uncut',false)}</article>`).join('')}</div>${fold('What to look for','<p>'+E(look)+'</p><p>'+E(practice)+'</p>')}<p>${jump('life','Return to Marine Life')} · ${jump('book','Save your own notes')}</p></section><h2>Try a second exercise</h2>`
}

function fieldPicture(r){
 if(r.photo)return G.gallery.find(x=>x.src===r.photo)
 return ANIMALS[r.catalog]?.photo
}
function detailPlace(x){
 let text=''
 if(x.photo&&x.approach)text+=fold('View from above',media(x.approach));if(x.moreShots)text+=fold('More photos here · '+x.moreShots.length,'<div class=more23>'+x.moreShots.map(z=>media(z)).join('')+'</div>')
 if(x.ref?.url)text+='<aside class="visualSource">'+URLlink(x.ref.url,x.ref.title||'See the original account')+'<small>'+E(x.ref.depicts)+'</small></aside>'
 if(x.recordsHere.length)text+='<button type="button" class="visitSite" data-site-link="'+E(x.key)+'">Explore '+x.recordsHere.length+' species '+(x.recordsHere.length>1?'records':'record')+' →</button>'
 return text
}
function sourceTile(r){
 if(G.session23&&(r.v23photo||r.idHold||r.localSources))return pictureTile23(r)

 const img=fieldPicture(r)
 const display=r.label?'<h3>'+E(r.label)+'</h3><i>'+E(r.accepted)+'</i>':'<h3><i>'+E(r.accepted)+'</i></h3>'
 const day=r.date?' · '+E(r.date):' · Date unavailable'
 return `<article class="taxon ${img?'hasPic':''}">${img?'<div class="taxonPic">'+media(img,'',false)+'<small>'+(r.photo?'Observation photo':'ID photo · '+E(img.label||'location unconfirmed'))+'</small></div>':''}<div class="txContent"><small class="badgeSpot">${(r.scope==='Named place'||r.surveySources?.length)?'Named location':'Area record'}${r.already?' · In catalogue':''}</small>${display}<p>${E(r.place)}${day}</p>${fold('Source & identification',`<small>${URLlink(r.source,r.basis)}${r.author?' · '+E(r.author):''}${r.archive?'<br>'+URLlink(r.archive,r.publisher):''}${r.recordLicense?'<br>'+E(r.recordLicense.replace(/https?:\/\/creativecommons.org\//,'CC ').replace('licenses/','').replace('/legalcode','')):''}<br>${URLlink(r.authority,'WoRMS · '+r.aphia)}${r.reported===r.accepted?'':' · Source used '+E(r.reported)}<br>Checked ${E(r.checked)}</small><p>${E(r.note)}</p>`)}</div></article>`
}
function specimenList(){
 const rows=G.fieldReview.records
 if(!rows.length){
  const pick=G.fieldReview.suggestion
  return pick?fold('Secret Corner · field suggestions','<p>Look for signs of a mimic octopus, a coconut octopus or a flamboyant cuttlefish. These suggestions still need individual records before they join the list.</p>'+URLlink(pick[3],'Local guide')):''
 }
 return `<section class="fieldRows" id="records"><h2>${rows.length===1?'One documented species':rows.length+' species in local records'}</h2><p>${E(G.name)} · ${rows.some(r=>(r.scope==='Named place'||r.surveySources?.length))?'Choose a named location or explore the whole area.':'These records cover the wider area.'} Sources include older records and may overlap the guide catalogue. Sightings vary.</p>
 <div class="recordTools"><label>Search by name, feature or place<input type="search" id="taxQuery" placeholder="${E(rows[0].label||rows[0].accepted)}"></label><label>Show<select id="taxFilter"><option value="all">All records</option>${rows.some(r=>(r.scope==='Named place'||r.surveySources?.length))?'<option value="site">Named locations</option>':''}${rows.some(r=>fieldPicture(r))?'<option value="pics">Illustrated only</option>':''}${rows.some(r=>/specimen/i.test(r.basis))?'<option value="survey">Exclude specimens</option>':''}</select></label></div><div class="row between"><small id="recordCount" role="status"></small><button type="button" class="resetTax">Show all</button></div>
 <div class="taxonGrid"></div><button type="button" class="moreTax">More records</button>
 <div class="readMore">${fold('What does a record mean?', '<p>A named record mentions that place in the original source. A regional record can come from another reef, the shoreline or a museum collection. The date belongs to the record or article. It says nothing about the best month for your trip.</p><p>Open a source to check the original identification. A reference portrait helps you identify an animal and can come from a different part of the world. Some names are still under review for the guide. A source record never adds a sighting to your notebook.</p>')}</div></section>`
}
function fieldHooks(){
 const tab=$('records')
 if(!tab)return
 const rows=G.fieldReview.records,q=$('taxQuery'),dd=$('taxFilter'),grid=tab.querySelector('.taxonGrid'),more=tab.querySelector('.moreTax')
 let count=6,site=null
 function run(){
  const s=norm(q.value.trim())
  const fullName=s&&rows.some(r=>norm(r.accepted)===s||norm(r.reported)===s)
  const rec=rows.filter(r=>(!fullName||norm(r.accepted)===s||norm(r.reported)===s)&&(!site||site.recordsHere.includes(r.accepted))&&(!s||norm([r.label,r.reported,r.accepted,r.place,r.cue,G.items.filter(it=>it.recordsHere.includes(r.accepted)).map(it=>it.name).join(' '),r.group,r.basis,r.common,ANIMALS[r.catalog]?.aliases,ANIMALS[r.catalog]?.group].join(' ')).includes(s))&&(dd.value==='all'||dd.value==='site'&&(r.scope==='Named place'||r.surveySources?.length)||dd.value==='pics'&&fieldPicture(r)||dd.value==='survey'&&!/specimen/i.test(r.basis)))
  $('recordCount').textContent=(site?site.name+' · ':'')+Math.min(count,rec.length)+' of '+rec.length+' shown'
  grid.innerHTML=rec.slice(0,count).map(sourceTile).join('')||'<p>Try a shorter name or show all records.</p>'
  more.hidden=count>=rec.length;more.textContent='Show '+Math.min(12,Math.max(0,rec.length-count))+' more'
 }
 if(window._selectedSetting){site=G.items.find(x=>x.key===window._selectedSetting);window._selectedSetting=null}
 q.oninput=dd.onchange=()=>{site=null;count=6;run()}
 more.onclick=()=>{count+=12;run()}
 tab.querySelector('.resetTax').onclick=()=>{site=null;count=6;q.value='';dd.value='all';run();q.focus()}
 run()
}
function guidePrices(){
 const s=G.fieldReview,ex=s.example
 if(ex){
  const lines=ex.lines||[{title:'One package per diver',detail:'Seven nights with meals and 12 guided boat dives. Two divers at USD 2,327 each come to USD 4,654.'},{title:'Airport car, both ways',detail:'USD 75 each way for one car. Add USD 150 once to the group total. Confirm space for both sets of camera cases.'}]
  return `<aside id="worked" class="costNotes"><div class="kicker">Trip example · ${E(ex.currency)} · ${E(ex.checked)}</div><h2>${E(ex.title)}</h2><p>${E(ex.summary||ex.text)}</p>${fold('How the price adds up', (ex.assumptions?'<p>'+E(ex.assumptions)+'</p>':'')+lines.map(y=>'<h3>'+E(y.title)+'</h3>'+(y.unit?'<small>'+E(ex.currency)+' '+E(y.min)+(y.max!==y.min?'–'+E(y.max):'')+' · '+E(y.unit)+'</small>':'')+'<p>'+E(y.detail)+'</p>').join('')+'<p>'+E([ex.optional||ex.limit,typeof ex.transfer==='string'?ex.transfer:''].filter(Boolean).join(' '))+'</p><p>'+E(ex.excluded||ex.exclusions.join(' · '))+'</p>'+refs(ex.sources))}<small>This example is separate from your estimate. Add your own prices below.</small></aside>`
 }
 const rows=s.prices
 if(!rows.length)return ''
 return `<div class="costNotes"><div class="kicker">Local costs · ${E(rows[0].checked)}</div>${rows.map((r,i)=>fold(r.title,'<p>'+E(r.body)+'</p>'+refs(r.sources))).join('')}<small>Compare inclusions before adding a price. Count each return transfer once per group.</small></div>`
}
function beforeYouGo(){
 const v=G.visit,ex=G.fieldReview.example
 return `<div class="readyCheck">${fold('Before you book · transport and care',`<h3>Confirm the pickup</h3><p>${E(ex?.access||v.pickup)} ${E(v.gap)}</p><h3>Agree on a meeting point for help</h3><p>${E(ex?.care||ex?.emergency||v.handoff)}</p><p>${URLlink(v.facility[1],v.facility[0])} is a regional reference. Check the route with your dive team. A listing cannot confirm staffing, a chamber or an evacuation.</p><h3>Check your cover</h3><p>${E(ex?.insurance||'Ask whether proof of cover is required for this itinerary. Check the planned activities and depths, treatment, transfers and repatriation with your insurer. Save the assistance number offline.')}</p><p>${URLlink(G.care.insurance,'Travel insurance guidance')} · ${URLlink(G.care.dan,'Dive emergency planning')}</p>${refs(ex?.care||ex?.emergency?ex.sources:v.sources)}<small>Reviewed 16 December 2026. Confirm arrangements for your dates.</small>`)}</div>`
}
function enhanceField(k){
 const title=P.querySelector('h1')
 if(!title)return
 const study=G.fieldReview.study
 if(study&&k==='learn'){
  title.insertAdjacentHTML('afterend','<div class="study"><div class="kicker">Compare two photographs</div><h2>'+E(study.q)+'</h2><div class="pairs">'+study.views.map(i=>'<div><h3>'+E(i.title)+'</h3>'+media(i.photo,'',false)+'</div>').join('')+'</div>'+fold('Reveal the clues','<p>'+E(study.a)+'</p>')+'</div>')
 }
 if(study&&k==='sites')P.querySelector('#siteCount').insertAdjacentHTML('afterend','<p class="photoPrompt">'+jump('learn','Compare two photos')+' · '+E(study.q)+'</p>')
 if(k==='life'){
  title.insertAdjacentHTML('afterend',specimenList())
  fieldHooks()
  if($('records')&&G.life.length){
   const ref=P.querySelector('.filters')
   if(ref){
    const jumpBtn=document.createElement('button');jumpBtn.type='button';jumpBtn.textContent='Guide catalogue · '+G.life.length+' listed'
    jumpBtn.className='jumpRef';jumpBtn.onclick=()=>{$('q').focus({preventScroll:true});ref.scrollIntoView({block:'center'})}
    $('records').querySelector('.row').insertBefore(jumpBtn,$('records').querySelector('.resetTax'))
   }
  }
 }
 if(k==='sites'){
  const boxes=P.querySelectorAll('#siteRows article[data-search]')
  if(boxes.length>1){
   boxes.forEach((b,j)=>{b.id='stop'+j;b.tabIndex=-1})
   title.insertAdjacentHTML('afterend','<div class="siteMenu">'+G.items.map((s,j)=>{const pic=s.photo||s.approach;return '<button type="button" data-go="'+j+'">'+(pic?'<img width="82" height="72" src="'+asset(pic)+'" alt=""><small>'+(s.photo?'Site photo':s.approach?.tidepool?'Nearby shore pool':'Surface view')+'</small>':'')+'<strong>'+E(s.name)+'</strong><span>'+E(s.place)+'</span></button>'}).join('')+'</div>')
   P.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{$('siteSearch').value='';filterSites();const dest=$('stop'+b.dataset.go);dest.scrollIntoView();dest.focus({preventScroll:true})})
  }
  P.querySelectorAll('[data-site-link]').forEach(btn=>btn.onclick=()=>{window._selectedSetting=btn.dataset.siteLink;location.hash='life'})
 }
 if(k==='plan')title.insertAdjacentHTML('afterend',guidePrices())
 if(k==='travel')title.insertAdjacentHTML('afterend',beforeYouGo())
 if(k==='credits')title.insertAdjacentHTML('afterend','<p> · </p>')
}


function fourth(k){
 const h=P.querySelector('h1'),v=G.newRate
 if(!h)return
 if(k==='credits')h.insertAdjacentHTML('afterend','')
 if(k==='sites'&&G.id==='bima-bay'){
  const elm=P.querySelector('.vpair')
  elm.insertAdjacentHTML('afterend','<div class="v4study"><div class="kicker">Bima Bay · 16 September 2010</div><h2>Spots or a fine outline?</h2><p>Both photographs come from the bay. The photographer did not identify which dive site. Compare the edges of the two sea slugs.</p><div class="vframes">'+G.bimaFrames.map(x=>media(shot(x),'vimage')).join('')+'</div>')
 }
 if(k==='sites'&&G.id==='donsol'){
  P.querySelector('.vpair').insertAdjacentHTML('afterend','<div class="v4trip"><div class="kicker">Return crossing · Example only</div><h3>When could I meet my driver?</h3><p>Choose a possible time for the boat to leave San Miguel. This assumes the return takes the same hour as the outward crossing.</p><label>Leave the last site <input type="time" id="leaveSite" value="14:00"></label><p id="dockTime" role="status"></p><small>The crew sets the actual route. Leave time to unload camera cases before pickup.</small></div>')
  const t=$('leaveSite'),calc=()=>{let x=t.valueAsNumber/60000;if(!Number.isFinite(x)){$('dockTime').textContent='Choose a time first.';return}let r=x+60;$('dockTime').textContent='Estimated arrival in Donsol around '+String(Math.floor(r/60)%24).padStart(2,'0')+':'+String(r%60).padStart(2,'0')+(r>=1440?' the next day.':'.')};t.oninput=calc;calc()
 }
 if(k==='sites'&&G.id==='akaroa'){
  P.querySelector('.vpair').insertAdjacentHTML('beforebegin','<div class="v4clock"><div><b>11:00</b>Coach arrives</div><div><b>5 hours</b>Time in town</div><div><b>16:00</b>Coach leaves</div></div>')
 }
 if(k==='sites'&&G.id==='roatan'){
  P.querySelector('.vpair').insertAdjacentHTML('beforebegin','<div class="v4clock"><div><b>West End</b>Boat base</div><div><b>West Bay</b>Mandy’s Eel Garden</div><div><b>Off West End</b>Blue Channel</div></div>')
 }
 if(k==='sites'&&G.id==='donsol'&&G.items[1].recordsHere.length)P.querySelectorAll('.vchoice')[1].querySelector('.vdetail').insertAdjacentHTML('afterbegin','<button class="text" id="bobby">See the dated animal records →</button>')
 if($('bobby'))$('bobby').onclick=()=>{window._selectedSetting=G.items[1].key;location.hash='life'}
 if(k==='sites'&&G.v4photos?.length&&G.revision&&G.id!=='bima-bay'){
  const t=G.revision?P.querySelector('.vpair'):P.querySelector('#siteRows')
  t.insertAdjacentHTML(G.revision?'afterend':'beforebegin','<section class="v4study"><h2>'+E(G.v4photoTitle)+'</h2><div class="'+(G.v4photos.length>1?'vframes':'v4single')+'">'+G.v4photos.map(x=>media(shot(x),'vimage')).join('')+'</div></section>')
 }
 if(k==='sites')G.items.forEach((item,j)=>{if(item.newLink){const a=item.newLink;P.querySelectorAll('#siteRows article[data-search]')[j]?.insertAdjacentHTML('beforeend','<aside class="visualSource">'+URLlink(a.url,a.title)+'<small>'+E(a.depicts)+'</small></aside>')}})
 if(k==='sites'&&G.revision&&G.v4photos?.length){
   const deck=P.querySelector('.v4study')
   if(deck){
     const title=({'donsol':'Whale shark at the surface','bima-bay':'Compare two sea slugs','roatan':'West End and a Roatán reef','akaroa':'The harbour from above','killary-harbour':'A sea slug and Rosroe Quay'})[G.id]
     deck.tabIndex=-1
     const pics=G.v4photos.map(x=>'<img src="'+asset(shot(x))+'" alt="">').join('')
     const jumpBox='<div class="jumpBox"><button class="imageJump" type="button"><span class="miniPhotos">'+pics+'</span><span><small>Area photos &amp; credits</small><b>'+E(title)+' ↓</b></span></button></div>'
     const lead=P.querySelector('.lead')
     lead.insertAdjacentHTML('afterend',jumpBox)
     const box=lead.nextElementSibling
     box.insertAdjacentElement('afterbegin',lead)
     box.querySelector('.imageJump').onclick=()=>{deck.focus({preventScroll:true});deck.scrollIntoView({block:'start'})}
   }
 }
 if(!v)return
 const box='<article class="v4fare"><div class="kicker">Local price check · 16 December 2026</div><h2>'+E(v.title)+'</h2><p>'+E(v.body)+'</p><div class="vlog">'+E(v.limits)+'</div>'+fold('Check the source and dates',refs(v.sources))+'</article>'
 if(k==='plan'||k==='credits')h.insertAdjacentHTML('afterend',box)
 if(k==='sites'||k==='travel')h.insertAdjacentHTML('afterend','<div class="v4link"><strong>'+E(v.title)+'</strong>'+jump('plan','Check costs')+'</div>')
}

function pictureTile10(r){
 const img=fieldPicture(r),more=r.additional
 const ref=!r.photo||img?.comparison||img?.kind==='ID portrait'
 const where=img?'<div class="seenIn">'+E(ref?'ID photo · '+(img.label||img.scope||"unconfirmed origin").replace(/ · ID photo|ID photograph · /g,''):img.scope||img.kind)+'</div>':''
 const support=URLlink(r.source,r.basis||'Local record')+' '+E(r.author||'')+(r.archive?'<br>'+URLlink(r.archive,r.publisher):'')+(r.recordLicense?'<br>'+E(r.recordLicense):'')+'<br>'+URLlink(r.authority,'WoRMS · '+r.aphia)+(r.reported!==r.accepted?' · Reported as '+E(r.reported):'')+(r.checked?'<br>Checked '+E(r.checked):'')+(more?'<p>'+URLlink(more.source,'Additional local record')+' · '+E(more.place)+' · '+E(more.date)+'</p>':'')+(r.secondarySource?'<p>'+URLlink(r.secondarySource,r.idHold?'Spanish dancer revision · 2023':'Supporting source')+'</p>':'')+(r.nameSource&&typeof r.nameSource==='string'?'<p>'+URLlink(r.nameSource,'Name reference')+'</p>':'')+(r.commonNameSource&&typeof r.commonNameSource==='string'?'<p>'+URLlink(r.commonNameSource,'Common name')+'</p>':'')+(r.observationSource&&typeof r.observationSource==='string'?'<p>'+URLlink(r.observationSource,'Observation')+'</p>':'')+'<p>'+E(r.note)+'</p>'
 return '<article class="identity">'+(img?media(img,'fishFrame',false)+where:'<div class="noImg">Written record</div>')+'<div class="idBody"><strong>'+E(r.label||r.common||r.group)+'</strong><div><i>'+E(r.accepted)+'</i></div>'+(r.cue?'<p>'+E(r.cue)+'</p>':'')+'<div class="evidenceLabel">'+E((r.scope==='Named place'||r.surveySources?.length)?'Named location':/specimen/i.test(r.basis)?'Collection record':'Area record')+'</div><p class="idPlace">'+E(r.place)+(r.date?' · '+E(r.date):'')+'</p>'+fold('Check the record',support)+'</div></article>'
}
function sightings10(k){
 const z=G.session10,v=G.fare10,h=P.querySelector('h1')
 if(!h)return
 if(v&&(k==='plan'||k==='credits')){
 const after=P.querySelector('.v4fare,.rprice')||h
 after.insertAdjacentHTML('afterend','<aside class="outing price10"><div class="kicker">Cost check · 17 Dec 2026</div><h2>'+E(v.title)+'</h2><p>'+E(v.body)+'</p><p class="scope5">'+E(v.limits)+'</p>'+fold('View the source',refs(v.sources))+'</aside>')
 }
 if(!z)return
 const count=G.fieldReview.records.length,shown=G.fieldReview.records.filter(r=>!!fieldPicture(r)).length
 const pair=z.frames.map(src=>G.gallery.find(a=>a.src===src))
 if(k==='sites'){
  const a=P.querySelector('.jumpBox')||P.querySelector('.lead')||h
  a.insertAdjacentHTML('afterend','<section class="lookHere"><div class="strip5">'+pair.map(i=>'<img alt="'+E(i.alt)+'" src="'+asset(i)+'">').join('')+'</div><div><small>In the wider area · Compare two photographs</small><h2>'+E(z.ask)+'</h2><p>'+E(z.outing)+'</p><div class="row">'+jump('life','Explore '+shown+' illustrated species')+jump('plan','Check costs')+'</div></div></section>')
 }
 if(k==='life'){
  const list=$('records')
  if(!list)return
  list.classList.add('illustrated')
  const log=list.querySelector('#recordCount')?.textContent||''
  const localFilter=G.items.find(x=>log.includes(x.name))
  const box='<section class="fieldPair"><div><div class="kicker">From the wider area · Photo comparison</div><h2>'+E(z.ask)+'</h2><p>'+E(z.tip)+'</p></div><div class="fieldPhotos">'+pair.map(i=>'<div>'+media(i,'fieldFrame',false)+'<small>'+E(i.scope||i.kind)+'</small></div>').join('')+'</div></section>'
  const lead='<div class="fieldIntro"><div><b>'+shown+' illustrated</b> of '+count+' species in local records</div><div class="row"><button type="button" class="toList">Search species ↓</button>'+jump('sites','Dive Sites')+'</div></div>'
  list.insertAdjacentHTML('beforebegin',lead+(localFilter?'':box))
  const el=P.querySelector('.fieldIntro')
  el.querySelector('button').onclick=()=>{list.scrollIntoView();$('taxQuery').focus({preventScroll:true})}
  const tt=list.querySelector('h2');tt.textContent=localFilter?localFilter.name:'Find a species'
  tt.nextElementSibling.textContent='The record tells you where the animal was reported. Check the photo label for where the picture was taken. Some records are historical.'
  if(localFilter){tt.dataset.title='filtered';list.querySelectorAll('input,select,button.resetTax').forEach(x=>['input','click','change'].forEach(t=>x.addEventListener(t,()=>{if(x.matches('button')||t!=='click')tt.textContent='Find a species'})))}
  for(let a of P.querySelectorAll('p'))if(a.textContent.includes('The new field records are under review.'))a.remove()
 }
 if(k==='credits')h.insertAdjacentHTML('afterend','<div class="row"><a href="../v11-portraits.html#'+G.id+'">New photos and credits</a></div>')
}

function routes10(k){
 const q=P.querySelector('h1')
 if(!q)return
 if(k==='travel'&&G.beforeBoat&&!G.session23){
  const a=G.beforeBoat
  q.insertAdjacentHTML('afterend','<aside class="outing timing6"><span class="kicker">Before you travel · 17 Dec 2026</span><h2>'+E(a.title)+'</h2><p>'+E(a.body)+'</p><p class="scope5">'+E(a.limits)+'</p>'+refs(a.sources)+'</aside>')
 }
 const z=G.session10
 if(!z)return
 if(k==='sites'){
  const dir=P.querySelector('.lookHere')
  if(G.id==='sydney')q.insertAdjacentHTML('afterend','<aside class="closure10"><strong>Check Sydney access before leaving</strong><p>There is a marine exclusion zone at the Bare Island bridge. Clovelly has seasonal scuba restrictions. Clifton Gardens works may affect the jetty.</p>'+jump('travel','See the dated notices')+'</aside>')
  dir.querySelector('small').textContent=z.place
  P.querySelector('.v4link')?.remove()
  const menu=P.querySelector('.siteMenu'),input=$('siteSearch')
  menu.querySelectorAll('button[data-go]').forEach((btn,n)=>{
   const item=G.items[n],count=item.recordsHere.length
   btn.dataset.find6=String(n)
   if(item.photo)btn.querySelector('small').textContent=item.photo.useAtSite||'Subject photo'
   if(item.accessNote)btn.insertAdjacentHTML('beforeend','<small class="tagLimit">'+E(item.kind)+'</small>')
   if(count)btn.insertAdjacentHTML('beforeend','<small>'+count+' linked '+(count===1?'record':'records')+' ↓</small>')
   btn.onclick=()=>{input.value=item.name;filterSites();const target=$('stop'+n);target.focus({preventScroll:true});input.closest('label').scrollIntoView({block:'start'})}
  })
  input.closest('label').style.scrollMarginTop='84px'
  input.closest('label').insertAdjacentHTML('afterend','<button type="button" class="resetSites10">Show all settings</button>')
  P.querySelector('.resetSites10').onclick=()=>{input.value='';filterSites();input.focus({preventScroll:true})}
 }
 if(k==='life'){
  const list=$('records'),input=$('taxQuery')
  if(!list)return
  const title=P.querySelector('.fieldPair .kicker')
  if(title)title.textContent=z.place+' · Compare'
  for(const fig of P.querySelectorAll('.fieldFrame')){
   const src=fig.querySelector('[data-open]').dataset.open
   const label=G.fieldReview.records.find(r=>r.accepted===z.pair.split('|')[z.frames.indexOf(src)])?.label
   if(label)fig.insertAdjacentHTML('afterend','<b class="name6">'+E(label)+'</b>')
  }
  input.placeholder='Try '+z.words[0]
  list.querySelector('.recordTools').insertAdjacentHTML('beforebegin','<div class="terms6"><small>Try a clue</small>'+z.words.map(w=>'<button type="button" data-word="'+E(w)+'">'+E(w)+'</button>').join('')+'</div>')
  list.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{input.value=b.dataset.word;$('taxFilter').value='all';input.dispatchEvent(new Event('input'));input.focus({preventScroll:true});list.scrollIntoView({block:'start'})})
 }
}

function pictureTile11(r){
 const img=fieldPicture(r),more=r.additional
 const ref=!r.photo||img?.comparison||img?.kind==='ID portrait'
 const where=img?'<div class="seenIn">'+E(ref?'ID photo · '+(img.label||img.scope||"unconfirmed origin").replace(/ · ID photo|ID photograph · /g,''):img.scope||img.kind)+'</div>':''
 const support=URLlink(r.source,r.basis||'Local record')+' '+E(r.author||'')+(r.archive?'<br>'+URLlink(r.archive,r.publisher):'')+(r.recordLicense?'<br>'+E(r.recordLicense):'')+'<br>'+URLlink(r.authority,'WoRMS · '+r.aphia)+(r.reported!==r.accepted?' · Reported as '+E(r.reported):'')+(r.checked?'<br>Checked '+E(r.checked):'')+(more?'<p>'+URLlink(more.source,'Additional local record')+' · '+E(more.place)+' · '+E(more.date)+'</p>':'')+(r.secondarySource?'<p>'+URLlink(r.secondarySource,r.idHold?'Identification review':'Supporting source')+'</p>':'')+(r.nameSource&&typeof r.nameSource==='string'?'<p>'+URLlink(r.nameSource,'Name reference')+'</p>':'')+(r.commonNameSource&&typeof r.commonNameSource==='string'?'<p>'+URLlink(r.commonNameSource,'Common name')+'</p>':'')+(r.observationSource&&typeof r.observationSource==='string'?'<p>'+URLlink(r.observationSource,'Observation')+'</p>':'')+'<p>'+E(r.note)+'</p>'
 return '<article class="identity">'+(img?media(img,'fishFrame',false)+where:'<div class="noImg">Written record</div>')+'<div class="idBody"><strong>'+E(r.label||r.common||r.group)+'</strong><div><i>'+E(r.accepted)+'</i></div>'+(r.cue?'<p>'+E(r.cue)+'</p>':'')+'<div class="evidenceLabel">'+E((r.scope==='Named place'||r.surveySources?.length)?'Named location':/specimen/i.test(r.basis)?'Collection record':'Area record')+'</div><p class="idPlace">'+E(r.place)+(r.date?' · '+E(r.date):'')+'</p>'+fold('Check the record',support)+'</div></article>'
}
function sightings11(k){
 const z=G.session11,v=G.fare11,h=P.querySelector('h1')
 if(!h)return
 if(v&&(k==='plan'||k==='credits')){
 const after=P.querySelector('.v4fare,.rprice')||h
 after.insertAdjacentHTML('afterend','<aside class="outing price11"><div class="kicker">Cost check · 17 Dec 2026</div><h2>'+E(v.title)+'</h2><p>'+E(v.body)+'</p><p class="scope5">'+E(v.limits)+'</p>'+fold('View the source',refs(v.sources))+'</aside>')
 }
 if(!z)return
 const count=G.fieldReview.records.length,shown=G.fieldReview.records.filter(r=>!!fieldPicture(r)).length
 const pair=z.frames.map(src=>G.gallery.find(a=>a.src===src))
 if(k==='sites'){
  const a=P.querySelector('.jumpBox')||P.querySelector('.lead')||h
  a.insertAdjacentHTML('afterend','<section class="lookHere"><div class="strip5">'+pair.map(i=>'<img alt="'+E(i.alt)+'" src="'+asset(i)+'">').join('')+'</div><div><small>In the wider area · Compare two photographs</small><h2>'+E(z.ask)+'</h2><p>'+E(z.outing)+'</p><div class="row">'+jump('life','Explore '+shown+' illustrated species')+jump('plan','Check costs')+'</div></div></section>')
 }
 if(k==='life'){
  const list=$('records')
  if(!list)return
  list.classList.add('illustrated')
  const log=list.querySelector('#recordCount')?.textContent||''
  const localFilter=G.items.find(x=>log.includes(x.name))
  const box='<section class="fieldPair"><div><div class="kicker">From the wider area · Photo comparison</div><h2>'+E(z.ask)+'</h2><p>'+E(z.tip)+'</p></div><div class="fieldPhotos">'+pair.map(i=>'<div>'+media(i,'fieldFrame',false)+'<small>'+E(i.scope||i.kind)+'</small></div>').join('')+'</div></section>'
  const lead='<div class="fieldIntro"><div><b>'+shown+' illustrated</b> of '+count+' field records</div><div class="row"><button type="button" class="toList">Search species ↓</button>'+jump('sites','Dive Sites')+'</div></div>'
  list.insertAdjacentHTML('beforebegin',lead+(localFilter?'':box))
  const el=P.querySelector('.fieldIntro')
  el.querySelector('button').onclick=()=>{list.scrollIntoView();$('taxQuery').focus({preventScroll:true})}
  const tt=list.querySelector('h2');tt.textContent=localFilter?localFilter.name:'Find a species'
  tt.nextElementSibling.textContent='The record tells you where the animal was reported. Check the photo label for where the picture was taken. Some records are historical.'
  if(localFilter){tt.dataset.title='filtered';list.querySelectorAll('input,select,button.resetTax').forEach(x=>['input','click','change'].forEach(t=>x.addEventListener(t,()=>{if(x.matches('button')||t!=='click')tt.textContent='Find a species'})))}
  for(let a of P.querySelectorAll('p'))if(a.textContent.includes('The new field records are under review.'))a.remove()
 }
 if(k==='credits')h.insertAdjacentHTML('afterend','<div class="row"><a href="../v11-portraits.html#'+G.id+'">New photos and credits</a></div>')
}

function routes11(k){
 const q=P.querySelector('h1')
 if(!q)return
 if(k==='travel'&&G.beforeBoat&&!G.session23){
  const a=G.beforeBoat
  q.insertAdjacentHTML('afterend','<aside class="outing timing6"><span class="kicker">Before you travel · 17 Dec 2026</span><h2>'+E(a.title)+'</h2><p>'+E(a.body)+'</p><p class="scope5">'+E(a.limits)+'</p>'+refs(a.sources)+'</aside>')
 }
 const z=G.session11
 if(!z)return
 if(k==='sites'){
  const dir=P.querySelector('.lookHere')
  dir.querySelector('small').textContent=z.place
  P.querySelector('.v4link')?.remove()
  const menu=P.querySelector('.siteMenu'),input=$('siteSearch')
  menu.querySelectorAll('button[data-go]').forEach((btn,n)=>{
   const item=G.items[n],count=item.recordsHere.length
   btn.dataset.find6=String(n)
   if(item.photo)btn.querySelector('small').textContent=item.photo.useAtSite||'Subject photo'
   if(item.accessNote)btn.insertAdjacentHTML('beforeend','<small class="tagLimit">'+E(item.kind)+'</small>')
   if(count)btn.insertAdjacentHTML('beforeend','<small>'+count+' linked '+(count===1?'record':'records')+' ↓</small>')
   btn.onclick=()=>{input.value=item.name;filterSites();const target=$('stop'+n);target.focus({preventScroll:true});input.closest('label').scrollIntoView({block:'start'})}
  })
  input.closest('label').style.scrollMarginTop='84px'
  input.closest('label').insertAdjacentHTML('afterend','<button type="button" class="resetSites11">Show all settings</button>')
  P.querySelector('.resetSites11').onclick=()=>{input.value='';filterSites();input.focus({preventScroll:true})}
 }
 if(k==='life'){
  const list=$('records'),input=$('taxQuery')
  if(!list)return
  const title=P.querySelector('.fieldPair .kicker')
  if(title)title.textContent=z.place+' · Compare'
  for(const fig of P.querySelectorAll('.fieldFrame')){
   const src=fig.querySelector('[data-open]').dataset.open
   const label=G.fieldReview.records.find(r=>r.accepted===z.pair.split('|')[z.frames.indexOf(src)])?.label
   if(label)fig.insertAdjacentHTML('afterend','<b class="name6">'+E(label)+'</b>')
  }
  input.placeholder='Try '+z.words[0]
  list.querySelector('.recordTools').insertAdjacentHTML('beforebegin','<div class="terms6"><small>Try a clue</small>'+z.words.map(w=>'<button type="button" data-word="'+E(w)+'">'+E(w)+'</button>').join('')+'</div>')
  list.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{input.value=b.dataset.word;$('taxFilter').value='all';input.dispatchEvent(new Event('input'));input.focus({preventScroll:true});list.scrollIntoView({block:'start'})})
 }
}

function pictureTile13(r){
 const img=fieldPicture(r),more=r.additional
 const ref=!r.photo||img?.comparison||img?.kind==='ID portrait'
 const where=img?'<div class="seenIn">'+E(ref?(img.illustration?'Illustration · ':'ID photo · ')+(img.label||img.scope||"unconfirmed origin").replace(/ · ID photo|ID photograph · | · ID illustration/g,''):img.scope||img.kind)+'</div>':''
 const support=URLlink(r.source,r.basis||'Local record')+' '+E(r.author||'')+(r.archive?'<br>'+URLlink(r.archive,r.publisher):'')+(r.recordLicense?'<br>'+E(r.recordLicense):'')+'<br>'+URLlink(r.authority,'WoRMS · '+r.aphia)+(r.reported!==r.accepted?' · Reported as '+E(r.reported):'')+(r.checked?'<br>Checked '+E(r.checked):'')+(more?'<p>'+URLlink(more.source,'Additional local record')+' · '+E(more.place)+' · '+E(more.date)+'</p>':'')+(r.secondarySource?'<p>'+URLlink(r.secondarySource,r.idHold?'Identification review':'Supporting source')+'</p>':'')+(r.nameSource&&typeof r.nameSource==='string'?'<p>'+URLlink(r.nameSource,'Name reference')+'</p>':'')+(r.commonNameSource&&typeof r.commonNameSource==='string'?'<p>'+URLlink(r.commonNameSource,'Common name')+'</p>':'')+(r.observationSource&&typeof r.observationSource==='string'?'<p>'+URLlink(r.observationSource,'Observation')+'</p>':'')+'<p>'+E(r.note)+'</p>'
 return '<article class="identity">'+(img?media(img,'fishFrame',false)+where:'<div class="noImg">Written record</div>')+'<div class="idBody"><strong>'+E(r.label||r.common||r.group)+'</strong><div><i>'+E(r.accepted)+'</i></div>'+(r.cue?'<p>'+E(r.cue)+'</p>':'')+'<div class="evidenceLabel">'+E((r.scope==='Named place'||r.surveySources?.length)?'Named location':/specimen/i.test(r.basis)?'Collection record':'Area record')+'</div><p class="idPlace">'+E(r.place)+(r.date?' · '+E(r.date):'')+'</p>'+fold('Check the record',support)+'</div></article>'
}
function sightings13(k){
 const z=G.session13,v=G.fare13,h=P.querySelector('h1')
 if(!h)return
 if(v&&(k==='plan'||k==='credits')){
 const after=P.querySelector('.v4fare,.rprice')||h
 after.insertAdjacentHTML('afterend','<aside class="outing price13"><div class="kicker">Cost check · 17 Dec 2026</div><h2>'+E(v.title)+'</h2><p>'+E(v.body)+'</p><p class="scope5">'+E(v.limits)+'</p>'+fold('View the source',refs(v.sources))+'</aside>')
 }
 if(!z)return
 const count=G.fieldReview.records.length,shown=G.fieldReview.records.filter(r=>!!fieldPicture(r)).length
 const pair=z.frames.map(src=>G.gallery.find(a=>a.src===src))
 if(k==='sites'){
  const a=P.querySelector('.jumpBox')||P.querySelector('.lead')||h
  a.insertAdjacentHTML('afterend','<section class="lookHere"><div class="strip5">'+pair.map(i=>'<img alt="'+E(i.alt)+'" src="'+asset(i)+'">').join('')+'</div><div><small>In the wider area · Compare two photographs</small><h2>'+E(z.ask)+'</h2><p>'+E(z.outing)+'</p><div class="row">'+jump('life','Explore '+shown+' illustrated species')+jump('plan','Check costs')+'</div></div></section>')
 }
 if(k==='life'){
  const list=$('records')
  if(!list)return
  list.classList.add('illustrated')
  const log=list.querySelector('#recordCount')?.textContent||''
  const localFilter=G.items.find(x=>log.includes(x.name))
  const box='<section class="fieldPair"><div><div class="kicker">From the wider area · Photo comparison</div><h2>'+E(z.ask)+'</h2><p>'+E(z.tip)+'</p></div><div class="fieldPhotos">'+pair.map(i=>'<div>'+media(i,'fieldFrame',false)+'<small>'+E(i.scope||i.kind)+'</small></div>').join('')+'</div></section>'
  const lead='<div class="fieldIntro"><div><b>'+shown+' illustrated</b> of '+count+' field records</div><div class="row"><button type="button" class="toList">Search species ↓</button>'+jump('sites','Dive Sites')+'</div></div>'
  list.insertAdjacentHTML('beforebegin',lead+(localFilter?'':box))
  const el=P.querySelector('.fieldIntro')
  el.querySelector('button').onclick=()=>{list.scrollIntoView();$('taxQuery').focus({preventScroll:true})}
  const tt=list.querySelector('h2');tt.textContent=localFilter?localFilter.name:'Find a species'
  tt.nextElementSibling.textContent='The record tells you where the animal was reported. Check the photo label for where the picture was taken. Some records are historical.'
  if(localFilter){tt.dataset.title='filtered';list.querySelectorAll('input,select,button.resetTax').forEach(x=>['input','click','change'].forEach(t=>x.addEventListener(t,()=>{if(x.matches('button')||t!=='click')tt.textContent='Find a species'})))}
  for(let a of P.querySelectorAll('p'))if(a.textContent.includes('The new field records are under review.'))a.remove()
 }
 if(k==='credits')h.insertAdjacentHTML('afterend','<div class="row"><a href="../v13-portraits.html#'+G.id+'">New photos and credits</a></div>')
}

function routes13(k){
 const q=P.querySelector('h1')
 if(!q)return
 if(k==='travel'&&G.beforeBoat&&!G.session23){
  const a=G.beforeBoat
  q.insertAdjacentHTML('afterend','<aside class="outing timing6"><span class="kicker">Before you travel · 17 Dec 2026</span><h2>'+E(a.title)+'</h2><p>'+E(a.body)+'</p><p class="scope5">'+E(a.limits)+'</p>'+refs(a.sources)+'</aside>')
 }
 const z=G.session13
 if(!z)return
 if(k==='when'){
  const n=G.calendar13
  const grid=P.querySelector('.months')
  grid.classList.add('choices13')
  grid.insertAdjacentHTML('beforebegin','<section class="calendar13"><span class="kicker">Choosing your dates · 17 Dec 2026</span><h2>'+E(n.title)+'</h2><p>'+E(n.body)+'</p>'+fold('What to check and sources','<p>'+E(n.check)+'</p>'+refs(n.sources))+'</section>')
  grid.querySelectorAll('[data-month]').forEach((el,i)=>{
   const tag=n.tags[i]
   if(tag){el.classList.add('signal13');el.setAttribute('aria-label',M[i]+' · '+tag)}
   el.insertAdjacentHTML('beforeend','<small>'+E(tag)+'</small>')
  })
 }
 if(G.id==='edithburgh'&&['plan','home'].includes(k))q.insertAdjacentHTML('afterend','<div class="access13"><b>Public jetty closure</b> · Repairs are expected to last until mid-2027. Confirm access before arranging a dive. '+URLlink(G.calendar13.sources[0].url,'Council notice')+'</div>')
 if(k==='sites'){
  const dir=P.querySelector('.lookHere')
  dir.querySelector('small').textContent=z.place
  P.querySelector('.v4link')?.remove()
  const menu=P.querySelector('.siteMenu'),input=$('siteSearch')
  if(!menu&&G.items.length===1){
   input.closest('label').hidden=true
   $('siteCount').hidden=true
   $('siteRows').classList.add('single13')
   return
  }
  menu.querySelectorAll('button[data-go]').forEach((btn,n)=>{
   const item=G.items[n],count=item.recordsHere.length
   btn.dataset.find6=String(n)
   if(item.photo)btn.querySelector('small').textContent=item.photo.useAtSite||'Subject photo'
   if(item.accessNote)btn.insertAdjacentHTML('beforeend','<small class="tagLimit">'+E(item.kind)+'</small>')
   if(count)btn.insertAdjacentHTML('beforeend','<small>'+count+' linked '+(count===1?'record':'records')+' ↓</small>')
   btn.onclick=()=>{input.value=item.name;filterSites();const target=$('stop'+n);target.focus({preventScroll:true});input.closest('label').scrollIntoView({block:'start'})}
  })
  input.closest('label').style.scrollMarginTop='84px'
  input.closest('label').insertAdjacentHTML('afterend','<button type="button" class="resetSites13">Show all settings</button>')
  P.querySelector('.resetSites13').onclick=()=>{input.value='';filterSites();input.focus({preventScroll:true})}
 }
 if(k==='life'){
  const list=$('records'),input=$('taxQuery')
  if(!list)return
  const title=P.querySelector('.fieldPair .kicker')
  if(title)title.textContent=z.place+' · Compare'
  for(const fig of P.querySelectorAll('.fieldFrame')){
   const src=fig.querySelector('[data-open]').dataset.open
   const label=G.fieldReview.records.find(r=>r.accepted===z.pair.split('|')[z.frames.indexOf(src)])?.label
   if(label)fig.insertAdjacentHTML('afterend','<b class="name6">'+E(label)+'</b>')
  }
  input.placeholder='Try '+z.words[0]
  list.querySelector('.recordTools').insertAdjacentHTML('beforebegin','<div class="terms6"><small>Try a clue</small>'+z.words.map(w=>'<button type="button" data-word="'+E(w)+'">'+E(w)+'</button>').join('')+'</div>')
  list.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{input.value=b.dataset.word;$('taxFilter').value='all';input.dispatchEvent(new Event('input'));input.focus({preventScroll:true});list.scrollIntoView({block:'start'})})
 }
}

function pictureTile17(r){
 const img=fieldPicture(r),more=r.additional
 const ref=!r.photo||img?.comparison||img?.kind==='ID portrait'
 const where=img?'<div class="seenIn">'+E(ref?(img.illustration?'Illustration · ':'ID photo · ')+(img.label||img.scope||"unconfirmed origin").replace(/ · ID photo|ID photograph · | · ID illustration/g,''):img.scope||img.kind)+'</div>':''
 const survey=r.surveySources?.length?fold('Dive surveys · '+r.surveySources.length,r.surveySources.map(t=>'<p>'+URLlink(t.url,t.locality+' · '+t.date)+'<br>'+E(t.credit)+' · '+URLlink(t.licenseUrl,t.license)+'</p>').join('')+URLlink(r.surveySources[0].dataset,'Pacific Marine Life · source dataset')):''
 const support=URLlink(r.source,r.basis||'Local record')+' '+E(r.author||'')+(r.archive?'<br>'+URLlink(r.archive,r.publisher):'')+(r.recordLicense?'<br>'+E(r.recordLicense):'')+'<br>'+URLlink(r.authority,'WoRMS · '+r.aphia)+(r.reported!==r.accepted?' · Reported as '+E(r.reported):'')+(r.checked?'<br>Checked '+E(r.checked):'')+(more?'<p>'+URLlink(more.source,'Additional local record')+' · '+E(more.place)+' · '+E(more.date)+'</p>':'')+(r.secondarySource?'<p>'+URLlink(r.secondarySource,r.idHold?'Identification review':'Supporting source')+'</p>':'')+(r.nameSource&&typeof r.nameSource==='string'?'<p>'+URLlink(r.nameSource,'Name reference')+'</p>':'')+(r.commonNameSource&&typeof r.commonNameSource==='string'?'<p>'+URLlink(r.commonNameSource,'Common name')+'</p>':'')+(r.observationSource&&typeof r.observationSource==='string'?'<p>'+URLlink(r.observationSource,'Observation')+'</p>':'')+'<p>'+E(r.note)+'</p>'
 return '<article class="identity">'+(img?media(img,'fishFrame',false)+where:'<div class="noImg">Written record</div>')+'<div class="idBody"><strong>'+E(r.label||r.common||r.group)+'</strong><div><i>'+E(r.accepted)+'</i></div>'+(r.cue?'<p>'+E(r.cue)+'</p>':'')+'<div class="evidenceLabel">'+E(r.idHold?'Historical ID under review':(r.scope==='Named place'||r.surveySources?.length)?'Named location':/specimen/i.test(r.basis)?'Collection record':'Area record')+'</div><p class="idPlace">'+E(r.place)+(r.date?' · '+E(r.date):'')+'</p>'+survey+fold('Check the record',support)+'</div></article>'
}
function sightings17(k){
 const z=G.session17,v=G.fare17,h=P.querySelector('h1')
 if(!h)return
 if(v&&(k==='plan'||k==='credits')){
 const after=P.querySelector('.v4fare,.rprice')||h
 after.insertAdjacentHTML('afterend','<aside class="outing price17"><div class="kicker">Cost check · 17 Dec 2026</div><h2>'+E(v.title)+'</h2><p>'+E(v.body)+'</p><p class="scope5">'+E(v.limits)+'</p>'+fold('View the source',refs(v.sources))+'</aside>')
 }
 if(!z)return
 const count=G.fieldReview.records.length,shown=G.fieldReview.records.filter(r=>!!fieldPicture(r)).length
 const pair=z.frames.map(src=>G.gallery.find(a=>a.src===src))
 if(k==='sites'){
  const a=P.querySelector('.jumpBox')||P.querySelector('.lead')||h
  a.insertAdjacentHTML('afterend','<section class="lookHere"><div class="strip5">'+pair.map(i=>'<img alt="'+E(i.alt)+'" src="'+asset(i)+'">').join('')+'</div><div><small>In the wider area · Compare two photographs</small><h2>'+E(z.ask)+'</h2><p>'+E(z.outing)+'</p><div class="row">'+jump('life','Explore '+shown+' illustrated species')+jump('plan','Check costs')+'</div></div></section>')
 }
 if(k==='life'){
  const list=$('records')
  if(!list)return
  list.classList.add('illustrated')
  const log=list.querySelector('#recordCount')?.textContent||''
  const localFilter=G.items.find(x=>log.includes(x.name))
  const box='<section class="fieldPair"><div><div class="kicker">'+E(z.place)+'</div><h2>'+E(z.ask)+'</h2><p>'+E(z.tip)+'</p></div><div class="fieldPhotos">'+pair.map(i=>'<div>'+media(i,'fieldFrame',false)+'<small>'+E(i.scope||i.kind)+'</small></div>').join('')+'</div></section>'
  const lead='<div class="fieldIntro"><div><b>'+shown+' illustrated</b> of '+count+' field records</div><div class="row"><button type="button" class="toList">Search species ↓</button>'+jump('sites','Dive Sites')+'</div></div>'
  list.insertAdjacentHTML('beforebegin',lead+(localFilter?'':box))
  const el=P.querySelector('.fieldIntro')
  el.querySelector('button').onclick=()=>{list.scrollIntoView();$('taxQuery').focus({preventScroll:true})}
  const tt=list.querySelector('h2');tt.textContent=localFilter?localFilter.name:'Find a species'
  tt.nextElementSibling.textContent='The record tells you where the animal was reported. Check the photo label for where the picture was taken. Some records are historical.'
  if(localFilter){tt.dataset.title='filtered';list.querySelectorAll('input,select,button.resetTax').forEach(x=>['input','click','change'].forEach(t=>x.addEventListener(t,()=>{if(x.matches('button')||t!=='click')tt.textContent='Find a species'})))}
  for(let a of P.querySelectorAll('p'))if(a.textContent.includes('The new field records are under review.'))a.remove()
 }
 if(k==='credits')h.insertAdjacentHTML('afterend','<div class="row"><a href="../v17-portraits.html#'+G.id+'">New photos and credits</a></div>')
}

function routes17(k){
 const q=P.querySelector('h1')
 if(!q)return
 if(k==='travel'&&G.beforeBoat&&!G.session23){
  const a=G.beforeBoat
  q.insertAdjacentHTML('afterend','<aside class="outing timing6"><span class="kicker">Before you travel · 17 Dec 2026</span><h2>'+E(a.title)+'</h2><p>'+E(a.body)+'</p><p class="scope5">'+E(a.limits)+'</p>'+refs(a.sources)+'</aside>')
 }
 const z=G.session17
 if(!z)return
 if(k==='when'){
  const n=G.calendar17
  const grid=P.querySelector('.months')
  grid.classList.add('choices17')
  grid.insertAdjacentHTML('beforebegin','<section class="calendar17"><span class="kicker">Choosing your dates · 17 Dec 2026</span><h2>'+E(n.title)+'</h2><p>'+E(n.body)+'</p>'+fold('What to check and sources','<p>'+E(n.check)+'</p>'+refs(n.sources))+'</section>')
  grid.querySelectorAll('[data-month]').forEach((el,i)=>{
   const tag=n.tags[i]
   if(tag){el.classList.add('signal17');el.setAttribute('aria-label',M[i]+' · '+tag)}
   el.insertAdjacentHTML('beforeend','<small>'+E(tag)+'</small>')
  })
 }
 if(k==='sites'){
  if(G.id==='puerto-galera-blackwater'){
   const j=P.querySelector('.vjourney'),l=P.querySelector('.lead'),box=P.querySelector('.jumpBox')
   const archive=document.createElement('details');archive.innerHTML='<summary>Offshore and night reef trips compared</summary>'
   if(j){$('siteRows').after(archive);archive.append(j)}
   if(box){box.before(l);archive.prepend(box);box.before(archive.querySelector('summary'))}
   l.textContent=G.editorial.lead
  }
  const dir=P.querySelector('.lookHere')
  dir.querySelector('small').textContent=z.place
  P.querySelector('.v4link')?.remove()
  const menu=P.querySelector('.siteMenu'),input=$('siteSearch')
  if(!menu&&G.items.length===1){
   input.closest('label').hidden=true
   $('siteCount').hidden=true
   $('siteRows').classList.add('single15')
   return
  }
  menu.querySelectorAll('button[data-go]').forEach((btn,n)=>{
   const item=G.items[n],count=item.recordsHere.length
   btn.dataset.find6=String(n)
   if(item.photo)btn.querySelector('small').textContent=item.photo.useAtSite||'Subject photo'
   if(item.accessNote)btn.insertAdjacentHTML('beforeend','<small class="tagLimit">'+E(item.kind)+'</small>')
   if(count)btn.insertAdjacentHTML('beforeend','<small>'+count+' linked '+(count===1?'record':'records')+' ↓</small>')
   btn.onclick=()=>{input.value=item.name;filterSites();const target=$('stop'+n);target.focus({preventScroll:true});input.closest('label').scrollIntoView({block:'start'})}
  })
  input.closest('label').style.scrollMarginTop='84px'
  input.closest('label').insertAdjacentHTML('afterend','<button type="button" class="resetSites17">Show all settings</button>')
  P.querySelector('.resetSites17').onclick=()=>{input.value='';filterSites();input.focus({preventScroll:true})}
 }
 if(k==='life'){
  const list=$('records'),input=$('taxQuery')
  if(!list)return
  const title=P.querySelector('.fieldPair .kicker')
  if(title)title.textContent=z.place+' · Compare'
  for(const fig of P.querySelectorAll('.fieldFrame')){
   const src=fig.querySelector('[data-open]').dataset.open
   const label=G.fieldReview.records.find(r=>r.accepted===z.pair.split('|')[z.frames.indexOf(src)])?.label
   if(label)fig.insertAdjacentHTML('afterend','<b class="name6">'+E(label)+'</b>')
  }
  input.placeholder='Try '+z.words[0]
  list.querySelector('.recordTools').insertAdjacentHTML('beforebegin','<div class="terms6"><small>Try a clue</small>'+z.words.map(w=>'<button type="button" data-word="'+E(w)+'">'+E(w)+'</button>').join('')+'</div>')
  list.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{input.value=b.dataset.word;$('taxFilter').value='all';input.dispatchEvent(new Event('input'));input.focus({preventScroll:true});list.scrollIntoView({block:'start'})})
 }
}

function pictureTile23(r){
 const img=fieldPicture(r),more=r.additional
 const ref=!r.photo||img?.comparison||img?.kind==='ID portrait'
 const where=img?'<div class="seenIn">'+E(ref?(img.illustration?'Illustration · ':'ID photo · ')+(img.label||img.scope||"unconfirmed origin").replace(/ · ID photo|ID photograph · | · ID illustration/g,''):img.scope||img.kind)+'</div>':''
 const survey=r.localSources?.length?fold('Recorded locations · '+r.localSources.length,r.localSources.map(t=>'<p>'+URLlink(t.source,t.place+' · '+t.date)+(t.original?' · '+URLlink(t.original,'Observation'):'')+'</p>').join('')):r.surveySources?.length?fold('Dive surveys · '+r.surveySources.length,r.surveySources.map(t=>'<p>'+URLlink(t.url,t.locality+' · '+t.date)+'<br>'+E(t.credit)+' · '+URLlink(t.licenseUrl,t.license)+'</p>').join('')+URLlink(r.surveySources[0].dataset,'Pacific Marine Life · source dataset')):''
 const support=URLlink(r.source,r.basis||'Local record')+' '+E(r.author||'')+(r.archive?'<br>'+URLlink(r.archive,r.publisher):'')+(r.recordLicense?'<br>'+E(r.recordLicense):'')+'<br>'+URLlink(r.authority,'WoRMS · '+r.aphia)+(r.reported!==r.accepted?' · Reported as '+E(r.reported):'')+(r.checked?'<br>Checked '+E(r.checked):'')+(more?'<p>'+URLlink(more.source,'Additional local record')+' · '+E(more.place)+' · '+E(more.date)+'</p>':'')+(r.secondarySource?'<p>'+URLlink(r.secondarySource,r.idHold?'Identification review':'Supporting source')+'</p>':'')+(r.nameSource&&typeof r.nameSource==='string'?'<p>'+URLlink(r.nameSource,'Name reference')+'</p>':'')+(r.commonNameSource&&typeof r.commonNameSource==='string'?'<p>'+URLlink(r.commonNameSource,'Common name')+'</p>':'')+(r.observationSource&&typeof r.observationSource==='string'?'<p>'+URLlink(r.observationSource,'Observation')+'</p>':'')+'<p>'+E(r.note)+'</p>'
 return '<article class="identity">'+(img?media(img,'fishFrame',false)+where:'<div class="noImg">Written record</div>')+'<div class="idBody"><strong>'+E(r.label||r.common||r.group)+'</strong><div><i>'+E(r.accepted)+'</i></div>'+(r.cue?'<p>'+E(r.cue)+'</p>':'')+'<div class="evidenceLabel">'+E(r.idHold?'Historical ID under review':r.scope==='Named place'?'Named location':/specimen/i.test(r.basis)?'Collection record':'Area record')+'</div><p class="idPlace">'+E(r.place)+(r.date?' · '+E(r.date):'')+'</p>'+survey+fold('Check the record',support)+'</div></article>'
}
function sightings23(k){
 const z=G.session23,v=G.fare23,h=P.querySelector('h1')
 if(!h)return
 if(v&&(k==='plan'||k==='credits')){
 const after=P.querySelector('.v4fare,.rprice')||h
 after.insertAdjacentHTML('afterend','<aside class="outing price23"><div class="kicker">Cost check · 17 Dec 2026</div><h2>'+E(v.title)+'</h2><p>'+E(v.body)+'</p><p class="scope5">'+E(v.limits)+'</p>'+fold('View the source',refs(v.sources))+'</aside>')
 }
 if(!z)return
 const count=G.fieldReview.records.length,shown=G.fieldReview.records.filter(r=>!!fieldPicture(r)).length
 const pair=z.frames.map(src=>G.gallery.find(a=>a.src===src))
 if(k==='sites'){
  const a=P.querySelector('.jumpBox')||P.querySelector('.lead')||h
  a.insertAdjacentHTML('afterend','<section class="lookHere"><div class="strip5">'+pair.map(i=>'<img alt="'+E(i.alt)+'" src="'+asset(i)+'">').join('')+'</div><div><small>In the wider area · Compare two photographs</small><h2>'+E(z.ask)+'</h2><p>'+E(z.outing)+'</p><div class="row">'+jump('life','Explore '+shown+' illustrated species')+jump('plan','Check costs')+'</div></div></section>')
 }
 if(k==='life'){
  const list=$('records')
  if(!list)return
  list.classList.add('illustrated')
  const log=list.querySelector('#recordCount')?.textContent||''
  const localFilter=G.items.find(x=>log.includes(x.name))
  const box='<section class="fieldPair"><div><div class="kicker">'+E(z.place)+'</div><h2>'+E(z.ask)+'</h2><p>'+E(z.tip)+'</p></div><div class="fieldPhotos">'+pair.map(i=>'<div>'+media(i,'fieldFrame',false)+'<small>'+E(i.scope||i.kind)+'</small></div>').join('')+'</div></section>'
  const lead='<div class="fieldIntro"><div><b>'+shown+' illustrated</b> of '+count+' field records</div><div class="row"><button type="button" class="toList">Search species ↓</button>'+jump('sites','Dive Sites')+'</div></div>'
  list.insertAdjacentHTML('beforebegin',lead+(localFilter?'':box))
  const el=P.querySelector('.fieldIntro')
  el.querySelector('button').onclick=()=>{list.scrollIntoView();$('taxQuery').focus({preventScroll:true})}
  const tt=list.querySelector('h2');tt.textContent=localFilter?localFilter.name:'Find a species'
  tt.nextElementSibling.textContent='The record tells you where the animal was reported. Check the photo label for where the picture was taken. Some records are historical.'
  if(localFilter){tt.dataset.title='filtered';list.querySelectorAll('input,select,button.resetTax').forEach(x=>['input','click','change'].forEach(t=>x.addEventListener(t,()=>{if(x.matches('button')||t!=='click')tt.textContent='Find a species'})))}
  for(let a of P.querySelectorAll('p'))if(a.textContent.includes('The new field records are under review.'))a.remove()
 }
 if(k==='credits')h.insertAdjacentHTML('afterend','<div class="row"><a href="../v23-portraits.html#'+G.id+'">New photos and credits</a></div>')
}

function routes23(k){
 const q=P.querySelector('h1')
 if(!q)return
 if(k==='travel'&&G.beforeBoat){
  const a=G.beforeBoat
  q.insertAdjacentHTML('afterend','<aside class="outing timing6"><span class="kicker">Before you travel · 17 Dec 2026</span><h2>'+E(a.title)+'</h2><p>'+E(a.body)+'</p><p class="scope5">'+E(a.limits)+'</p>'+refs(a.sources)+'</aside>')
 }
 const z=G.session23
 if(!z)return
 if(k==='when'){
  const n=G.calendar23
  const grid=P.querySelector('.months')
  grid.classList.add('choices23')
  grid.insertAdjacentHTML('beforebegin','<section class="calendar23"><span class="kicker">Choosing your dates · 17 Dec 2026</span><h2>'+E(n.title)+'</h2><p>'+E(n.body)+'</p>'+fold('What to check and sources','<p>'+E(n.check)+'</p>'+refs(n.sources))+'</section>')
  grid.querySelectorAll('[data-month]').forEach((el,i)=>{
   const tag=n.tags[i]
   if(tag){el.classList.add('signal23');el.setAttribute('aria-label',M[i]+' · '+tag)}
   el.insertAdjacentHTML('beforeend','<small>'+E(tag)+'</small>')
  })
 }
 if(k==='sites'){
  const dir=P.querySelector('.lookHere')
  dir.querySelector('small').textContent=z.place
  P.querySelector('.v4link')?.remove()
  const menu=P.querySelector('.siteMenu'),input=$('siteSearch')
  if(!menu&&G.items.length===1){
   input.closest('label').hidden=true
   $('siteCount').hidden=true
   $('siteRows').classList.add('single15')
   return
  }
  menu.querySelectorAll('button[data-go]').forEach((btn,n)=>{
   const item=G.items[n],count=item.recordsHere.length
   btn.dataset.find6=String(n)
   if(item.photo)btn.querySelector('small').textContent=item.photo.useAtSite||'Subject photo'
   if(item.accessNote)btn.insertAdjacentHTML('beforeend','<small class="tagLimit">'+E(item.kind)+'</small>')
   if(count)btn.insertAdjacentHTML('beforeend','<small>'+count+' linked '+(count===1?'record':'records')+' ↓</small>')
   btn.onclick=()=>{input.value=item.name;filterSites();const target=$('stop'+n);target.focus({preventScroll:true});input.closest('label').scrollIntoView({block:'start'})}
  })
  input.closest('label').style.scrollMarginTop='84px'
  input.closest('label').insertAdjacentHTML('afterend','<button type="button" class="resetSites23">Show all settings</button>')
  P.querySelector('.resetSites23').onclick=()=>{input.value='';filterSites();input.focus({preventScroll:true})}
  compactDirectory23(menu,input,q)
 }
 if(k==='life'){
  const list=$('records'),input=$('taxQuery')
  if(!list)return
  const title=P.querySelector('.fieldPair .kicker')
  if(title)title.textContent=z.place+' · Compare'
  for(const fig of P.querySelectorAll('.fieldFrame')){
   const src=fig.querySelector('[data-open]').dataset.open
   const label=G.fieldReview.records.find(r=>r.accepted===z.pair.split('|')[z.frames.indexOf(src)])?.label
   if(label)fig.insertAdjacentHTML('afterend','<b class="name6">'+E(label)+'</b>')
  }
  input.placeholder='Try '+z.words[0]
  list.querySelector('.recordTools').insertAdjacentHTML('beforebegin','<div class="terms6"><small>Try a clue</small>'+z.words.map(w=>'<button type="button" data-word="'+E(w)+'">'+E(w)+'</button>').join('')+'</div>')
  list.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{input.value=b.dataset.word;$('taxFilter').value='all';input.dispatchEvent(new Event('input'));input.focus({preventScroll:true});list.scrollIntoView({block:'start'})})
 }
}

function compactDirectory23(menu,input,h){
 const label=input.closest('label'),tally=$('siteCount'),reset=P.querySelector('.resetSites23')
 const box=document.createElement('section')
 box.className='siteFinder23'
 box.setAttribute('aria-label','Dive guide directory')
 h.after(box)
 box.append(label)
 const opts=[['all','All'],['dive','Dive sites'],['photo','Site and area photos'],['record','Animal records']]
 if(G.id==='togean')opts.push(['Kadidiri','Kadidiri'],['Bomba','Bomba'],['Malenge','Malenge'])
 const bar=document.createElement('div')
 bar.className='quick23'
 let mode='all',wide=false
 const tabs=[],tiles=Array.from(menu.querySelectorAll('[data-go]'))
 const rows=G.items.map((x,i)=>$('stop'+i))
 const matches=(x,kind)=>kind==='dive'?!x.accessNote:kind==='photo'?!!x.photo:kind==='record'?!!x.recordsHere.length:kind==='all'||x.zone19===kind
 for(const [id,title] of opts){
  const n=G.items.filter(x=>matches(x,id)).length
  if(!n)continue
  const btn=document.createElement('button')
  btn.type='button'
  btn.dataset.tab23=id
  btn.textContent=title+' ('+n+')'
  btn.onclick=()=>{mode=id;wide=false;input.value='';update()}
  tabs.push(btn);bar.append(btn)
 }
 box.append(bar,tally,menu)
 const toggle=document.createElement('button')
 toggle.className='expand23';toggle.type='button'
 const end=document.createElement('div')
 end.className='quick23'
 end.append(toggle,reset)
 box.append(end)
 reset.textContent='Clear filters'
 reset.onclick=()=>{input.value='';mode='all';wide=false;update();input.focus({preventScroll:true});box.scrollIntoView({block:'start'})}
 toggle.onclick=()=>{wide=!wide;update();if(!wide)box.scrollIntoView({block:'start'})}
 function update(){
  filterSites()
  const allowed=G.items.map((x,i)=>!rows[i].hidden&&matches(x,mode))
  let n=0
  allowed.forEach((ok,i)=>{
   rows[i].hidden=!ok
   if(ok)n++
   tiles[i].hidden=!ok||(!wide&&n>4)
  })
  tally.textContent=n?(n===1?'1 result':n+' results')+' · Choose a name for details':'No match. Try another name or clear the filters.'
  tabs.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.tab23===mode)))
  toggle.hidden=n<=4
  toggle.textContent=wide?'Show fewer':'See all '+n
  toggle.setAttribute('aria-expanded',String(wide))
  reset.hidden=mode==='all'&&!input.value
  if(reset.hidden&&toggle.hidden)end.hidden=true
  else end.hidden=false
 }
 input.addEventListener('input',()=>{wide=false;update()})
 tiles.forEach((btn,i)=>{
  btn.onclick=()=>{
   input.value=G.items[i].name;mode='all';wide=false;update()
   const target=rows[i]
   if(!target.querySelector('.back23')){
    const go=document.createElement('button')
    go.className='back23';go.type='button';go.textContent='↑ Back to directory'
    go.onclick=()=>reset.click()
    target.prepend(go)
   }
   target.focus({preventScroll:true})
   target.scrollIntoView({block:'start'})
  }
 })
 update()
}

function pictureTile26(r){
 const img=fieldPicture(r),more=r.additional
 const ref=!r.photo||img?.comparison||img?.kind==='ID portrait'
 const where=img?'<div class="seenIn">'+E(ref?(img.illustration?'Illustration · ':'ID photo · ')+(img.label||img.scope||"unconfirmed origin").replace(/ · ID photo|ID photograph · | · ID illustration/g,''):img.scope||img.kind)+'</div>':''
 const survey=r.localSources?.length?fold('Recorded locations · '+r.localSources.length,r.localSources.map(t=>'<p>'+URLlink(t.source,t.place+' · '+t.date)+(t.original?' · '+URLlink(t.original,'Observation'):'')+'</p>').join('')):r.surveySources?.length?fold('Dive surveys · '+r.surveySources.length,r.surveySources.map(t=>'<p>'+URLlink(t.url,t.locality+' · '+t.date)+'<br>'+E(t.credit)+' · '+URLlink(t.licenseUrl,t.license)+'</p>').join('')+URLlink(r.surveySources[0].dataset,'Pacific Marine Life · source dataset')):''
 const support=URLlink(r.source,r.basis||'Local record')+' '+E(r.author||'')+(r.archive?'<br>'+URLlink(r.archive,r.publisher):'')+(r.recordLicense?'<br>'+E(r.recordLicense):'')+'<br>'+URLlink(r.authority,'WoRMS · '+r.aphia)+(r.reported!==r.accepted?' · Reported as '+E(r.reported):'')+(r.checked?'<br>Checked '+E(r.checked):'')+(more?'<p>'+URLlink(more.source,'Additional local record')+' · '+E(more.place)+' · '+E(more.date)+'</p>':'')+(r.secondarySource?'<p>'+URLlink(r.secondarySource,r.idHold?'Identification review':'Supporting source')+'</p>':'')+(r.nameSource&&typeof r.nameSource==='string'?'<p>'+URLlink(r.nameSource,'Name reference')+'</p>':'')+(r.commonNameSource&&typeof r.commonNameSource==='string'?'<p>'+URLlink(r.commonNameSource,'Common name')+'</p>':'')+(r.observationSource&&typeof r.observationSource==='string'?'<p>'+URLlink(r.observationSource,'Observation')+'</p>':'')+'<p>'+E(r.note)+'</p>'
 return '<article class="identity">'+(img?media(img,'fishFrame',false)+where:'<div class="noImg">Written record</div>')+'<div class="idBody"><strong>'+E(r.label||r.common||r.group)+'</strong><div><i>'+E(r.accepted)+'</i></div>'+(r.cue?'<p>'+E(r.cue)+'</p>':'')+'<div class="evidenceLabel">'+E(r.idHold?'Historical ID under review':r.scope==='Named place'?'Named location':/specimen/i.test(r.basis)?'Collection record':'Area record')+'</div><p class="idPlace">'+E(r.place)+(r.date?' · '+E(r.date):'')+'</p>'+survey+fold('Check the record',support)+'</div></article>'
}
function sightings26(k){
 const z=G.session26,v=G.fare26,h=P.querySelector('h1')
 if(!h)return
 if(v&&(k==='plan'||k==='credits')){
 const after=P.querySelector('.v4fare,.rprice')||h
 after.insertAdjacentHTML('afterend','<aside class="outing price26"><div class="kicker">Cost check · 17 Dec 2026</div><h2>'+E(v.title)+'</h2><p>'+E(v.body)+'</p><p class="scope5">'+E(v.limits)+'</p>'+fold('View the source',refs(v.sources))+'</aside>')
 }
 if(!z)return
 const count=G.fieldReview.records.length,shown=G.fieldReview.records.filter(r=>!!fieldPicture(r)).length
 const pair=z.frames.map(src=>G.gallery.find(a=>a.src===src))
 if(k==='sites'){
  const a=P.querySelector('.lead')||h
  a.insertAdjacentHTML('afterend','<section class="lookHere"><div class="strip5">'+pair.map(i=>'<img alt="'+E(i.alt)+'" src="'+asset(i)+'">').join('')+'</div><div><small>In the wider area · Compare two photographs</small><h2>'+E(z.ask)+'</h2><p>'+E(z.outing)+'</p><div class="row">'+jump('life','Explore '+shown+' illustrated species')+jump('plan','Check costs')+'</div></div></section>')
 }
 if(k==='life'){
  const list=$('records')
  if(!list)return
  list.classList.add('illustrated')
  const log=list.querySelector('#recordCount')?.textContent||''
  const localFilter=G.items.find(x=>log.includes(x.name))
  const box='<section class="fieldPair"><div><div class="kicker">'+E(z.place)+'</div><h2>'+E(z.ask)+'</h2><p>'+E(z.tip)+'</p></div><div class="fieldPhotos">'+pair.map(i=>'<div>'+media(i,'fieldFrame',false)+'<small>'+E(i.scope||i.kind)+'</small></div>').join('')+'</div></section>'
  const lead='<div class="fieldIntro"><div><b>'+shown+' illustrated</b> of '+count+' field records</div><div class="row"><button type="button" class="toList">Search species ↓</button>'+jump('sites','Dive Sites')+'</div></div>'
  list.insertAdjacentHTML('beforebegin',lead+(localFilter?'':box))
  const el=P.querySelector('.fieldIntro')
  el.querySelector('button').onclick=()=>{list.scrollIntoView();$('taxQuery').focus({preventScroll:true})}
  const tt=list.querySelector('h2');tt.textContent=localFilter?localFilter.name:'Find a species'
  tt.nextElementSibling.textContent='The record tells you where the animal was reported. Check the photo label for where the picture was taken. Some records are historical.'
  if(localFilter){tt.dataset.title='filtered';list.querySelectorAll('input,select,button.resetTax').forEach(x=>['input','click','change'].forEach(t=>x.addEventListener(t,()=>{if(x.matches('button')||t!=='click')tt.textContent='Find a species'})))}
  for(let a of P.querySelectorAll('p'))if(a.textContent.includes('The new field records are under review.'))a.remove()
 }
 if(k==='credits')h.insertAdjacentHTML('afterend','<div class="row"><a href="../v26-portraits.html#'+G.id+'">New photos and credits</a></div>')
}

function routes26(k){
 const q=P.querySelector('h1')
 if(!q)return
 if(k==='travel'&&G.beforeBoat){
  const a=G.beforeBoat
  q.insertAdjacentHTML('afterend','<aside class="outing timing6"><span class="kicker">Before you travel · 17 Dec 2026</span><h2>'+E(a.title)+'</h2><p>'+E(a.body)+'</p><p class="scope5">'+E(a.limits)+'</p>'+refs(a.sources)+'</aside>')
 }
 const z=G.session26
 if(!z)return
 if(k==='when'){
  const n=G.calendar26
  const grid=P.querySelector('.months')
  grid.classList.add('choices26')
  grid.insertAdjacentHTML('beforebegin','<section class="calendar26"><span class="kicker">Choosing your dates · 17 Dec 2026</span><h2>'+E(n.title)+'</h2><p>'+E(n.body)+'</p>'+fold('What to check and sources','<p>'+E(n.check)+'</p>'+refs(n.sources))+'</section>')
  grid.querySelectorAll('[data-month]').forEach((el,i)=>{
   const tag=n.tags[i]
   if(tag){el.classList.add('signal26');el.setAttribute('aria-label',M[i]+' · '+tag)}
   el.insertAdjacentHTML('beforeend','<small>'+E(tag)+'</small>')
  })
 }
 if(k==='sites'){
  if(G.id==='blue-heron-bridge'){
   for(const [ix,st] of G.items.entries())if(!st.accessNote){
    const update=document.createElement('aside')
    update.className='closure15 bridgeNotice'
    update.innerHTML='<b>Phil Foster Park · 17 December 2026</b><p>The county health department lifted its 15 December water advisory after testing on 16 December. Conditions can change.</p>'+[G.field.src[7],G.field.src[2],G.field.src[1]].map(([label,url])=>URLlink(url,label)).join(' · ')
    $('stop'+ix).querySelector('h2,h3').after(update)
   }
  }
  const dir=P.querySelector('.lookHere')
  dir.querySelector('small').textContent=z.place
  P.querySelector('.v4link')?.remove()
  const menu=P.querySelector('.siteMenu'),input=$('siteSearch')
  if(!menu&&G.items.length===1){
   input.closest('label').hidden=true
   $('siteCount').hidden=true
   $('siteRows').classList.add('single15')
   return
  }
  menu.querySelectorAll('button[data-go]').forEach((btn,n)=>{
   const item=G.items[n],count=item.recordsHere.length
   btn.dataset.find6=String(n)
   if(item.photo)btn.querySelector('small').textContent=item.photo.useAtSite||'Subject photo'
   if(item.accessNote)btn.insertAdjacentHTML('beforeend','<small class="tagLimit">'+E(item.kind)+'</small>')
   if(count)btn.insertAdjacentHTML('beforeend','<small>'+count+' linked '+(count===1?'record':'records')+' ↓</small>')
   btn.onclick=()=>{input.value=item.name;filterSites();const target=$('stop'+n);target.focus({preventScroll:true});input.closest('label').scrollIntoView({block:'start'})}
  })
  input.closest('label').style.scrollMarginTop='84px'
  input.closest('label').insertAdjacentHTML('afterend','<button type="button" class="resetSites26">Show all settings</button>')
  P.querySelector('.resetSites26').onclick=()=>{input.value='';filterSites();input.focus({preventScroll:true})}
  compactDirectory26(menu,input,q)
 }
 if(k==='life'){
  const list=$('records'),input=$('taxQuery')
  if(!list)return
  const title=P.querySelector('.fieldPair .kicker')
  if(title)title.textContent=z.place+' · Compare'
  for(const fig of P.querySelectorAll('.fieldFrame')){
   const src=fig.querySelector('[data-open]').dataset.open
   const label=G.fieldReview.records.find(r=>r.accepted===z.pair.split('|')[z.frames.indexOf(src)])?.label
   if(label)fig.insertAdjacentHTML('afterend','<b class="name6">'+E(label)+'</b>')
  }
  input.placeholder='Try '+z.words[0]
  list.querySelector('.recordTools').insertAdjacentHTML('beforebegin','<div class="terms6"><small>Try a clue</small>'+z.words.map(w=>'<button type="button" data-word="'+E(w)+'">'+E(w)+'</button>').join('')+'</div>')
  list.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{input.value=b.dataset.word;$('taxFilter').value='all';input.dispatchEvent(new Event('input'));input.focus({preventScroll:true});list.scrollIntoView({block:'start'})})
 }
}

function compactDirectory26(menu,input,h){
 const label=input.closest('label'),tally=$('siteCount'),reset=P.querySelector('.resetSites26')
 const box=document.createElement('section')
 box.className='siteFinder26'
 box.setAttribute('aria-label','Dive guide directory')
 h.after(box)
 box.append(label)
 const opts=[['all','All'],['dive','Dive sites'],['photo','Site and area photos'],['record','Animal records']]
 if(G.id==='sogod-bay')opts.push(['Near','Near Padre Burgos'],['Cross','Across the bay'],['Island','Limasawa'])
 const bar=document.createElement('div')
 bar.className='quick26'
 let mode='all',wide=false
 const tabs=[],tiles=Array.from(menu.querySelectorAll('[data-go]'))
 const rows=G.items.map((x,i)=>$('stop'+i))
 const matches=(x,kind)=>kind==='dive'?!x.accessNote:kind==='photo'?!!x.photo:kind==='record'?!!x.recordsHere.length:kind==='all'||x.zone22===kind
 for(const [id,title] of opts){
  const n=G.items.filter(x=>matches(x,id)).length
  if(!n)continue
  const btn=document.createElement('button')
  btn.type='button'
  btn.dataset.tab26=id
  btn.textContent=title+' ('+n+')'
  btn.onclick=()=>{mode=id;wide=false;input.value='';update()}
  tabs.push(btn);bar.append(btn)
 }
 box.append(bar,tally,menu)
 const toggle=document.createElement('button')
 toggle.className='expand26';toggle.type='button'
 const end=document.createElement('div')
 end.className='quick26'
 end.append(toggle,reset)
 box.append(end)
 reset.textContent='Clear filters'
 reset.onclick=()=>{input.value='';mode='all';wide=false;update();input.focus({preventScroll:true});box.scrollIntoView({block:'start'})}
 toggle.onclick=()=>{wide=!wide;update();if(!wide)box.scrollIntoView({block:'start'})}
 function update(){
  filterSites()
  const allowed=G.items.map((x,i)=>!rows[i].hidden&&matches(x,mode))
  let n=0
  allowed.forEach((ok,i)=>{
   rows[i].hidden=!ok
   if(ok)n++
   tiles[i].hidden=!ok||(!wide&&n>4)
  })
  tally.textContent=n?(n===1?'1 result':n+' results')+' · Choose a name for details':'No match. Try another name or clear the filters.'
  tabs.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.tab26===mode)))
  toggle.hidden=n<=4
  toggle.textContent=wide?'Show fewer':'See all '+n
  toggle.setAttribute('aria-expanded',String(wide))
  reset.hidden=mode==='all'&&!input.value
  if(reset.hidden&&toggle.hidden)end.hidden=true
  else end.hidden=false
 }
 input.addEventListener('input',()=>{wide=false;update()})
 tiles.forEach((btn,i)=>{
  btn.onclick=()=>{
   input.value=G.items[i].name;mode='all';wide=false;update()
   const target=rows[i]
   if(!target.querySelector('.back26')){
    const go=document.createElement('button')
    go.className='back26';go.type='button';go.textContent='↑ Back to directory'
    go.onclick=()=>reset.click()
    target.prepend(go)
   }
   target.focus({preventScroll:true})
   target.scrollIntoView({block:'start'})
  }
 })
 update()
}
