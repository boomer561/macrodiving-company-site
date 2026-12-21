/* Chapter navigation uses one document, one trip model and one notebook. */
;(()=>{
 const pages=all('[data-viewpage]'), divisions=all('[data-sub]'), start=$('main')
 const titles={'home':'Lembeh Strait','complete':'Full guide','sources':'Sources & credits'}
 for(const x of divisions)titles[x.id]=x.querySelector('h1').textContent
 let current='', hash=''
 const topOnly=id=>Object.hasOwn(titles,id)
 const owner=el=>el?.closest('[data-viewpage]')?.dataset.viewpage||el?.closest('[data-sub]')?.dataset.sub
 function chapter(id){
  if(topOnly(id))return id
  const el=$(id)
  if(id.startsWith('species-')&&cards.has(id.slice(8)))return 'marine-life'
  return owner(el)||'home'
 }
 function saved(){
  const yes=$('savePlace').getAttribute('aria-pressed')==='true', btn=$('heartHome')
  pressed(btn,yes)
  btn.querySelector('span').textContent=yes?'Saved':'Save destination'
  show($('resumeTrip'),yes||!!(keep.size||chosen.size||window.sighted?.size||$('saw').value||$('nextDive').value||$('arrDate').value||window.editedPlan||document.querySelector('#checklist input:checked')))
 }
 function reveal(page){
  if(page!==current)$('night').pause()
  current=page
  document.body.dataset.chapter=page
  pages.forEach(x=>show(x,x.dataset.viewpage===page||page==='complete'&&x.dataset.viewpage!=='home'))
  const which=$(hash)?.closest('[data-topic]')?.dataset.topic||'index'
  for(const x of pages)if(x.dataset.topic)show(x,page==='travel'?x.dataset.topic===which:page==='complete'&&x.dataset.topic!=='index')
  if(page==='complete'||hash==='checklist'||hash==='connectionChecks'||hash==='travelReady')$('checklist').open=true
  divisions.forEach(x=>show(x,x.dataset.sub===page))
  for(const a of all('[data-dest]')){if(a.dataset.dest===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
  document.title=(page==='home'?'Lembeh Strait':titles[page]+' · Lembeh Strait')+' | Macro Diving'
  setMenu(false);saved()
  window.dispatchEvent(new CustomEvent('guideview',{detail:{page}}))
 }
 function prepare(el){
  if(!el)return
  const site=el.closest('.site[id^="site-"]')
  if(site)window.selectDiveSite(site.id.slice(5))
  for(let x=el;x&&x!==start;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true
 }
 function goTo(el,focus=true,align='start'){
  prepare(el)
  if(focus){
   if(!el.matches('button,input,select,a,textarea,summary,[tabindex]'))el.tabIndex=-1
   el.focus({preventScroll:true})
  }
  if(el===start)window.scrollTo(0,0)
  else el.scrollIntoView({behavior:'instant',block:align})
 }
 if('scrollRestoration' in history)history.scrollRestoration='manual'
 const record=()=>{
   if(!current)return
   history.replaceState({md:true,id:hash,page:current,y:Math.round(scrollY)},'')
 }
 function move(id,options={}){
  let page=options.page||chapter(id)
  if(!titles[page])page='home'
  if(!options.external&&current==='complete'&&!topOnly(id)&&owner($(id))!=='home')page='complete'
  if(!options.external){
    record()
    const state={md:true,id,page}
    if(hash!==id||page!==current)history.pushState(state,'','#'+id)
    else history.replaceState(state,'','#'+id)
  }
  hash=id
  reveal(page)
  const el=topOnly(id)||(page==='travel'&&['arrival','map','stays','notes','connected','emergency','health','food','insurance'].includes(id))?start:($(id)||start)
  prepare(el)
  if(id.startsWith('site-'))window.selectDiveSite(id.slice(5))
  if(id==='additionalRecords')$('additionalRecords').querySelector('details').open=true
  if(id==='film'){mode='film';window.unfoldMedia();drawFeed()}
  if(id.startsWith('local-added-')){mode='all';window.unfoldMedia();drawFeed()}
  if(options.y!==undefined){window.scrollTo(0,options.y);return}
  goTo(el,!options.initial)
 }
 // Route embedded controls to the view containing their target.
 window.guideJump=el=>{
  const dest=owner(el)
  if(dest&&dest!==current&&!(current==='complete'&&dest!=='home')){
   let id=el.id||dest
   if(el.closest('#wildlife'))id='wildlife'
   if(el.closest('#home'))id='home'
   move(id,{page:dest})
  }
  goTo(el,false)
 }
 const returnFromAnimal=$('origin').onclick
 $('origin').onclick=()=>{
  if(goBack?.closest('#home')){
    const button=goBack
    window.clearAnimalState()
    move('home');goTo(button,true,'center');return
  }
  returnFromAnimal()
 }
 const updateHistory=ev=>{
  const id=location.hash.slice(1)||'home', state=history.state
  if(!ev.state&&hash===id&&current)return
  const opt=state?.md&&id===state.id?{page:state.page,y:state.y}:{}
  move(id,{...opt,external:true})
 }
 window.addEventListener('popstate',updateHistory)
 window.addEventListener('hashchange',()=>{if(hash!==(location.hash.slice(1)||'home'))updateHistory({})})
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
  const a=e.target.closest('a[href^="#"]')
  if(!a||a.download||a.hasAttribute('download'))return
  const id=a.hash.slice(1)
  if(!id)return
  e.preventDefault()
  if(['main','top'].includes(id)){goTo(start);return}
  if(id==='marine-life'&&a.closest('#home')){
    window.clearAnimalState()
    if(a.closest('.lgStrip')){expanded=true;filter()}
  }
  if(id==='gallery-view'&&a.closest('#home'))window.guideMediaRefresh()
  if(['directory','dive-sites'].includes(id)&&a.closest('#home'))$('clearSites').click()
  move(id)
 })
 $('allPortraits').onclick=()=>{window.clearAnimalState();expanded=true;filter();goTo($('photoIndex'))}
 $('myGallery').onclick=()=>{document.querySelector('[data-mode="saved"]').click();goTo($('community'))}
 $('heartHome').onclick=()=>{$('savePlace').click();saved()}
 $('nightHome').onclick=()=>$('watch').click()
 for(const b of all('[data-animal-home]'))b.onclick=()=>window.guideOpenAnimal(b.dataset.animalHome,b)
 for(const b of all('[data-frame-home]'))b.onclick=()=>window.guideShowMedia(b.dataset.frameHome)
 for(const b of all('[data-show-photo]'))b.onclick=()=>{
  const imageButton=all('button.photo').find(x=>x.dataset.key===b.dataset.showPhoto)
  if(!imageButton)return
  opener=b;photos=[imageButton];project(0);dlg.showModal()
 }
 document.addEventListener('input',e=>{if(e.target.closest('#plan'))window.editedPlan=true})
 $('yesBook').addEventListener('click',()=>{window.editedPlan=false;saved()})
 // An off-page image can still be opened from the public credit list.
 for(const a of all('a[href="learn.html"]')){a.target='_blank';a.rel='noopener'}
 const initial=location.hash.slice(1)||'home'
 move(initial,{initial:true,external:true})
 record()
})()
