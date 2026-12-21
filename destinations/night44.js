(()=>{
const x=window.FIELD44[G.id],page=document.getElementById('page')
function links(v){return '<details><summary>Where this comes from</summary>'+v.sources.map(s=>'<a href="'+E(s.url)+'" rel="noopener noreferrer" target="_blank">'+E(s.title)+' ↗</a>').join('')+'</details>'}
const bridge=G.id==='blue-heron-bridge'?'<a href="palm-beach-blackwater.html">Compare the Palm Beach drift →</a>':''
function render44(){
 const key=location.hash.slice(1)||'home'
 document.querySelectorAll('a[href*="compare.html#guide-"],a[href*="visitor-32/index.html#guide-"]').forEach(v=>v.setAttribute('href','../ratings.html#guide-'+G.id))
 const current=page.querySelector('.n44'), heading=page.querySelector('h1')
 if(current){if(!current.classList.contains('n44slim')&&heading&&heading.nextElementSibling!==current)heading.after(current);return}
 let bar=page.querySelector('.photobar'),h=page.querySelector('h1')
 if(key==='home'&&bar)bar.insertAdjacentHTML('afterend','<aside class="wrap n44 n44slim"><span>☾ &nbsp; After dark</span><a href="#when">'+E(x.title)+' →</a>'+bridge+'</aside>')
 if(key==='when'&&h)h.insertAdjacentHTML('afterend','<aside class="n44 n44night"><div class="n44label">After dark &nbsp; / &nbsp; '+E(x.label)+'</div><h2>'+E(x.title)+'</h2><p>'+E(x.body)+'</p><p>'+E(x.how)+'</p>'+bridge+links(x)+'<a href="../nights.html#guide-'+G.id+'">Compare night dives →</a></aside>')
 if(key==='plan'&&x.rate&&h)h.insertAdjacentHTML('afterend','<aside class="n44 n44fee"><div class="n44label">Guide costs &nbsp; / &nbsp; 18 Dec 2026</div><h2>'+E(x.rate.title)+'</h2><p>'+E(x.rate.body)+'</p>'+links(x.rate)+'</aside>')
}
window.addEventListener('hashchange',render44)
new MutationObserver(render44).observe(page,{childList:true})
render44()
})()
