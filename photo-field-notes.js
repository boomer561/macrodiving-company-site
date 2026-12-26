(() => {
  'use strict';
  const page=document.getElementById('page');
  const note=document.getElementById('ft-master');
  if (!page || !note) return;
  function attach() {
    const route=location.hash.slice(1);
    const heading=page.querySelector('h1');
    if (!heading || page.querySelector('[data-ft-mounted]')) return;
    if (route==='learn') {
      heading.after(note.content.cloneNode(true));
      return;
    }
    if (route!=='sites' && route!=='gallery') return;
    const link=document.createElement('a');
    link.href='#learn';
    link.textContent=route==='gallery' && note.dataset.hasPicks==='yes' ? 'See the featured photographs and camera notes' : 'Plan your photographs for these dives';
    const intro=document.createElement('p');
    intro.dataset.ftMounted='';
    intro.className='ft-jump';
    intro.append(link);
    if (route==='gallery' && note.dataset.hasPicks==='yes') {
      const featured=document.createElement('span');
      featured.className='ft-picks';
      for (const image of JSON.parse(note.dataset.album)) {
        const ref=[...page.querySelectorAll('button.photoBtn[data-open]')].find(b=>b.dataset.open===image.file);
        if (!ref) continue;
        const pick=document.createElement('button');
        pick.type='button';
        pick.dataset.open=ref.dataset.open;
        pick.textContent=image.label;
        pick.setAttribute('aria-haspopup','dialog');
        featured.append(pick);
      }
      if(featured.childElementCount)intro.append(featured);
    }
    const lead=heading.nextElementSibling;
    (lead && lead.classList.contains('lead') ? lead : heading).after(intro);
  }
  new MutationObserver(attach).observe(page,{childList:true});
  window.addEventListener('hashchange',attach);
  attach();
})();