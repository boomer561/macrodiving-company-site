// Local, per-entry restoration. Keep only the departure position and tile.
(() => {
 const key='anilaoReader';
 const grid=()=>document.querySelector('#page .lgGrid');
 function visit(){

   const saved=history.state?.[key], url=location.href;
   if (!saved || saved.guide!==G.id || saved.fragment!==location.hash || !Number.isFinite(saved.y)) return;
   let restored=false, frame=0, timer;
   const interrupts=['pointerdown','wheel','keydown','touchstart'];
   function finish(){
     restored=true;clearTimeout(timer);cancelAnimationFrame(frame);
     for(const evt of interrupts)window.removeEventListener(evt,finish,true);
   }
   function restore(){
     if(restored)return;
     finish();
     const current=history.state?.[key];
     if (url!==location.href||!current||current.y!==saved.y||current.tile!==saved.tile||current.guide!==saved.guide||current.fragment!==saved.fragment) return;
     const tile=Array.from(grid()?.querySelectorAll('a')||[]).find(a=>a.hash===saved.tile);
     if(tile)tile.focus({preventScroll:true});
     window.scrollTo({top:saved.y,behavior:'instant'});
   }
   for(const evt of interrupts)window.addEventListener(evt,finish,{passive:true,once:true,capture:true});
   // A background web view may suspend animation frames across history traversal.
   timer=setTimeout(restore,60);
   frame=requestAnimationFrame(()=>{if(!restored)frame=requestAnimationFrame(restore)});
 }
 document.addEventListener('click',ev=>{
   const a=ev.target.closest('a');
   if(!a || a.target || ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey ||
      a.pathname!==location.pathname || a.search!==location.search || !a.hash || a.hash===location.hash) return;
   const pos={guide:G.id,fragment:location.hash,y:scrollY,tile:a.matches('.lgTile')?a.hash:''};
   history.replaceState({...history.state,[key]:pos},'');
 },true);
 window.addEventListener('hashchange',visit);
 window.addEventListener('pageshow',visit);
})();
