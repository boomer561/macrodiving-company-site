(() => {
  'use strict'
  const box = document.querySelector('#scenery-evidence')
  if (!box) return
  const panel = box.querySelector('.sv-open')
  const head = panel.querySelector('summary')
  const references = panel.querySelector('.sv-ref')
  const back = panel.querySelector('.sv-return')
  const origin = document.querySelector('.md-wr-origin')
  function restoreLink() {
    if (origin && !origin.hidden && origin.href) {
      back.href = origin.href
      back.hidden = false
    }
  }
  function pictures() {
    if (!panel.open) return
    for (const image of box.querySelectorAll('img[data-picture]:not([src])')) {
      image.src = image.dataset.picture
    }
  }
  panel.addEventListener('toggle', pictures)
  pictures()
  box.querySelector('.sv-fold').addEventListener('click', () => {
    panel.open = false
    head.focus({preventScroll:true})
    head.scrollIntoView({block:'center'})
    if (/^#(?:scenery-evidence|sv-[SDKLWQ]\d+)$/.test(location.hash))
      history.replaceState(history.state,'',location.pathname+location.search)
  })
  let lastCitation
  function reveal() {
    const ref = /^#sv-[SDKLWQ]\d+$/.test(location.hash)
    if (!ref && location.hash !== '#scenery-evidence') return
    const target = document.getElementById(location.hash.slice(1))
    if (!target || !box.contains(target)) return
    panel.open = true
    pictures()
    if (ref) references.open = true
    requestAnimationFrame(() => {
      target.focus({preventScroll:true})
      target.scrollIntoView({block:'start'})
    })
  }
  for (const link of box.querySelectorAll('.sv-cite')) {
    link.addEventListener('click', () => {
      lastCitation = link
      references.open = true
      if (location.hash === link.hash) reveal()
    })
  }
  references?.addEventListener('toggle', () => {
    if (!references.open && panel.open && lastCitation) {
      lastCitation.focus({preventScroll:true})
      lastCitation.scrollIntoView({block:'center'})
      lastCitation = null
    }
  })
  for (const zoom of box.querySelectorAll('.sv-zoom')) {
    zoom.addEventListener('click', () => {
      const viewer = document.createElement('dialog')
      viewer.className = 'sv-viewer'
      viewer.setAttribute('aria-label','Full underwater photograph and credit')
      const photo = zoom.querySelector('img').cloneNode()
      photo.loading = 'eager'
      photo.src = photo.dataset.picture
      const figure = document.createElement('figure')
      figure.append(photo,zoom.parentElement.querySelector('figcaption').cloneNode(true))
      const close = document.createElement('button')
      close.type = 'button'
      close.textContent = 'Close photograph'
      close.addEventListener('click',() => viewer.close())
      viewer.append(close,figure)
      document.body.append(viewer)
      viewer.addEventListener('close',() => {
        viewer.remove()
        zoom.focus({preventScroll:true})
      },{once:true})
      viewer.showModal()
      close.focus()
    })
  }
  window.addEventListener('hashchange',reveal)
  document.addEventListener('DOMContentLoaded',() => {restoreLink();reveal()},{once:true})
})()
