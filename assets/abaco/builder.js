
'use strict';
const $=k=>document.getElementById(k), all=(q,e=document)=>Array.from(e.querySelectorAll(q));
const m=JSON.parse($('media').textContent),photos=m.photos;
const names={entry:'Entryway',hall:'Hallway',office:'Home office'};
const R={
 entry:{x:770,y:363,k:792/60,top:26,end:591,ref:'60″ console'},
 hall:{x:773,y:334,k:1200/108,top:44,end:812,ref:'108″ wall between doorways'},
 office:{x:765,y:377,k:820/60,top:30,end:590,ref:'60″ desk'}
};
const saved=JSON.parse($('seed').textContent);
const themes=[
 {name:'From reef to shore',room:'entry',dir:'row',ids:[10,3,2],w:16,gap:2},
 {name:'Into the harbour',room:'hall',dir:'stack',ids:[15,4],w:16,gap:2},
 {name:'White Ribbon',room:'office',dir:'row',ids:[22],w:16,gap:2}];
let st,active=0,filter='All',memory=[10,3,2],note='';
function url(key){return m.rooms[key]||photos[key].img}
function thumb(i){return url(i).replace('abaco/','abaco/sm-')}
const inches=v=>String(+v.toFixed(4)).replace(/\.0625$/,'¹⁄₁₆').replace(/\.125$/,'⅛').replace(/\.1875$/,'³⁄₁₆').replace(/\.25$/,'¼').replace(/\.375$/,'⅜').replace(/\.5$/,'½').replace(/\.625$/,'⅝').replace(/\.75$/,'¾').replace(/\.875$/,'⅞').replace(/^0(?=[¼½¾])/,'')+'″';
const dims=(w,h)=>inches(w)+' × '+inches(h);
const dpi=(i,w=st.w)=>photos[i].w/w;
const tier=v=>v>=180?'ex':v>=150?'good':'off';
const tag=v=>v>=180?'Excellent':v>=150?'Good':'Unavailable';
const badge=v=>'<span class="grade '+tier(v)+'">'+Math.floor(v*10)/10+' DPI · '+tag(v)+'</span>';
const height=(i,w=st.w)=>w*photos[i].h/photos[i].w;
const sizeNote=(i,w=st.w)=>dims(w,height(i,w));
const ord=(i,s=st)=>s.pos?'Print '+(i+1):s.ids.length===4?(s.dir==='grid'?['Upper left','Upper right','Lower left','Lower right'][i]:'Print '+(i+1)):s.ids.length===1?'Single':(s.dir==='row'?(s.ids.length===2?['Left','Right']:['Left','Center','Right']):(s.ids.length===2?['Top','Bottom']:['Top','Middle','Bottom']))[i];
const ok=(s,w=s.w)=>s.ids.every(i=>Number.isFinite(dpi(i,w))&&dpi(i,w)>=150);
function layout(s){
 const ws=s.w,hs=s.ids.map(i=>height(i,ws)),gap=s.gap,n=hs.length;
 const w=s.dir==='row'?ws*n+(n-1)*gap:ws,h=s.dir==='row'?Math.max(...hs):hs.reduce((a,b)=>a+b,0)+(n-1)*gap;
 if(s.dir==='grid')return {w:2*ws+gap,h:Math.max(...hs.slice(0,2))+Math.max(...hs.slice(2))+gap,hs};
 return {w,h,hs}
}
function fits(s,r=s.room){
 const room=R[r],g=layout(s);
 return g.h*room.k<=room.end-room.top&&g.w*room.k<=(r==='hall'?1150:1080)
}
function travel(s){
 const r=R[s.room],half=layout(s).h*r.k/2,lo=r.top+half,hi=Math.min(r.end,(s.dir==='row'&&s.ids.length>1&&s.room!=='hall')?463:r.end)-half;
 const mid=Math.min(hi,Math.max(lo,r.y));
 return [Math.ceil((mid-hi)/r.k),Math.floor((mid-lo)/r.k),mid]
}
function scene(root,s,live=false){
 const r=R[s.room],g=layout(s),k=r.k;
 const edges=travel(s),delta=Math.max(edges[0],Math.min(edges[1],s.rise||0));
 const cy=edges[2]-delta*k;
 let y=cy-g.h*k/2;
 root.innerHTML='<img alt="" class="backdrop" src="'+url(s.room)+'">';
 for(let j=0;j<s.ids.length;j++){
 const i=s.ids[j],w=s.w*k,h=g.hs[j]*k;
 let left=s.dir==='row'?r.x-g.w*k/2+j*(s.w+s.gap)*k:r.x-w/2;
 let top=s.dir==='stack'?y:cy-h/2;y+=h+s.gap*k;
 if(s.dir==='grid'){
 let a=Math.max(...g.hs.slice(0,2))*k,c=Math.max(...g.hs.slice(2))*k;
 left=r.x+(j%2?s.gap*k/2:-w-s.gap*k/2);
 top=cy-g.h*k/2+(j<2?(a-h)/2:a+s.gap*k+(c-h)/2)
 }
 if(s.pos){[left,top]=s.pos[j]}
 const el=document.createElement(live?'button':'span');
 el.className='art';el.setAttribute('style','width:'+w/15.36+'%;height:'+h/10.24+'%;top:'+top/10.24+'%;left:'+left/15.36+'%');
 if(live){el.dataset.change=j;el.setAttribute('aria-label','Change '+ord(j,s).toLowerCase()+' print, '+photos[i].title)}
 el.innerHTML='<img src="'+thumb(i)+'" alt="'+(live?photos[i].title:'')+'">';
 root.append(el);
 }
 if(live){
  const shift=(up,label)=>'<button data-rise="'+up+'" '+((up===1&&delta>=edges[1])||(up===-1&&delta<=edges[0])?'disabled':'')+' aria-label="Move all panels '+label.toLowerCase()+' by one inch"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate('+(up===1?0:180)+'deg)"><path d="M4 9l5-5 5 5M9 4v11"/></svg><span class="srlabel">'+label+'</span></button>';
  root.insertAdjacentHTML('beforeend','<div class="hang">'+shift(1,'Up')+shift(-1,'Down')+'<button data-rise="0" '+(delta===0?'disabled':'')+' aria-label="Reset hanging height">Center</button></div>')
 }
 if(live)root.insertAdjacentHTML('beforeend','<button class="float" data-expand><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6"/></svg>Enlarge</button>');
}
function initPresets(){
 all('.presetrow').forEach(container=>themes.forEach((s,i)=>{
 const b=document.createElement('button');b.className='preset';b.dataset.theme=i;
 b.innerHTML='<span class="stage"></span><span><b>'+s.name+'</b><small>'+s.ids.length+(s.ids.length===1?' print':' prints')+' · '+(s.ids.length===1?'Single':s.dir==='row'?'Row':'Stack')+'</small></span>';
 container.append(b);scene(b.querySelector('.stage'),s);
 }))
}
function arrow(which){
 const dir=st.dir==='row'?(which===1?0:180):(which===1?90:-90);
 return '<svg width="14" height="14" style="transform:rotate('+dir+'deg)" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10h16m-6-6 6 6-6 6"/></svg>'
}
function paint(){
 const n=st.ids.length;
 if(n!==4&&st.dir==='grid')st.dir='row';
 const g=layout(st);
 if(!ok(st))throw Error('Quality floor');
 if(!fits(st)){st.pos=null;st.room='hall';note='This set needs more height. We moved the preview to the hallway and kept every print at the same size.'}
 const limits=travel(st);st.rise=Math.max(limits[0],Math.min(limits[1],st.rise||0));
 for(const [key,v] of [['room',st.room],['width',st.w],['dir',st.dir],['count',n]]){
 all('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===String(v))));
 }
 all('[data-width]').forEach(b=>{b.disabled=!ok(st,+b.dataset.width);b.title=b.disabled?'Below 150 source DPI for this set':'Print width in inches'});
 all('[data-room]').forEach(b=>{b.disabled=!fits(st,b.dataset.room);b.title=b.disabled?'The stack is too tall for this wall. Reduce the size or gap.':''});
 document.querySelector('[data-dir=grid]').hidden=n!==4;
 all('[data-width]').forEach(el=>{if(n===4&&+el.dataset.width!==16){el.disabled=true;el.title='Four-print study is available at 16 inches only'}})
 $('placement').style.display=$('gaprow').style.display=n>1?'flex':'none';
 $('gap').value=st.gap;$('value').textContent=inches(st.gap);
 scene($('stage'),st,true);
 $('span').textContent=dims(g.w,g.h);
 $('ref').innerHTML='Approximate scale · '+R[st.room].ref+'<br>'+(n===1?'One full composition':(st.dir==='row'?'Left to right':'Top to bottom')+' · '+inches(st.gap)+' gap'+(n===3?'s':''))+(st.rise?' · '+inches(Math.abs(st.rise))+(st.rise>0?' up':' down'):'');
 extras();
 const low=st.ids.filter(i=>dpi(i,24)<150);
 $('notice').textContent=note;
 $('picks').innerHTML=st.ids.map((i,j)=>{
 const p=photos[i],a=ord(j),word=st.dir==='row'?['left','right']:['up','down'];
 const moves=n===1?'':'<div class="moves">'+[-1,1].map((d,b)=>'<button data-move="'+j+','+d+'" aria-label="Move '+p.title+' '+word[b]+'" '+(j+d<0||j+d>=n?'disabled':'')+'>'+arrow(d)+'</button>').join('')+'</div>';
 return '<div class="row"><button class="thumb" data-inspect="'+i+'" aria-label="Enlarge '+p.title+'"><img alt="" src="'+thumb(i)+'"></button><div><div class="place">'+a+'</div><button class="title" data-inspect="'+i+'">'+p.title+'</button><div class="rowmeta">'+sizeNote(i)+' '+badge(dpi(i))+'</div></div><div class="rowactions"><button class="link" data-change="'+j+'" aria-label="Change '+a.toLowerCase()+' print">Change</button>'+moves+'</div></div>';
 }).join('');
 const min=Math.min(...st.ids.map(i=>dpi(i))),excellent=min>=180;
 $('advice').className='advice'+(excellent?'':' amber');
 $('advice').innerHTML='<b>'+tag(min)+' · '+(excellent?'Try 1½–2½ ft away':'Try 2–3 ft away')+'</b><p>'+(excellent?'Use the room preview to plan spacing. Measure your wall before hanging.':'Fine lines can look softer at arm’s length. For a sharper close view, try a narrower print.')+'</p>';
}
function use(s){st={...s,ids:[...s.ids]};note='';memory=[...st.ids,...[10,3,2,4,15,22].filter(i=>!st.ids.includes(i))].slice(0,3);paint()}
function changeCount(n){
 memory.splice(0,st.ids.length,...st.ids);
 const ids=st.ids.slice(0,n);
 for(const id of [...memory,10,3,2,4,15,22,6,8])if(ids.length<n&&!ids.includes(id)&&dpi(id)>=150)ids.push(id);
 st.ids=ids;if(n===4){st.w=16;st.dir='grid';st.rise=0}paint()
}
$('stage').addEventListener('keydown',e=>{
 const btn=e.target.closest('.art'),directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 if(!btn||!directions[e.key])return;
 e.preventDefault();
 const j=+btn.dataset.change,pos=box(),k=R[st.room].k*(e.shiftKey?.25:1),[dx,dy]=directions[e.key];
 const pt=locate(st.ids,pos,j,pos[j][0]+k*dx,pos[j][1]+k*dy);
 if(!pt.ok){$('notice').textContent='Leave room between prints.';return}
 pos[j]=[pt.l,pt.t];st.pos=pos;note='';paint();all('#stage .art')[j].focus({preventScroll:true});
});
const prices=[139,249,349,459];
function extras(){
 const n=st.ids.length,price=prices[n-1],discount=n*139-price;
 $('costs').innerHTML=prices.map((v,i)=>'<button data-price="'+(i+1)+'" aria-pressed="'+(st.w===16&&n===i+1)+'">'+['Single','Pair','Trio ★','Four'][i]+'<strong>$'+v+'</strong><small>'+(i?'Save $'+(139*(i+1)-v):'16″ wide')+'</small></button>').join('');
 $('quote').textContent=st.w!==16?'Scale study only · Choose a price for 16″ prints':'$'+price+' for '+n+(n===1?' print':' prints')+(discount?' · Save $'+discount:'');
 $('hint').textContent=n===4?'Drag any print to reposition it.':'Drag prints to arrange. Tap or drag a photo below to add it.';
 $('hint').textContent+=' Arrow keys move a focused print.';
 if(st.w===12)$('quote').textContent='Scale only · The lab’s minimum custom side is 8″.';
 $('shelf').hidden=n===4;
 $('shelf').innerHTML=[10,3,2,4,15,22,6,8,14,19,17,18].filter(i=>!st.ids.includes(i)&&dpi(i)>=150).slice(0,6).map(i=>'<button data-add="'+i+'" aria-label="Add '+photos[i].title+'"><img draggable="false" alt="" src="'+thumb(i)+'"><b>+</b></button>').join('');
 if(n===4&&st.dir==='grid')$('ref').textContent='2 × 2 · '+inches(st.gap)+' gaps · '+R[st.room].ref;
 if(st.pos){
 const k=R[st.room].k,span=a=>Math.max(...st.pos.map((p,i)=>p[a]/k+(a?height(st.ids[i]):st.w)))-Math.min(...st.pos.map(p=>p[a]/k));
 $('span').textContent='≈ '+dims(Math.round(span(0)*4)/4,Math.round(span(1)*4)/4);
 $('ref').textContent='Free placement · '+R[st.room].ref;
 all('[data-dir]').forEach(b=>b.setAttribute('aria-pressed','false'));
 $('gaprow').style.display='none';$('stage').querySelector('.hang').hidden=true;$('stage').querySelector('.hang').style.display='none';
 }
}
function box(){return all('#stage .art').map(b=>[parseFloat(b.style.left)*15.36,parseFloat(b.style.top)*10.24])}
function locate(ids,pos,j,x,y){
 const r=R[st.room],k=r.k,w=k*st.w,h=k*height(ids[j]),lim=st.room==='hall'?575:540;
 let l=Math.max(r.x-lim,Math.min(r.x+lim-w,x)),bottom=r.end;
 if(st.room==='entry'&&((l<524&&l+w>365)||(l<1140&&l+w>940)))bottom=480;
 if(st.room==='office'&&l<530&&l+w>345)bottom=470;
 let t=Math.max(r.top,Math.min(bottom-h,y));
 let ok=pos.every(([a,b],i)=>i===j||l+w+4<=a||a+w+4<=l||t+h+4<=b||b+k*height(ids[i])+4<=t);
 return {l,t,ok}
}
let drag=null;
document.addEventListener('pointerdown',e=>{
 let b=e.target.closest('#stage .art,[data-add]');if(!b||e.button!==0||drag)return;
 const stage=$('stage').getBoundingClientRect(),z=stage.width/1536,add=+b.dataset.add||0,j=add?st.ids.length:+b.dataset.change;
 drag={b,stage,z,j,add,sx:e.clientX,sy:e.clientY,pos:box(),pid:e.pointerId};
 b.setPointerCapture(e.pointerId)
});
document.addEventListener('pointermove',e=>{
 const d=drag;if(!d||d.pid!==e.pointerId)return;
 if(!d.moved&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<5)return;
 d.moved=true;
 if(d.add){
 if(!d.ghost){d.ghost=document.createElement('img');d.ghost.src=thumb(d.add);d.ghost.className='ghost';document.body.append(d.ghost)}
 const w=st.w*R[st.room].k*d.z;
 Object.assign(d.ghost.style,{width:w+'px',left:(e.clientX-w/2)+'px',top:(e.clientY-w*height(d.add)/st.w/2)+'px'});return}
 const {l,t,ok}=locate(st.ids,d.pos,d.j,d.pos[d.j][0]+(e.clientX-d.sx)/d.z,d.pos[d.j][1]+(e.clientY-d.sy)/d.z);
 d.b.classList.add('moving');d.b.classList.toggle('bad',!ok);d.b.style.left=l/15.36+'%';d.b.style.top=t/10.24+'%';d.next=ok?[l,t]:null;
});
function addFrame(i,d,e){
 if(st.ids.length>=4||st.ids.includes(i))return;
 const ids=[...st.ids,i];
 if(d&&(e.clientX<d.stage.left||e.clientX>d.stage.right||e.clientY<d.stage.top||e.clientY>d.stage.bottom))return;
 if(d&&(ids.length<4||st.w===16)){
 const k=R[st.room].k,pt=locate(ids,d.pos,d.j,(e.clientX-d.stage.left)/d.z-st.w*k/2,(e.clientY-d.stage.top)/d.z-height(i)*k/2);
 if(pt.ok){st.ids=ids;st.pos=[...d.pos,[pt.l,pt.t]];if(ids.length===4)st.dir='grid';paint();return}
 }
 st.pos=null;st.ids=ids;if(ids.length===4){st.dir='grid';st.w=16;st.rise=0}
 if(d)note='Panels aligned to keep the set on the wall without overlap.';paint()
}
function endDrag(e){
 const d=drag;if(!d||d.pid!==e.pointerId)return;drag=null;d.ghost?.remove();
 if(!d.moved)return;
 d.b.dataset.skip='1';setTimeout(()=>delete d.b.dataset.skip,300);
 note='';if(e.type==='pointercancel'){paint();return}
 if(d.add){addFrame(d.add,d,e);return}
 if(d.next){d.pos[d.j]=d.next;st.pos=d.pos}else note='Leave space between panels. The print returned to its previous spot.';
 paint()
}
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);
function showPicker(k){
 active=k;filter='All';fillPicker();
 $('picker').showModal();$('picker').scrollTop=0
}
function fillPicker(){
 const sel=st.ids[active],n=st.ids.length;
 $('where').textContent=names[st.room]+'  /  '+inches(st.w)+' wide';
 $('target').innerHTML=n===1?'':st.ids.map((id,j)=>'<button data-target="'+j+'" aria-pressed="'+(active===j)+'">'+ord(j)+'</button>').join('');
 $('filters').innerHTML=['All','Featured','Reef','Shore','Harbour','Panoramas'].map(v=>'<button data-filter="'+v+'" aria-pressed="'+(filter===v)+'">'+(v==='All'?'All 19':v)+'</button>').join('');
 $('helper').textContent='Replacing '+photos[sel].title+'. '+(n>1?'Choose another print in your set to swap positions.':'Select any full composition.');
 const ids=Object.keys(photos).map(Number).filter(i=>{const p=photos[i];return filter==='All'||filter===p.series||(filter==='Featured'&&p.top)||(filter==='Panoramas'&&p.w===p.h*2)});
 ids.sort((a,b)=>Number(photos[b].top)-Number(photos[a].top)||a-b);
 $('gallery').innerHTML=ids.map(i=>{
  const p=photos[i],current=i===sel,idx=st.ids.indexOf(i),tooLow=dpi(i)<150;
  const action=current?'Selected':idx>=0?'Swap':tooLow?'Use set at 20″':'Choose';
  return '<article><button class="tile" data-inspect="'+i+'" aria-label="Enlarge '+p.title+'"><img decoding="async" alt="'+p.title+'" src="'+thumb(i)+'">'+(idx>=0?'<span>'+ord(idx)+'</span>':p.top?'<span>Featured</span>':'')+'</button><div class="split"><b class="title">'+p.title+'</b>'+badge(dpi(i))+'</div><div class="small">'+sizeNote(i)+(tooLow?' · Try '+sizeNote(i,20):p.w===p.h*2?' · Panorama':' · Wide')+'</div><div class="actions"><button class="link" data-inspect="'+i+'">Enlarge</button><button class="outline" data-choose="'+i+'" '+(current?'disabled':'')+' aria-label="'+action+' '+p.title+'">'+action+'</button></div></article>'
 }).join('');
}
function replacePhoto(i){
 const j=st.ids.indexOf(i);
 if(j===active)return; if(st.pos&&height(i)!==height(st.ids[active])){st.pos=null;note="Realigned to fit different panel heights."}
 if(j>=0)st.ids[j]=st.ids[active];
 st.ids[active]=i;
 if(!ok(st)){st.pos=null;st.w=20;note='Set changed to 20″ wide per print to keep all photos at 150 DPI or higher.'}
 $('picker').close();paint();
 if(matchMedia('(max-width:980px)').matches)document.querySelector('.rooms').scrollIntoView({block:'start'});
}
function showBig(i){
 if(i){
 $('viewtitle').textContent=photos[i].title;
 $('view').innerHTML='<img class="largephoto" src="'+url(i)+'" alt="'+photos[i].title+'">';
 $('viewnote').textContent=sizeNote(i)+'  ·  '+photos[i].w+' × '+photos[i].h+' source pixels  ·  '+Math.floor(dpi(i)*10)/10+' DPI  ·  '+tag(dpi(i));
 }else{
 $('viewtitle').textContent=names[st.room]+' · '+$('span').textContent;
 $('view').innerHTML='<div class="stage" id="bigstage"></div>';scene($('bigstage'),st);
 $('viewnote').textContent=st.ids.map(i=>photos[i].title).join('  /  ')+'  ·  '+R[st.room].ref;
 }
 $('large').showModal()
}
function saveLayout(){
 try{localStorage.setItem('md-abaco-v1',JSON.stringify(st));$('notice').textContent='Layout saved in this browser. Return on this device to see it again.'}
 catch{$('notice').textContent='This browser has disabled local storage. Take a screenshot to keep this layout.'}
}
function restore(){
 try{
 const a=JSON.parse(localStorage.getItem('md-abaco-v1'));
 if(!a||!Object.keys(R).includes(a.room)||!['grid','stack','row'].includes(a.dir)||!Array.isArray(a.ids)||a.ids.length<1||a.ids.length>4||new Set(a.ids).size!==a.ids.length||!a.ids.every(i=>Number.isInteger(i)&&Object.prototype.hasOwnProperty.call(photos,i))||a.dir==='grid'&&a.ids.length!==4||!Number.isFinite(a.gap)||a.gap<1||a.gap>4)return;
 const pos=Array.isArray(a.pos)&&a.pos.length===a.ids.length&&a.pos.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(x=>Number.isFinite(x)&&x>=0&&x<=1536))?a.pos:null;
 return {ids:a.ids,room:a.room,dir:a.dir,gap:a.gap,w:16,rise:Number.isFinite(a.rise)?a.rise:0,pos}
 }catch{}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;note='';
 if(d.skip)return;
 if(d.add){addFrame(+d.add);return}
 if(d.price||d.count||d.width||d.room||d.dir||d.move||b.id==='align')st.pos=null;
 if(d.price){st.w=16;changeCount(+d.price);return}
 if(b.id==='align'){st.rise=0;paint();return}
 if(d.close!==undefined){b.closest('dialog').close();return}
 if(d.inspect){showBig(+d.inspect);return}
 if(d.expand!==undefined){showBig();return}
 if(d.change!==undefined){showPicker(+d.change);return}
 if(d.rise!==undefined){
  st.rise=+d.rise?st.rise+(+d.rise):0;paint();
  const again=document.querySelector('[data-rise="'+d.rise+'"]');
  if(again&&!again.disabled)again.focus({preventScroll:true});
 }
 else if(d.room){st.room=d.room;st.rise=0;paint()}
 else if(d.width){st.w=+d.width;paint()}
 else if(d.count)changeCount(+d.count);
 else if(d.dir){st.dir=d.dir;st.rise=0;paint()}
 else if(d.theme!==undefined){use(themes[+d.theme]);$('stage').scrollIntoView({block:'nearest',behavior:'instant'})}
 else if(d.move){const [from,delta]=d.move.split(',').map(Number);const to=from+delta;[st.ids[from],st.ids[to]]=[st.ids[to],st.ids[from]];paint();document.querySelector('[data-change="'+to+'"]').focus({preventScroll:true})}
 else if(d.target!==undefined){active=+d.target;fillPicker();$('picker').scrollTop=0}
 else if(d.filter){filter=d.filter;fillPicker();$('picker').scrollTop=0}
 else if(d.choose)replacePhoto(+d.choose);
 else if(b.id==='browse')showPicker(0);
 else if(b.id==='reset'){try{localStorage.removeItem('md-abaco-v1')}catch{} use(themes[0])}
 else if(b.id==='save')saveLayout();
});
$('gap').oninput=()=>{note='';st.pos=null;st.gap=+$('gap').value;paint()};
for(const d of all('dialog'))d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
initPresets();use(restore()||themes[0]);