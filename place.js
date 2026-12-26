(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const body = document.body, place = body.dataset.place;
  const label = document.querySelector('#home h1').textContent;
  const originalTitle = document.title;

  // Keep both the chapter fragment and the referring list's display filters.
  const filters = new URLSearchParams(location.search);
  const map = filters.get('from') === 'map';
  const returning = new URL(map ? '../../trip-map.html' : '../../destinations.html', location.href);
  const fields = ['animal', 'species', 'env', 'dive', 'ocean','sort', 'q',
                  ...(map ? ['month', 'place', 'area', 'members', 'atlas'] : ['kind', 'country'])];
  for (const key of fields) {
    const value = filters.get(key);
    if (value && value.length <= 120) returning.searchParams.set(key, value);
  }
  const guide = filters.get('guide');
  if (guide && guide === body.dataset.source) returning.hash = (map ? 'row-' : 'place-') + guide;
  for (const anchor of all('a[data-return]')) {
    anchor.href = returning.href;
    anchor.textContent = map ? 'Back to Trip Map' : 'All destinations';
  }

  const menu = byId('contents'), panel = byId('chapters');
  function showMenu(open) {
    panel.hidden = !open;
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => {
    showMenu(panel.hidden);
    if (!panel.hidden) panel.querySelector('a').focus({preventScroll: true});
  });
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    byId('main').focus({preventScroll: true});
    window.scrollTo(0, 0);
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (!panel.hidden && event.key === 'Escape') {
      event.preventDefault();
      showMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!panel.hidden && event.target !== menu && !panel.contains(event.target)) showMenu(false);
  });

  // Search operates on the current chapter only. A direct link to a saved
  // item always reveals it, even after a different search in that chapter.
  function search(input) {
    const page = byId(input.dataset.search);
    const cards = all('.pgItem', page);
    const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const words = normalize(input.value.trim()).split(/\s+/);
    let count = 0;
    for (const article of cards) {
      const text = normalize(article.textContent);
      article.hidden = !words.every(word => text.includes(word));
      if (!article.hidden) count++;
    }
    page.querySelector('[data-found]').textContent = count
      ? count + ' of ' + cards.length + ' shown'
      : 'No matches. Try a shorter search or clear the field.';
  }
  for (const input of all('input[data-search]')) {
    input.addEventListener('input', () => search(input));
    search(input);
  }

  const pages = all('[data-page]'), full = byId('complete');
  const aliases = new Map([['animals', 'marine-life'], ['when', 'when-to-dive'], ['plan', 'trip-planner'],
    ['notes', 'notebook'], ['choice', 'blackwater'], ['blackwater-photos', 'blackwater']]);
  function openChapter(onEntry) {
    let hash = location.hash.slice(1);
    try { hash = decodeURIComponent(hash); } catch { hash = ''; }
    const node = byId(aliases.get(hash) || hash);
    const page = node === full ? full : node?.closest('[data-page]') || byId('home');
    const target = node === full || node?.closest('[data-page]') ? node : page;
    showMenu(false);
    if (byId('viewer').open) byId('viewer').close();
    body.dataset.chapter = page.id;
    full.hidden = page !== full;
    if (page === full) {
      for (const field of all('input[data-search]')) {
        field.value = '';
        search(field);
      }
    }
    for (const section of pages) {
      section.hidden = page === full ? section.id === 'home' : section !== page;
      const heading = section.querySelector('h2');
      if (heading) heading.setAttribute('aria-level', section === page && section.id !== 'home' ? '1' : '2');
    }
    for (const link of all('#chapters a')) {
      if (link.hash === '#' + page.id && link.pathname === location.pathname) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    document.title = page.id === 'home' ? originalTitle :
      (page === full ? 'Full guide' : page.querySelector('h2').textContent) + ' · ' + label + ' | Macro Diving';
    if (target.hidden && target.classList.contains('pgItem')) {
      const box = page.querySelector('input[data-search]');
      if (box) { box.value = ''; search(box); }
    }
    if (target === page) window.scrollTo(0, 0);
    else target.scrollIntoView({block: 'start'});
    if (!onEntry || hash) {
      target.tabIndex = -1;
      target.focus({preventScroll: true});
    }
  }
  window.addEventListener('hashchange', () => openChapter(false));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      openChapter(false);
    }
  });

  // One lightbox for the original uncropped image files, including tile credits.
  const viewer = byId('viewer'), photos = all('.pgThumb');
  let position = 0, opener = null;
  function project(index) {
    position = (index + photos.length) % photos.length;
    const photo = photos[position], source = photo.querySelector('img');
    byId('fullPhoto').src = photo.href;
    byId('fullPhoto').alt = source.alt;
    byId('photoInfo').replaceChildren(photo.nextElementSibling.cloneNode(true));
    byId('photoCount').textContent = (position + 1) + ' / ' + photos.length;
    viewer.scrollTop = 0;
  }
  for (const anchor of all('[data-photo]')) {
    anchor.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || !viewer.showModal) return;
      const index = photos.findIndex(item => item.href === anchor.href);
      if (index < 0) return;
      event.preventDefault();
      opener = anchor;
      project(index);
      viewer.showModal();
    });
  }
  byId('prevPhoto').onclick = () => project(position - 1);
  byId('nextPhoto').onclick = () => project(position + 1);
  byId('closePhoto').onclick = () => viewer.close();
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      project(position + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('close', () => {
    if (opener?.closest('[data-page]')?.hidden === false) opener.focus({preventScroll: true});
    opener = null;
  });

  // Estimate entered lines in integer hundredths. Never sum across currencies
  // or turn a missing rate into a free outing.
  function totals() {
    const sums = new Map();
    let unfinished = 0;
    const money = (cents, currency) =>
      currency + ' ' + (cents / 100).toLocaleString('en', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    for (const row of all('.pgCost')) {
      const [price, qty] = all('input[type=number]', row);
      const currency = row.querySelector('select').value;
      const output = row.querySelector('output');
      if (!qty.validity.valid || !qty.value || qty.valueAsNumber !== 0 && (!price.value || !price.validity.valid)) {
        output.textContent = !qty.validity.valid || !qty.value ? 'Check quantity' : 'Check price';
        unfinished++;
      } else if (qty.valueAsNumber === 0) {
        output.textContent = '—';
      } else {
        const cents = Math.round(price.valueAsNumber * 100) * qty.valueAsNumber;
        sums.set(currency, (sums.get(currency) || 0) + cents);
        output.textContent = money(cents, currency);
      }
    }
    let total = Array.from(sums, ([currency, cents]) => money(cents, currency)).join(' · ') || 'No costs included';
    if (unfinished) total += ' · ' + unfinished + ' incomplete ' + (unfinished === 1 ? 'row' : 'rows') + ' excluded';
    byId('bookTotal').textContent = byId('estimateTotal').textContent = total;
  }

  const storageKey = 'macro-diving.place-notebook.v1.' + place;
  const inputs = all('[data-store]');
  const defaults = inputs.map(input => input.value);
  const choices = all('[data-add]'), kept = byId('kept');
  const saved = new Set();
  const notice = document.querySelector('.pgNotice');
  let timer, previous = null, editable = true;
  function status(text, announce = false) {
    for (const line of all('.pgSave')) line.textContent = text;
    if (announce) {
      clearTimeout(timer);
      notice.textContent = text;
      notice.hidden = false;
      timer = setTimeout(() => { notice.hidden = true; }, 4500);
    }
  }
  function store(announce = false, clear = false) {
    try {
      if (!editable || localStorage.getItem(storageKey) !== previous) {
        status('Notebook changed elsewhere or unreadable. New edits stay on this page only. Reload to see stored notes.', true);
        return false;
      }
      if (clear) {
        localStorage.removeItem(storageKey);
        previous = null;
      } else {
        const fields = Object.fromEntries(inputs.map(input => [input.dataset.store, input.value]));
        const data = JSON.stringify({fields, picks: Array.from(saved)});
        localStorage.setItem(storageKey, data);
        previous = data;
      }
      status(clear ? 'Notebook cleared in this browser.' : 'Notebook saved in this browser.', announce);
      return true;
    } catch {
      status('Browser storage unavailable. Unsaved edits will be lost on reload.', true);
      return false;
    }
  }
  function refreshBook() {
    kept.replaceChildren();
    for (const button of choices) {
      const key = button.dataset.add, active = saved.has(key);
      button.setAttribute('aria-pressed', String(active));
      const name = key === 'home' ? 'destination' : 'to notebook';
      button.querySelector('span').textContent = active ? 'Saved' : 'Save ' + name;
      const title = key === 'home' ? label : byId(key).querySelector('h3').textContent;
      button.setAttribute('aria-label', (active ? 'Remove from notebook' : 'Save ' + name) + ' · ' + title);
      if (active) {
        const item = document.createElement('li'), link = document.createElement('a');
        link.href = '#' + key;
        link.textContent = title;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = 'Remove';
        remove.setAttribute('aria-label', 'Remove ' + title + ' from notebook');
        remove.onclick = () => {
          const index = Array.from(kept.children).indexOf(item);
          saved.delete(key);
          refreshBook();
          store();
          (kept.children[index]?.querySelector('a') || kept.lastElementChild?.querySelector('a') ||
            byId('notebook').querySelector('.pgLinks a')).focus();
        };
        item.append(link, remove);
        kept.append(item);
      }
    }
    byId('bookEmpty').hidden = Boolean(kept.children.length);
  }
  for (const button of choices) {
    button.onclick = () => {
      const id = button.dataset.add;
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      refreshBook();
      store(true);
    };
  }
  try {
    previous = localStorage.getItem(storageKey);
    if (previous !== null) {
      const model = JSON.parse(previous);
      if (!model || typeof model.fields !== 'object' || !model.fields || !Array.isArray(model.picks)) throw Error();
      for (const input of inputs) {
        const value = model.fields[input.dataset.store];
        if (typeof value === 'string') input.value = value;
      }
      for (const button of choices) if (model.picks.includes(button.dataset.add)) saved.add(button.dataset.add);
      status('Opened notebook saved in this browser.');
    }
  } catch {
    editable = false;
    status('Stored notebook unavailable. Edits stay on this page only.');
  }
  refreshBook();
  totals();
  for (const input of inputs) {
    input.addEventListener('input', () => {
      if (input.closest('.pgCost')) totals();
      store();
    });
  }
  byId('saveNotes').onclick = () => store(true);
  const clearBox = document.querySelector('.pgClear');
  const cancel = () => { clearBox.open = false; clearBox.querySelector('summary').focus(); };
  byId('cancelClear').onclick = cancel;
  byId('doClear').onclick = () => {
    if (!store(true, true)) return;
    inputs.forEach((input, i) => { input.value = defaults[i]; });
    saved.clear();
    totals();
    refreshBook();
    cancel();
  };

  body.classList.add('pgReady');
  openChapter(true);
})();

