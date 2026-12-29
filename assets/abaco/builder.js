
'use strict';
const $=k=>document.getElementById(k), all=(q,e=document)=>Array.from(e.querySelectorAll(q));
const m=JSON.parse($('media').textContent),photos=m.photos;
const names={living:'Living room',bed:'Bedroom',mine:'My room',entry:'Entryway',hall:'Hallway',office:'Home office'};
const R={
 living:{x:793,y:327,k:1258/104,top:16,end:544,span:1030,ref:'104″ sofa'},
 bed:{x:762,y:271,k:818/80,top:15,end:465,span:1190,ref:'80″ headboard'},
 entry:{x:770,y:363,k:792/60,top:26,end:591,ref:'60″ console'},
 hall:{x:773,y:334,k:1200/108,top:40,end:815,ref:'108″ wall between doorways'},
 office:{x:765,y:377,k:820/60,top:30,end:590,ref:'60″ desk'}
};
const saved=JSON.parse($('seed').textContent);
const themes=[
 {name:'Abaco Blues',room:'living',dir:'row',ids:[10,3,17],w:16,gap:2},
 {name:'Into the harbour',room:'hall',dir:'stack',ids:[15,4],w:16,gap:2},
 {name:'White Ribbon',room:'office',dir:'row',ids:[22],w:16,gap:2}];
let st,active=0,filter='All',memory=[10,3,2],note='';
function url(key){return m.rooms[key]||photos[key].img}
function thumb(i){return url(i).replace('abaco/','abaco/sm-')}
const inches=v=>({0.4375:'⁷⁄₁₆″',0.3125:'⁵⁄₁₆″',0.375:'⅜″',0.25:'¼″'}[v])||String(+v.toFixed(4)).replace(/\.0625$/,'¹⁄₁₆').replace(/\.125$/,'⅛').replace(/\.1875$/,'³⁄₁₆').replace(/\.25$/,'¼').replace(/\.375$/,'⅜').replace(/\.5$/,'½').replace(/\.625$/,'⅝').replace(/\.75$/,'¾').replace(/\.875$/,'⅞').replace(/^0(?=[¼½¾])/,'')+'″';
const dims=(w,h)=>inches(w)+' × '+inches(h);
const dpi=(i,w=st.w)=>photos[i].w/w;
const tier=v=>v>=180?'ex':v>=150?'good':'off';
const tag=v=>v>=180?'Excellent':v>=150?'Good':'Unavailable';
const badge=v=>'<span class="grade '+tier(v)+'">'+Math.floor(v*10)/10+' DPI · '+tag(v)+'</span>';
const height=(i,w=st.w)=>w*photos[i].h/photos[i].w;
const sizeNote=(i,w=st.w)=>dims(w,height(i,w));
const ord=(i,s=st)=>s.pos?'Print '+(i+1):s.ids.length===4?(s.dir==='grid'?['Upper left','Upper right','Lower left','Lower right'][i]:'Print '+(i+1)):s.ids.length===1?'Single':(s.dir==='row'?(s.ids.length===2?['Left','Right']:['Left','Center','Right']):(s.ids.length===2?['Top','Bottom']:['Top','Middle','Bottom']))[i];
const exact=(i,w=st.w)=>Number.isInteger(height(i,w))&&dpi(i,w)>=150;
const ok=(s,w=s.w)=>s.ids.every(i=>exact(i,w));
function layout(s){
 const ws=s.w,hs=s.ids.map(i=>height(i,ws)),gap=s.gap,n=hs.length;
 const w=s.dir==='row'?ws*n+(n-1)*gap:ws,h=s.dir==='row'?Math.max(...hs):hs.reduce((a,b)=>a+b,0)+(n-1)*gap;
 if(s.dir==='grid')return {w:2*ws+gap,h:Math.max(...hs.slice(0,2))+Math.max(...hs.slice(2))+gap,hs};
 return {w,h,hs}
}
function fits(s,r=s.room){
 const room=R[r],g=layout(s);if(!room)return false;
 return g.h*room.k<=room.end-room.top&&g.w*room.k<=(room.span||(r==='hall'?1200:1080))
}
function travel(s){
 const r=R[s.room],half=layout(s).h*r.k/2,lo=r.top+half,hi=Math.min(r.end,(s.dir==='row'&&s.ids.length>1&&['entry','office'].includes(s.room))?463:r.end)-half;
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
 let g=layout(st);
 if(!ok(st))throw Error('Quality floor');
 if(!fits(st)){
 if(st.room==='mine' && st.ids.length>1 && fits({...st,dir:st.ids.length===4?'grid':'stack'})){
 st.dir=st.ids.length===4?'grid':'stack';st.pos=null;st.rise=0;note='Changed the arrangement to fit your room.';
 }else{st.pos=null;st.room='hall';st.rise=0;note='Moved to the hallway so every panel fits at the selected size.'}
 }
 g=layout(st);const limits=travel(st);st.rise=Math.max(limits[0],Math.min(limits[1],st.rise||0));
 for(const [key,v] of [['room',st.room],['width',st.w],['dir',st.dir],['count',n]]){
 all('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===String(v))));
 }
 all('[data-width]').forEach(b=>{b.disabled=!ok(st,+b.dataset.width);b.title=b.disabled?'Below 150 source DPI for this set':'Print width in inches'});
 all('[data-room]').forEach(b=>{b.disabled=!fits(st,b.dataset.room);b.title=b.disabled?'The stack is too tall for this wall. Reduce the size or gap.':''});
 document.querySelector('[data-dir=grid]').hidden=n!==4;
 $('panel').textContent=inches(st.w)+' wide';
 const minAt=w=>Math.min(...st.ids.map(i=>dpi(i,w)));
 $('widths').innerHTML=widths.filter(w=>ok(st,w)).map(w=>'<button data-width="'+w+'" aria-pressed="'+(w===st.w)+'" '+(!ok(st,w)?'disabled':'')+'>'+inches(w)+'<span class="'+tier(minAt(w))+'">'+Math.floor(minAt(w))+' DPI</span></button>').join('');
 $('eligibility').textContent=st.w===16?'All 19 photos fit at 16″. For larger sizes choose Palm Shadows or White Ribbon on its own, or pair the two.':st.w===24?'White Ribbon is the only photo available at 24″.':'Pair the panoramas or choose 16″ for all 19 photos.';
 $('panoramas').hidden=st.w!==16;
 $('margin').textContent='Full photograph · No added borders or cropping';
 all('[data-count]').forEach(b=>b.hidden=+b.dataset.count>rates[st.w].length);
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
 return '<div class="row"><button class="thumb" data-inspect="'+i+'" aria-label="Enlarge '+p.title+'"><img alt="" src="'+thumb(i)+'"></button><div><div class="place">'+a+'</div><button class="title" data-inspect="'+i+'">'+p.title+'</button><div class="rowmeta">'+sizeNote(i)+' '+badge(dpi(i,exact(i)?st.w:[...widths].reverse().find(w=>exact(i,w))))+'</div></div><div class="rowactions"><button class="link" data-change="'+j+'" aria-label="Change '+a.toLowerCase()+' print">Change</button>'+moves+'</div></div>';
 }).join('');
 const min=Math.min(...st.ids.map(i=>dpi(i))),excellent=min>=180;
 $('advice').className='advice'+(excellent?'':' amber');
 $('advice').innerHTML='<b>'+tag(min)+' · '+(excellent?'Try 1½–2½ ft away':'Try 2–3 ft away')+'</b><p>'+(excellent?'Use the room preview to plan spacing. Measure your wall before hanging.':'Fine lines can look softer at arm’s length. For a sharper close view, try a narrower print.')+'</p>';
}
function use(s){st={...s,ids:[...s.ids]};note='';memory=[...st.ids,...[10,3,2,4,15,22].filter(i=>!st.ids.includes(i))].slice(0,3);paint()}
function changeCount(n){if(n>rates[st.w].length)return;
 memory.splice(0,st.ids.length,...st.ids);
 const ids=st.ids.slice(0,n);
 for(const id of [...memory,10,3,2,4,15,22,18,6,8])if(ids.length<n&&!ids.includes(id)&&exact(id))ids.push(id);
 st.ids=ids;if(n===4){st.dir='grid';st.rise=0}paint()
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
const rates={"16": [139, 249, 349, 459], "18": [179, 329], "20": [199, 369], "22": [229, 419], "24": [269]},widths=Object.keys(rates).map(Number);
function extras(){
 const prices=rates[st.w],n=st.ids.length,price=prices[n-1],discount=n*prices[0]-price;
 $('costs').innerHTML=prices.map((v,i)=>'<button data-price="'+(i+1)+'" aria-pressed="'+(n===i+1)+'">'+['Single','Pair','Trio ★','Four'][i]+'<strong>$'+v+'</strong><small>'+(i?'Save $'+(prices[0]*(i+1)-v):inches(st.w)+' wide')+'</small></button>').join('');
 $('quote').textContent='$'+price+' for '+n+(n===1?' print':' prints')+(discount?' · Save $'+discount:'');
 $('hint').textContent=n>=rates[st.w].length?'Drag any print to reposition it.':'Drag prints to arrange. Tap or drag a photo below to add it.';
 $('hint').textContent+=' Arrow keys move a focused print.';
 
 $('shelf').hidden=n>=rates[st.w].length;
 $('shelf').innerHTML=[10,3,2,4,15,22,6,8,14,19,17,18].filter(i=>!st.ids.includes(i)&&exact(i)).slice(0,6).map(i=>'<button data-add="'+i+'" aria-label="Add '+photos[i].title+'"><img draggable="false" alt="" src="'+thumb(i)+'"><b>+</b></button>').join('');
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
 const r=R[st.room],k=r.k,w=k*st.w,h=k*height(ids[j]),lim=r.span?r.span/2:st.room==='hall'?600:540;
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
 if(st.ids.length>=4||st.ids.includes(i)||!exact(i))return;
 const ids=[...st.ids,i];
 if(d&&(e.clientX<d.stage.left||e.clientX>d.stage.right||e.clientY<d.stage.top||e.clientY>d.stage.bottom))return;
 if(d&&fits({...st,ids,dir:ids.length===4?'grid':st.dir})){
 const k=R[st.room].k,pt=locate(ids,d.pos,d.j,(e.clientX-d.stage.left)/d.z-st.w*k/2,(e.clientY-d.stage.top)/d.z-height(i)*k/2);
 if(pt.ok){st.ids=ids;st.pos=[...d.pos,[pt.l,pt.t]];if(ids.length===4)st.dir='grid';paint();return}
 }
 st.pos=null;st.ids=ids;if(ids.length===4){st.dir='grid';st.rise=0}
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
 $('filters').innerHTML=Object.keys(groups).map(v=>'<button data-filter="'+v+'" aria-pressed="'+(filter===v)+'">'+(v==='All'?'All 19':v)+'</button>').join('');
 $('helper').textContent='Replacing '+photos[sel].title+'. '+(n>1?'Choose another print in your set to swap positions.':'Select any full composition.');
 const ids=Object.keys(photos).map(Number).filter(i=>{const p=photos[i];return groups[filter].includes(i)});
 ids.sort((a,b)=>Number(photos[b].top)-Number(photos[a].top)||a-b);
 $('gallery').innerHTML=ids.map(i=>{
  const p=photos[i],current=i===sel,idx=st.ids.indexOf(i),tooLow=!exact(i);
  const action=current?'Selected':idx>=0?'Swap':tooLow?'Use set at '+inches([...widths].reverse().find(w=>exact(i,w))):'Choose';
  return '<article><button class="tile" data-inspect="'+i+'" aria-label="Enlarge '+p.title+'"><img decoding="async" alt="'+p.title+'" src="'+thumb(i)+'">'+(idx>=0?'<span>'+ord(idx)+'</span>':p.top?'<span>Featured</span>':'')+'</button><div class="split"><b class="title">'+p.title+'</b>'+badge(dpi(i,exact(i)?st.w:[...widths].reverse().find(w=>exact(i,w))))+'</div><div class="small">'+(tooLow?'Available at '+sizeNote(i,[...widths].reverse().find(w=>exact(i,w))):sizeNote(i)+(p.w===p.h*2?' · Panorama':' · Wide'))+'</div><div class="actions"><button class="link" data-inspect="'+i+'">Enlarge</button><button class="outline" data-choose="'+i+'" '+(current?'disabled':'')+' aria-label="'+action+' '+p.title+'">'+action+'</button></div></article>'
 }).join('');
}
function replacePhoto(i){
 const j=st.ids.indexOf(i);
 if(j===active)return; if(st.pos&&height(i)!==height(st.ids[active])){st.pos=null;note="Realigned to fit different panel heights."}
 if(j>=0)st.ids[j]=st.ids[active];
 st.ids[active]=i;
 if(!ok(st)){st.pos=null;st.w=[...widths].reverse().find(w=>ok(st,w));note='Switched to '+inches(st.w)+' to fit the full photo at 150 DPI or higher.'}
 $('picker').close();paint();
 if(matchMedia('(max-width:980px)').matches)document.querySelector('.rooms').scrollIntoView({block:'start'});
}
function showBig(i){
 if(i){
 $('viewtitle').textContent=photos[i].title;
 $('view').innerHTML='<img class="largephoto" src="'+url(i)+'" alt="'+photos[i].title+'">';
 const displayW=exact(i)?st.w:[...widths].reverse().find(w=>exact(i,w));
 $('viewnote').textContent=sizeNote(i,displayW)+'  ·  '+photos[i].w+' × '+photos[i].h+' source pixels  ·  '+Math.floor(dpi(i,displayW)*10)/10+' DPI  ·  '+tag(dpi(i,displayW));
 }else{
 $('viewtitle').textContent=names[st.room]+' · '+$('span').textContent;
 $('view').innerHTML='<div class="stage" id="bigstage"></div>';scene($('bigstage'),st);
 $('viewnote').textContent=st.ids.map(i=>photos[i].title).join('  /  ')+'  ·  '+R[st.room].ref;
 }
 $('large').showModal()
}
function saveLayout(){
 try{localStorage.setItem('md-abaco-v1',JSON.stringify(st.room==='mine'?{...st,room:'living',pos:null,rise:0}:st));$('notice').textContent=st.room==='mine'?'Saved your set and spacing. Your private room photo and custom positions are omitted.':'Saved in this browser. Return on this device to see your layout.'}
 catch{$('notice').textContent='This browser has disabled local storage. Take a screenshot to keep this layout.'}
}
let restoredSizeChanged=false;
function restore(){
 try{
 const a=JSON.parse(localStorage.getItem('md-abaco-v1'));
 if(!a||a.room==='mine'||!Object.keys(R).includes(a.room)||!['grid','stack','row'].includes(a.dir)||!Array.isArray(a.ids)||a.ids.length<1||a.ids.length>4||new Set(a.ids).size!==a.ids.length||!a.ids.every(i=>Number.isInteger(i)&&Object.prototype.hasOwnProperty.call(photos,i))||a.dir==='grid'&&a.ids.length!==4||!Number.isFinite(a.gap)||a.gap<1||a.gap>4)return;
 const pos=Array.isArray(a.pos)&&a.pos.length===a.ids.length&&a.pos.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(x=>Number.isFinite(x)&&x>=0&&x<=1536))?a.pos:null;
 const fitsWidth=widths.includes(a.w)&&ok(a,a.w);
 if(!fitsWidth)restoredSizeChanged=true;
 return {ids:a.ids,room:a.room,dir:a.dir,gap:a.gap,w:fitsWidth?a.w:16,rise:fitsWidth&&Number.isFinite(a.rise)?a.rise:0,pos:fitsWidth?pos:null}
 }catch{}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;note='';
 if(d.skip)return;
 if(b.id==='panoramas'){use({room:st.room,ids:[22,18],w:20,dir:'row',gap:2,rise:0,pos:null});return;}
 if(d.cat){category=d.cat;drawCollection();return}
 if(d.put){put(+d.put);return}
 if(d.drop){removePanel(+d.drop);return}
 if(d.add){const fromList=b.closest('#collection');addFrame(+d.add);if(fromList)wall();return}
 if(d.price||d.count||d.width||d.room||d.dir||d.move||b.id==='align')st.pos=null;
 if(d.price){changeCount(+d.price);return}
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
 else if(d.width){if(ok(st,+d.width)&&widths.includes(+d.width)){st.w=+d.width;paint()}}
 else if(d.count)changeCount(+d.count);
 else if(d.dir){st.dir=d.dir;st.rise=0;paint()}
 else if(d.theme!==undefined){const preset=themes[+d.theme];use({...preset,w:ok(preset,st.w)?st.w:preset.w});$('stage').scrollIntoView({block:'nearest',behavior:'instant'})}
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
const order=[10,3,17,22,16,19,6,2,26,12,8,18,14,15,4,13,21,29,27];
const groups={All:order,'Deep blues':[10,3,16,22,15,19,17],'Turquoise':[17,6,26,19,10,29,22,27],'Beaches':[2,3,8,12,14,18,22,26,27],Reef:order.filter(i=>photos[i].series==='Reef'),Harbour:order.filter(i=>photos[i].series==='Harbour'),Panoramas:order.filter(i=>photos[i].w===2*photos[i].h)};
let category='All',choice=0,roomURL='',pending='',points=[],pendingAspect=1;
let previous='';
function drawCollection(){
 const snapshot=[category,st.w,st.dir,st.ids.join(','),choice].join('|');
 if(snapshot===previous)return;previous=snapshot;
 const ids=groups[category];
 if(choice>=st.ids.length)choice=0;
 $('result').textContent=(category==='All'?'All 19 photographs':category+' · '+ids.length);
 $('categories').innerHTML=Object.keys(groups).map(k=>'<button data-cat="'+k+'" aria-pressed="'+(k===category)+'">'+(k==='All'?'All 19':k)+'</button>').join('');
 $('guide').innerHTML='Select a photo to enlarge it. Replace <select id="slot" aria-label="Choose which print to replace">'+st.ids.map((i,j)=>'<option value="'+j+'" '+(j===choice?'selected':'')+'>'+photos[i].title+'</option>').join('')+'</select> or add another print to your set.';
 $('slot').onchange=e=>choice=Number(e.target.value);
 $('collectionGrid').innerHTML=ids.map(i=>{
  const f=photos[i], inSet=st.ids.indexOf(i), low=!exact(i), useW=[...widths].reverse().find(w=>exact(i,w));
  return '<article><button class="tile" data-inspect="'+i+'" aria-label="Enlarge '+f.title+'"><img loading="lazy" alt="'+f.title+'" src="'+thumb(i)+'">'+(inSet>=0?'<span>On wall · '+(inSet+1)+'</span>':'')+'</button><div class="split"><b class="title">'+f.title+'</b>'+badge(dpi(i,exact(i)?st.w:[...widths].reverse().find(w=>exact(i,w))))+'</div><div class="small">'+(low?'Available up to '+inches(useW)+' wide':sizeNote(i)+' · '+f.series)+'</div><div class="actions">'+(inSet>=0?'<button class="link" data-drop="'+i+'" '+(st.ids.length===1?'disabled':'')+'>Remove</button><button class="outline" data-change="'+inSet+'">Change</button>':low?'<button class="outline" data-put="'+i+'">Replace at '+inches(useW)+'</button>':'<button class="link" data-put="'+i+'">Replace</button>'+(st.ids.length<4?'<button class="outline" data-add="'+i+'">+ Add</button>':''))+'</div></article>'
 }).join('');
}
function put(i){
 active=choice;
 if(!exact(i)){st.w=[...widths].reverse().find(w=>exact(i,w));st.pos=null;note='All panels now '+inches(st.w)+' wide to fit the full photo at 150 DPI or higher.'}
 replacePhoto(i);wall()
}
function removePanel(i){if(st.ids.length>1){st.ids=st.ids.filter(j=>j!==i);st.pos=null;paint()}}
function wall(){document.querySelector('.rooms').scrollIntoView({block:'start'})}
$('explore').onclick=()=>{category='All';drawCollection();$('collection').focus({preventScroll:true});$('collection').scrollIntoView()};
$('back').onclick=wall;
$('upload').onclick=()=>{$('cal').showModal()};
function clearPending(){
 if(pending)URL.revokeObjectURL(pending);pending='';points=[];$('marks').replaceChildren();$('measure').hidden=true;$('apply').disabled=true;$('calStatus').textContent='';$('sample').removeAttribute('src');
}
$('cal').onclose=()=>{clearPending();$('file').value=''};
$('file').onchange=async e=>{
 clearPending();const f=e.target.files[0];if(!f)return;
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10000000){$('calStatus').textContent='Choose a JPEG, PNG or WebP photo under 10 MB.';return}
 const u=pending=URL.createObjectURL(f),im=$('sample');im.src=u;
 try{await im.decode();if(pending!==u)return;
 if(!im.naturalWidth||im.naturalHeight*im.naturalWidth>16000000)throw Error();
 pendingAspect=im.naturalWidth/im.naturalHeight;$('measure').hidden=false;$('calStatus').textContent='Mark the first edge on the photo.';
 }catch{if(pending===u){clearPending();$('calStatus').textContent='Try a smaller, readable image up to 16 megapixels.'}}
};
$('clearMarks').onclick=()=>{points=[];$('marks').replaceChildren();$('apply').disabled=true;$('calStatus').textContent='Mark the first edge.'};
$('sample').onclick=e=>{
 if(points.length===2)$('clearMarks').click();
 const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 points.push({x,y});const dot=document.createElement('b');dot.style.left=x*100+'%';dot.style.top=y*100+'%';dot.textContent=points.length;$('marks').append(dot);
 $('apply').disabled=points.length!==2;$('calStatus').textContent=points.length===1?'Mark the other edge.':'Check the width in inches and try your wall.';
};
$('apply').onclick=()=>{
 const v=Number($('ruler').value),[a,b]=points;
 if(!a||!b||!pending||v<4||v>500||Math.abs(a.x-b.x)<.06||Math.abs(a.y-b.y)>.12){$('calStatus').textContent='Use a width of 4–500 inches and mark two distinct ends at the same height.';return}
 const W=Math.min(1536,1024*pendingAspect),H=W/pendingAspect,k=W*Math.abs(a.x-b.x)/v;
 const x=768+W*((a.x+b.x)/2-.5),y=512+H*((a.y+b.y)/2-.5)-k*(layout(st).h/2+7);
 const span=W*.99,top=(1024-H)/2,end=1024-top,g=layout(st);
 if(g.w*k>span||g.h*k>H){$('calStatus').textContent='The set is wider or taller than this photo at scale. Try a wider view or a smaller layout.';return}
 if(roomURL)URL.revokeObjectURL(roomURL);roomURL=pending;pending='';m.rooms.mine=roomURL;
 R.mine={x:768,y,k,span,top,end,ref:inches(v)+' reference · approximate scale'};
 st.room='mine';st.pos=null;st.rise=0;note='Drag prints to position them on your wall.';
 $('discard').hidden=false;document.querySelector('[data-room=mine]').hidden=false;
 $('cal').close();paint();
 const pos=box(),xx=Math.min(768+(span-g.w*k)/2,Math.max(768-(span-g.w*k)/2,x));
 st.pos=pos.map(([l,t])=>[l+xx-768,t]);paint();wall()
};
$('discard').onclick=()=>{
 if(st.room==='mine'){st.room='living';st.pos=null;st.rise=0}
 URL.revokeObjectURL(roomURL);roomURL='';delete R.mine;delete m.rooms.mine;
 $('discard').hidden=true;document.querySelector('[data-room=mine]').hidden=true;note='Room photo removed.';paint()
};

initPresets();use(restore()||themes[0]);
if(restoredSizeChanged)$('notice').textContent='Your saved photographs are shown at 16″ to fit the full images. Review the spacing and price before saving.'+(note?' '+note:'');