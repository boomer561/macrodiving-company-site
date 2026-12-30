
(()=>{'use strict';
const field=new Set(['shrimp','cuttle','octopus','selected-note','guides','animals','places','photo-tip','zoom-lead','zoom-eye','zoom-young','zoom-cuttle','zoom-octopus','zoom-lembeh','zoom-komodo','zoom-alor']);
function oldSection(){const hash=location.hash;if(field.has(hash.slice(1)))location.replace('field-notes.html'+hash)}
oldSection();addEventListener('hashchange',oldSection);
const $=s=>document.querySelector(s),f=$('#find'),list=$('#hits'),notice=$('#notice'),panel=$('#panel');
$('#credit').onclick=e=>{if(panel.showModal){e.preventDefault();panel.showModal()}};$('#close-credit').onclick=()=>panel.close();
const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[- ]+/g,' ').trim();
function hits(open=false){
 list.replaceChildren();notice.textContent='';const term=fold(f.value);list.hidden=!term;if(!term){f.focus();return}
 const direct=DiveCatalog.search(f.value).map(r=>[r[2],r[3],r[0]]);
 const web=macroIndex.map(r=>[r,fold(r[0])===term?10:fold(r[0]).startsWith(term)?8:fold(r[0]).includes(term)?7:fold(r.slice(2).join(' ')).includes(term)?4:0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 const seen=new Set();
 for(const [title,path,kind]of direct.concat(web)){
  if(seen.has(path)||!path||path.startsWith('//')||path.includes('\\')||/^[a-z]+:/i.test(path))continue;
  const u=new URL(path,location.href);if(u.origin!==location.origin)continue;
  const a=document.createElement('a'),label=document.createElement('b'),type=document.createElement('small');
  a.href=u.href;label.textContent=title;type.textContent=kind;a.append(label,type);list.append(a);seen.add(path);if(seen.size>=40)break
 }
 notice.textContent=seen.size+(seen.size===40?' or more':'')+(seen.size===1?' result':' results');
 if(!seen.size){list.innerHTML='<p>Try a common name, scientific name or region.</p><a href="marine-life.html">Explore Marine Life →</a>'}
 if(open&&seen.size===1){list.querySelector('a').click();return}
 if(open)list.querySelector('a')?.focus()
}
f.oninput=()=>hits();f.onfocus=()=>{if(f.value)hits()};
$('#submit-search').onclick=()=>hits(true);
document.querySelectorAll('.try button').forEach(b=>b.onclick=()=>{f.value=b.textContent;f.focus();hits()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!list.hidden){f.focus();list.hidden=true}
 if(e.target===f&&e.key==='Enter'){e.preventDefault();hits(true)}
 if(['ArrowDown','ArrowUp'].includes(e.key)&&!list.hidden&&(e.target===f||list.contains(e.target))){e.preventDefault();const a=[...list.children].filter(n=>n.matches("a")),i=a.indexOf(e.target);(a[i+(e.key==='ArrowDown'?1:-1)]||f).focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.finder,.try'))list.hidden=true});
})();
