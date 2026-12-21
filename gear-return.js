'use strict';
(() => {
function normal(text) {
  return String(text || '').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
function results(records,q,topic,level) {
  let key=normal(q);
  if(key==='my subject s eye is blurry'||key==='my subjects eye is blurry')key='blurry eye';
  const words=key.split(' ').filter(Boolean);
  const matches=records.filter(r=>(!level||r.level===level)&&words.every(w=>normal(r.terms+' '+r.phrases.join(' ')).includes(w)));
  const counts={};
  for(const row of matches)counts[row.topic]=(counts[row.topic]||0)+1;
  const items=matches.filter(row=>!topic||row.topic===topic);
  if(key)items.sort((a,b)=>Number(b.phrases.includes(key))-Number(a.phrases.includes(key)));
  return {count:matches.length,items,counts};
}
function stateQuery(q,topic,level) {
  const p=new URLSearchParams();
  if(q.trim())p.set('q',q.trim().slice(0,120));
  if(topic)p.set('topic',topic);
  if(level)p.set('level',level);
  return p.size ? '?'+p.toString() : '';
}
function returnLink(id,q,topic,level) {
  const fromWorkshop=state.get('from')==='workshop';
  return (fromWorkshop?'gear-workshop.html':'learn.html')+stateQuery(q,topic||(fromWorkshop?'':'gear'),level)+'#book-'+id;
}
const entries=[{"id":"camera-system-care","topic":"gear","level":"Reference","terms":"Build a camera-system care checklist from the exact manufacturer's instructions Turn component-specific manuals into care records that distinguish instructions from work actually performed. Gear Gear camera-system-care  Camera & dive gear Build your camera care checklist You close the housing and remember the memory card. When you open it again, which part of your record still counts? open reopen memory card O-ring o ring housing leak check service log reopen o ring seal memory card","phrases":[]},{"id":"compare-native-macro-port-paths","topic":"gear","level":"Reference","terms":"Compare native macro lenses through their exact ports Match the exact camera, lens and housing to a complete port row and its focus controls. Gear Gear compare-native-macro-port-paths Sony FE90mm F2.8 Macro G OSS SEL90M28G Ikelite DLM Flat Port3.2-inch DLM1.6-inch extension DL Macro Flat Port DL20mm extension DL42mm extension Manual Focus Gear for Sony90 Macro Camera & dive gear DLM DL N100 manual focus FE 90 port 5509","phrases":[]},{"id":"compare-macro-strobe-paths","topic":"gear","level":"Reference","terms":"Choose a macro strobe by its trigger path Match the camera signal, trigger, cable, strobe and power package before choosing a flash. Gear Gear compare-macro-strobe-paths Backscatter Universal Fiber Optic Cable bs-foc XTAR 21700HP 5000mAh 25A protected button-top battery bs-25a-21700 Ikelite Compact Ball Arm V2 for Quick Release Handle Sync Cord Two Ikelite Strobes to Ikelite Bulkhead NiMH Battery Pack, Black 40066BK Optical Snoot OS-1 bs-os-1 Mini Flash 3 Underwater Strobe MF-3 bs-mf-3 Retra UWT LSD Ultimate for Retra Flash DS165 TTL Underwater Strobe, USA charger 40165US Retra Flash Pro Max II Camera & dive gear Who controls your strobe power? You fire the flash and the frame is too bright. Before you change settings, find out which part of your setup controls the exposure. 26302 flash trigger manual TTL HSS high speed sync power flash trigger ttl HSS strobe INON","phrases":[]},{"id":"compare-continuous-light-packages","topic":"gear","level":"Reference","terms":"Compare continuous lights with their mounts and power Compare the beam, sustained output, runtime, mounts and power for the light's intended job. Gear Gear compare-continuous-light-packages SeaLife Flex-Connect 1-inch Ball Clamp SL9907 Flex-Connect Arm SL9901 XTAR 21700HP 5000mAh 25A protected button-top battery bs-25a-21700 Ikelite Compact Ball Arm V2 for Quick Release Handle NiMH Battery Pack, Black 40066BK Bluewater 1500 Lumen Focus Light BWP-1500 Backscatter Macro Wide 4300 Underwater Video Light bs-mw-4300 Sea Dragon 2500F, tray/grip package SL671 Sea Dragon 5000+ with Color Boost, head/adapter package SL680 Camera & dive gear How long will your video light last? A wide scene and a tight shot can give the same light two very different runtimes. Start with the shot. dive video light battery beam runtime 4300 lumens wide macro continuous How long will your video light last? Build a shot list and see what happens to the time available when you switch from wide to macro. SL680 beam minutes clips time beam duration battery burn time","phrases":[]},{"id":"compare-exposure-wear-by-fit","topic":"gear","level":"Reference","terms":"Compare exposure wear by fit, coverage and the missing pieces Use the 13 researched garments and accessories as a fitting shortlist, with dated prices rather than temperature promises. Gear Gear compare-exposure-wear-by-fit SCUBAPRO Delta Short Dive Boot, 3mm 57.166.100 Everflex Dive Glove, 5mm 58.153.000 Everflex Diving Hood, 3/2 mm 67.112.200 Everflex Bibbed Diving Hood, 6/4 mm 67.116.100 Cressi Lido Long 2 mm Man LV452001 / LV452002 Morea 3 mm Man LU476002 / LU476005 Sport Shorty, Men, 2mm 63.637.200 UPF 50 T-Flex Loose-Fit Rash Guard, Long Sleeve, Men 65.810.200 Heavy-Duty Dive Boot, 6.5mm 57.055.100 Sport Steamer, Men, 5mm 63.627.200 BARE Reactive 7mm (Men) 002193 DUI FLX Extreme Fourth Element Argonaut 3.0 Camera & dive gear Try on a dive suit with the rest of your kit The 13 examples below lean heavily toward SCUBAPRO and men’s cuts. Bring this fitting sheet to any shop, for any brand, size or cut. drysuit wetsuit fitting notes reach boots fin pocket undersuit size fit Which wetsuit cuts are worth trying on? Compare two different cuts and try a size chart where two answers can be right. Then take the fitting sheet to the shop. Small Tall Short Proteus chart suit wetsuit short tall layers 164","phrases":[]},{"id":"compare-core-scuba-systems","topic":"gear","level":"Reference","terms":"Compare scuba components through the service and connection plan BCD and regulator asking prices are useful only alongside the exact configuration, fitting and service dependencies. Gear Gear compare-core-scuba-systems Cressi Solid, default 2X-Small JIC741705 Zeagle Covert XT Travelight, default Blue/XS IC740600 Ranger SCUBAPRO HYDROS PRO 2, default Black/Yellow BPI 21.969.100 MC9/Compact HX783051 MC11/Zen HX791011 Apeks XTX40 with DS4 DIN MK25 EVO/S620Ti, default yoke 12.620.000 Atomic Aquatics T3 Compact Octopus HX789000 S270 Balanced Octopus 11.270.200 DGX / Termo Industria Black Face Premium SPG, naked DX-PGB Catalina Cylinders S80 Faber / DGX valve package F7-HP100 cylinder with boot, gray SPM-F7-100-GMG-P Sea Pearls / XS Scuba Uncoated lace-through weight, 1 lb L1 Miflex / XS Scuba Xtreme LP, 36-inch yellow UPC 8000092109003 Carbon HD HP, 30-inch MHP30-CN Camera & dive gear Check a BCD before comparing prices Buying a used buoyancy compensator? Start with the parts attached to it. Check the pocket and hose notices, then compare fit, regulator connections and service. BCD recall weight pockets Monorail Cressi inflator hose used scuba regulator BCD recall pocket inflator hose service","phrases":[]},{"id":"compare-dive-computer-system-costs","topic":"gear","level":"Reference","terms":"Compare dive computers by functions and total system cost Keep transmitter fit, subscriptions, service and operating limits alongside the hardware price. Gear Gear compare-dive-computer-system-costs Mares Puck Lite Black Puck 4 Shearwater Peregrine Black/Cyan Peregrine TX Tern TX Black 15302-10 Teric Journeys Edition Bronze 15043-10 Perdix 3 Black 13501-01 Suunto Nautic S SS051410000 Nautic Bungee Cord SS051300000 Ocean All Black SS050982000 Garmin Descent G2 Black with Black Band 010-02986-00 Descent X30 010-03892-00 Descent Mk3i 51mm Carbon Gray DLC Titanium / Black Silicone 010-02752-10 Descent X50i 010-02853-00 SCUBAPRO G2 Console Dive Computer with Quick Release 05.081.111 Apple / Huish Outdoors Apple Watch Ultra 4 49mm Black Titanium / Translucent Black Ocean Band + Oceanic+ Swift GPS Transmitter Tank POD SS020306000 Descent T2 Transceiver 010-13308-00 Camera & dive gear What will your dive computer cost next year? You might pay once for the watch and again each year for the features you bought it for. Compare both bills. dive watch app subscription annual yearly renewal monthly plan Apple Oceanic Suunto transmitter subscription annual computer watch","phrases":[]},{"id":"compare-dive-accessory-systems","topic":"gear","level":"Reference","terms":"Buy dive accessories for a specific connection or job Nineteen researched accessories, with battery, signaling, maintenance and travel limits kept separate. Gear Gear compare-dive-accessory-systems GEAR AID Silicone Grease Aquaseal FD Flexible Durable Adhesive Heroclip Small 210012-010 TANU Blunt Tip Knife XS Scuba 6 ft SMB Surface Marker Buoy AC075 Hollis Marker Buoy with Sling Pouch 208.2022.03 OrcaTorch D710 D630 v2.0 4600lm 21700 USB-C Rechargeable Battery 5000mAh B63 USB-C battery pack UC01 Charger Stahlsac 34 Inch Steel Wheeled Bag 888910BLK BVI Mesh Backpack 888921BLK Drylite Dry Bag NANUK 935 935S-010BK-0A0 Nautilus LifeLine Marine Rescue GPS nexGen model MOB gps-001 ACR ResQLink AIS PLB-450 Storm Whistles Storm Whistle Dive Rite Finger Spool 60 ft Camera & dive gear Which dive accessory do you need? Pick the job you need done. Check what has to work with the accessory before adding it to your bag. surface marker SMB DSC radio beacon emergency locator satellite AIS DSC spool line marker bag light batteries care Choose dive accessories and pack your camera kit Try two padding allowances, check the outside of the case against a carrier limit and explore four other accessory decisions. NANUK 935 Air Canada padding cabin case luggage baggage padding beacon SMB","phrases":[]}];
const routes={"compare-exposure-wear-by-fit": "learn-exposure-wear-by-fit.html", "camera-system-care": "guide-camera-system-care.html", "compare-native-macro-port-paths": "guide-compare-native-macro-port-paths.html", "compare-macro-strobe-paths": "guide-compare-macro-strobe-paths.html", "compare-continuous-light-packages": "guide-compare-continuous-light-packages.html", "compare-core-scuba-systems": "guide-compare-core-scuba-systems.html", "compare-dive-computer-system-costs": "guide-compare-dive-computer-system-costs.html", "compare-dive-accessory-systems": "guide-compare-dive-accessory-systems.html"};

const input=document.querySelector('#find');
const reader=document.querySelector('[data-reader]');
const state=new URLSearchParams(location.search);
const term=(state.get('q')||'').slice(0,120);
let topic=['gear','photography','editing','marine'].includes(state.get('topic'))?state.get('topic'):'';
const level=['Beginner','Intermediate','Advanced','Reference'].includes(state.get('level'))?state.get('level'):'';
function showAnchor(){
  if(!location.hash)return;
  const anchor=document.getElementById(location.hash.slice(1));
  if(!anchor)return;
  if(anchor.matches('details'))anchor.open=true;
  let section=anchor.parentElement;
  while(section) {
    if(section.matches('details'))section.open=true;
    section=section.parentElement;
  }
  if(anchor.matches('li[data-record]')&&!anchor.hidden) {
    anchor.querySelector('a').focus({preventScroll:true});
    anchor.scrollIntoView({block:'center'});
  } else if(reader)anchor.scrollIntoView({block:'start'});
}
if(reader) {
  const key=reader.dataset.reader;
  for(const l of reader.querySelectorAll('[data-back]')){
    l.href=returnLink(key,term,topic,level);
    if(term||topic||level)l.textContent='← Back to results';
  }
  for (const t of reader.querySelectorAll('.prose table')) {
    const scroller=document.createElement('div');
    scroller.setAttribute('role','region');
    scroller.tabIndex=0;
    scroller.setAttribute('aria-label',t.caption?t.caption.textContent:'Comparison table');
    scroller.className='table-scroll';
    t.before(scroller);scroller.append(t);
  }
  for(const l of reader.querySelectorAll('.contents a')){
    l.addEventListener('click',()=>{
      let s=document.getElementById(l.hash.slice(1));
      if(s && s.matches('details'))s.open=true;
    });
  }
  addEventListener('hashchange',showAnchor);
  showAnchor();
}
if(input) {
  const levelSelect=document.getElementById('level');
  const list=document.getElementById('list');
  const all=new Map(Array.from(list.children,li=>[li.dataset.record,li]));
  const topics=Array.from(document.querySelectorAll('[data-topic]'));
  const count=document.getElementById('count');
  input.value=term;levelSelect.value=level;
  function refresh(){
    const gearMode=topic==='gear';
    const heading=document.querySelector('.libraryhead h1');
    if(heading) {
      heading.textContent='Gear workshop';
      const intro=heading.nextElementSibling;
      intro.textContent='Compare eight setups, work through the examples and keep track of what still needs checking.';
      document.getElementById('practicegear').hidden=!gearMode;
      for(const a of document.querySelectorAll('header nav a')) {
        if(a.getAttribute('href')===('gear.html'))a.setAttribute('aria-current','page');
        else a.removeAttribute('aria-current');
      }
    }

    const selected=results(entries,input.value,topic,levelSelect.value);
    const query=stateQuery(input.value,topic,levelSelect.value);
    const ids=new Set(selected.items.map(e=>e.id));
    for(const [id,li] of all)li.hidden=!ids.has(id);
    for(const row of selected.items) {
      let li=all.get(row.id);
      list.append(li);
      li.firstElementChild.href=routes[row.id]+query+(query?'&':'?')+'from=workshop';
      li.lastElementChild.href=routes[row.id]+query+(query?'&':'?')+'from=workshop'+'#guide-photo-credit';
    }
    for(const b of topics) {
      const field=b.dataset.topic;
      b.setAttribute('aria-pressed',String(field===topic));
      b.querySelector('span').textContent=field?(selected.counts[field]||0):selected.count;
    }
    const n=ids.size;
    count.textContent=query ? n+' of '+entries.length+' guides' : entries.length+' guides';
    document.getElementById('none').hidden=n!==0;
    document.getElementById('path').hidden=Boolean(query);
    document.getElementById('clear-q').disabled=!input.value;
    document.querySelector('.levelline button').disabled=!query;
  }
  for(const b of document.querySelectorAll('[data-reset]')){
    b.addEventListener('click',()=>{topic='';input.value='';levelSelect.value='';refresh();input.focus()});
  }
  for(const b of document.querySelectorAll('[data-query]')){
    b.addEventListener('click',()=>{topic='';levelSelect.value='';input.value=b.dataset.query;refresh();input.focus()});
  }
  for(const b of topics)b.addEventListener('click',()=>{topic=b.dataset.topic;refresh()});
  document.getElementById('clear-q').addEventListener('click',()=>{input.value='';refresh();input.focus()});
  input.addEventListener('input',refresh);
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){
      const first=list.querySelector('li:not([hidden]) a');
      if(first)first.focus();
    }
  });
  levelSelect.addEventListener('change',refresh);
  // Commit synchronously, before a fast activation leaves this document.
  list.addEventListener('click', e => {
    const link = e.target.closest('a');
    const card = link && link.closest('li[data-record]');
    if (!card || card.hidden || !all.has(card.dataset.record)) return;
    const query = stateQuery(input.value, topic, levelSelect.value);
    history.replaceState(history.state, '', location.pathname + query + '#' + card.id);
  });
  refresh();
  showAnchor();
  // Restore after browser history and any persisted form state have settled.
  addEventListener('pageshow', e => {
    if (e.persisted) refresh();
    const card = document.getElementById(location.hash.slice(1));
    if (!card || !card.matches('li[data-record]') || !list.contains(card)) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (card.hidden || location.hash !== '#' + card.id) return;
      if (document.activeElement !== document.body && !card.contains(document.activeElement)) return;
      showAnchor();
    }));
  });
}
})();