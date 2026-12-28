(()=>{
  'use strict'
  const frame=document.querySelector('#fx-view')
  if(!frame)return
  let source
  const close=frame.querySelector('.fx-exit')
  const image=frame.querySelector('img')
  for(const tile of document.querySelectorAll('.fx-tile')){
    tile.addEventListener('click',()=>{
      source=tile
      const picture=tile.querySelector('img')
      image.src=picture.src
      image.alt=picture.alt
      frame.querySelector('h3').textContent=tile.querySelector('strong').textContent
      frame.showModal()
      frame.scrollTop=0
      close.focus({preventScroll:true})
    })
  }
  close.addEventListener('click',()=>frame.close())
  frame.addEventListener('close',()=>{
    if(!frame.open && source && (document.activeElement===document.body || frame.contains(document.activeElement)))source.focus()
  })
})()
