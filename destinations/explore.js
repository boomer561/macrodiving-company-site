(()=>{
'use strict'
const root=document.getElementById('read'),view=document.body.dataset.view,
places=window.MDstories,all=Object.values(places),sortName=(a,b)=>a.name.localeCompare(b.name),params=()=>new URLSearchParams(location.search),get=id=>document.getElementById(id)
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').toLowerCase().trim()
const link=(u,x)=>u?`<a href="${h(u)}" ${u.startsWith('https:')||u.startsWith('http:')?'target="_blank" rel="noreferrer"':''}>${h(x)}</a>`:h(x)
const opt=(v,s)=>`<option value="${h(v)}">${h(s)}</option>`
const title=(k,a,t)=>`<div class="lead"><div class="eyebrow">${k}</div><h1>${a}</h1><p>${t}</p></div>`
const where=()=>all.slice().sort(sortName).map(s=>opt(s.k,s.name)).join('')
const note=(src,title,p)=>`<span class="caption">${h(p.author||p.credit)} · ${h(p.license)}</span>`
const picture=p=>`<img src="${h(p.src)}" alt="${h(p.alt)}" loading="lazy">`
const fresh=()=>{let u=new URL(location.href);u.search='';u.hash='';history.replaceState(null,'',u)}
const write=(map)=>{let us=new URL(location.href);us.search='';us.hash='';for(let [key,v]of Object.entries(map))if(v)us.searchParams.set(key,v);history.replaceState(null,'',us)}
function home(){
 const top=places['osezaki'],p=top.images[0]
 root.innerHTML=title('The destination collection · 141 guides','Field notes from the water','A story for every guide. Pick a destination or search for an animal you’d like to meet.')+
 `<section class="hero"><div class="art">${picture(p)}</div><div class="words"><div class="eyebrow">${h(top.name)} · Japan</div><strong>${h(top.title)}</strong><p>${h(top.body)}</p><a class="cta" href="${top.path}">Meet both sea slugs →</a><div class="fine">${link(p.source,p.author)} · ${link(p.lic,p.license)} · Full frame</div></div></section>
 <div class="countline"><h2>Explore the stories</h2><a href="index.html">Open the full guide library ↗</a></div>
 <div class="search"><label>Destination, animal or topic<input id="query" type="search" placeholder="Try Madeira, sea hare or shrimp"></label><label>Browse by country<select id="area"><option value="">All countries</option>${[...new Set(all.map(v=>v.country))].filter(Boolean).sort().map(x=>opt(x,x)).join('')}</select></label><button id="clear">Clear</button></div>
 <div class="countline"><small id="sum" role="status"></small><label class="fine">Sort &nbsp;<select id="sort"><option value="">Editor’s picks</option><option value="alpha">A to Z</option></select></label></div><div class="grid" id="tiles"></div><button id="more">More stories</button>`
 const q=get('query'),a=get('area'),s=get('sort');q.value=params().get('q')||'';a.value=params().get('country')||'';s.value=params().get('sort')||''
 let shown=18
 function paint(){
 const match=all.filter(x=>(!a.value||a.value===x.country)&&norm([x.name,x.country,x.title,x.body,x.second,...x.images.flatMap(i=>[i.label,i.sci])].join(' ')).includes(norm(q.value)))
 if(s.value)match.sort(sortName)
 get('sum').textContent=match.length+' of 141 guides · Open any story to read it in context'
 get('tiles').innerHTML=match.slice(0,shown).map(x=>{let i=x.images[0];return `<a class="tile" href="${x.path}">${picture(i)}<span class="eyebrow">${h(x.name)}</span><h3>${h(x.title)}</h3>${note(i.src,i.label,i)}</a>`}).join('')||'<p class="zero">No matching stories. Try the country or a shorter name.</p>'
 get('more').hidden=shown>=match.length
 write({q:q.value,country:a.value,sort:s.value})
 }
 for(let t of [q,a,s])t.oninput=()=>{shown=18;paint()}
 get('more').onclick=()=>{shown+=30;paint()}
 get('clear').onclick=()=>{q.value=a.value=s.value='';shown=18;paint();q.focus()}
 paint()
}
function guidePage(){
 root.innerHTML='<div class="back"><a href="notes.html">← All stories</a></div>'+window.storyBlock(places.lembeh,'')+'<a class="cta" href="lembeh/index.html#marine-life">All 45 Lembeh species →</a><p class="fine">This field note accompanies the original Lembeh Strait guide, which remains intact.</p>'
}
if(view==='notes')home();else if(view==='lembeh-note')guidePage();
})()