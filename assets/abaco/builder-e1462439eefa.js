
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
const badge=v=>'<span class="grade '+tier(v)+'">'+Math.floor(v*10)/10+' PPI · '+tag(v)+'</span>';
const height=(i,w=st.w)=>w*photos[i].h/photos[i].w;
const sizeNote=(i,w=st.w)=>dims(w,height(i,w));
const ord=(i,s=st)=>s.pos?'Print '+(i+1):s.ids.length===4?(s.dir==='grid'?['Upper left','Upper right','Lower left','Lower right'][i]:'Print '+(i+1)):s.ids.length===1?'Single':(s.dir==='row'?(s.ids.length===2?['Left','Right']:['Left','Center','Right']):(s.ids.length===2?['Top','Bottom']:['Top','Middle','Bottom']))[i];
const approvedSets={"16":[2,3,4,6,8,10,12,13,14,15,16,17,18,19,21,22,26,27,29],"18":[18,22],"20":[18,22],"22":[18,22],"24":[22]};
const exact=(i,w=st.w)=>approvedSets[w]?.includes(i)&&Number.isInteger(height(i,w))&&dpi(i,w)>=150;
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
 el.innerHTML='<img src="'+url(i)+'" alt="'+(live?photos[i].title:'')+'">';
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
 if(!st.ids.length||!priceFor(st)||new Set(st.ids).size!==st.ids.length)throw Error('Invalid arrangement');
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

 all('[data-room]').forEach(b=>{b.disabled=!fits(st,b.dataset.room);b.title=b.disabled?'The stack is too tall for this wall. Reduce the size or gap.':''});
 document.querySelector('[data-dir=grid]').hidden=n!==4;
 $('panel').textContent=inches(st.w)+' wide';


 $('eligibility').textContent=preview?'This wall is a preview. Go back to edit your earlier set.':st.w===16?'All 19 photos fit at 16″. Above 16″, only select panoramas fit without cropping.':'At this size, '+(st.w===24?'only White Ribbon fits.':'Palm Shadows and White Ribbon fit.')+' Try 16″ to choose from all 19.';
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
 drawWidthChoice();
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
 if(preview)return;let b=e.target.closest('#stage .art,[data-add]');if(!b||e.button!==0||drag)return;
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
 if(st.ids.length>=rates[st.w].length||st.ids.includes(i)||!exact(i))return;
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
function showPicker(k,add=false){adding=add;
 active=k;filter='All';fillPicker();
 $('picker').showModal();$('picker').scrollTop=0
}
function fillPicker(){
 const sel=st.ids[active],n=st.ids.length;
 $('where').textContent=names[st.room]+'  /  '+inches(st.w)+' wide';
 $('target').innerHTML=n===1?'':st.ids.map((id,j)=>'<button data-target="'+j+'" aria-pressed="'+(active===j)+'">'+ord(j)+'</button>').join('');
 $('filters').innerHTML=Object.keys(groups).map(v=>'<button data-filter="'+v+'" aria-pressed="'+(filter===v)+'">'+(v==='All'?'All 19':v)+'</button>').join('');
 $('helper').textContent='Replacing '+photos[sel].title+'. '+(n>1?'Choose another print in your set to swap positions.':'Select any full composition.');
 $('pickerTitle').textContent=adding?'Add a photograph':'Choose a photograph';
 $('target').hidden=adding;$('filters').hidden=adding;
 if(adding)$('helper').textContent='Choose an unused photo that fits at '+inches(st.w)+'.';
 const ids=Object.keys(photos).map(Number).filter(i=>{const p=photos[i];return groups[filter].includes(i)&&(!adding||(!st.ids.includes(i)&&exact(i)))});
 ids.sort((a,b)=>Number(photos[b].top)-Number(photos[a].top)||a-b);
 $('gallery').innerHTML=ids.map(i=>{
  const p=photos[i],current=i===sel,idx=st.ids.indexOf(i),tooLow=!exact(i);
  const action=adding?"Add":current?'Selected':idx>=0?'Swap':tooLow?'Use set at '+inches([...widths].reverse().find(w=>exact(i,w))):'Choose';
  return '<article><button class="tile" data-inspect="'+i+'" aria-label="Enlarge '+p.title+'"><img decoding="async" alt="'+p.title+'" src="'+thumb(i)+'">'+(idx>=0?'<span>'+ord(idx)+'</span>':p.top?'<span>Featured</span>':'')+'</button><div class="split"><b class="title">'+p.title+'</b>'+badge(dpi(i,exact(i)?st.w:[...widths].reverse().find(w=>exact(i,w))))+'</div><div class="small">'+(tooLow?'Available at '+sizeNote(i,[...widths].reverse().find(w=>exact(i,w))):sizeNote(i)+(p.w===p.h*2?' · Panorama':' · Wide'))+'</div><div class="actions"><button class="link" data-inspect="'+i+'">Enlarge</button><button class="outline" data-choose="'+i+'" '+(current?'disabled':'')+' aria-label="'+action+' '+p.title+'">'+action+'</button></div></article>'
 }).join('');
}
function replacePhoto(i){
 const j=st.ids.indexOf(i);
 if(j===active)return; if(st.pos&&height(i)!==height(st.ids[active])){st.pos=null;note="Realigned to fit different panel heights."}
 if(j>=0)st.ids[j]=st.ids[active];
 st.ids[active]=i;
 if(!ok(st)){st.pos=null;st.w=[...widths].reverse().find(w=>ok(st,w));note='Switched to '+inches(st.w)+' to fit the full photo at 150 PPI or higher.'}
 $('picker').close();paint();
 if(matchMedia('(max-width:980px)').matches)document.querySelector('.rooms').scrollIntoView({block:'start'});
}
function showBig(i){
 if(i){
 $('viewtitle').textContent=photos[i].title;
 $('view').innerHTML='<img class="largephoto" src="'+url(i)+'" alt="'+photos[i].title+'">';
 const displayW=exact(i)?st.w:[...widths].reverse().find(w=>exact(i,w));
 $('viewnote').textContent=sizeNote(i,displayW)+'  ·  '+photos[i].w+' × '+photos[i].h+' source pixels  ·  '+Math.floor(dpi(i,displayW)*10)/10+' PPI  ·  '+tag(dpi(i,displayW));
 }else{
 $('viewtitle').textContent=names[st.room]+' · '+$('span').textContent;
 $('view').innerHTML='<div class="stage" id="bigstage"></div>';scene($('bigstage'),st);
 $('viewnote').textContent=st.ids.map(i=>photos[i].title).join('  /  ')+'  ·  '+R[st.room].ref;
 }
 $('large').showModal()
}
function saveLayout(){
 try{localStorage.setItem('md-abaco-preview-v2',JSON.stringify(st.room==='mine'?{...st,room:'living',pos:null,rise:0}:st));$('notice').textContent=st.room==='mine'?'Saved your set and spacing. Your room photo and custom positions stay out of saved previews.':'Saved this preview locally. Your earlier gallery layout is unchanged.'}
 catch{$('notice').textContent='This browser has disabled local storage. Take a screenshot to keep this layout.'}
}
let restoredSizeChanged=false;
function restore(){
 try{
 const a=JSON.parse(localStorage.getItem('md-abaco-preview-v2')??localStorage.getItem('md-abaco-v1'));
 if(!a||a.room==='mine'||!Object.keys(R).includes(a.room)||!['grid','stack','row'].includes(a.dir)||!Array.isArray(a.ids)||a.ids.length<1||a.ids.length>4||new Set(a.ids).size!==a.ids.length||!a.ids.every(i=>Number.isInteger(i)&&Object.prototype.hasOwnProperty.call(photos,i))||a.dir==='grid'&&a.ids.length!==4||!Number.isFinite(a.gap)||a.gap<1||a.gap>4)return;
 const pos=Array.isArray(a.pos)&&a.pos.length===a.ids.length&&a.pos.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(x=>Number.isFinite(x)&&x>=0&&x<=1536))?a.pos:null;
 const fitsWidth=widths.includes(a.w)&&ok(a,a.w);
 if(!fitsWidth)restoredSizeChanged=true;
 return {ids:a.ids,room:a.room,dir:a.dir,gap:a.gap,w:fitsWidth?a.w:16,rise:fitsWidth&&Number.isFinite(a.rise)?a.rise:0,pos:fitsWidth?pos:null}
 }catch{}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(d.width||b.id==='panoramas'){
  e.preventDefault();e.stopImmediatePropagation();
  beginTrial(+d.width||20,b.id==='panoramas');
  if(b.id==='panoramas'){$('widths').scrollIntoView({block:'start'});$('backWall').focus({preventScroll:true})}
  return;
 }
 if(d.decide){
  e.stopImmediatePropagation();const w=preview?.requested;decide(d.decide);
  document.querySelector('[data-width="'+(d.decide==='keep'?w:st.w)+'"]')?.focus({preventScroll:true});return;
 }
 if(preview&&d.expand===undefined&&d.close===undefined){e.preventDefault();e.stopImmediatePropagation();return}
 if(b.id==='addPanel'){e.stopImmediatePropagation();showPicker(0,true);return}
 if(d.choose&&adding){
  e.stopImmediatePropagation();const id=Number(d.choose);
  if(!exact(id)||st.ids.includes(id)||st.ids.length>=rates[st.w].length)return;
  adding=false;$('picker').close();addFrame(id);return;
 }
},true);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;note='';
 if(d.skip)return;

 if(d.cat){category=d.cat;drawCollection();return}
 if(d.put){put(+d.put);return}
 if(d.drop){removePanel(+d.drop);return}
 if(d.add){const fromList=b.closest('#collection');addFrame(+d.add);if(fromList)wall();return}
 if(d.price||d.count||d.room||d.dir||d.move||b.id==='align')st.pos=null;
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

 else if(d.count)changeCount(+d.count);
 else if(d.dir){st.dir=d.dir;st.rise=0;paint()}
 else if(d.theme!==undefined){const preset=themes[+d.theme];use({...preset,w:ok(preset,st.w)?st.w:preset.w});$('stage').scrollIntoView({block:'nearest',behavior:'instant'})}
 else if(d.move){const [from,delta]=d.move.split(',').map(Number);const to=from+delta;[st.ids[from],st.ids[to]]=[st.ids[to],st.ids[from]];paint();document.querySelector('[data-change="'+to+'"]').focus({preventScroll:true})}
 else if(d.target!==undefined){active=+d.target;fillPicker();$('picker').scrollTop=0}
 else if(d.filter){filter=d.filter;fillPicker();$('picker').scrollTop=0}
 else if(d.choose)replacePhoto(+d.choose);
 else if(b.id==='browse')showPicker(0);
 else if(b.id==='reset'){use(themes[0]);$('notice').textContent='Back to Abaco Blues. Your saved preview is unchanged.'}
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
  return '<article><button class="tile" data-inspect="'+i+'" aria-label="Enlarge '+f.title+'"><img loading="lazy" alt="'+f.title+'" src="'+thumb(i)+'">'+(inSet>=0?'<span>On wall · '+(inSet+1)+'</span>':'')+'</button><div class="split"><b class="title">'+f.title+'</b>'+badge(dpi(i,exact(i)?st.w:[...widths].reverse().find(w=>exact(i,w))))+'</div><div class="small">'+(low?'Available up to '+inches(useW)+' wide':sizeNote(i)+' · '+f.series)+'</div><div class="actions">'+(inSet>=0?'<button class="link" data-drop="'+i+'" '+(st.ids.length===1?'disabled':'')+'>Remove</button><button class="outline" data-change="'+inSet+'">Change</button>':low?'<button class="outline" data-put="'+i+'">Replace at '+inches(useW)+'</button>':'<button class="link" data-put="'+i+'">Replace</button>'+(st.ids.length<rates[st.w].length?'<button class="outline" data-add="'+i+'">+ Add</button>':''))+'</div></article>'
 }).join('');
}
function put(i){
 active=choice;
 if(!exact(i)){st.w=[...widths].reverse().find(w=>exact(i,w));st.pos=null;note='All panels now '+inches(st.w)+' wide to fit the full photo at 150 PPI or higher.'}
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
 forgetRoom(); if(roomURL)URL.revokeObjectURL(roomURL);roomURL=pending;pending='';m.rooms.mine=roomURL;
 R.mine={x:768,y,k,span,top,end,ref:inches(v)+' reference · approximate scale'};
 st.room='mine';st.pos=null;st.rise=0;note='Drag prints to position them on your wall.';
 $('discard').hidden=false;document.querySelector('[data-room=mine]').hidden=false;
 $('cal').close();paint();
 const pos=box(),xx=Math.min(768+(span-g.w*k)/2,Math.max(768-(span-g.w*k)/2,x));
 st.pos=pos.map(([l,t])=>[l+xx-768,t]);paint();wall()
};
$('discard').onclick=()=>{
 forgetRoom(); if(st.room==='mine'){st.room='living';st.pos=null;st.rise=0}
 URL.revokeObjectURL(roomURL);roomURL='';delete R.mine;delete m.rooms.mine;
 $('discard').hidden=true;document.querySelector('[data-room=mine]').hidden=true;note='Room photo removed.';paint()
};

let preview=null,currentWall=null,historyWalls=[],adding=false;

// Preview a distinct compatible wall. Keep the complete original in memory until a decision.
const clone=v=>JSON.parse(JSON.stringify(v));
const numberName=n=>['','single','pair','trio','set of four'][n];
const sizeName=s=>inches(s.w)+' '+numberName(s.ids.length);
const priceFor=s=>rates[s.w]?.[s.ids.length-1];
const nameSet=s=>s.ids.map(id=>photos[id].title).join(' · ');
function offer(s,w,pair=false) {
 if(!widths.includes(w)||!ok(s)||!priceFor(s))throw Error('No matching format');
 const original=clone(s);
 if(s.w===w&&!pair)return null;
 const eligible=order.filter(i=>exact(i,w));
 const kept=s.ids.filter(i=>eligible.includes(i));
 const size=Math.min(eligible.length,pair?2:s.ids.length,rates[w].length);
 const ids=pair?[22,18]:[...kept,...eligible.filter(i=>!kept.includes(i))].slice(0,size);
 const changed=JSON.stringify(ids)!==JSON.stringify(s.ids);
 const trial={...clone(s),w,ids,dir:s.dir==='grid'&&size!==4?'row':s.dir,pos:null};
 if(changed)delete trial.name;
 let adjusted=!!s.pos;
 if(!fits(trial)){
   if(size>1&&fits({...trial,dir:'stack'})){trial.dir='stack';adjusted=true}
   else if(fits({...trial,dir:'row'})){trial.dir='row';adjusted=true}
   else return {original,requested:w,unavailable:true};
 }
 if(!priceFor(trial)||!ok(trial)||new Set(ids).size!==ids.length||!ids.length)throw Error('Unavailable arrangement');
 const g=layout(trial),t=travel(trial);
 if(t[0]>t[1])return {original,requested:w,unavailable:true};
 const rise=Math.max(t[0],Math.min(t[1],trial.rise||0));
 adjusted ||= rise!==(trial.rise||0);trial.rise=rise;
 const left=s.ids.filter(id=>!ids.includes(id));
 const why=[];
 if(left.some(id=>!Number.isInteger(height(id,w))))why.push('these photos need a panel height the lab does not offer here');
 if(left.some(id=>dpi(id,w)<150))why.push('the image falls below 150 PPI');
 return {original,trial,requested:w,adjusted,changed,left,why,span:[g.w,g.h],total:priceFor(trial)};
}
function remember(s){
 if(!s)return;
 historyWalls.push(clone(s));
 if(historyWalls.length>32)historyWalls.shift();
}
function restoreWall(s){
 preview=null;st=clone(s);memory=[...st.ids];choice=0;active=0;
 previous='';drag=null;note='';currentWall=clone(st);
 paint();
}
function beginTrial(w,pair=false){
 if(drag)return;
 const kept=preview?.original||st;
 const option=offer(kept,w,pair);
 if(!option){if(preview)restoreWall(kept);return;}
 preview=option;st=clone(option.trial||kept);note='';paint();
}
function decide(action){
 if(action==='undo'&&!preview&&historyWalls.length){restoreWall(historyWalls.pop());return}
 if(!preview)return;
 if(action==='back'){restoreWall(preview.original);return}
 if(action==='keep'&&preview.trial){
  remember(preview.original);restoreWall(preview.trial);
 }
}
function forgetRoom(){
 historyWalls=historyWalls.filter(v=>v.room!=='mine');
 if(currentWall?.room==='mine')currentWall=null;
}

function drawWidthChoice(){
 const viewing=!!preview, showing=preview?.requested||st.w;
 if(!viewing){
  if(currentWall&&JSON.stringify(currentWall)!==JSON.stringify(st))remember(currentWall);
  currentWall=clone(st);
 }
 document.body.classList.toggle('comparing',viewing);
 const widthsBox=$('widths');
 const savedSet=preview?.original||st;
 const nextFits=savedSet.ids.filter(id=>exact(id,18));
 
 const which=ids=>ids.length?ids.map(id=>photos[id].title).join(' + '):'none of yours';
 $('fitsBySize').textContent='16″ fits all 19 photos. 18–22″ fits Palm Shadows and White Ribbon. 24″ fits White Ribbon only.'+
   (nextFits.length?' Your photos that fit at 18–22″ include '+which(nextFits)+'.':'');
 if(!widthsBox.children.length)for(const width of widths){
   const btn=document.createElement('button');btn.type='button';btn.dataset.width=width;
   btn.textContent=inches(width);
   btn.setAttribute('aria-describedby','fitsBySize');
   btn.setAttribute('aria-label',width+' inches per panel, '+approvedSets[width].length+' compatible photos');
   widthsBox.append(btn);
 }
 for(const b of widthsBox.children)b.setAttribute('aria-pressed',String(Number(b.dataset.width)===showing));
 for(const root of all('.rooms,aside,.tip,.shelf,.inspire,#explore,#upload,#save,#collection,#quickEdit,#stage .art,#stage .hang'))root.inert=viewing;
 $('trialActions').hidden=!viewing;
 $('quickEdit').hidden=viewing;
 $('undoWall').disabled=viewing||!historyWalls.length;
 $('undoWall').textContent=historyWalls.length?'↶ Undo':'Undo';
 $('undoWall').title=historyWalls.length?'Return to '+sizeName(historyWalls.at(-1)):'No changes to undo';
 $('wallTotal').textContent='$'+priceFor(st);
 $('wallType').textContent=sizeName(st)+(viewing&&!preview.unavailable?' · Preview':'');
 if(viewing){
  const s=preview.original;
  $('backWall').textContent='Back to '+sizeName(s);
  $('keepWall').hidden=!!preview.unavailable;
  $('beforeWall').textContent=nameSet(s);
  $('preNote').textContent='Your '+sizeName(s)+' is held';
  if(preview.unavailable){
   $('explainWidth').textContent=inches(showing)+' doesn’t fit this wall at your room scale. The wall and total above are unchanged. Go back to pick a different room.';
  }else{
   $('keepWall').textContent='Keep '+sizeName(st);
   const reason=preview.changed?(preview.why.length?'Your full set can’t use this width because '+preview.why.join(' and ')+'. ':'')+'This preview uses '+nameSet(st)+'.':'Same photos in the same order.';
   $('explainWidth').textContent=reason+(preview.adjusted?' This preview realigns the panels. Back restores your placement.':'');
  }
 }else{
  $('quickList').innerHTML=st.ids.map((id,j)=>'<div class="editable"><button type="button" class="wallChange" data-change="'+j+'" aria-label="Swap '+photos[id].title+'"><img alt="" src="'+thumb(id)+'"><span>'+photos[id].title+'<small>Swap</small></span></button>'+(st.ids.length>1?'<button type="button" class="wallRemove" data-drop="'+id+'" aria-label="Remove '+photos[id].title+'"><span aria-hidden="true">−</span></button>':'')+'</div>').join('');
  $('addPanel').disabled=st.ids.length>=rates[st.w].length;
  $('addPanel').textContent=$('addPanel').disabled?'All available panels used':'+ Add photo';
 }
 drawCollection();
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&preview&&!document.querySelector('dialog[open]')){e.preventDefault();decide('back');document.querySelector('[data-width="'+st.w+'"]').focus({preventScroll:true})}
});
$('picker').addEventListener('close',()=>{adding=false});

initPresets();use(restore()||themes[0]);
if(restoredSizeChanged)$('notice').textContent='This older set fits at 16″. Your saved wall is unchanged.'+(note?' '+note:'');