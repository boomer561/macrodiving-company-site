(() => {
  'use strict';
  const root = document.getElementById('compare-muck');
  if (!root || typeof muckCompareData === 'undefined' || !muckCompareData.records.length) return;

  const records = [...muckCompareData.records].sort((a, b) => a.label.localeCompare(b.label, 'en'));
  const byId = new Map(records.map(row => [row.id, row]));
  // The named-sites edition has a separate catalogue key but covers the same strait.
  const area = row => row.id === 'lembeh-sites' ? 'lembeh' : row.areaKey;
  const max = Math.min(3, new Set(records.map(area)).size);
  const topics = [
    ['setting', 'Dive setting'],
    ['lookFor', 'What to look for'],
    ['photoTip', 'Photography'],
    ['planning', 'Planning the dive'],
    ['limit', 'Keep in mind']
  ];

  function readChoices() {
    const query = new URL(location.href).searchParams.get('muck');
    const ids = query === null ? ['lembeh', 'dauin', 'ambon', ...byId.keys()] : query.split(',');
    const rows = [];
    for (const id of ids) {
      const row = byId.get(id);
      if (row && !rows.some(other => area(row) === area(other))) rows.push(row);
      if (rows.length === (query === null ? Math.min(2, max) : max)) break;
    }
    return rows;
  }
  let choices = readChoices();

  function add(parent, tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }
  function button(parent, cls, text, action) {
    const el = add(parent, 'button', cls, text);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }
  function link(parent, text, path) {
    const el = add(parent, 'a', '', text);
    el.href = path;
    return el;
  }

  root.tabIndex = -1;
  const heading = add(root, 'div', 'mc-heading');
  add(heading, 'h2', '', 'Compare muck diving destinations');
  link(heading, 'Skip to photo stories', '#main');
  add(root, 'p', 'mc-intro', muckCompareData.intro);

  const picker = add(root, 'div', 'mc-picker');
  const hint = add(picker, 'p', 'mc-hint', 'Choose up to three places, one guide per area.');
  hint.id = 'mc-hint';
  const controls = add(picker, 'div', 'mc-controls');
  const slots = Array.from({ length: max }, (_, i) => {
    const box = add(controls, 'div', 'mc-slot');
    const number = add(box, 'label', 'mc-num', String(i + 1));
    const select = add(box, 'select');
    select.id = 'mc-place-' + (i + 1);
    number.htmlFor = select.id;
    select.autocomplete = 'off';
    select.setAttribute('aria-label', 'Destination ' + (i + 1));
    select.setAttribute('aria-describedby', hint.id);
    const prompt = ['Choose a place', 'Add a second place', 'Add a third place'][i];
    const placeholder = add(select, 'option', '', prompt);
    placeholder.value = '';
    placeholder.disabled = true;
    const options = records.map(row => {
      const option = add(select, 'option', '', row.label);
      option.value = row.id;
      return option;
    });
    select.addEventListener('change', () => {
      const next = byId.get(select.value);
      if (!next || choices.some((row, j) => j !== i && area(row) === area(next))) {
        select.value = choices[i]?.id || '';
        return;
      }
      choices[i] = next;
      commit();
    });
    const remove = button(box, 'mc-remove', 'Remove', () => {
      choices.splice(i, 1);
      commit();
      slots[i].select.focus({preventScroll: true});
    });
    return {box, select, options, remove};
  });

  const bar = add(picker, 'div', 'mc-bar');
  const status = add(bar, 'span', 'mc-status');
  status.setAttribute('role', 'status');
  const swaps = slots.slice(1).map((_, i) =>
    button(bar, 'mc-swap', 'Swap ' + (i + 1) + ' & ' + (i + 2), () => {
      [choices[i], choices[i + 1]] = [choices[i + 1], choices[i]];
      commit();
    })
  );
  const clear = button(bar, 'mc-clear', 'Clear all', () => {
    choices = [];
    commit();
    slots[0].select.focus({preventScroll: true});
  });
  const results = add(root, 'div', 'mc-results');

  function updateControls() {
    slots.forEach(({box, select, options, remove}, i) => {
      const current = choices[i];
      box.hidden = i > choices.length;
      options.forEach((option, j) => {
        option.disabled = choices.some((row, k) => k !== i && area(row) === area(records[j]));
      });
      select.value = current?.id || '';
      remove.hidden = !current;
      remove.setAttribute('aria-label', current ? 'Remove ' + current.label : 'Remove');
    });
    swaps.forEach((swap, i) => { swap.hidden = i + 1 >= choices.length; });
    clear.hidden = !choices.length;
    status.replaceChildren();
    add(status, 'span', '', choices.length + ' of ' + max + ' places');
    if (choices.length) add(status, 'span', 'mc-sr', ' selected in order. ' + choices.map(row => row.label).join(', '));
  }

  function render() {
    updateControls();
    results.replaceChildren();
    results.dataset.count = String(choices.length);
    if (!choices.length) return;
    const paths = add(results, 'div', 'mc-paths');
    choices.forEach(row => {
      const group = add(paths, 'div');
      add(group, 'h3', '', row.label);
      link(group, 'Open guide', row.guidePath).setAttribute('aria-label', 'Open guide for ' + row.label);
      link(group, 'Trip Map', 'trip-map.html?place=' + encodeURIComponent(row.id) + '&dive=muck')
        .setAttribute('aria-label', 'Trip Map for ' + row.label);
    });
    for (const [field, label] of topics) {
      const block = add(results, 'div', 'mc-topic');
      add(block, 'h3', '', label);
      const list = add(block, 'dl');
      for (const row of choices) {
        const cell = add(list, 'div');
        add(cell, 'dt', '', row.label);
        add(cell, 'dd', '', row[field]);
      }
    }
    const footer = add(results, 'div', 'mc-footer');
    link(footer, 'Change destinations', '#compare-muck');
    link(footer, 'See photo stories', '#main');
  }

  function commit() {
    const url = new URL(location.href);
    // An explicit empty value keeps Clear all empty after a round trip.
    url.searchParams.set('muck', choices.map(row => row.id).join(','));
    history.replaceState(history.state, '', url);
    render();
  }
  function restore() {
    const saved = readChoices();
    if (saved.length === choices.length && saved.every((row, i) => row === choices[i])) {
      updateControls();
    } else {
      choices = saved;
      render();
    }
  }
  render();
  window.addEventListener('pageshow', restore);
  window.addEventListener('popstate', restore);
})();
