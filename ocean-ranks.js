/* No network or saved state. Scores are part of the page. */
(() => {
  'use strict';
  const buttons = Array.from(document.querySelectorAll('[data-oc-sort]'));
  const sort = document.getElementById('oc-order');
  const mapOrder = document.getElementById('tm-order');
  const switcher = sort || mapOrder;
  const method = document.querySelector('.oc-method');
  const sync = () => {
    if (!switcher) return;
    document.body.dataset.ocOrder = switcher.value;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.ocSort === sort.value));
    }
  };
  for (const button of buttons) {
    button.addEventListener('click', () => {
      sort.value = button.dataset.ocSort;
      sort.dispatchEvent(new Event('change', {bubbles:true}));
      sync();
    });
  }
  if (method) {
    const done = () => {
      method.open = false;
      const focus = buttons.find(button => button.dataset.ocSort === sort.value) || switcher;
      if (focus) {
        focus.focus({preventScroll:true});
        focus.scrollIntoView({block:'center'});
      }
    };
    method.querySelector('[data-oc-done]').addEventListener('click', done);
    method.addEventListener('keydown', e => {
      if (e.key === 'Escape' && method.open) {
        e.preventDefault();
        done();
      }
    });
  }
  sync();
  window.addEventListener('pageshow', sync);
  switcher?.addEventListener('change', sync);
  document.addEventListener('click', e => {
    if (e.target.closest('[data-clear], [data-suggestion], [data-reset], #tm-reset')) sync();
  });
  const card = document.querySelector('a[data-oc-back]');
  if (card) {
    const from = new URLSearchParams(location.search);
    const link = new URL(card.href);
    for (const k of ['q','kind','country','animal','species','ocean','sort','env','dive']) {
      const value = from.get(k);
      if (value && value.length <= 120) link.searchParams.set(k, value);
    }
    card.href = link.href;
  }
})();
