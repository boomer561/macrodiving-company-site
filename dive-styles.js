(() => {
  'use strict';
  // Carry the directory or map selection without copying free-form state to another origin.
  const query = new URLSearchParams(location.search);
  const fromMap = query.get('from') === 'map';
  const fromList = query.get('from') === 'directory';
  const params = (map) => {
    const q = new URLSearchParams();
    for (const k of ['animal', 'env', 'dive', 'q', 'ocean','sort', 'species', ...(map ? ['month','area','place','members','atlas'] : ['country','kind'])]) {
      const value = query.get(k);
      if (value) q.set(k, value.slice(0, 160));
    }
    return q;
  };
  if (fromMap || fromList) {
    const returnLink = document.getElementById('style-return');
    const url = new URL(fromMap ? 'trip-map.html' : 'destinations.html', location.href);
    url.search = params(fromMap);
    const id = query.get('guide');
    if (id && /^[a-z0-9-]+$/.test(id)) url.hash = (fromMap ? 'row-' : 'place-') + id;
    returnLink.href = url.href;
    returnLink.textContent = fromMap ? 'Back to Trip Map' : 'Back to destinations';
    document.querySelectorAll('[data-peer]').forEach(a => {
      const peer = new URL(a.href);
      peer.search = params(fromMap);
      peer.searchParams.set('from', fromMap ? 'map' : 'directory');
      a.href = peer.href;
    });
  }
  const menu = document.querySelector('.top .menu');
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  const frames = document.getElementById('style-frame');
  if (frames && frames.showModal) {
    let last;
    frames.querySelector('button').addEventListener('click', () => frames.close());
    frames.addEventListener('close', () => last?.focus({preventScroll:true}));
    for (const opener of document.querySelectorAll('.style-photo > a')) {
      opener.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        last = opener;
        const p = opener.querySelector('img').cloneNode();
        p.loading = 'eager';
        const caption = opener.closest('figure').querySelector('figcaption').cloneNode(true);
        frames.querySelector('figure').replaceChildren(p,caption);
        frames.showModal();
        frames.scrollTop = 0;
        frames.querySelector('button').focus();
      });
    }
  }
  const compare = document.getElementById('compare-blackwater');
  if (!compare) return;
  const selectors = [...compare.querySelectorAll('select')];
  function choose() {
    selectors.forEach((select, index) => {
      for (const option of select.options) {
        option.disabled = option.value === selectors[1-index].value;
      }
      for (const note of select.closest('.style-area').querySelectorAll('article')) {
        note.hidden = note.dataset.place !== select.value;
      }
    });
    compare.querySelector('[role=status]').textContent = 'Comparing ' +
      selectors.map(s => s.selectedOptions[0].textContent).join(' and ') + '.';
  }
  selectors.forEach(s => s.addEventListener('change',choose));
  choose();
  window.addEventListener('pageshow',choose);
})();
