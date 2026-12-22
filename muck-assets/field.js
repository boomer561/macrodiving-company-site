(()=>{
 const tabs=Array.from(document.querySelectorAll('[role=tab]'));
 const sections=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
 function choose(i,focus){
  tabs.forEach((t,j)=>{const on=i===j;t.tabIndex=on?0:-1;t.setAttribute('aria-selected',String(on));sections[j].hidden=!on;sections[j].classList.toggle('active',on)});
  if(focus)tabs[i].focus();
 }
 tabs.forEach((t,i)=>{
  t.addEventListener('click',()=>choose(i,false));
  t.addEventListener('keydown',e=>{
   const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
   if(typeof next==='number'){e.preventDefault();choose(next,true)}
  });
 });
 choose(0,false);
 const modal=document.getElementById('viewer'),pic=document.getElementById('full'),close=document.getElementById('dismiss');
 let from;
 document.querySelectorAll('.enlarge').forEach(a=>a.addEventListener('click',e=>{
  if(!modal.showModal||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return;
  e.preventDefault();from=a;const img=a.querySelector('img');const f=a.closest('figure');
  pic.alt=img.alt;pic.src=img.currentSrc||img.src;
  document.getElementById('fullTitle').textContent=f.querySelector('h3').textContent;
  document.getElementById('sourceCredit').replaceChildren(f.querySelector('small').cloneNode(true));
  modal.showModal();close.focus();
 }));
 close.addEventListener('click',()=>modal.close());
 modal.addEventListener('close',()=>{if(from)from.focus({preventScroll:true})});
 document.addEventListener('keydown',e=>{const m=document.querySelector('.menu');if(e.key==='Escape'&&m.open&&!modal.open){m.open=false;m.querySelector('summary').focus()}});
})();