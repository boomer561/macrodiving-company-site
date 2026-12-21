
'use strict';
(()=>{
 const id=k=>document.getElementById(k);
 const all=selector=>Array.from(document.querySelectorAll(selector));
 const keys=all('[data-ex]'),panels=all('[data-exercise]');
 const revealPair=id('pairFrames'),dlg=document.querySelector('dialog');
 const movie=id('night');
 function choose(n){
   for(const key of keys)key.setAttribute('aria-pressed',String(key.dataset.ex===n));
   for(const panel of panels)panel.hidden=panel.dataset.exercise!==n;
   revealPair.hidden=n!=='1';
 }
 function fromLink(){
   const hash=location.hash;
   const match=/^#exercise-([012])$/.exec(hash);
   if(match)choose(match[1]);
   else if(hash==='#pairFrames'){
     choose('1');revealPair.open=true;revealPair.scrollIntoView({block:'start'})
   }else if(hash==='#quickExercises')id('quickExercises').open=true;
   else if(hash==='#sources')id('sources').open=true;
 }
 for(const key of keys)key.addEventListener('click',()=>{
   const n=key.dataset.ex;
   choose(n);
   // Leave the selector and focus in place while recording a shareable deep link.
   const hash='#exercise-'+n;
   if(location.hash!==hash){
     try{history.pushState(null,'',hash)}
     catch{location.hash=hash}
   }
 });
 addEventListener('hashchange',fromLink);
 addEventListener('popstate',()=>{if(!location.hash)choose('0');else fromLink()});
 fromLink();
 for(const btn of all('[data-reveal]')){
   const name=btn.dataset.reveal,mark=id(name),cue=id('cue-'+name),original=btn.textContent;
   cue.setAttribute('aria-live','polite');
   btn.onclick=()=>{
     const active=mark.hasAttribute('hidden');
     mark.toggleAttribute('hidden',!active);
     cue.hidden=!active;
     btn.setAttribute('aria-expanded',String(active));
     btn.textContent=active?'Hide markings':original;
   }
 }
 const identify=document.querySelector('[data-find]'),ident=id('shrimpID'),initial=identify.textContent;
 identify.onclick=()=>{
   ident.hidden=!ident.hidden;
   identify.setAttribute('aria-expanded',String(!ident.hidden));
   identify.textContent=ident.hidden?initial:'Hide shrimp identification'
 };
 const photos=all('#practice .photo');
 let trigger,current,list;
 function view(index){
   current=(index+list.length)%list.length;
   const target=list[current], img=target.querySelector('img');
   id('full').src=img.src;
   id('full').alt=img.alt;
   id('counter').textContent=list.length>1?'Nudi Falls · '+(current+1)+' of '+list.length:'Lembeh Strait';
   id('credit').replaceChildren(...Array.from(id('credit-'+target.dataset.key).childNodes,n=>n.cloneNode(true)));
   id('step').hidden=list.length<2;
   dlg.scrollTop=0
 }
 id('credit').setAttribute('aria-live','polite');
 photos.forEach(button=>button.onclick=()=>{
   trigger=button;
   movie.pause();
   list=photos.filter(b=>!b.closest('[hidden],details:not([open])'));
   view(list.indexOf(button));dlg.showModal()
 });
 id('close').onclick=()=>dlg.close();
 id('prev').onclick=()=>view(current-1);
 id('next').onclick=()=>view(current+1);
 dlg.onkeydown=e=>{
   if(e.key==='ArrowLeft')view(current-1);
   if(e.key==='ArrowRight')view(current+1)
 };
 dlg.onclick=e=>{
   if(e.target!==dlg)return;
   const r=dlg.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
 };
 dlg.onclose=()=>{
   id('full').removeAttribute('src');
   (trigger.closest('[hidden],details:not([open])')?keys.find(b=>b.getAttribute('aria-pressed')==='true'):trigger).focus({preventScroll:true})
 };
 id('quickExercises').addEventListener('toggle',e=>{if(!e.target.open)movie.pause()});
 addEventListener('pagehide',()=>movie.pause())
})();
