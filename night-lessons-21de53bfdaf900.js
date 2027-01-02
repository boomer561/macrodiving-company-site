(() => {
  'use strict';
  const section = document.getElementById('blackwater-photos');
  if (!section) return;
  const guideAssets = new URL('.', document.currentScript.src);
  const intro = section.querySelector('.night-intro');
  const frames = section.querySelector('.night-frames');
  const guide = section.dataset.guideId;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(className, text) {
    const node = element('button', className, text);
    node.type = 'button';
    return node;
  }

  // Chapter navigation owns the fragment in the two interactive guides.
  // Keep their current chapter intact when jumping from its After dark note.
  const page = document.getElementById('page');
  if (page) {
    const jump = button('night-jump', 'Photo lessons ↓');
    jump.addEventListener('click', () => {
      section.focus({ preventScroll: true });
      section.scrollIntoView();
    });
    function connect() {
      const chapter = location.hash.slice(1) || 'home';
      section.hidden = !['home', 'when', 'learn', 'blackwater-photos'].includes(chapter);
      const note = page.querySelector('.n44slim, .n44night');
      if (note && !note.contains(jump)) note.append(jump);
    }
    connect();
    window.addEventListener('hashchange', connect);
    new MutationObserver(connect).observe(page, { childList: true });
  }

  if (typeof nightLessonData === 'undefined') {
    intro.textContent = 'The photo lessons couldn’t load. Try reloading the guide.';
    return;
  }
  const photos = nightLessonData.photos.filter(photo => !guide || photo.guideIds.includes(guide));
  if (!photos.length) {
    intro.textContent = guide
      ? 'We have no additional photo lessons for this guide yet.'
      : 'No photographs are available for this lesson yet.';
    return;
  }
  intro.textContent = guide && guide !== 'puerto-galera-blackwater'
    ? nightLessonData.intro.split(' The two Mabini')[0] : nightLessonData.intro;

  function attribution(url, label) {
    if (!url) return element('span', '', label);
    const link = element('a', '', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  const roles = {
    local: 'Local photograph',
    regional: 'Regional example',
    identification: 'Identification only'
  };
  function caption(photo) {
    const info = element('figcaption', 'night-caption');
    const byline = element('div', 'night-credit', photo.credit);
    byline.append(' · ', attribution(photo.sourceURL, 'Original source'),
      ' · ', attribution(photo.licenceURL, photo.licence));
    if (photo.changes) byline.append(element('div', '', photo.changes));
    info.append(
      element('div', 'night-location', roles[photo.role] + ' · ' + photo.location),
      element('p', 'night-subject', photo.caption),
      element('p', 'night-lesson', photo.lesson),
      byline
    );
    return info;
  }

  function image(photo, lazy) {
    const picture = element('img');
    picture.width = photo.width;
    picture.height = photo.height;
    picture.alt = photo.alt;
    picture.loading = lazy ? 'lazy' : 'eager';
    picture.src = new URL(photo.src, guideAssets).href;
    return picture;
  }

  // Native modal focus containment and Escape. The magnified image is a
  // keyboard-scrollable region so long or tall frames are fully reachable.
  const dialog = element('dialog');
  dialog.id = 'night-viewer';
  dialog.setAttribute('aria-labelledby', 'night-viewer-title');
  const toolbar = element('div', 'night-toolbar');
  const title = element('strong');
  title.id = 'night-viewer-title';
  const zoom = button('night-zoom', 'Zoom in');
  const close = button('night-close', 'Close');
  close.autofocus = true;
  toolbar.append(title, zoom, close);
  const detail = element('figure');
  const view = element('div', 'night-view');
  view.setAttribute('role', 'region');
  view.setAttribute('aria-label', 'Enlarged photograph. Use arrow keys to pan when zoomed in.');
  dialog.append(toolbar, detail);
  document.body.append(dialog);
  let trigger;
  function magnify(active) {
    view.classList.toggle('night-magnified', active);
    view.tabIndex = active ? 0 : -1;
    zoom.textContent = active ? 'Fit photo' : 'Zoom in';
    view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    view.scrollTop = (view.scrollHeight - view.clientHeight) / 2;
    if (active) view.focus({ preventScroll: true });
  }
  zoom.addEventListener('click', () => magnify(!view.classList.contains('night-magnified')));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (trigger && !section.hidden) trigger.focus({ preventScroll: true });
  });

  photos.forEach((photo, i) => {
    const index = (i + 1) + ' of ' + photos.length;
    const card = element('figure', 'night-frame');
    const open = button('night-open');
    open.setAttribute('aria-haspopup', 'dialog');
    open.append(image(photo, true), element('span', '', 'Enlarge photo ' + index));
    open.addEventListener('click', () => {
      trigger = open;
      title.textContent = 'Photo ' + index;
      view.replaceChildren(image(photo, false));
      detail.replaceChildren(view, caption(photo));
      dialog.showModal();
      dialog.scrollTop = 0;
      magnify(false);
    });
    card.append(open, caption(photo));
    frames.append(card);
  });
})();
