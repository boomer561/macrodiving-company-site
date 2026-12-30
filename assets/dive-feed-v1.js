(()=>{'use strict';
const $=s=>document.querySelector(s),page=$('[data-section]')?.dataset.section,
 e=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k])),
 get=()=>new URLSearchParams(location.search), update=props=>{const q=get();for(const [k,v]of Object.entries(props))v?q.set(k,v):q.delete(k);history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash)},
 live=(text)=>{$('#count').textContent=text},b=(s)=>document.querySelectorAll(s),choice=(id,val)=>b('[data-'+id+']').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[id]===val))),
 empty=(heading,msg,links)=>'<div class="mdempty"><h2>'+heading+'</h2><p>'+msg+'</p><div class="mdrow">'+links+'</div></div>',
 guideLinks='<a href="marine-life.html">Explore Marine Life</a><a href="destinations.html">Find a destination</a>',
 film='<article class="mdcard"><video playsinline muted preload="none" controls poster="assets/pilot-20261220/lessons/01-open-edges.jpg" aria-label="Spanish dancer, silent underwater footage" src="assets/pilot-20261220/lessons/spanish-dancer-silent-2026-12-15.mp4"></video><div class="mdpad"><span class="mdtop">From Learn · Silent film</span><h3>Spanish dancer</h3><p>Watch how the mantle moves in this night dive from Lembeh Strait.</p><span class="mdby">Christopher Rabotin (Xionbox) · CC BY-SA 4.0</span><div class="mdrow"><a href="guide-review-macro-video-footage.html">Film, lesson & credits</a></div></div></article>';
function card(s){return '<article class="mdcard"><a href="'+e(s.path)+'"><img class="mdpic" alt="'+e(s.alt)+'" src="'+e(s.photo)+'"></a><div class="mdpad"><span class="mdtop">'+e(s.group)+'</span><h3>'+e(s.name)+'</h3><p><i>'+e(s.scientific)+'</i></p><span class="mdby">'+e(s.credit)+'</span><div class="mdrow"><a href="'+s.path+'">Species guide & credits</a><a href="community.html?species='+s.id+'">Species feed</a></div></div></article>'}
if(page==='community'){
 $('#lesson-reel').innerHTML=film;
 const list=DiveSpecies,by=new Map(list.map(s=>[s.id,s])),species=$('#species'),stream=$('#stream');
 list.forEach(s=>species.add(new Option(s.name,s.id)));
 let mode=get().get('feed')==='following'?'following':'for-you';
 const place=$('#place-feed'),places=new Map(DiveCatalog.search('',"Places").map(r=>[r[1],r]));
 for(const [id,row] of [...places].sort((a,b)=>a[1][2].localeCompare(b[1][2])))place.add(new Option(row[2],id));
 if(places.has(get().get('destination')))place.value=get().get('destination');
 const initial=get().get('species');if(by.has(initial)){species.value=initial;place.value=''}
 function draw(change){
 const s=by.get(species.value); const r=DiveRoutes.feed(mode);choice('feed',mode);
 if(change)update({feed:mode,species:species.value,destination:place.value});
 live(mode==='following'?'Following · Members only':s?'For You · '+s.name:'For You · From the field guides');
 const row=s?card(s):'';
 if(r.name==='feed.list'){stream.innerHTML=empty('Your follows will appear here','When membership opens, this feed will gather the divers and field notes you follow. Explore the public guides in the meantime.','<button id="discover">Go to For You</button>'+guideLinks);$('#discover').onclick=()=>{mode='for-you';draw(true);$('[data-feed="for-you"]').focus()};return}
 const region=places.get(place.value);
 if(region){
 const links=DiveCatalog.related(region);
 live("For You · "+region[2]+" · Field guides");
 stream.innerHTML=empty(e(region[2]),"These are guide references. Regional links do not confirm a sighting at a specific site. Member posting is closed.",'<a href="'+e(region[3])+'">Read the destination guide →</a>')+
 '<div class="mdspace mdgrid">'+links.map(({guide,scope})=>{const species=by.get(guide[1]);return species?card(species).replace('<span class="mdtop">'+e(species.group),'<span class="mdtop">'+e(scope)):''}).join('')+'</div>';return
 }
 stream.innerHTML=(initial&&!by.has(initial)&&!change?'<p class="mdhint">That species link is unavailable. Choose a guide below.</p>':'')+'<div class="mdgrid">'+(s?row+ '<div class="mdstack"><div>'+empty('Community sightings','Member posts aren’t open yet. This guide is available now.','<a href="'+s.path+'">See '+e(s.name)+'</a>')+'</div></div>': ['leaf-sheep','peacock-mantis-shrimp','pygmy-seahorse','flamboyant-cuttlefish','mandarinfish','harlequin-shrimp'].map(id=>id==='film'?film:card(by.get(id))).join(''))+'</div>';
 }
 b('[data-feed]').forEach(x=>x.onclick=()=>{mode=x.dataset.feed;draw(true)});species.onchange=()=>{place.value='';mode='for-you';draw(true)};place.onchange=()=>{species.value='';mode='for-you';draw(true)};draw(false);
}
if(page==='leaderboards'){
 const p=get(),sel=$('#period'),map=DiveRoutes.period;
 Object.keys(map).forEach(k=>sel.add(new Option(map[k],k)));sel.value=Object.hasOwn(map,p.get('period'))?p.get('period'):'month';
 let medium=p.get('media')==='film'?'film':'photo';
 function draw(change){
 const q=DiveRoutes.ranking(medium,sel.value).args.query;choice('media',medium);
 if(change)update(q);

 live(DiveRoutes.media[q.media]+' · '+map[q.period]);
 $('#stream').innerHTML=empty('No published results yet','When submissions open, this view will show eligible community '+DiveRoutes.media[q.media].toLowerCase()+' for the selected period. Guide images are excluded.','<a href="community.html">Browse Community</a><a href="world-rankings.html">Compare dive destinations</a>')+'<div class="mdspace mdstack"><h2>From the guides</h2><p>Explore the craft while you wait. Guide features are outside the competition.</p><div class="mdgrid">'+(q.media==='film'?film:['pygmy-seahorse','flamboyant-cuttlefish','leaf-sheep'].map(id=>card(DiveSpecies.find(s=>s.id===id))).join(''))+'</div></div>';
 }
 sel.onchange=()=>draw(true);b('[data-media]').forEach(x=>x.onclick=()=>{medium=x.dataset.media;draw(true)});draw(false)
}
if(page==='travel'){
 const field=$('#area'),type=$('#type'),q=get(),all=[...b('[data-area]')];
 for(const el of [field,type])if([...el.options].some(x=>x.value===q.get(el.id)))el.value=q.get(el.id);
 function draw(change){
 let n=0;all.forEach(el=>{el.hidden=!!((field.value&&el.dataset.area!==field.value)||(type.value&&el.dataset.kind!==type.value));if(!el.hidden)n++});
 live(n===1?'1 operator':n+' operators');$('#no-trips').hidden=!!n;
 if(change)update({area:field.value,type:type.value})
 }
 field.onchange=type.onchange=()=>draw(true);$('#clear-trip').onclick=()=>{field.value=type.value='';draw(true);field.focus()};draw(false)
}
})();