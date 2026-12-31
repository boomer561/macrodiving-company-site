"use strict";
const $=q=>document.querySelector(q),main=$('main'),dlg=$('#drawer');
const {own,ocean,coast,pick,fresh,valid,clone,resize,metric,price,quote}=shop;
const labels={home:'Shop',ocean:'Ocean Art',abaco:'Abaco at Home',shirts:'T-shirts',gear:'Dive Essentials'};
const img=(src,alt='',cl='')=>`<img draggable="false" class="${cl}" src="${src}" alt="${esc(alt)}">`,esc=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const usd=c=>c===null?'Estimate needed':'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});
const arrow='<svg width="21" height="21" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 11h17m-7-7 7 7-7 7"/></svg>';
const btn=(a,title,cl='',extra='')=>`<button class="${cl}" data-act="${a}" ${extra}>${title}</button>`;
const toggle=(a,v,t,is,extra='')=>btn(a+':'+v,t,'opt',`aria-pressed="${is}" ${extra}`);
const go=(k,title,cl='')=>`<button data-nav="${k}" class="${cl}">${title}</button>`;
const msg=t=>{let el=$('#notice');el.textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>el.textContent='',3700)};
const keys='md-shop-wall-v1/',read=(k,def=null)=>{try{return JSON.parse(localStorage.getItem(keys+k))??def}catch{return def}};
function write(k,v){try{localStorage.setItem(keys+k,JSON.stringify(v));return true}catch{msg('Storage is off. Changes will last for this visit only.');return false}}
let page='home',memory=read('cart',[]),items=Array.isArray(memory)?memory.map(shop.clean).filter(Boolean):[],state=read('state',''),editing=-1,ownRoom=null;
if(typeof state!=="string"||!own(C.states,state))state='';
const side={},sizes={},data=k=>k==='ocean'?C.art:C.photos,wall={},undo={},redoIDs={abaco:[],ocean:[]};
let trial=null,slot=0,advanced=false,drawerKind='',beforeEdit=null;
let carriedWall=false;
function originalSet(){
 try{
  const a=JSON.parse(localStorage.getItem('md-abaco-preview-v2')??localStorage.getItem('md-abaco-v1'));
  if(!a||typeof a.room!=='string'||!own(C.rooms,a.room)||!Array.isArray(a.ids)||!a.ids.every(Number.isInteger)||!Number.isFinite(a.gap)||a.gap<1||a.gap>4||(a.dir==='grid'&&a.ids.length!==4))return null;
  const l={...fresh('abaco'),ids:a.ids.map(String),layout:a.dir,gap:a.gap,room:a.room,size:Number.isInteger(a.w)?String(a.w):'16'};
  if(!valid(l))l.size='16';
  carriedWall=valid(l);
  return shop.clean(l);
 }catch{return null}
}
for(const k of ['abaco','ocean']){
 const saved=shop.clean(read(k));wall[k]=saved?.k===k?saved:((k==='abaco'&&originalSet())||fresh(k));undo[k]=[];
}
const rooms={living:'Living room',bed:'Bedroom',entry:'Entryway',hall:'Hallway',office:'Office'};
const cal={living:[793,327,1258/104,16,544,1030,'104″ sofa'],bed:[762,271,818/80,15,465,1190,'80″ headboard'],entry:[770,363,792/60,26,591,1200,'60″ console'], hall:[773,334,1200/108,40,815,1200,'108″ wall'],office:[765,377,820/60,30,590,1230,'60″ desk']};
const nav=$('nav');nav.innerHTML=Object.entries(labels).map(([k,v])=>go(k,v)).join('');
function badge(){let n=items.reduce((v,i)=>v+(i.k==='shirts'?i.n:i.ids.length),0);$('#count').textContent=n;$('.bag').setAttribute('aria-label','View cart, '+n+' items')}
function heading(title,sub,tag,tools=''){return `<div class="heading"><div>${tag?'<div class="eyebrow">'+tag+'</div>':''}<h1>${title}</h1></div><div class="intro">${sub}${tools}</div></div>`}
function openPage(k,fromURL=false){
 close();if(!own(labels,k))k='home';
 if(!fromURL&&location.hash!=='#'+k)history.pushState(null,'',location.pathname+'#'+k);
 if(editing>=0&&beforeEdit){wall[page]=beforeEdit;undo[page]=[]}
 page=k;document.body.dataset.page=k;trial=null;advanced=false;editing=-1;beforeEdit=null;slot=0;
 nav.classList.remove('shown');$('#menu').setAttribute('aria-expanded','false');
 for(let b of nav.children)b.setAttribute('aria-current',b.dataset.nav===k?'page':'false');
 document.title=labels[k]+' · Macro Diving';
 if(wall[k])builder();else main.innerHTML=k==='home'?home():k==='gear'?gear():tees();
 window.scrollTo(0,0);main.focus({preventScroll:true});badge()
}
function home(){
 const tile=(k,pic,sub)=>go(k,`<span class="cover ${k}">${pic}</span><span class="tilecopy"><span><strong>${labels[k]}</strong><small>${sub}</small></span>${arrow}</span>`,'tile');
 return heading('The dive shop','Explore the reef in a room, on a tee, or through your own mask.','')+
 `<div class="tiles md-collections">
 ${tile('ocean',img(C.art['14'].img,C.art['14'].alt),'17 metal prints · From $89')}
 ${tile('abaco',scene(wall.abaco,true),'19 aerial photos · From $139')}
 ${tile('shirts',img(C.shirts['MD-01'].back,'Coral Buttons')+img(C.shirts['MD-09'].front,'Prismatic Squid front')+img(C.shirts['MD-12'].back,'Yellow Fish Behind Glass'),'Six reef designs · $35 each')}

 </div><div class="md-duo">
<a href="shop-waterlust.html"><figure><img loading="lazy" src="assets/shop/whale-shark-full-suit.jpg" alt="Whale Shark Warrior full-length sun suit"></figure><span class="md-caption"><span class="md-seller">Waterlust</span><strong>Whale Shark Warrior</strong><span class="md-description">A full-body sun suit for days on the water.</span><small>Photo by Waterlust</small><span class="md-cta">Suit &amp; fit guide →</span></span></a>
<a href="shop-fog-x.html"><figure><img loading="lazy" src="assets/shop/fog-x-small-double-front.jpg" alt="Example mask with Fog-X double-lens film"></figure><span class="md-caption"><span class="md-seller">Fog-X</span><strong>Anti-fog film</strong><span class="md-description">Compare lens shapes to find the right film for your mask.</span><small>Photo by Fog-X</small><span class="md-cta">Find your fit →</span></span></a>
</div><p class="md-note">Waterlust and Fog-X sell directly. We may earn a commission on purchases through their links. Macro Diving orders are closed.</p><div class="sectionTitle split"><h2>From the reef</h2>${go('ocean','All 17 prints '+arrow,'text')}</div>
 <div class="picks">${['13','17','18'].map(id=>btn('featured:'+id,img(C.art[id].img,C.art[id].alt)+`<span class="split"><b>${C.art[id].title}</b><small>View on wall</small></span>`)).join('')}</div>
 <p class="fine">Ocean Art features AI-generated illustrations. Abaco at Home features Gardner’s aerial photography.</p>`
}
function gear(){
 return heading('Dive Essentials','Compare the shape of your mask with the blue outlines below. Fog-X film is transparent.','Mask care')+`<div class="gear">${Object.entries(C.fog).map(([k,p])=>`<figure>${img(p,'Fog-X '+k+' anti-fog film guide')}<figcaption>${k.endsWith('single')?'Single window':'Split lenses'}</figcaption></figure>`).join('')}</div>
 <section class="note"><h2>Fog-X anti-fog film</h2><p>Check your model, lens coating and fit before peeling off the liners. The masks are examples. Only the inserts are included.</p>
 <p>Sold separately by Fog-X. Partner purchases have their own shipping and checkout. Macro Diving may earn a commission from the link.</p><p class="fine">Images by Fog-X.</p><p><a href="shop-fog-x.html">Compare Fog-X film shapes →</a></p></section>`
}
function shirt(id){
 const t=C.shirts[id],f=side[id]==='front',a=f?'front':'back',b=f?'back':'front',sz=sizes[id]||'';
 return `<div class="teeview">
 ${btn('flip:'+id,img(t[a],t[a+'Alt'],'large')+img(t[b],t[b+'Alt'],'small'),'swap','aria-label="Show '+b+' of '+t.name+'"')}
 <div class="switch">${toggle('side',id+':back','Back',!f)}${toggle('side',id+':front','Front',f)}</div></div>
 <div class="product"><div class="split"><h2>${t.name}</h2><b>$35</b></div>
 <p class="color"><i style="background:${t.colorHex}"></i>${t.color} · ${t.garment}</p>
 <div class="buy"><select aria-label="Size for ${t.name}" data-size="${id}"><option value="">Size</option>${t.sizes.map(s=>`<option ${s===sz?'selected':''}>${s}</option>`).join('')}</select>${btn('addtee:'+id,'Add to cart','primary')}</div>
 ${btn('guide:'+id,'Fit, front detail & size chart','link')}</div>`
}
function tees(){return heading('Reef tees','Early bird · $35 each. Standard U.S. shirt shipping is $6.50 for one and free for two or more shipped together.','Six designs')+
 `<div class="tees">${Object.keys(C.shirts).map(k=>`<article id="${k}">${shirt(k)}</article>`).join('')}</div><p class="fine">Sizes shown for comparison. Availability will be checked before orders open.</p>`}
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
 let m=metric(s),fac=Math.min(1,span/(k*m.W),(end-top)/(k*m.H)),z=k*fac,W=m.W*z,H=m.H*z;
 const left=Math.max(0,Math.min(1536-W,x-W/2+s.dx*1536)),up=Math.max(top,Math.min(end-H,y-H/2+s.dy*1024));
 return {m,fac,ref,left,up,x,y,W,H,z,ratio:mine?mine.ratio:1.5}
}
function scene(s,small=false){
 let {m,fac,ref,left,up,W,H,z,ratio}=geometry(s),mine=s.room==='mine'&&ownRoom;
 if(mine&&small===true)return scene({...s,room:'living',dx:0,dy:0},true);
 let rects=m.rects.map((r,i)=>{
 let p=data(s.k)[s.ids[i]],style=`left:${100*r.x/m.W}%;top:${100*r.y/m.H}%;width:${100*r.w/m.W}%;height:${100*r.h/m.H}%`;
 return small?`<span class="panel" style="${style}">${img(p.img,p.title)}</span>`:btn('select:'+i,img(p.img,p.title),'panel',`style="${style}" aria-label="Change print ${i+1}, ${p.title}"`)
 }).join('');
 return `<span class="room" style="aspect-ratio:${ratio}">${img(mine?mine.url:C.rooms[s.room],'','setphoto')}<span class="hang" style="left:${100*left/1536}%;top:${100*up/1024*(ratio/1.5)}%;width:${100*W/1536}%;height:${100*H/1024*(ratio/1.5)}%">${rects}</span></span>`
}
function wallLabel(s){let m=metric(s);return m.W+'″ × '+m.H+'″'}
function pieces(s){return s.ids.map(i=>data(s.k)[i].title).join(' · ')}
function quality(s){
 let m=metric(s);
 return s.k==='ocean'?`<p>AI-generated illustrations on mounted metal. Full 3:2 composition. At this size, allow roughly ${C.guide[s.size].recommendFeet} ft for viewing. Enlarging the file adds pixels without recovering fine detail.</p>`:
 `<p>Gardner’s aerial photographs on white gloss aluminum with box mounts. Original pixels per inch at this width</p>${s.ids.map((id,i)=>`<p>${C.photos[id].title} · ${m.w} × ${m.hs[i]}″ · ${Math.floor(C.photos[id].w/m.w)} PPI</p>`).join('')}<p>For fine detail, try 1½–2½ ft at 180 PPI and above, or step back a little at 150–179 PPI.</p>`
}
const enhancedIds=Object.freeze({"3":"03","12":"12","2":"02","4":"04","22W":"22W"});
const abacoLarge = [{"id":"3","path":"assets/abaco/abaco-03-32x18.webp","title":"Sandbar in Blue","alt":"A curve of pale sand between shallow turquoise water and a dark blue channel.","ppi":120},{"id":"12","path":"assets/abaco/abaco-12-32x18.webp","title":"Fairway by the Sea","alt":"The fairways of a coastal golf course follow a white beach beside turquoise water.","ppi":120},{"id":"2","path":"assets/abaco/abaco-02-32x18.webp","title":"First Break","alt":"A narrow line of surf breaks along a white sand beach backed by green trees.","ppi":120},{"id":"4","path":"assets/abaco/abaco-04-32x18.webp","title":"Hope Town at Anchor","alt":"Sailboats at anchor in Hope Town Harbour below the red and white striped lighthouse.","ppi":116},{"id":"22W","path":"assets/abaco/abaco-22W-32x18.webp","title":"White Ribbon","alt":"A narrow white sandbar between light turquoise shallows and deep blue water.","ppi":120}];
let abacoScene='hall';
function largeView(index='all',view='wall',focus=''){
 const group=['all','pair','trio'].includes(index),list=group?(index==='pair'?abacoLarge.slice(3):index==='trio'?abacoLarge.slice(0,3):abacoLarge):abacoLarge.filter(p=>p.id===index);
 if(!list.length||page!=='abaco'||!['wall','print','living','hall'].includes(view))return;
 if(!focus)abacoScene='hall';
 if(view==='hall'||view==='living')abacoScene=view;
 const title=group?({all:'All five',pair:'New pair',trio:'Original three'})[index]:list[0].title;
 const rows=list.length===5?[list.slice(0,3),list.slice(3)]:[list],ht=rows.length*20-2,span=rows[0].length*34-2;
 const [cx,cy,k,,,,ref]=cal[abacoScene],photo=view==='print'&&!group;
 const wallView='<span class="room" style="aspect-ratio:1.5">'+img(C.rooms[abacoScene],ref,'setphoto')+
 rows.map((row,y)=>row.map((p,x)=>{
 const w=row.length*34-2;
 const style='left:'+100*(cx+(34*x-w/2)*k)/1536+'%;top:'+100*(cy+(20*y-ht/2)*k)/1024+'%;width:'+100*32*k/1536+'%;height:'+100*18*k/1024+'%';
 return btn('large:'+p.id+':print',img(p.path,p.alt),'panel','style="'+style+'" aria-label="View '+esc(p.title)+'"')
 }).join('')).join('')+'</span>';
 const visual=photo?img(list[0].path,list[0].alt,'uncropped'):wallView;
 const figure='<div class="wide-scene">'+visual+'</div><div class="caption split"><b>'+title+'</b> '+(photo?'Full frame':span+'″ × '+ht+'″'+(group?' · 2″ gaps':''))+'</div>';
 const room=photo?btn('large:'+index+':wall','Back to the wall','outline'):['hall','living'].map(r=>btn('large:'+index+':'+r,rooms[r]+' · '+cal[r][6],'opt','aria-pressed="'+(r===abacoScene)+'"')).join('');
 const picks=abacoLarge.map(p=>btn('large:'+p.id,img(p.path,'')+'<span>'+esc(p.title)+'</span>','wide-pick','aria-pressed="'+(p.id===index)+'"')).join('');
 const switcher=[['all','All five'],['trio','Original three'],['pair','New pair']].map(([key,label])=>btn('large:'+key,label,'opt','aria-pressed="'+(index===key)+'"')).join('');
 const pricing='<div class="wide-price"><strong>$429</strong> per print · Frame mount included</div><p>Free standard shipping for one print in the contiguous 48 states. No extra discounts. Orders are closed.</p>';
 const specific=group?(index==='trio'?'All three originals provide 120 PPI.':'Hope Town at Anchor has 116 PPI at this size. The '+(index==='all'?'other four have':'other print has')+' 120 PPI.'):list[0].ppi+' PPI at original resolution.'+(index==='22W'?' This full frame is separate from the panorama.':'');
 const detail='<p class="wide-note">'+specific+' Enhanced to 180 PPI for printing. Enlargement adds pixels without recovering fine detail.</p>';
 const actions=group?'':btn('large:'+index+':'+(photo?'wall':'print'),photo?'See on wall':'View photograph','outline');
 const addOne=group?'':btn('add32:'+index,'Add to cart','primary wide-add','aria-label="Add '+esc(list[0].title)+' to cart, $429"');
 const controls='<div class="wide-options"><div class="overline">Abaco at Home · White Gloss aluminum</div>'+pricing+'<div class="opts wide-sets">'+switcher+'</div><div class="wide-choices">'+picks+'</div>'+detail+'<div class="wide-exit">'+actions+addOne+btn('close','Back to my wall',group?'primary':'outline')+'</div></div>';
 showDrawer('32 × 18″ prints','<div class="wide-grid"><div><div aria-live="polite">'+figure+'</div>'+(photo?'':'<div class="opts wide-rooms">'+room+'</div>')+'</div>'+controls+'</div>','lightbox wide-abaco');
 if(focus){
  const target=dlg.querySelector('.wide-options [data-act="'+focus+'"],.wide-rooms [data-act="'+focus+'"]')||dlg.querySelector('.wide-choices [aria-pressed=true]');
  if(target)target.focus({preventScroll:true})
 }
}
function builder(){
 const s=trial||wall[page],ab=page==='abaco',n=s.ids.length,m=metric(s),{base,save}=price(s),{fac,ref}=geometry(s),mine=s.room==='mine'&&ownRoom;
 const widths=Object.keys(ab?C.rates:C.prices);
 const sizes=widths.map(sz=>toggle('try',sz,ab?sz+'″':sz.replace('x',' × '),sz===s.size)).join('');
 const panel=s.ids.map((id,i)=>btn('select:'+i,img(data(page)[id].img)+`<span>${i+1}. ${data(page)[id].title}</span>`,'thumb',`aria-label="Swap ${data(page)[id].title}"`)).join('');
 const amount=Array.from({length:ab?4:2},(_,i)=>toggle('number',i+1,i+1===1?'1 print':(i+1)+' prints',i+1===n,i+1>pick(page,s.size).length?'disabled':'')).join('');
 const repeat=!ab&&shop.repeatedArt([...items.filter((_,i)=>i!==editing),s]);
 const amountText=repeat?'Estimate needed':usd(base-save);
 const actions=trial?`<div class="trial"><div><b>${amountText} · ${ab?s.size+'″':s.size.replace('x',' × ')+'″'}</b><p>${ab&&s.size!=='16'?'Panoramas only. ':''}${ab&&s.ids.join(',')!==wall[page].ids.join(',')?'Previewing '+s.ids.map(k=>data(page)[k].title).join(' + ')+' instead of '+wall[page].ids.map(k=>data(page)[k].title).join(' + ')+'. ':''}Back restores your wall.</p></div>${btn('back','Back','outline')}${btn('keep','Keep','primary')}</div>`:`<div class="purchase"><div><b>${amountText}</b>${repeat?'<small>Same design twice</small>':save?`<span>Save ${usd(save)}</span>`:'<small>Mount included</small>'}</div>${btn('addwall',editing>=0?'Update cart':'Add to cart','primary')}</div>`;
 const gap=s.gap;
 main.innerHTML=`<div class="titleRow split"><h1>${labels[page]}</h1><div>${editing>=0?btn('cancelEdit','Cancel edit','link'):''}${btn('undo','↶ Undo','link',!trial&&!undo[page].length?'disabled':'')}${btn('save','Save wall','outline',trial?'disabled':'')}</div></div>
 <div class="workspace">
 <div class="visual">
 <div class="canvas">${scene(s)}${btn('expand','⤢','expand','aria-label="Enlarge wall"')}</div>
 <div class="caption split"><span><b>${wallLabel(s)}</b> total</span><span>${fac<.999?'Scaled down to fit':ref}</span></div>
 ${ab&&carriedWall?'<p class="fine">Your earlier set is here. For exact placement or an earlier size, <a href="abaco.html">open the original wall</a>.</p>':''}
 <div class="rooms"><select id="scene"  aria-label="Choose a room">${Object.entries(rooms).map(([id,v])=>`<option value="${id}" ${s.room===id?'selected':''}>${v}</option>`).join('')}${ownRoom?'<option value="mine" '+(mine?'selected':'')+'>My room</option>':''}</select>
 ${btn('own','Use my room','link')}${btn('advanced','Arrange '+(advanced?'−':'+'),'text','aria-expanded="'+advanced+'"')}</div>
 ${mine?`<div class="rooms"><label>Width in photo <input id="scale" type="number" min="20" max="900" value="${mine.width}"> in</label>${btn('forget','Remove photo','link')}</div><small>Enter the real width from edge to edge. This image stays on your device for this visit.</small>`:''}
 ${advanced?`<div class="tools"><div class="opts">${[['row','Row'],['stack','Stack'],['grid','Grid']].map(([k,v])=>toggle('layout',k,v,s.layout===k,n<2||k==='grid'&&n<3?'disabled':'')).join('')}</div><div class="split">Gap ${gap}″ <input type="range" id="gap" aria-label="Gap in inches" min="0" max="12" step=".5" value="${gap}" ${n<2?'disabled':''}></div>
 <div class="moves">${['←','↑','↓','→','Center'].map((a,i)=>btn('move:'+i,a,'outline','aria-label="'+['Move left','Move up','Move down','Move right','Center art'][i]+'"')).join('')}</div>
 <small>Drag the group to position it. Tap a print to swap it.</small>${btn('reset','Restore starting set','link')}</div>`:''}
 <div class="desktopHelp">${fac<.999?'Try another room or layout to see this set at scale. ':''}Drag to move the set or select a print to swap it.</div>
 </div>
 <div class="config">
 <div class="overline">${ab?'The Bahamas · 19 photographs':'Ocean Art · 17 illustrations'}</div><h2>${ab?'Build your set':'On the wall together'}</h2>
 <div class="split"><b>${ab?'Width per print':'Print size in inches'}</b>${!ab?'<small>Height × width</small>':''}</div>
 <div class="opts ${ab?'five':'four'}">${sizes}</div>
 <p class="hint">${ab?'16″ fits all 19 photos. Try one or two panoramas at 18–22″. Only White Ribbon fits at 24″.':repeat?'Copies of the same design need a shipping estimate. Change one design to see the pair price.':'Choose two different designs in the same size for 20% off the second print.'}</p>
 ${ab?btn('large:all','<span><b>32 × 18″ · $429 per print</b><small>See five enhanced photographs on the wall</small></span>'+arrow,'wide-entry','aria-haspopup="dialog"'):''}
 ${trial?actions:''}
 <div class="opts amount">${amount}</div>
 <div class="split slotHead"><b>${ab?'Your photographs':'Your prints'}</b>${btn('select:0','Browse all '+(ab?'19':'17'),'link')}</div>
 <div class="thumbs">${panel}</div>
 ${trial?'':actions}
 <p class="hint">${ab?'Box mounts and standard delivery in the contiguous U.S. included.':'Mounted metal prints. Select your state in the cart for shipping.'}</p>
 <details><summary>Full frame & viewing distance</summary>${quality(s)}</details>
 </div></div>
 <div class="sectionTitle split"><h2>${ab?'Abaco photographs':'Ocean illustrations'}</h2><small>${ab?'Aerial photography':'AI-generated artwork'}</small></div>
 <div class="gallery">${(ab?coast:ocean).map(id=>libraryTile(s,id)).join('')}</div>`;
}
function libraryTile(s,id){
 const p=data(s.k)[id],ok=pick(s.k,s.size).includes(id);
 return btn('detail:'+id,img(p.img,p.alt||p.title)+`<strong>${p.title}</strong><small>${p.subject||p.series} · ${ok?'View print':'Try at 16″'}</small>`,'art')
}
function library(i){
 const s=trial||wall[page];slot=i;const ids=pick(page,s.size);
 showDrawer('Change a print',`<small>Replace position</small><div class="opts">${s.ids.map((id,j)=>toggle('select',j,(j+1)+'',j===i)).join('')}</div><p>${pieces(s)}</p>${ids.length<19&&page==='abaco'?'<p>Other photos can be previewed at 16″. Use Back to restore this view.</p>':''}<div class="gallery">${(page==='abaco'?coast:ocean).map(id=>{let p=data(page)[id];return btn('replace:'+id,img(p.img,p.alt||p.title)+`<strong>${p.title}</strong><small>${!ids.includes(id)?'Preview at 16″':s.ids[i]===id?'Selected':s.ids.includes(id)?'Swap positions':'Choose'}</small>`,'art')}).join('')}</div>`,'library')
}
function detail(id){
 let s=trial||wall[page],p=data(page)[id],ok=pick(page,s.size).includes(id);
 showDrawer(p.title,`${img(p.img,p.alt||p.title,'full')}<p>${p.text||p.series+' · '+p.sizes.join('″, ')+'″ wide'}</p>
  ${s.k==='ocean'?'<p><a href="ocean-art-'+id+'.html">View individual print and sizes →</a></p>':''}
 <p>${ok?'Choose a position on your wall.':'Try this photo at 16″ and keep your current wall available.'}</p>
 <div class="rows">${s.ids.map((v,i)=>btn('put:'+i+':'+id,(i+1)+' · '+data(page)[v].title+' '+arrow,'outline split')).join('')}</div>
 ${s.ids.length<(s.k==='abaco'?C.rates[s.size].length:2)&&ok&&(!s.ids.includes(id)||s.k==='ocean')?btn('more:'+id,s.k==='ocean'&&s.ids.includes(id)?'Add a copy · estimate needed':'Add to wall','primary'):''}
 ${btn('solo:'+id,'Try on its own','outline')}`,'guide')
}
function update(s,{record=true}={}){
 if(!valid(s))return;
 if(trial)trial=s;
 else{if(record)undo[page]=[...undo[page].slice(-24),clone(wall[page])];wall[page]=s}
 builder()
}
function keep(){let s=trial;trial=null;if(s)update(s)}
function changeSize(sz){
 const orig=wall[page],base=clone(orig);
 if(sz===orig.size){trial=null;builder();return}
 trial=resize(base,sz,orig.ids.length,redoIDs[page]);builder();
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
function add(line){
 if(!valid(line))return;
 if(editing>=0){items[editing]=clone(line);editing=-1;beforeEdit=null}
 else{
 const old=items.find(l=>l.k==='shirts'&&l.id===line.id&&l.size===line.size);
 if(old&&old.n<99)old.n++;else items.push(clone(line))
 }
 persist();cart()
}
function persist(){write('cart',items.map(shop.clean));badge()}
function cart(focus='',y=0){
 let q=quote(items,state),count=$('#count').textContent;
 const row=(a,b,c='')=>`<div class="split ${c}"><span>${a}</span><b>${b}</b></div>`;
 const groups=q.groups.map(g=>{
 let lines=items.map((l,i)=>{
 if(l.k!==g.k)return '';
 if(l.k==='enhanced'){
  const work=abacoLarge.find(p=>enhancedIds[p.id]===l.ids[0]);
  return '<div class="line"><div class="mini">'+img(work.path,work.alt)+'</div><div><div class="split"><b>'+esc(work.title)+'</b><b class="linePrice">'+usd(price(l).base)+'</b></div><small>32 × 18″ · White Gloss · Frame mount included</small><div class="lineTools">'+btn('remove:'+i,'Remove','link','aria-label="Remove '+esc(work.title)+'"')+'</div></div></div>';
 }
 let tee=l.k==='shirts',t=C.shirts[l.id],title=tee?t.name:pieces(l);
 return `<div class="line"><div class="mini ${tee?'tee':''}">${tee?img(t.back,t.name):l.ids.map(id=>img(data(l.k)[id].img)).join('')}</div>
 <div><div class="split"><b>${title}</b><b class="linePrice">${price(l).save&&g.off?'<s>'+usd(price(l).base)+'</s> '+usd(price(l).base-price(l).save):usd(price(l).base)}</b></div><small>${tee?t.color:l.ids.length+' × '+(l.k==='abaco'?l.size+'″ wide':l.size.replace('x',' × ')+'″')+' · '+wallLabel(l)+' wall'}</small>
 <div class="lineTools">${tee?`<select data-ts="${i}" aria-label="Size for ${title}">${t.sizes.map(v=>`<option ${v===l.size?'selected':''}>${v}</option>`).join('')}</select>
 <div class="qty">${btn('minus:'+i,'−','',`aria-label="Fewer ${title}" ${l.n===1?'disabled':''}`)}${l.n}${btn('plus:'+i,'+','',`aria-label="More ${title}" ${l.n>=99?'disabled':''}`)}</div>`:btn('edit:'+i,'Edit wall','link')}${btn('remove:'+i,'Remove','link')}</div></div></div>`
 }).join('');
 return `<section class="shipment"><div class="overline">${g.k==='enhanced'?'Abaco at Home · 32 × 18″':labels[g.k]}</div>${lines}${g.off?row(g.k==='ocean'?'20% off second print':'Set savings','−'+usd(g.off),'good'):''}${row('Standard shipping',g.post===null?'Pending':g.post===0?(g.k==='shirts'?'Free':'Included'):usd(g.post))}${g.reason&&(state||g.k==='ocean'&&shop.repeatedArt(items))?'<p class="warn">'+g.reason+'</p>':''}${g.k==='shirts'&&g.n===1?go('shirts','Add a tee for free U.S. shirt shipping '+arrow,'text upsell'):''}</section>`
 }).join('');
 showDrawer('Your cart ('+count+')',items.length?`<label class="split dest">Deliver to<select id="dest">${Object.entries(C.states).map(([id,v])=>`<option value="${id}" ${state===id?'selected':''}>${v}</option>`).join('')}</select></label>
 ${q.groups.length>1?'<p class="fine">These collections ship separately.</p>':''}${groups}
 <div class="bill" role="status">${row('Before discounts',usd(q.base))}${q.save?row('Total savings','−'+usd(q.save),'good'):''}${row('Shipping',q.shipping===null?'Pending':usd(q.shipping))}${row('Total before tax',shop.repeatedArt(items)?'Estimate needed':!state?'Select a state':usd(q.total),'sum')}</div>
 <p class="fine">Orders are closed. Taxes are excluded.</p>${btn('close','Continue shopping','primary wide')}`:`<p>Your cart is empty.</p>${go('home','Explore the shop','primary')}`,'cart');
 const el=focus&&dlg.querySelector(focus);if(el)el.focus({preventScroll:true});dlg.scrollTop=y
}
let drag=null,swipe=null,consume=false;
function handle(a,b,c,el){
 let i=+b,s=trial||wall[page];
 switch(a){
 case 'add32':{
  if(!own(enhancedIds,b))return;
  const line={k:'enhanced',size:'32x18',ids:[enhancedIds[b]]};
  if(!valid(line))return;
  // Adding a separate print must never replace a wall being edited.
  if(editing>=0){wall[page]=beforeEdit;undo[page]=[];editing=-1;beforeEdit=null;trial=null;builder()}
  close();return add(line)
 }
 case 'large':return largeView(b,c,dlg.open?el.dataset.act:'');
 case 'cart':if(editing>=0)return handle('cancelEdit');return cart();
 case 'menu':$('#menu').setAttribute('aria-expanded',nav.classList.toggle('shown'));return;
 case 'close':return close();
 case 'flip':case 'side':side[b]=c||(side[b]==='front'?'back':'front');$('#'+b).innerHTML=shirt(b);return;
 case 'guide':return guide(b);
 case 'addtee':if(!sizes[b]){let target=$('#'+b+' select');target.focus();target.setCustomValidity('Choose your shirt size.');target.reportValidity();return}return add({k:'shirts',id:b,n:1,size:sizes[b]});
 case 'try':return changeSize(b);
 case 'keep':return keep();
 case 'back':trial=null;return builder();
 case 'number':return changeN(i);
 case 'select':if(el.closest('.lightbox'))return;return library(i);
 case 'detail':return detail(b);
 case 'replace':return swap(b);
 case 'solo':return swap(b,true);
 case 'more':close();update({...s,ids:[...s.ids,b]});window.scrollTo(0,0);return;
 case 'put':slot=i;return swap(c);
 case 'featured':openPage('ocean');if(wall.ocean.ids[0]!==b)swap(b,true);return;
 case 'undo':if(trial)trial=null;else if(undo[page].length)wall[page]=undo[page].pop();return builder();
 case 'save':if(write(page,shop.clean(wall[page]))){if(page==='abaco')carriedWall=false;msg(s.room==='mine'?'Wall saved without your private room photo.':'Wall saved on this device.')}return;
 case 'addwall':return add(wall[page]);
 case 'advanced':advanced=!advanced;return builder();
 case 'layout':return update({...s,layout:b,dx:0,dy:0});
 case 'reset':trial=null;return update(fresh(page));
 case 'move':return update({...s,dx:i===4?0:Math.max(-1,Math.min(1,s.dx+[-.02,0,0,.02][i])),dy:i===4?0:Math.max(-1,Math.min(1,s.dy+[0,-.02,.02,0][i]))});
 case 'expand':return showDrawer(pieces(s),scene(s,'detail')+`<p>${wallLabel(s)} · ${geometry(s).fac<.999?'Scaled down to fit':'Estimated placement'}</p>`,'lightbox');
 case 'own':return $('#file').click();
 case 'forget':forgetRoom();return builder();
 case 'remove':case 'plus':case 'minus':{
 let y=dlg.scrollTop;
 if(a==='remove')items.splice(i,1);else items[i].n+=a==='plus'?1:-1;
 persist();return cart('[data-act="'+a+':'+i+'"]',y)}
 case 'edit':{const l=items[i];if(!l||!['abaco','ocean'].includes(l.k))return;openPage(l.k);editing=i;beforeEdit=clone(wall[l.k]);undo[l.k]=[];wall[l.k]=clone(l);return builder()}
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
 const t=e.target.closest('button');if(!t||t.disabled)return;
 if(t.dataset.nav){openPage(t.dataset.nav);return}
 if(!t.dataset.act)return;
 const [a,b,c]=t.dataset.act.split(':'),key=t.dataset.act;handle(a,b,c,t);
 if(e.detail===0&&!t.isConnected&&!dlg.open)main.querySelector('[data-act="'+key+'"]')?.focus({preventScroll:true})
});
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
document.addEventListener('keydown',e=>{if(!dlg.open&&e.key==='Escape'){if(trial){trial=null;builder()}else{nav.classList.remove('shown');$('#menu').setAttribute('aria-expanded','false')}}});
document.addEventListener('change',async e=>{
 let el=e.target,k=el.id,v=el.value,s=trial||wall[page];
 if(el.dataset.size){sizes[el.dataset.size]=v;el.setCustomValidity('');return}
 if(el.dataset.ts){let i=el.dataset.ts;items[i].size=v;persist();cart('[data-ts="'+i+'"]',dlg.scrollTop);return}
 if(k==='dest'){state=v;write('state',v);cart('#dest');return}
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
 if(k==='main')return main.focus();
 if(k==='enhanced'){openPage('abaco',true);return largeView()}
 if(art&&own(C.art,art[1])){openPage('ocean',true);return detail(art[1])}
 const legacy={mask:'gear',commission:'gear',seller:'gear','fx-mask-title':'gear','collection-note':'ocean'};
 const category=new URLSearchParams(location.search).get('category');
 openPage(own(labels,k)?k:own(legacy,k)?legacy[k]:category==='art'?'ocean':category==='shirts'?'shirts':'home',true)
}
addEventListener('popstate',route);
route();
