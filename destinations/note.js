(()=>{
const html=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const article=(q,root)=>{
 const link=(url,name)=>`<a href="${html(url)}" target="_blank" rel="noreferrer">${html(name)} ↗</a>`
 const imgs=q.images.map(i=>`<figure class="mdFig"><div class="mdLabel">${i.id?`<a href="/marine-life.html?q=${encodeURIComponent(i.label)}">${html(i.label)} ↗</a>`:html(i.label)}${i.sci?`<i>${html(i.sci)}</i>`:''}</div><a class="mdFull" href="${root}${html(i.src)}" aria-label="Enlarge ${html(i.label)}"><img src="${root}${html(i.src)}" alt="${html(i.alt)}"></a><figcaption>${html(i.scope)}<br>${link(i.source,i.author)} · ${link(i.lic,i.license)}</figcaption></figure>`).join('')
 return `<section class="mdStory" aria-label="Field note"><div class="mdCap"><b>Field notes &nbsp; / &nbsp; ${html(q.name)}</b><a href="${root}notes.html">All stories</a></div><h2>${html(q.title)}</h2><div class="mdGrid ${q.images.length===1?'mdSingle':''}">${imgs}<div class="mdText"><p>${html(q.body)}</p><p>${html(q.second)}</p></div></div>${q.note?`<div class="mdNote">${html(q.note)}</div>`:''}
 <div class="mdBar"><a href="/marine-life.html?q=${encodeURIComponent(q.name)}">Search Marine Life →</a><details class="mdRead"><summary>Sources &amp; credits</summary>${q.sources.map(s=>link(s.url,s.title)).join('<br>')}${q.images.map(i=>`<p>${html(i.title)} · ${link(i.source,i.author)} · ${link(i.lic,i.license)}<br>${html(i.changes)}</p>`).join('')}</details></div></section>`
}
window.storyBlock=article
const P=document.getElementById('page')
if(!P||typeof G==='undefined')return
const q=window.MDstories[G.id]
if(!q)return
function install(){
 const k=location.hash.slice(1),h=P.querySelector('h1')
 if(!h||P.querySelector('[data-story-ready]'))return
 h.setAttribute('data-story-ready','')
 if(k==='life'){
 const lead=P.querySelector('.fieldIntro'),existing=P.querySelector('.fieldPair')
 if(lead&&!existing&&P.querySelector('h2[data-title="filtered"]'))return
 if(!lead){h.insertAdjacentHTML('afterend','<div class="mdShortcut"><button type="button">Find a species ↓</button><a href="#sites">Dive Sites →</a></div>')
 const b=P.querySelector('.mdShortcut button');b.onclick=()=>{const t=P.querySelector('#taxQuery')||P.querySelector('#q');if(t){t.focus({preventScroll:true});t.scrollIntoView({block:'center'})}else P.querySelector('#records')?.scrollIntoView()}}
 if(existing)existing.remove()
 const earlier=P.querySelectorAll('section.reading')
 if(!lead&&earlier.length)for(const s of earlier){
  const f=document.createElement('details');f.className='mdArchive'
  const sum=document.createElement('summary');sum.textContent='More photographs from the guide';f.append(sum);s.replaceWith(f);f.append(s)
 }
 const a=lead||P.querySelector('.mdShortcut')
 a.insertAdjacentHTML('afterend',article(q,'../'))
 }else if(k==='sites'){
  const f=P.querySelector('.lookHere')
  if(f){const t=f.querySelector('h2');if(t)t.textContent=q.title
  const n=f.querySelector('small');if(n)n.textContent='From Marine Life'}
 }else if(k==='home'||!k){
 const footer=document.querySelector('footer');if(footer&&!footer.querySelector('.mdReturn'))footer.insertAdjacentHTML('afterbegin','<div class="mdReturn"><a href="../notes.html">Field notes</a> · <a href="#life">'+html(q.title)+' →</a></div>')
 }
}
new MutationObserver(install).observe(P,{childList:true,subtree:true});install()
})()
