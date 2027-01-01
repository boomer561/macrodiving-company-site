"use strict";
const $=q=>document.querySelector(q),main=$('main'),dlg=$('#drawer');
const {own,ocean,coast,pick,fresh,valid,clone,resize,metric,price,quote}=shop;
const labels={home:'Shop',ocean:'Ocean Art',abaco:'Abaco photography',shirts:'T-shirts',gear:'Dive Essentials'};
const img=(src,alt='',cl='')=>`<img draggable="false" class="${cl}" src="${src}" alt="${esc(alt)}">`,esc=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const usd=c=>c===null?'Estimate needed':'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});
const arrow='<svg width="21" height="21" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 11h17m-7-7 7 7-7 7"/></svg>';
const btn=(a,title,cl='',extra='')=>`<button class="${cl}" data-act="${a}" ${extra}>${title}</button>`;
const toggle=(a,v,t,is,extra='')=>btn(a+':'+v,t,'opt',`aria-pressed="${is}" ${extra}`);
const go=(k,title,cl='')=>'<a href="#'+k+'" data-nav="'+k+'" class="'+cl+'">'+title+'</a>';
const msg=t=>{let el=$('#notice');el.textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>el.textContent='',3700)};
const keys='md-shop-wall-v2/',read=(k,def=null)=>{try{return JSON.parse(localStorage.getItem(keys+k)??localStorage.getItem('md-shop-wall-v1/'+k))??def}catch{return def}};
function write(k,v){try{localStorage.setItem(keys+k,JSON.stringify(v));return true}catch{msg('Storage is off. Changes will last for this visit only.');return false}}
let page='home',memory=read('cart',[]),items=Array.isArray(memory)?memory.map(shop.clean).filter(Boolean):[],state=read('state',''),editing=-1,ownRoom=null;
if(typeof state!=="string"||!own(C.states,state))state='';
const side={},sizes={},data=k=>k==='ocean'?C.art:C.photos,wall={},undo={},redoIDs={abaco:[],ocean:[]};
let lastTry=null,trial=null,slot=0,advanced=false,drawerKind='',beforeEdit=null;
let carriedWall=false;
function originalSet(){
 try{
  const a=JSON.parse(localStorage.getItem('md-abaco-preview-v2')??localStorage.getItem('md-abaco-v1'));
  if(!a||typeof a.room!=='string'||!own(C.rooms,a.room)||!Array.isArray(a.ids)||!a.ids.every(Number.isInteger)||!Number.isFinite(a.gap)||a.gap<1||a.gap>4||(a.dir==='grid'&&a.ids.length!==4))return null;
  const l={...fresh('abaco'),ids:a.ids.map(String),layout:a.dir,gap:a.gap,room:a.room,size:Number.isInteger(a.w)?String(a.w):'16'};
  if(!shop.planOK(l))return null;
  carriedWall=true;
  return shop.savePlan(l);
 }catch{return null}
}
for(const k of ['abaco','ocean']){
 const raw=read(k),saved=raw?.k===k&&shop.planOK(raw)?shop.savePlan(raw):null;wall[k]=saved?.k===k?saved:((k==='abaco'&&originalSet())||fresh(k));undo[k]=[];
}
const rooms={living:'Living room',bed:'Bedroom',entry:'Entryway',hall:'Hallway',office:'Office'};
const cal={living:[793,327,1258/104,16,544,1030,'104″ sofa'],bed:[762,271,818/80,15,465,1190,'80″ headboard'],entry:[770,363,792/60,26,591,1200,'60″ console'], hall:[773,334,1200/108,40,815,1200,'108″ wall'],office:[765,377,820/60,30,590,1230,'60″ desk']};
const nav=$('nav');
function badge(){let n=items.reduce((v,i)=>v+(i.k==='shirts'?i.n:i.ids.length),0);$('#count').textContent=n;$('.bag').setAttribute('aria-label','View preview cart, '+n+' items')}
function heading(title,sub,tag,tools=''){return `<div class="heading"><div>${tag?'<div class="eyebrow">'+tag+'</div>':''}<h1>${title}</h1></div><div class="intro">${sub}${tools}</div></div>`}
function openPage(k,fromURL=false){
 clearTimeout(msg.t);$('#notice').textContent='';
 close();if(!own(labels,k))k='home';
 if(!fromURL&&location.hash!=='#'+k){try{history.pushState(null,'','#'+k)}catch{location.hash=k}}
 if(editing>=0&&beforeEdit){wall[page]=beforeEdit;undo[page]=[]}
 lastTry=null;page=k;document.body.dataset.page=k;trial=null;advanced=false;editing=-1;beforeEdit=null;slot=0;
 nav.classList.remove('shown');$('#menu').setAttribute('aria-expanded','false');
 for(let b of nav.children)b.setAttribute('aria-current',b.dataset.nav===k?'page':'false');
 document.title=(k==='home'?'Shop metal prints & reef tees':labels[k])+' · Macro Diving';
 if(wall[k])builder();else main.innerHTML=k==='home'?home():k==='gear'?gear():tees();
 window.scrollTo(0,0);main.focus({preventScroll:true});badge()
}

function home(){
 const card=(key,photo,title,sub,price,action)=>go(key,'<div class="photo">'+photo+'</div><div class="copy"><h2>'+title+'</h2><p>'+sub+'</p><div class="entry"><b>'+price+'</b><span>'+action+' '+arrow+'</span></div></div>','collection c-'+key);
 const tee=C.shirts['MD-12'];
 return '<section class="introShop"><h1>The dive shop</h1><p>Arrange metal prints on your wall or find your fit in a reef tee.</p></section>'+
 '<div class="editions">'+
 card('abaco',img(C.photos['3'].img,'Sandbar in Blue, seen from above'),'Abaco at Home','19 aerial photographs','From $139','Build your set')+
 card('ocean',img(C.art['13'].img,C.art['13'].alt),'Ocean Art','17 AI-generated illustrations','From $89','View on wall')+
 card('shirts',img(tee.back,tee.backAlt)+img(tee.front,tee.frontAlt),'Reef tees','6 designs · Front and back','$35 each','Find your fit')+
 '</div><section class="partnerShelf"><div><h2>Dive essentials</h2><p id="gear-disclosure">Waterlust and Fog-X sell directly. We may earn a commission on purchases through their links.</p></div>'+
 '<a aria-describedby="gear-disclosure" href="shop-waterlust.html">'+img('assets/shop/whale-shark-full-suit.jpg','Whale Shark Warrior full-body sun suit')+'<span>Waterlust<small>Whale Shark Warrior</small><small>Photo by Waterlust</small></span>'+arrow+'</a>'+
 '<a aria-describedby="gear-disclosure" href="shop-fog-x.html">'+img('assets/shop/fog-x-small-double-front.jpg','Mask with anti-fog film')+'<span>Fog-X<small>Anti-fog film</small><small>Photo by Fog-X</small></span>'+arrow+'</a></section>'
}
function gear(){
 return heading('Dive Essentials','Compare the shape of your mask with the blue outlines below. Fog-X film is transparent.','Mask care')+`<div class="gear">${Object.entries(C.fog).map(([k,p])=>`<figure>${img(p,'Fog-X '+k+' anti-fog film guide')}<figcaption>${k.endsWith('single')?'Single window':'Split lenses'}</figcaption></figure>`).join('')}</div>
 <section class="note"><h2>Fog-X anti-fog film</h2><p>Check your model, lens coating and fit before peeling off the liners. The masks are examples. Only the inserts are included.</p>
 <p id="fog-disclosure">Sold separately by Fog-X. Partner purchases have their own shipping and checkout. Macro Diving may earn a commission from the link.</p><p class="fine">Images by Fog-X.</p><p><a href="shop-fog-x.html" aria-describedby="fog-disclosure">Compare Fog-X film shapes →</a></p></section>`
}
function fitDetail(id){
 const t=C.shirts[id],s=t.sampleSizes.find(i=>i.size===sizes[id]);
 return s?s.size+' laid flat · '+s.chestFlatIn+'″ chest × '+s.bodyLengthIn+'″ long':'Choose a size for chest width and length.'
}
function shirt(id){
 const t=C.shirts[id],f=side[id]==='front',a=f?'front':'back',b=f?'back':'front',sz=sizes[id]||'';
 return `<div class="teeview">
 ${btn('flip:'+id,img(t[a],t[a+'Alt'],'large')+img(t[b],t[b+'Alt'],'small'),'swap','aria-label="Show '+b+' of '+t.name+'"')}
 <div class="switch">${toggle('side',id+':back','Back',!f)}${toggle('side',id+':front','Front',f)}</div></div>
 <div class="product"><div class="split"><h2>${t.name}</h2><b>$35</b></div>

 <p class="color"><i style="background:${t.colorHex}"></i>${t.color} · ${t.garment}</p>
 <div class="fitRow"><b>${t.fit.includes('retail')?'Retail fit':'Regular fit'} · ${t.sizes[0]}–${t.sizes.at(-1)}</b>${btn('guide:'+id,'Fit & size guide','link')}</div>
 <div class="buy"><select aria-label="Size for ${t.name}" data-size="${id}"><option value="">Size</option>${t.sizes.map(s=>`<option ${s===sz?'selected':''}>${s}</option>`).join('')}</select>${btn('addtee:'+id,'Add to preview cart','primary')}</div>
 <p class="fitRead" role="status">${fitDetail(id)}</p></div>`
}
function tees(){return '<section class="teeIntro"><h1>Reef tees</h1><p>Early bird price <b>$35 each</b> · U.S. shipping is $6.50 for one tee and free for two or more shipped together.<br><b>Stock unconfirmed.</b> Compare garment measurements before choosing a size.</p></section>'+
 `<div class="tees">${Object.keys(C.shirts).map(k=>`<article id="${k}">${shirt(k)}</article>`).join('')}</div>`}
function showDrawer(title,body,style){
 if(!dlg.open){dlg.showModal();document.body.classList.add('lock')}
 drawerKind=style;dlg.className=style;
 dlg.innerHTML=`<div class="split top"><h2 id="drawerTitle">${title}</h2>${btn('close','×','close','aria-label="Close"')}</div><div class="contents">${body}</div>`;
 dlg.scrollTop=0;dlg.querySelector('.close').focus({preventScroll:true})
}
function close(){if(dlg.open){dlg.close();if(drawerKind==='lightbox wide-abaco'&&location.hash==='#enhanced')history.replaceState(null,'',location.pathname+location.search+'#abaco')}document.body.classList.remove('lock');drawerKind=''}
function guide(id){
 let t=C.shirts[id];
 showDrawer(t.name,`<div class="detail">${img(t.front,t.frontAlt)}</div><p>${t.frontMark} · ${t.color}</p><p>${t.fabric}. ${t.fit}</p><table><caption>Garment measurements in inches</caption><thead><tr><th>Size</th><th>Chest, flat</th><th>Length</th></tr></thead><tbody>${t.sampleSizes.map(i=>`<tr><td>${i.size}</td><td>${i.chestFlatIn}</td><td>${i.bodyLengthIn}</td></tr>`).join('')}</tbody></table><p class="fine">Compare with a favorite tee laid flat. Stock is unconfirmed.</p>`,'guide')
}
function geometry(s){
 const mine=s.room==='mine'&&ownRoom;
 let [x,y,k,top,end,span,ref]=mine?[768,512,1536/mine.width,0,1024,1536,'Photo spans '+mine.width+'″']:cal[s.room]||cal.living;
 if(mine){end=1536/mine.ratio;y=end/2}
 const m=metric(s),ratio=mine?mine.ratio:1.5;
 const fac=Math.min(1,1536/(k*m.W),end*1/(k*m.H),1024*1.5/(ratio*k*m.H)),z=k*fac,W=m.W*z,H=m.H*z,available=span/k;
 const roomHeight=1536/ratio;
 const left=Math.max(0,Math.min(1536-W,768+(x-768)*fac-W/2+s.dx*1536));
 const up=Math.max(0,Math.min(roomHeight-H,roomHeight/2+(y-roomHeight/2)*fac-H/2+s.dy*1024));
 return {m,fac,ref,left,up,x,y,W,H,z,ratio,available,over:m.W>available+.01||m.H>(end-top)/k+.01};



}
function scene(s,small=false){
 let {m,fac,ref,left,up,W,H,z,ratio}=geometry(s),mine=s.room==='mine'&&ownRoom;
 if(mine&&small===true)return scene({...s,room:'living',dx:0,dy:0},true);
 let rects=m.rects.map((r,i)=>{
 let p=artwork(s,s.ids[i]),style=`left:${100*r.x/m.W}%;top:${100*r.y/m.H}%;width:${100*r.w/m.W}%;height:${100*r.h/m.H}%`;
 return small?`<span class="panel" style="${style}">${panelImage(s,s.ids[i],p)}</span>`:btn('select:'+i,panelImage(s,s.ids[i],p),'panel',`style="${style}" aria-label="Change print ${i+1}, ${p.title}"`)
 }).join('');
 return `<span class="room" style="aspect-ratio:${ratio};--scene:${fac}">${img(mine?mine.url:C.rooms[s.room],'','setphoto')}<span class="hang" style="left:${100*left/1536}%;top:${100*up/1024*(ratio/1.5)}%;width:${100*W/1536}%;height:${100*H/1024*(ratio/1.5)}%">${rects}</span></span>`
}
function wallLabel(s){let m=metric(s);return m.W+'″ × '+inches(m.H)+'″'}
function pieces(s){return s.ids.map(i=>artwork(s,i).title).join(' · ')}
function quality(s){
 let m=metric(s);
 if(isWide(s))return s.ids.map(id=>{
 const p=artwork(s,id),spec=C.photos[id].wide;
 return `<p><b>${p.title}</b> · 32 × ${spec.height}″ · ${spec.ppi} source PPI. ${spec.sku?'180 PPI output on white gloss aluminum.':'Sizing preview only. Price and print approval pending.'}</p>`
 }).join('')+'<p>View from about 3 ft or more. Enlarging a photo adds pixels without restoring fine detail.</p>';
 return s.k==='ocean'?`<p>AI-generated illustrations on mounted metal. Full 3:2 composition. At this size, allow roughly ${C.guide[s.size].recommendFeet} ft for viewing. Enlarging the file adds pixels without recovering fine detail.</p>`:
 `<p>Gardner Dickinson · White Gloss metal. Original detail at the selected width</p>${s.ids.map((id,i)=>{const q=shop.spec(s,id);return '<p>'+C.photos[id].title+' · '+m.w+' × '+inches(m.hs[i])+'″ · '+Math.floor(q.sourcePPI)+' PPI'+(q.study?' · Preview only':' · '+q.frame+' mount')+'</p>'}).join('')}<p>Allow 1½–2½ ft at 180 PPI or more. Step back a little at 150–179 PPI. A larger file cannot recover fine detail.</p>`
}
const enhancedIds=Object.freeze({"14":"14","29":"29","3":"03","12":"12","2":"02","4":"04","22W":"22W"});
const abacoLarge = [{"id":"3","path":"assets/abaco/abaco-03-32x18.webp","title":"Sandbar in Blue","alt":"A curve of pale sand between shallow turquoise water and a dark blue channel.","ppi":120},{"id":"12","path":"assets/abaco/abaco-12-32x18.webp","title":"Fairway by the Sea","alt":"The fairways of a coastal golf course follow a white beach beside turquoise water.","ppi":120},{"id":"2","path":"assets/abaco/abaco-02-32x18.webp","title":"First Break","alt":"A narrow line of surf breaks along a white sand beach backed by green trees.","ppi":120},{"id":"4","path":"assets/abaco/abaco-04-32x18.webp","title":"Hope Town at Anchor","alt":"Sailboats at anchor in Hope Town Harbour below the red and white striped lighthouse.","ppi":116},{"id":"22W","path":"assets/abaco/abaco-22W-32x18.webp","title":"White Ribbon","alt":"A narrow white sandbar between light turquoise shallows and deep blue water.","ppi":120},{"id": "14", "title": "Driftwood", "alt": "Driftwood"}, {"id": "29", "title": "The Long Dock", "alt": "The Long Dock"}];
const isWide=s=>s.k==='abaco'&&s.size==='32';
const pricedPhotos=['3','12','2','4','22','14','29'];
const originalId=sku=>pricedPhotos.find(id=>C.photos[id].wide.sku===sku);
function artwork(s,id){
 const p=data(s.k)[id];
 if(!isWide(s))return p;
 return {...p,img:p.wide.image,title:p.title+(id==='22'?' · Full view':'')};
}
function wideLabel(id){
 const p=C.photos[id].wide;
 return '32 × '+p.height+'″ · '+(p.sku?'$429':'Preview only')
}
function turns(i,s){
 if(pick(s.k,s.size).length<2)return '';
 return '<span class="turns">'+[-1,1].map(d=>btn('turn:'+i+':'+d,d<0?'‹':'›','step','aria-label="'+(d<0?'Previous':'Next')+' artwork for print '+(i+1)+'"')).join('')+'</span>'
}
function turnPrint(i,d){
 const s=clone(trial||wall[page]);const ids=pick(s.k,s.size);
 let n=ids.indexOf(s.ids[i]);
 for(let step=1;step<ids.length;step++){
  let alt=ids[(n+step*d+ids.length)%ids.length];
  if(!s.ids.includes(alt)){s.ids[i]=alt;update(s);return}
 }
 if(s.ids.length===2){[s.ids[0],s.ids[1]]=[s.ids[1],s.ids[0]];update(s)}
}
function single32(id){
 if(page!=='abaco'||!coast.includes(id))return;
 const base=trial||wall.abaco;
 trial={...clone(base),ids:[id],size:'32',layout:'row'};builder()
}
function wideNote(s){
 let text='';
 if(s.ids.includes('22'))text+='<b>White Ribbon</b> uses the full 16:9 view at this width. Smaller sizes use the panorama. ';
 if(s.ids.includes('18'))text+='<b>Palm Shadows</b> stays panoramic at 32 × 16″. ';
 return `<div class="wide-options-inline"><div class="split"><b>7 priced photos at 32″</b>${btn('all32','Preview five','link')}</div>
 <div class="wide-row">${pricedPhotos.map(id=>btn('widePick:'+id,img(C.photos[id].wide.image,'')+'<span>'+C.photos[id].title+'</span>','choose-frame','aria-label="Choose a position for '+C.photos[id].title+'" aria-pressed="'+s.ids.includes(id)+'"')).join('')}</div>
 ${text?'<p class="note32">'+text+'</p>':''}</div>`
}
function labelSize(z){const g=C.guide[z];return g.width+' × '+g.height}
function inches(h){const bits=['','⅛','¼','⅜','½','⅝','¾','⅞'];return String(Math.floor(h))+(bits[Math.round(h%1*8)]||'')}
function panelImage(s,id,p){
 if(s.k!=='abaco')return img(p.img,p.title);
 const q=shop.spec(s,id),[w,h,l,t]=q.cssPct||[100,100,0,0];
 return '<img class="actual" draggable="false" style="position:absolute;max-width:none;max-height:none;object-fit:fill;width:'+w+'%;height:'+h+'%;left:'+l+'%;top:'+t+'%" src="'+p.img+'" alt="'+esc(p.title)+'">'
}
function sizeInfo(s){
 if(s.k!=='abaco')return '';
 const photos=s.ids.map(id=>shop.spec(s,id)),pending=photos.some(q=>q.study),n=s.ids.length;
 const cropped=s.ids.filter(id=>C.photos[id].options[s.size]?.lossPercent>0);
 const total=cropped.length, label=total?(s.uncut?'Full frame · preview':total===1?'One photo is trimmed':total+' photos are trimmed'):pending?'Full frame · preview':'Full frame';
 const details=s.ids.map((id,i)=>{
 const p=C.photos[id],q=photos[i],trim=p.options[s.size]?.lossPercent||0;
 return '<li><b>'+esc(p.title)+'</b> · '+q.size[0]+' × '+inches(q.size[1])+'″ · '+(q.study?'Preview only':q.frame+' mount')+(trim&&!s.uncut?' · '+trim.toFixed(2)+'% trim':'')+'</li>'}).join('');
 const note='';
 return '<section class="size-note"><strong>'+label+'</strong>'+(total?btn('uncut',s.uncut?'See proposed trim':'See full frame','link'):'')+'<ul>'+details+'</ul>'+(note?'<p>'+note+'</p>':'')+'</section>'
}

function assembly(s,ab,repeat,amountText,estimated,save){
 const hold=ab&&shop.estimated(s);
 if(trial)return (lastTry?'<div class="changed">Temporary photo swaps. '+btn('returnTry','Restore my photos','link')+'</div>':'')+'<div class="actRow">'+btn('back','Back','link')+btn('compare','Compare walls','outline')+btn('keep',hold?'Keep preview':'Keep changes','primary')+'</div>';
 if(hold||repeat)return '';
 return '<div class="actRow">'+btn('addwall',editing>=0?'Update preview cart':'Add to preview cart','primary wide')+'</div>'
}
function summaryArea(s,ab,repeat,amt,estimated,save){
 const q=ab?shop.setPrice(s):null;
 if(ab&&!q){
   const bad=s.ids.filter(id=>shop.spec(s,id).study);
   const width=Object.keys(C.rates).filter(z=>Number(z)<Number(s.size)&&shop.setPrice(resize(s,z,s.ids.length))).pop();
   const why=s.ids.length>4?'Prices cover one to four different photos.':s.uncut&&s.ids.some(id=>C.photos[id].options[s.size]?.lossPercent)?'The untrimmed view is for scale.':new Intl.ListFormat('en').format(bad.map(id=>C.photos[id].title))+(bad.length>1?' have':' has')+' no price at '+s.size+'″.';
   const fix=s.ids.length>4?btn('number:4','Try four prints','outline'):s.uncut&&s.ids.some(id=>C.photos[id].options[s.size]?.lossPercent)?btn('uncut','See trim','outline'):(width?btn('try:'+width,'Try '+width+'″ with these photos','outline'):'')+(bad.length?btn('select:'+s.ids.indexOf(bad[0]),bad.length===1?'Swap photo':'Swap one','link'):'')+(bad.length>1&&isWide(s)?btn('match32','Preview '+s.ids.length+' priced photos at 32″','link'):'');
   return '<div class="set-hold" role="status"><strong>Preview only</strong> · '+why+'<div class="fix">'+fix+'</div></div>'
 }
 if(repeat){
 const previous=items.filter((l,i)=>l.k==='ocean'&&i!==editing).flatMap(l=>l.ids);
 const index=s.ids.findIndex((id,i)=>previous.includes(id)||s.ids.indexOf(id)<i);
 return '<div class="set-hold" role="status"><b>Repeated design</b> · '+(previous.includes(s.ids[index])?'This design is already in your cart. ':'')+'Choose a different design for the pair offer. '+btn('select:'+Math.max(index,0),'Change print','link')+'</div>'
 }
 const desc=ab?(s.ids.length===1?'1 photo':s.ids.length+' photos')+' · '+s.size+'″ wide'+(s.ids.length>1?' each':''):s.ids.length+(s.ids.length===1?' print':' prints')+' · '+labelSize(s.size)+'″';
 const offer=save?'Save '+usd(save)+(ab?' vs. singles.':' on the second print.'):'';
 const shipping=estimated?'Shipping estimate needed.':ab?(isWide(s)?'Frame':'Box')+' mount included.':'Full frame · White Gloss metal.';
 return '<div class="set-break" role="status"><span>'+desc+'</span><b>'+amt+'</b><small>'+offer+' '+shipping+'</small></div>'
}
function compare32(){
 const next=trial||wall[page];
 const prev=trial?wall[page]:undo[page].length?undo[page].at(-1):resize(next,'16');
 const render=(s,t)=>`<div><h3>${t}</h3>${scene(s,'detail')}<p>${pieces(s)}</p><b>${wallLabel(s)} overall</b>${s.ids.length>1?' · '+s.gap+'″ gaps':''}</div>`;
 showDrawer('Compare walls','<div class="compare-grid">'+render(prev,trial?'Your current wall':'Previous size')+render(next,trial?'Preview':'Current wall')+'</div><p>Each view uses its own room reference. If the art extends beyond the room, both zoom out together.</p>'+btn('close','Back to planner','outline'),'lightbox');
}
function tierRow(s){
 return '<div class="set-caption"><b>Number of prints</b><small>Set price before tax</small></div><div role="group" aria-label="Set price by quantity" class="set-options">'+[1,2,3,4].map(n=>{
  const test=resize(s,s.size,n,redoIDs.abaco), tier=shop.setPrice(test);
  return toggle('number',n,'<span>'+n+(n===1?' print':' prints')+'</span><strong>'+(tier?usd(tier.total):'Preview')+'</strong>',s.ids.length===n)
 }).join('')+'</div>'
}
function freight(s){
 return 'Standard delivery for one set has been checked in Florida, California and New York. Other contiguous states show a proposed price. Separate sets and other destinations need an estimate.'
}
function builder(){
 const s=trial||wall[page],ab=page==='abaco',n=s.ids.length,m=metric(s),wide=isWide(s),{fac,ref,over,available}=geometry(s),mine=s.room==='mine'&&ownRoom;

 const estimated=ab&&(state&&!shop.lower48(state)||items.some((l,i)=>i!==editing&&(l.k==='abaco'||l.k==='enhanced'||(wide&&l.k==='ocean'))));
 const {base,save}=price(s);
 const widths=ab?Object.keys(C.rates):Object.keys(C.prices);
 const sizes=widths.map(sz=>toggle('try',sz,ab?sz+'″':labelSize(sz),sz===s.size)).join('');
 const panel=s.ids.map((id,i)=>'<div class="slot-wrap">'+btn('select:'+i,img(artwork(s,id).img)+`<span>${i+1}. ${artwork(s,id).title}</span>`,'thumb',`aria-label="Swap ${artwork(s,id).title}"`)+turns(i,s)+'</div>').join('');
 const amount=ab?tierRow(s):'<div class="opts amount">'+[1,2].map(i=>toggle('number',i,i===1?'1 print':'2 prints',i===n)).join('')+'</div>';
 const repeat=!ab&&shop.repeatedArt([...items.filter((_,i)=>i!==editing),s]);
 const amountText=base===null||repeat?'Estimate needed':usd(base-save);
 const actions=assembly(s,ab,repeat,amountText,estimated,save),totals=summaryArea(s,ab,repeat,amountText,estimated,save);
 const gap=s.gap;
 main.innerHTML=`<div class="titleRow split"><h1>Build your set</h1><div>${trial?btn('back','Cancel','outline')+btn('keep','Keep','primary'):(editing>=0?btn('cancelEdit','Cancel edit','link'):'')+btn('undo','Undo','link',!undo[page].length?'disabled':'')+(editing<0?btn('save','Save wall','outline'):'')}</div></div>
 <div class="collections" role="group" aria-label="Metal print collection">${toggle('collection','abaco','Abaco <span>· 19 photos</span>',ab)}${toggle('collection','ocean','Ocean Art <span>· 17 AI designs</span>',!ab)}</div>
 <div class="workspace">
 <div class="visual">
  <div class="canvas">${scene(s)}</div>
  <div class="caption split"><span><b>${wallLabel(s)}</b> overall${n>1?' · '+s.gap+'″ gaps':''}</span><span class="ref-controls">${ref} ${btn('expand','⤢','expand','aria-label="Enlarge wall"')}</span></div>
  ${over?`<p class="scale-note">${fac<.999?'Room and prints shown at a wider scale. ':''}Allow ${m.W}″ × ${inches(m.H)}″ of clear wall. ${n>=3&&s.layout!=='grid'&&m.W>available?btn('layout:grid','Try a grid','link'):btn('advanced','Adjust placement','link')}</p>`:''}
  ${ab&&carriedWall?'<p class="fine">We brought in your saved set. Your original stays on this device.</p>':''}
 <div class="rooms"><select id="scene"  aria-label="Choose a room">${Object.entries(rooms).map(([id,v])=>`<option value="${id}" ${s.room===id?'selected':''}>${v}</option>`).join('')}${ownRoom?'<option value="mine" '+(mine?'selected':'')+'>My room</option>':''}</select>
 ${btn('own','Use my room','link')}${btn('advanced','Arrange '+(advanced?'−':'+'),'text','aria-expanded="'+advanced+'"')}</div>
 ${mine?`<div class="rooms"><label>Width in photo <input id="scale" type="number" min="20" max="900" value="${mine.width}"> in</label>${btn('forget','Remove photo','link')}</div><small>Enter the real width from edge to edge. This image stays on your device for this visit.</small>`:''}
 ${advanced?`<div class="tools"><div class="opts">${[['row','Row'],['stack','Stack'],['grid','Grid']].map(([k,v])=>toggle('layout',k,v,s.layout===k,n<2||k==='grid'&&n<3?'disabled':'')).join('')}</div><div class="split">Gap ${gap}″ <input type="range" id="gap" aria-label="Gap in inches" min="0" max="12" step=".5" value="${gap}" ${n<2?'disabled':''}></div>
 <div class="moves">${['←','↑','↓','→','Center'].map((a,i)=>btn('move:'+i,a,'outline','aria-label="'+['Move left','Move up','Move down','Move right','Center art'][i]+'"')).join('')}</div>
 <small>Drag the group to position it. Tap a print to swap it.</small>${btn('reset','Restore starting set','link')}</div>`:''}
  <p class="moveTip">Drag to move the group. Tap a print to swap it.</p>
 </div>
 <div class="config">
  <div class="split sizeLabel"><b>${ab?'Width per print':'Size per print'}</b><small>${ab?'Height varies by photo':'Width × height in inches'}</small></div>
  <div class="opts ${ab?'five':'four'}">${sizes}</div>
 ${ab&&shop.estimated(s)?totals+amount:amount+totals}

 <p class="hint">${ab?(wide?'7 photos have a price at 32″. You can preview all 19.':'Try another width without losing your photos.'):repeat?'The pair offer requires two different designs.':'Get 20% off the second design in a same-size pair.'}</p>
 <div class="split slotHead"><b>${ab?'Your photographs':'Your illustrations'}</b>${btn('select:0','Browse all '+(ab?'19':'17'),'link')}</div>
 <div class="thumbs">${panel}</div>
 ${sizeInfo(s)}
 ${actions}
 <p class="hint">${ab?freight(s):'AI-generated illustrations. Choose a state in the preview cart for shipping.'}</p>
 ${wide?wideNote(s):""}
 <details><summary>Print detail and viewing distance</summary>${quality(s)}</details>
 </div></div>
  <div class="sectionTitle split"><h2>${ab?'Abaco photographs':'Ocean Art'}</h2><small>${ab?'19 aerial photographs':'17 AI-generated illustrations'}</small></div>
 <div class="gallery">${(ab?coast:ocean).map(id=>libraryTile(s,id)).join('')}</div>`;
}
function libraryTile(s,id){
 const p=artwork(s,id),ok=pick(s.k,s.size).includes(id);
 return btn('detail:'+id,img(p.img,p.alt||p.title)+`<strong>${p.title}</strong><small>${p.subject||p.series} · ${isWide(s)?wideLabel(id):s.k==='ocean'?'View print':shop.spec(s,id).study?'Preview only':shop.spec(s,id).size.join(' × ')+'″'}</small>`,'art')
}
function library(i){
 const s=trial||wall[page];slot=i;const ids=pick(page,s.size);
 showDrawer('Change a print',`<small>Replace position</small><div class="opts">${s.ids.map((id,j)=>toggle('select',j,(j+1)+'',j===i)).join('')}</div><p>${pieces(s)}</p>${ids.length<19&&page==='abaco'?'<p>Other photos can be previewed at 16″. Use Back to restore this view.</p>':''}<div class="gallery">${(page==='abaco'?coast:ocean).map(id=>{let p=artwork(s,id);return btn('replace:'+id,img(p.img,p.alt||p.title)+`<strong>${p.title}</strong><small>${!ids.includes(id)?'Preview at 16″':s.ids[i]===id?'Selected':s.ids.includes(id)?'Swap positions':s.k==='abaco'&&shop.spec(s,id).study?'Preview only':'Choose'}</small>`,'art')}).join('')}</div>`,'library')
}
function detail(id){
 let s=trial||wall[page],p=artwork(s,id),ok=pick(page,s.size).includes(id);
 showDrawer(p.title,`${img(p.img,p.alt||p.title,'full')}<p>${isWide(s)?wideLabel(id):p.text||p.series+' · '+p.sizes.join('″, ')+'″ wide'}</p>
  ${s.k==='ocean'?'<p>Full image · Width × height in inches</p><div class="detailSizes">'+Object.keys(C.prices).map(z=>btn('printsize:'+id+':'+z,labelSize(z)+' · $'+C.prices[z],'outline')).join('')+'</div>':''}
 <p>${ok?'Choose a position on your wall.':'Try this photo at 16″ and keep your current wall available.'}</p>
 <div class="rows">${s.ids.map((v,i)=>btn('put:'+i+':'+id,(i+1)+' · '+data(page)[v].title+' '+arrow,'outline split')).join('')}</div>
 ${s.ids.length<(s.k==='abaco'?(isWide(s)?5:4):2)&&ok&&(!s.ids.includes(id)||s.k==='ocean')?btn('more:'+id,s.k==='ocean'&&s.ids.includes(id)?'Add a copy · estimate needed':'Add to wall','primary'):''}
 ${btn('solo:'+id,'Try on its own','outline')}`,'guide')
}
function update(s,{record=true}={}){
 if(!shop.planOK(s))return;
 if(trial)trial=s;
 else{if(record)undo[page]=[...undo[page].slice(-24),clone(wall[page])];wall[page]=s}
 builder()
}
function keep(){lastTry=null;let s=trial;trial=null;if(s)update(s)}
function changeSize(sz){lastTry=null;
 const orig=wall[page],base=clone(trial||orig);
 if(sz===orig.size&&base.ids.join()===orig.ids.join()){trial=null;builder();return}
 trial=resize(base,sz,base.ids.length,redoIDs[page]);builder();
 main.querySelector('[data-act="try:'+sz+'"]')?.focus({preventScroll:true})
}
function swap(id,solo=false){
 let s=clone(trial||wall[page]);
 if(!pick(page,s.size).includes(id))s=resize(s,'16');
 const j=s.ids.indexOf(id);
 if(solo)s.ids=[id];
 else{slot=Math.min(slot,s.ids.length-1);if(j>=0)s.ids[j]=s.ids[slot];s.ids[slot]=id}
 if(s.ids.length<3&&s.layout==='grid')s.layout='row';
 close();if(s.size!==wall[page].size||solo)trial=s;
 update(s);window.scrollTo(0,0)
}
function changeN(n){
 const s=trial||wall[page];
 redoIDs[page]=[...new Set([...s.ids,...redoIDs[page]])];
 update(resize(s,s.size,n,redoIDs[page]))
}
let cartUndo=null;
function rememberCart(label){
 cartUndo={items:clone(items),wall:clone(editing>=0&&beforeEdit?beforeEdit:wall.abaco),label};
}
function restoreCart(){
 if(!cartUndo||editing>=0)return;
 items=cartUndo.items;wall.abaco=cartUndo.wall;cartUndo=null;trial=null;undo.abaco=[];persist();
 if(wall[page])builder();cart();
}
function add(line){
 if(!valid(line))return;
 if(line.k==='abaco')rememberCart(editing>=0?'Wall updated':'Wall added');else cartUndo=null;
 if(editing>=0){items[editing]=clone(line);editing=-1;beforeEdit=null}
 else{
 const old=items.find(l=>l.k==='shirts'&&l.id===line.id&&l.size===line.size);
 if(old&&old.n<99)old.n++;else items.push(clone(line))
 }
 persist();if(wall[page])builder();cart()
}
function persist(){write('cart',items.map(shop.clean));badge()}
function cart(focus='',y=0){
 const undoBar=cartUndo?'<div class="cart-undo">'+cartUndo.label+btn('undoCart','Undo','link')+'</div>':'';
 let q=quote(items,state),count=$('#count').textContent;
 const row=(a,b,c='')=>`<div class="split ${c}"><span>${a}</span><b>${b}</b></div>`;
 const groups=q.groups.map(g=>{
 let lines=items.map((l,i)=>{
 if(l.k!==g.k)return '';
 if(l.k==='enhanced'){
  const work=abacoLarge.find(p=>enhancedIds[p.id]===l.ids[0]);
  return '<div class="line"><div class="mini">'+img(C.photos[originalId(l.ids[0])].wide.image,work?.alt||C.photos[originalId(l.ids[0])].title)+'</div><div><div class="split"><b>'+esc(work?.title||C.photos[originalId(l.ids[0])].title)+'</b><b class="linePrice">'+usd(price(l).base)+'</b></div><small>32 × 18″ · White Gloss · Frame mount included</small><div class="lineTools">'+btn('edit:'+i,'Edit print','link')+btn('remove:'+i,'Remove','link','aria-label="Remove '+esc(work?.title||C.photos[originalId(l.ids[0])].title)+'"')+'</div></div></div>';
 }
 let tee=l.k==='shirts',t=C.shirts[l.id],title=tee?t.name:pieces(l);
 return `<div class="line"><div class="mini ${tee?'tee':''}">${tee?img(t.back,t.name):l.ids.map(id=>img(artwork(l,id).img)).join('')}</div>
 <div><div class="split"><b>${title}</b><b class="linePrice">${price(l).save&&g.off?'<s>'+usd(price(l).base)+'</s> '+usd(price(l).base-price(l).save):usd(price(l).base)}</b></div><small>${tee?t.color:l.ids.length+' × '+(l.k==='abaco'?l.size+'″ wide · '+(isWide(l)?'Frame':'Box')+' mount':labelSize(l.size)+'″')+' · '+wallLabel(l)+' overall'}</small>
 <div class="lineTools">${tee?`<select data-ts="${i}" aria-label="Size for ${title}">${t.sizes.map(v=>`<option ${v===l.size?'selected':''}>${v}</option>`).join('')}</select>
 <div class="qty">${btn('minus:'+i,'−','',`aria-label="Fewer ${title}" ${l.n===1?'disabled':''}`)}${l.n}${btn('plus:'+i,'+','',`aria-label="More ${title}" ${l.n>=99?'disabled':''}`)}</div>`:btn('edit:'+i,'Edit wall','link')}${btn('remove:'+i,'Remove','link')}</div></div></div>`
 }).join('');
 return `<section class="shipment"><div class="overline">${g.k==='enhanced'?'Abaco at Home · 32 × 18″':labels[g.k]}</div>${lines}${g.off?row(g.k==='ocean'?'20% off second print':'Set savings','−'+usd(g.off),'good'):''}${row('Standard shipping',g.post===null?(g.reason==='Choose a delivery state.'?'Select state':'Estimate needed'):g.post===0?(g.k==='shirts'?'Free':'Included'):usd(g.post))}${g.reason&&g.reason!=='Choose a delivery state.'?'<p class="warn">'+g.reason+(/Mixed sizes/.test(g.reason)?' Edit a wall to match sizes, or remove extra prints.':/combined freight/.test(g.reason)?' Keep one print collection to see its shipping price.':/destination|contiguous/.test(g.reason)?' Check your delivery state. No shipping charge is assumed.':'')+(g.k==='abaco'&&items.filter(l=>l.k==='abaco').length>1?' Use Edit wall to group photos at one width, then remove the extra set.':'')+'</p>':''}${g.k==='shirts'&&g.n===1?go('shirts','Add a tee for free U.S. shirt shipping '+arrow,'text upsell'):''}</section>`
 }).join('');
 showDrawer('Preview cart ('+count+')','<p class="cartIntro">Orders are closed. Your selections stay on this device.</p>'+undoBar+(items.length?`<label class="split dest">Deliver to<select id="dest">${Object.entries(C.states).map(([id,v])=>`<option value="${id}" ${state===id?'selected':''}>${v}</option>`).join('')}</select></label>
 ${q.groups.length>1?'<p class="fine">These collections ship separately.</p>':''}${groups}
 <div class="bill" role="status">${row('Before discounts',usd(q.base))}${q.save?row('Total savings','−'+usd(q.save),'good'):''}${row('Shipping',q.shipping===null?(!state?'Select state':'Estimate needed'):usd(q.shipping))}${row('Total before tax',q.groups.some(g=>g.reason&&g.reason!=='Choose a delivery state.')?'Estimate needed':!state?'Select a state':usd(q.total),'sum')}</div>
 <p class="fine">${items.some(l=>l.k==='abaco')?'Proposed set pricing. ':''}Orders are closed. Taxes are excluded.</p>${btn('close','Continue shopping','primary wide')}`:`<p>Your preview cart is empty.</p>${go('home','Explore the shop','primary')}`),'cart');
 const el=focus&&dlg.querySelector(focus);if(el)el.focus({preventScroll:true});dlg.scrollTop=y
}
let drag=null,swipe=null,consume=false;
function handle(a,b,c,el){
 let i=+b,s=trial||wall[page];
 switch(a){
  case 'collection':if(page===b)return;if(editing>=0)return msg('Update or cancel your cart edit first.');if(trial)return msg('Choose Keep or Back before switching collections.');return openPage(b);
  case 'undoCart':return restoreCart();
  case 'widePick':return detail(b);
  case 'choose32':return single32(b);
  case 'turn':return turnPrint(i,+c);
  case 'compare':return compare32();
  case 'apply':return keep();
  case 'match32':{
  if(!isWide(s)||s.ids.length>4)return;
  const pool=pricedPhotos.filter(id=>!s.ids.includes(id));
  const changed=s.ids.map(id=>shop.spec(s,id).study?pool.shift():id);
  const proposal={...clone(s),ids:changed,uncut:false};
  if(!shop.setPrice(proposal))return;
  lastTry=clone(s);trial=proposal;builder();return;
 }
 case 'returnTry':if(lastTry){trial=lastTry;lastTry=null;builder()}return;
 case 'all32':trial={...s,size:'32',ids:pricedPhotos.slice(0,5),layout:'grid',dx:0,dy:0};return builder();
  case 'restore32':trial=null;return builder();








 case 'cart':if(editing>=0)return msg('Update the wall or cancel your edit to return to the cart.');return cart();
 case 'menu':$('#menu').setAttribute('aria-expanded',nav.classList.toggle('shown'));return;
 case 'close':return close();
 case 'flip':case 'side':side[b]=c||(side[b]==='front'?'back':'front');$('#'+b).innerHTML=shirt(b);if(document.activeElement===document.body)$('#'+b+' [data-act="'+el.dataset.act+'"]').focus({preventScroll:true});return;
 case 'guide':return guide(b);
 case 'addtee':if(!sizes[b]){let target=$('#'+b+' select');target.focus();target.setCustomValidity('Choose your shirt size.');target.reportValidity();return}return add({k:'shirts',id:b,n:1,size:sizes[b]});
 case 'uncut':trial={...clone(s),uncut:!s.uncut};return builder();
 case 'try':return changeSize(b);
 case 'keep':return keep();
 case 'back':lastTry=null;trial=null;return builder();
 case 'number':return changeN(i);
 case 'select':if(el.closest('.lightbox'))return;return library(i);
 case 'printsize':close();trial=resize({...s,ids:[b]},c,1);builder();window.scrollTo(0,0);return;
 case 'detail':return detail(b);
 case 'replace':return swap(b);
 case 'solo':return swap(b,true);
 case 'more':close();update({...s,ids:[...s.ids,b]});window.scrollTo(0,0);return;
 case 'put':slot=i;return swap(c);
 case 'featured':openPage('ocean');if(wall.ocean.ids[0]!==b)swap(b,true);return;
 case 'undo':if(trial)trial=null;else if(undo[page].length)wall[page]=undo[page].pop();return builder();
 case 'save':if(write(page,shop.savePlan(wall[page]))){if(page==='abaco')carriedWall=false;msg(s.room==='mine'?'Wall saved without your private room photo.':'Wall saved on this device.')}return;
 case 'addwall':if(trial||shop.estimated(s)||(s.k==='ocean'&&shop.repeatedArt([...items.filter((_,j)=>j!==editing),s])))return;return add(wall[page]);
 case 'advanced':advanced=!advanced;return builder();
 case 'layout':return update({...s,layout:b,dx:0,dy:0});
 case 'reset':trial=null;return update(fresh(page));
 case 'move':return update({...s,dx:i===4?0:Math.max(-1,Math.min(1,s.dx+[-.02,0,0,.02][i])),dy:i===4?0:Math.max(-1,Math.min(1,s.dy+[0,-.02,.02,0][i]))});
 case 'expand':return showDrawer(pieces(s),scene(s,'detail')+`<p>${wallLabel(s)} · ${geometry(s).fac<.999?'Scaled down to fit':'Estimated placement'}</p>`,'lightbox');
 case 'own':return $('#file').click();
 case 'forget':forgetRoom();return builder();
 case 'remove':case 'plus':case 'minus':{
 let y=dlg.scrollTop;
 if(a==='remove'){rememberCart(items[i]?.k==='shirts'?'Tee removed':'Print selection removed');items.splice(i,1)}else{cartUndo=null;items[i].n+=a==='plus'?1:-1}
 persist();if(wall[page])builder();return cart('[data-act="'+a+':'+i+'"]',y)}
  case 'edit':{const l=items[i];if(!l||!['abaco','ocean','enhanced'].includes(l.k))return;
   const mainKey=l.k==='enhanced'?'abaco':l.k; openPage(mainKey);editing=i;beforeEdit=clone(wall[page]);undo[page]=[];
   wall[page]=l.k==='enhanced'?{...beforeEdit,size:'32',ids:[originalId(l.ids[0])],layout:'row'}:clone(l);return builder()}
 case 'cancelEdit':wall[page]=beforeEdit;undo[page]=[];editing=-1;beforeEdit=null;trial=null;builder();return cart()
 }
}
function forgetRoom(){
 if(ownRoom)URL.revokeObjectURL(ownRoom.url);ownRoom=null;
 for(let l of [...Object.values(wall),...items,...Object.values(undo).flat(),beforeEdit,trial])if(l?.room==='mine'){l.room='living';l.dx=l.dy=0}
}
document.addEventListener('click',e=>{
 if(consume&&e.detail>0&&e.target.closest('.swap,.panel')){consume=false;e.preventDefault();return}
 if(e.target===dlg){let b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)close();return}
 const t=e.target.closest('button,a[data-nav]');if(!t||t.disabled)return;
 if(t.dataset.nav){if(e.metaKey||e.ctrlKey)return;e.preventDefault();if(editing>=0)return msg('Update the wall or cancel your edit first.');if(trial)return msg('Keep or cancel the size change first.');openPage(t.dataset.nav);return}
 if(!t.dataset.act)return;
 const [a,b,c]=t.dataset.act.split(':'),key=t.dataset.act;handle(a,b,c,t);
 if(e.detail===0&&!t.isConnected&&!dlg.open)main.querySelector('[data-act="'+key+'"]')?.focus({preventScroll:true})
});
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
document.addEventListener('keydown',e=>{if(!dlg.open&&e.key==='Escape'){if(trial){trial=null;builder()}else{nav.classList.remove('shown');$('#menu').setAttribute('aria-expanded','false')}}});
document.addEventListener('change',async e=>{
 let el=e.target,k=el.id,v=el.value,s=trial||wall[page];
 if(el.dataset.size){sizes[el.dataset.size]=v;el.closest('article').querySelector('.fitRead').textContent=fitDetail(el.dataset.size);el.setCustomValidity('');return}
 if(el.dataset.ts){let i=el.dataset.ts;cartUndo=null;items[i].size=v;persist();cart('[data-ts="'+i+'"]',dlg.scrollTop);return}
 if(k==='dest'){state=v;write('state',v);if(wall[page])builder();cart('#dest');return}
 if(k==='scene')update({...s,room:v,dx:0,dy:0});
 if(k==='gap')update({...s,gap:+v});
 if(k==='scale'&&ownRoom){if(!el.checkValidity()||!v){el.value=ownRoom.width;return}ownRoom.width=+v;builder()}
 if(k==='file'){
 const f=el.files[0],origin=page;el.value='';if(!f)return;
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>20000000)return msg('Use a JPG, PNG or WebP under 20 MB.');
 let p=new Image(),url=URL.createObjectURL(f);p.src=url;
 try{await p.decode();if(page!==origin||!p.naturalWidth){URL.revokeObjectURL(url);return}
 forgetRoom();ownRoom={url,ratio:p.naturalWidth/p.naturalHeight,width:144};update({...s,room:'mine',dx:0,dy:0});msg('Set the real width shown in your photo.')}
 catch{URL.revokeObjectURL(url);msg('Couldn’t display this image. Try a JPG or PNG.')}
 }
});
document.addEventListener('pointerdown',e=>{
 if(dlg.open||e.button!==0)return;
 const a=e.target.closest('.swap');if(a)swipe={x:e.clientX,y:e.clientY,id:a.closest('article').id};
 const h=e.target.closest('.canvas .hang');
 if(!h)return;
 let s=trial||wall[page],box=h.parentElement.getBoundingClientRect();
 drag={h,s,x:e.clientX,y:e.clientY,box};e.target.setPointerCapture(e.pointerId)
});
document.addEventListener('pointermove',e=>{
 if(!drag)return;
 const {h,s,x,y,box}=drag;if(Math.abs(x-e.clientX)+Math.abs(y-e.clientY)<6&&!drag.next)return;
 const ratio=geometry(s).ratio/1.5;
 const v={...s,dx:Math.max(-1,Math.min(1,s.dx+(e.clientX-x)/box.width)),dy:Math.max(-1,Math.min(1,s.dy+(e.clientY-y)/box.height/ratio))};
 let {left,up}=geometry(v);drag.next=v;h.style.left=100*left/1536+'%';h.style.top=100*up*ratio/1024+'%';
});
document.addEventListener('pointerup',e=>{
 if(swipe&&Math.abs(e.clientX-swipe.x)>50&&Math.abs(e.clientY-swipe.y)<40){handle('flip',swipe.id);consume=true}
 if(drag?.next){update(drag.next);consume=true}
 swipe=drag=null;if(consume)setTimeout(()=>consume=false,180)
});
document.addEventListener('pointercancel',()=>{if(drag)builder();swipe=drag=null});
function route(){
 const k=location.hash.slice(1),art=/^work-([0-9]{2})$/.exec(k);
 if(k==='main'){if(!main.querySelector('.introShop') && !document.body.dataset.page)openPage('home',true);return main.focus()}
  if(k==='enhanced'){openPage('abaco',true);return handle('all32')}
  if(k==='prints'||k==='metal-prints'){openPage('abaco',true);return}
  const large=/^abaco-32-(03|12|02|04|22W|14|29)$/.exec(k);
  if(large){openPage('abaco',true);single32(originalId(large[1]));return}
 if(art&&own(C.art,art[1])){openPage('ocean',true);return detail(art[1])}
 const legacy={mask:'gear',commission:'gear',seller:'gear','fx-mask-title':'gear','collection-note':'ocean'};
 const category=new URLSearchParams(location.search).get('category');
 openPage(own(labels,k)?k:own(legacy,k)?legacy[k]:category==='art'?'ocean':category==='shirts'?'shirts':'home',true)
}
addEventListener('popstate',route);
route();
