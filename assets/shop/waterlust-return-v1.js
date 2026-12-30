(()=>{
  if(location.hash!=='#gear'||location.search!=='?item=waterlust'||document.body.dataset.page!=='gear')return;
  const a=document.getElementById('open-waterlust');
  if(!a)return;
  let interrupted=false;
  for(const e of ['keydown','pointerdown','wheel','touchstart'])addEventListener(e,()=>{interrupted=true},{once:true,passive:true});
  const show=()=>{if(interrupted||document.body.dataset.page!=='gear')return;
  if(a){a.focus({preventScroll:true});document.getElementById('waterlust-card').scrollIntoView({block:'center',behavior:'instant'});}
  };
  show();addEventListener('load',show,{once:true});
  if(typeof ResizeObserver==='function'){
    const ro=new ResizeObserver(()=>{if(interrupted)ro.disconnect();else show()});
    ro.observe(document.querySelector('main'));
    ro.observe(document.getElementById('waterlust-card'));
    setTimeout(()=>ro.disconnect(),10000);
  }
})();
