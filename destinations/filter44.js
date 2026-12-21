(()=>{
 const rows=[...document.querySelectorAll('[data-label]')],filters=[...document.querySelectorAll('[data-choice]')],field=document.getElementById('lookup')
 const norm=v=>v.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/-/g,' ')
 let current=''
 function show(){
  const q=norm(field.value.trim())
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===current)))
  let n=0
  for(const row of rows){
   row.hidden=!norm(row.dataset.label).includes(q)||(!!current&&!row.dataset.filter.split(' ').includes(current))
   if(!row.hidden)n++
  }
  document.getElementById('matches').textContent=n?n+' of '+rows.length+' guides':'No matches. Clear the search or choose All 141.'
 }
 filters.forEach(b=>b.addEventListener('click',()=>{current=b.dataset.choice;if(!current)field.value='';show()}))
 field.oninput=show
 function jump(){
  let node=document.getElementById(location.hash.slice(1))
  if(node?.hidden){field.value='';current='';show()}
  if(node)node.scrollIntoView()
 }
 window.addEventListener('hashchange',jump)
 show();if(location.hash)document.fonts.ready.then(jump)
})()
