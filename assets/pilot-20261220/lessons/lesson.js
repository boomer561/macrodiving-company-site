
(() => {
 'use strict';
 for (const root of document.querySelectorAll('.mdlab')) {
   const player=root.querySelector('video');
   for (const panel of root.querySelectorAll('.lab-pick')) {
     const buttons=Array.from(panel.querySelectorAll('button[data-explain]'));
     const status=panel.querySelector('[role=status]');
     const reset=panel.querySelector('[data-again]');
     function pick(which) {
       buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===which)));
       status.textContent=which ? which.dataset.explain : '';
       reset.hidden=!which;
     }
     buttons.forEach(b=>{b.hidden=false;b.addEventListener('click',()=>pick(b));});
     reset.addEventListener('click',()=>{pick(null);buttons[0].focus();});
   }
   for (const toggle of root.querySelectorAll('[data-mark]')) {
      const img=toggle.closest('figure').querySelector('.lab-annotation');
      toggle.hidden=false;
      toggle.addEventListener('click',()=>{
        img.hidden=!img.hidden;
        toggle.setAttribute('aria-pressed',String(!img.hidden));
        toggle.textContent=img.hidden ? 'Compare two regions' : 'Hide markers';
      });
   }
   if (player) {
      const enable=()=>root.querySelectorAll('[data-at]').forEach(b=>{
        if (Number(b.dataset.at)<player.duration) b.hidden=false;
      });
      for (const b of root.querySelectorAll('[data-at]')) b.addEventListener('click',()=>{
        player.pause();
        player.currentTime=Number(b.dataset.at);
        player.focus({preventScroll:true});
        player.scrollIntoView({block:'center'});
      });
      player.addEventListener('loadedmetadata',enable);
      if (player.readyState>=1) enable();
   }
 }
})();
