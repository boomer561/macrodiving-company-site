/* Match only the records supplied for each guide, including offshore editions. */
const waterFilters = (() => {
  'use strict';
  const panel = document.getElementById('underwater');
  const field = key => (key==="dive" && document.getElementById("tm-explore") || panel).querySelector('[name="' + key + '"]');
  const env = field('env'), dive = field('dive'), animal = field('animal');
  const controls = [env, dive, animal];
  const options = new Map([...underwaterData.options, ...animalData.options].map(r => [r.id, r]));
  const animalIDs = new Set(animalData.options.map(row => row.id));
  const records = new Map(underwaterData.records.map(r => [r.id, r]));
  const sightings = new Map(animalData.records.map(r => [r.id, r]));
  const reset = panel.querySelector('.uw-clear');
  const clearAnimal = panel.querySelector('.uw-any');
  const hint = panel.querySelector('.uw-hint');

  const types = new Set(['muck','blackwater']);
  const grouping = [
    [env, 'Bottom', ['sand','rock','rubble']],
    [env, 'Structure', ['reef','wall','wreck','sponge','pier']],
    [env, 'Living cover', ['seagrass','kelp','mangrove']],
    [env, 'Water', ['lagoon','estuary','open-water']],
    [dive, 'Dive style', ['blackwater','muck']]
  ];
  for (const [target,title,keys] of grouping) {
    const group = document.createElement('optgroup');
    group.label = title;
    for (const key of keys) group.append(new Option(options.get(key).label,key));
    target.append(group);
  }
  for (const {label,id} of animalData.options) animal.append(new Option(label,id));
  const label = id => options.get(id)?.label || '';
  const names = (id,fn) => records.get(id).labels.filter(fn).map(label);
  const includes = (id,key) => types.has(key) ? diveDiscovery.record(id).styles.includes(key) : !key || (animalIDs.has(key) ? sightings : records).get(id).labels.includes(key);
  const accepts = id => controls.every(control => includes(id,control.value));
  function restore(params) {
    const setting = params.get('env');
    const style = params.get('dive') || (types.has(setting) ? setting : '');
    env.value = setting && !types.has(setting) && !animalIDs.has(setting) && options.has(setting) ? setting : '';
    dive.value = types.has(style) ? style : '';
    animal.value = animalIDs.has(params.get('animal')) ? params.get('animal') : '';
  }
  function refresh(ids) {
    // Counts change only one filter, keeping other choices and the guide area.
    for (const control of controls) {
      const others = controls.filter(other => other !== control);
      const pool = ids.filter(id => others.every(other => includes(id,other.value)));
      for (const item of control.options) {
        const name = item.value ? label(item.value) : control === animal ? 'All animals' : control === env ? 'All settings' : 'All styles';
        const count = diveDiscovery.count(pool.filter(id => includes(id,item.value)));
        const text = name + ' (' + count + ')';
        if (item.text !== text) item.text = text;
      }
      control.closest('label').classList.toggle('uw-selected', !!control.value);
    }
    const picked = controls.filter(control => control.value).map(control => options.get(control.value));
    reset.disabled = picked.length === 0;
    clearAnimal.hidden = !animal.value;
    hint.textContent = picked.length ? picked.map(opt => opt.description).join(' ') : 'The numbers show how many places match each choice.';
  }
  function changed(focus) {
    focus.dispatchEvent(new Event('change',{bubbles:true}));
    focus.focus();
  }
  clearAnimal.addEventListener('click', () => {
    animal.value = '';
    changed(animal);
  });
  reset.addEventListener('click', () => {
    for (const control of controls) control.value = '';
    changed(env);
  });
  return {
    env, dive, animal, label, restore, refresh, accepts,
    settings: id => names(id,key => !types.has(key)),
    styles: id => diveDiscovery.record(id).styles.map(label),
    context: id => records.get(id).note,
    animalContext: id => sightings.get(id).note,
    groups: id => sightings.get(id).labels.map(label),
    selected: () => controls.filter(control => control.value).map(control => label(control.value))
  };
})();
