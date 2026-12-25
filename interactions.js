'use strict';
(() => {
  const menu = document.querySelector('.menu');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  const choices = Array.from(document.querySelectorAll('[data-species]'));
  const notes = Array.from(document.querySelectorAll('.story'));
  function choose(id, move) {
    if (!notes.some(note => note.id === id)) return;
    for (const note of notes) note.hidden = note.id !== id;
    for (const link of choices) {
      if (link.dataset.species === id) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
    const current = choices.find(choice => choice.dataset.species === id);
    if (current) document.querySelector('#selected-note').textContent = current.textContent + ' field note';
    if (move) {
      const place = document.querySelector('#animals');
      place.setAttribute('tabindex','-1');
      place.scrollIntoView({block:'start'});
      place.focus({preventScroll:true});
    }
  }
  if (notes.length) {
    document.documentElement.classList.add('ready');
    choose('shrimp',false);
    choose(location.hash.slice(1),true);
    window.addEventListener('hashchange',() => choose(location.hash.slice(1),true));
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = event.target;
    const link = target.closest('a');
    if (!menu.contains(target) || link) menu.open = false;
    const box = target.closest('dialog');
    if (box && (target.closest('[data-close]') || (link && link.hash))) box.close();
    if (!link) return;
    const key = link.dataset.view;
    if (key) {
      const modal = document.getElementById('zoom-' + key);
      if (!modal || typeof modal.showModal !== 'function') return;
      event.preventDefault();
      modal.showModal();
      modal.scrollTop = 0;
      return;
    }
    const path = link.getAttribute('href');
    if (!path.startsWith('#') || !notes.some(note => note.id === path.slice(1))) return;
    event.preventDefault();
    if (location.hash !== path) location.hash = path;
    choose(path.slice(1),true);
  });
})();
;(() => {
  for (const nav of document.querySelectorAll('header .mast nav')) {
    const items=[...nav.querySelectorAll('a')];
    const gear=items.find(item=>item.getAttribute('href')?.endsWith('learn.html?topic=gear'));
    if (!gear || items.some(item=>item.pathname==='/shop.html')) continue;
    const link=document.createElement('a');
    link.href='/shop.html';
    link.textContent='Shop';
    gear.after(link);
  }
})();
