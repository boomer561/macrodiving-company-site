/* A compact view of the notebook's existing session. It does not write to storage. */
;(() => {
  const journal = document.getElementById('journal')
  const get = id => document.getElementById(id)
  const deck = journal.querySelector('.deck')
  const tools = journal.querySelector('.tools')
  const pins = get('pinsList')
  const fieldwork = journal.querySelector('.journal')
  const make = (tag, cls, text) => {
    const node = document.createElement(tag)
    node.className = cls
    if (text) node.textContent = text
    return node
  }
  const set = (node, text) => {
    if (node.textContent !== text) node.textContent = text
  }
  const action = (href, text) => {
    const a = make('a','nbLink',text)
    a.href = href
    return a
  }

  // Keep the original controls, their confirmation step and the single file input.
  deck.textContent = 'Private to this visit. Download your notebook before closing the guide, then reopen the file to pick up where you left off.'
  deck.after(tools, get('bookStatus'), get('askBook'))

  const index = make('div', 'nbIndex')
  fieldwork.before(index)
  const trip = make('div', 'nbTrip')
  const price = make('strong', 'nbPrice')
  const group = make('span', 'nbGroup')
  const time = make('p','nbDates')
  const estimate = make('h3','nbTitle','Trip estimate')
  const edit = action('#plan','Edit estimate')
  trip.append(estimate, time, price, group, edit)
  index.append(trip)

  const list = make('dl', 'nbItems')
  index.append(list)
  const item = (label, href) => {
    const title = make('dt','nbName',label)
    const value = make('dd','nbValue')
    const names = make('span','nbDetail')
    const a = action(href)
    value.append(names,a)
    list.append(title,value)
    return { names, a }
  }
  const sites = item('Dive sites','#directory')
  const wishes = item('Wish list','#wildlife')
  const sightings = item('Private sightings','#wildlife')
  const photos = item('Saved gallery','#community')

  // Carry the original gallery list and link forward into this summary.
  const heading = pins.previousElementSibling
  const galleryLink = pins.nextElementSibling
  if (heading?.tagName === 'H4') heading.remove()
  if (galleryLink?.getAttribute('href') === '#community') {
    galleryLink.classList.add('nbLink')
    photos.a.replaceWith(galleryLink)
    photos.a = galleryLink
  }
  photos.names.replaceWith(pins)
  pins.classList.add('nbDetail')

  // Use the same filters as the gallery and species browser, on explicit clicks only.
  photos.a.addEventListener('click', () => {
    const tab = keep.size ? 'saved' : 'all'
    document.querySelector('#community [data-mode="' + tab + '"]')?.click()
  })
  sightings.a.addEventListener('click', () => {
    window.clearAnimalState()
    if (window.sighted.size) get('mySeen').click()
  })
  wishes.a.addEventListener('click', () => {
    if (wishes.a.hash === '#wildlife') window.clearAnimalState()
  })
  sites.a.addEventListener('click', () => {
    get('siteSearch').value = ''
    get('siteArea').value = ''
    get('siteFilter').value = [...chosen].some(k => Object.hasOwn(siteNames,k)) ? 'selected' : ''
    get('siteFilter').dispatchEvent(new Event('change', { bubbles: true }))
  })
  const short = names => names.length <= 3 ? names.join(' · ') : names.slice(0,2).join(' · ') + ' and ' + (names.length - 2) + ' more'
  const refresh = () => {
    const stops = [], wish = []
    for (const key of chosen) {
      if (Object.hasOwn(siteNames,key)) stops.push(siteNames[key])
      else if (cards.has(key)) wish.push(nameFor(key))
    }
    set(sites.names,short(stops) || 'Choose a place to explore.')
    set(sites.a,stops.length ? 'View my sites' : 'Browse sites')
    set(wishes.names,short(wish) || 'Choose animals to look for.')
    wishes.a.href = wish.length ? '#itinerary' : '#wildlife'
    set(wishes.a,wish.length ? 'Review trip list' : 'Browse species')
    const seen = window.sighted.size
    set(sightings.names,seen === 0 ? 'Mark an animal with “I saw this”.' : seen + ' species logged')
    set(sightings.a, seen ? 'View sightings' : 'Log a sighting')
    const saved = posts.filter(p => keep.has(p.dataset.post)).map(p => p.querySelector('h3').textContent)
    set(pins,short(saved) || 'Bookmark a photo or film.')
    set(photos.a,saved.length ? 'View saved (' + saved.length + ')' : 'Open gallery')

    // Mirror the live calculator labels, including missing fares and partial totals.
    set(time,get('partyLine').textContent)
    set(price,get('quickCost').textContent)
    group.hidden = get('total').hidden || get('all').textContent === '—'
    set(group,group.hidden ? '' : get('totalTitle').textContent + ' · ' + get('all').textContent)
  }
  let queued = false
  const queue = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => { queued = false; refresh() })
  }
  window.addEventListener('guideview',refresh)
  for (const type of ['click','input','change']) document.addEventListener(type,queue,true)
  refresh()
})()
