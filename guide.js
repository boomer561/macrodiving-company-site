'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const dlg=$('dialog'), box=$('.view'), big=$('.view img');
let zoom=1,ret=null,drag=null;
function size(r=1){
 const x=(box.scrollLeft+box.clientWidth/2)/(box.scrollWidth||1),y=(box.scrollTop+box.clientHeight/2)/(box.scrollHeight||1);
 zoom=r;box.classList.toggle('big',r>1);big.style.width=r*100+'%';big.style.height=r*100+'%';
 box.scrollLeft=box.scrollWidth*x-box.clientWidth/2;box.scrollTop=box.scrollHeight*y-box.clientHeight/2;
 $('#scale').textContent=Math.round(r*100)+'%';$('#up').disabled=r>=4;$('#down').disabled=r<=1;
}
all('.zoom').forEach(b=>b.addEventListener('click',()=>{
 ret=b;let parent=b.closest('figure,article'),im=parent.querySelector('img');
 big.src=im.src;big.alt=im.alt;$('#viewName').textContent=b.dataset.title;
 $('.under .credit').innerHTML=parent.querySelector('.credit').innerHTML;
 dlg.showModal();size();$('#close').focus({preventScroll:true});
}));
$('#up').onclick=()=>size(Math.min(4,zoom*2));$('#down').onclick=()=>size(Math.max(1,zoom/2));$('#fit').onclick=()=>size();
$('#close').onclick=()=>dlg.close();dlg.onclose=()=>{drag=null;ret?.focus({preventScroll:true})};
box.onpointerdown=e=>{if(zoom>1&&e.pointerType==='mouse'){drag=[e.clientX,e.clientY,box.scrollLeft,box.scrollTop];box.setPointerCapture(e.pointerId)}};
box.onpointermove=e=>{if(drag){box.scrollLeft=drag[2]-e.clientX+drag[0];box.scrollTop=drag[3]-e.clientY+drag[1]}};
box.onpointerup=box.onpointercancel=box.onlostpointercapture=()=>drag=null;
const valid=new URLSearchParams()
for (const key of ['q','group','habitat','place']) {
 const value=new URLSearchParams(location.search).get(key)
 if (value) valid.set(key,value)
}
if(valid.size){
 all('[data-back],[data-keep]').forEach(a=>{
  const href=a.getAttribute('href').split('#')
  a.setAttribute('href',href[0]+'?'+valid.toString()+(href[1]?'#'+href[1]:''))
 })
 const back=$('[data-back]')
 back.lastChild.textContent='Back to results'
}
function expand(hash){
 const dest=document.getElementById(hash.slice(1))
 const details=dest?.closest('details')
 if(details)details.open=true
}
all('[data-cite],[data-open]').forEach(a=>a.addEventListener('click',()=>expand(a.hash)))
expand(location.hash)
window.addEventListener('hashchange',()=>expand(location.hash))
const links=all('.sections a')
const targets=links.map(a=>document.getElementById(a.hash.slice(1)))
let ticking=false
function current(){
 ticking=false
 let pos=0
 targets.forEach((t,i)=>{if(t.getBoundingClientRect().top<=Math.min(innerHeight*.32,210))pos=i})
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)pos=targets.length-1
 links.forEach((a,i)=>{if(i===pos)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
function update(){if(!ticking){ticking=true;requestAnimationFrame(current)}}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
current()
