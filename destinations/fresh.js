(()=>{
 const q=G.fresh34, img=s=>G.gallery.find(a=>a.src===s)
 const evidence=()=>fold('Local sources · 18 Dec 2026',refs(q.sources))
 const kinds={shore:'From the shore',surface:'Surface view',detail:'Local detail',area:'Wider area',site:'Named site','reef comparison':'Reef comparison only',portrait:'Close-up',intertidal:'Intertidal'}
 const panels=()=>q.pictures.map(([s,kind,where])=>'<div><div class="fTag">'+E(kinds[kind]||'Local view')+' · '+E(where)+'</div>'+media(img(s),'frame')+'</div>').join('')
 const card=(name,first,next='')=>'<aside class="field34"><div class="kicker">'+E(name)+'</div><p>'+E(first)+'</p>'+(next?'<p>'+E(next)+'</p>':'')+evidence()+'</aside>'
 function put(){
  const k=location.hash.slice(1)||'home',h=P.querySelector('h1')
  if(!h||P.querySelector('.field34'))return
  const after=html=>h.insertAdjacentHTML('afterend',html)
  if(k==='sites'||k==='field-notes'){
   const target=G.id==='edithburgh'?h.nextElementSibling:h
   target.insertAdjacentHTML('afterend','<section class="field34 photo34"><h2>'+E(q.title)+'</h2><p>'+E(q.route)+'</p>'+(q.pictures.length?'<div class="visual34 '+(q.pictures.length===1?'solo34':'')+'">'+panels()+'</div>':'')+evidence()+'</section>')
  }
  if(k==='when')after(card(G.id==='edithburgh'?'After the closure':'Choosing dates',q.when,q.check))
  if(k==='plan')after(card('Before you add up the cost',q.cost))
  if(k==='travel')after(card('Check before you go',q.check))
  if(k==='credits')after('<section class="field34"><h2>Field update · December 2026</h2><p>'+E(q.gap)+'</p>'+refs(q.sources)+'<a href="../compare.html#guide-'+G.id+'">Compare editions →</a></section>')
  if(k==='life'&&q.portraits.length){
   const photos=q.portraits.map(([s,t])=>'<div class="p34"><div class="fTag"><i>'+E(t)+'</i> · '+E(img(s).scope)+'</div>'+media(img(s),'frame')+'</div>').join('')
   const t=P.querySelector('#records')||null, deck='<section class="field34 id34"><h2>Put a face to the name</h2><p>Use these photos to recognise the animals. Check the separate local records below for where each name was reported.</p><div class="visual34">'+photos+'</div></section>'
   if(t)t.insertAdjacentHTML('beforebegin',deck);else after(deck)
  }
  if(k==='home'){
   const a=P.querySelector('.photobar')
   a?.insertAdjacentHTML('afterend','<div class="wrap"><div class="ribbon34"><a href="#sites">'+E(q.title)+' →</a><a href="#when">Choosing dates</a><a href="#plan">Check costs</a><a href="../compare.html#guide-'+G.id+'">Guide rating</a></div></div>')
  }
 }
 window.addEventListener('hashchange',put);put()
})()
