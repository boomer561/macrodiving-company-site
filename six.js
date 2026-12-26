// The comparison and guide share only the public filter state in their links.
// Nothing here reads a notebook, saved stops, storage or device location.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const destinations = new Map([
    ['map', ['/trip-map.html', 'Trip Map']],
    ['directory', ['/destinations.html', 'destinations']]
  ]);
  const publicFilters = [
    'q', 'dive', 'animal', 'species', 'env', 'ocean','sort', 'kind', 'country', 'group',
    'habitat', 'month', 'area', 'place', 'members', 'atlas', 'guide'
  ];
  function context(params, origin) {
    const result = new URLSearchParams();
    for (const key of publicFilters) {
      const value = params.get(key);
      if (value && value.length <= 120) result.set(key, value);
    }
    const cmp = params.get('cmp');
    if (origin === 'map' && cmp && /^[a-z0-9-]{1,50}(?:,[a-z0-9-]{1,50}){0,2}$/.test(cmp)) {
      result.set('cmp', cmp);
    }
    return result;
  }

  const guide = byId('ocean-pilot');
  if (guide) {
    const params = new URLSearchParams(location.search);
    const returning = params.get('from') === 'comparison';
    const origin = params.get(returning ? 'via' : 'from');
    const link = byId('six-return');
    const back = new URL('/ocean-comparison.html', location.origin);
    back.search = context(params, origin);
    if (destinations.has(origin)) back.searchParams.set('from', origin);
    for (const key of ['match', 'sixSort', 'sixFactor']) {
      if (params.has(key)) back.searchParams.set(key, params.get(key));
    }
    if (!returning && params.has('match')) link.textContent='Compare matching places →';
    if (returning) {
      back.hash = 'six-' + guide.dataset.sixId;
      link.textContent = '← Back to comparison';
    }
    link.href = back.href;

    // Run after the established guide routers, which may focus their home on entry.
    const reveal = () => {
      if (location.hash !== '#ocean-pilot') return;
      requestAnimationFrame(() => {
        if (location.hash !== '#ocean-pilot') return;
        guide.querySelector('.six-more').open = true;
        guide.focus({preventScroll: true});
        guide.scrollIntoView({block: 'start'});
      });
    };
    window.addEventListener('hashchange', reveal);
    if (document.readyState === 'complete') reveal();
    else document.addEventListener('DOMContentLoaded', reveal, {once: true});
    return;
  }

  const sort = byId('six-sort');
  if (!sort) return;
  const choice = byId('six-choice');
  const list = byId('six-places');
  const cards = Array.from(list.querySelectorAll('.six-card'));
  const factors = Array.from(choice.options);
  const panels = Array.from(document.querySelectorAll('[data-six-chart]'), node => ({
    node,
    bars: new Map(Array.from(node.querySelectorAll('[data-six-row]'), a => [a.dataset.sixRow, a]))
  }));
  const nameOrder = new Intl.Collator('en', {sensitivity: 'base'});
  function compare(a, b) {
    const field = sort.value;
    if (field !== 'name') {
      const x = a.dataset[field], y = b.dataset[field];
      // A genuine zero is a mark. An absent mark is always last.
      if ((x === '') !== (y === '')) return x === '' ? 1 : -1;
      if (Number(x) !== Number(y)) return Number(y) - Number(x);
    }
    return nameOrder.compare(a.dataset.name, b.dataset.name);
  }

  function restoreFocus() {
    const id = history.state?.sixReturn;
    const target = cards.find(card => !card.hidden && card.id === (id || location.hash.slice(1)));
    if (id) history.replaceState({...history.state, sixReturn: null}, '');
    if (!target) return;
    requestAnimationFrame(() => {
      if (target.hidden) return;
      // A browser Back restores the original link. The explicit return opens the card.
      const focus = id ? target.querySelector('.six-guide') : target;
      focus.focus({preventScroll: true});
      focus.scrollIntoView({block: id ? 'center' : 'start'});
    });
  }

  function draw() {
    const params = new URLSearchParams(location.search);
    const origin = params.get('from');
    const source = destinations.get(origin);
    const original = context(params, origin);
    const back = byId('six-origin');
    back.hidden = !source;
    if (source) {
      const url = new URL(source[0], location.origin);
      url.search = original;
      url.hash = 'pilot-entry';
      back.href = url.href;
      back.textContent = '← Back to ' + source[1];
    }
    sort.value = params.get('sixSort') || 'score';
    if (!sort.value) sort.value = 'score';
    const axis = factors.find(o => o.dataset.axis === params.get('sixFactor'))
      || factors.find(o => o.dataset.axis === sort.value) || factors[0];
    choice.value = axis.value;
    // Only the six released place IDs can ever be selected. Empty or unrecognised
    // explicit sets have no matches. Absence of a set means the complete comparison.
    const requested = new Set((params.get('match') || '').split(','));
    const ordered = [...cards].sort(compare);
    const matches = ordered.filter(card =>
      !params.has('match') || (!requested.has('none') && requested.has(card.dataset.sixId))
    );
    const count = matches.length;
    const all = count === cards.length;
    list.hidden = !count;
    document.querySelector('.six-chart').hidden = !count;
    sort.parentElement.hidden = !count;
    const explore = byId('six-explore');
    explore.hidden = !count;
    explore.textContent = all ? 'Explore the six' : 'View matches';
    const unfiltered = new URL(location.href);
    unfiltered.searchParams.delete('match');
    unfiltered.hash = '';
    byId('six-all').hidden = all;
    byId('six-all').href = unfiltered.href;
    const orderText = sort.value === 'name' ? 'Name A to Z' : sort.selectedOptions[0].text + ' · Highest first';
    byId('six-status').textContent = count
      ? count + ' of 6 places · ' + orderText
      : 'None of these six places match your filters. You can still compare all six here.';

    original.set('from', 'comparison');
    if (source) original.set('via', origin);
    if (params.has('match')) original.set('match', params.get('match'));
    original.set('sixSort', sort.value);
    original.set('sixFactor', axis.dataset.axis);
    for (const card of ordered) {
      card.hidden = !matches.includes(card);
      const link = card.querySelector('.six-guide');
      const url = new URL(link.href);
      url.search = original;
      link.href = url.href;
    }
    if (ordered.some((card, i) => list.children[i] !== card)) list.append(...ordered);
    for (const {node, bars} of panels) {
      node.hidden = node.dataset.sixChart !== choice.value;
      const sequence = ordered.map(card => {
        const bar = bars.get(card.dataset.sixId);
        bar.hidden = card.hidden;
        return bar;
      });
      if (sequence.some((bar, i) => node.children[i + 1] !== bar)) node.append(...sequence);
    }
  }

  function update(event) {
    const url = new URL(location.href);
    const matching = factors.find(o => o.dataset.axis === sort.value);
    if (event.target === sort && matching) choice.value = matching.value;
    url.searchParams.set('sixSort', sort.value);
    url.searchParams.set('sixFactor', choice.selectedOptions[0].dataset.axis);
    url.hash = '';
    history.pushState(null, '', url);
    draw();
  }
  byId('six-default').hidden = true;
  choice.hidden = false;
  sort.addEventListener('change', update);
  choice.addEventListener('change', update);
  list.addEventListener('click', event => {
    const link = event.target.closest('.six-guide');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey) return;
    history.replaceState({...history.state, sixReturn: link.closest('.six-card').id}, '');
  });
  window.addEventListener('pageshow', () => { draw(); restoreFocus(); });
  window.addEventListener('popstate', () => { draw(); restoreFocus(); });
  draw();
})();
