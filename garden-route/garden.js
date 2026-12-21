'use strict';
const MONTHS=[{"name": "January", "temp": 20, "mm": 60, "tip": "Book the holiday period ahead and allow extra road time."}, {"name": "February", "temp": 20.3, "mm": 49.1, "tip": "Our pick for warm days after the holiday rush."}, {"name": "March", "temp": 19.1, "mm": 62.4, "tip": "A good alternative if your dates can move by a few days."}, {"name": "April", "temp": 17.3, "mm": 50.8, "tip": "Pack a wind layer for cooler mornings."}, {"name": "May", "temp": 15.8, "mm": 41, "tip": "Plan time to dry thick exposure gear."}, {"name": "June", "temp": 13.9, "mm": 40.2, "tip": "Ask about water temperature at depth before choosing gear."}, {"name": "July", "temp": 13.2, "mm": 45.6, "tip": "Allow for a cool second dive and wind after the boat ride."}, {"name": "August", "temp": 13.1, "mm": 67.6, "tip": "Pack for both chilly mornings and rain."}, {"name": "September", "temp": 14.2, "mm": 51, "tip": "Keep an inland day free if the sea rules out a launch."}, {"name": "October", "temp": 15.8, "mm": 77.8, "tip": "A wetter month at George. Check the sea separately."}, {"name": "November", "temp": 17.2, "mm": 75.5, "tip": "Keep the first dive day flexible around showers."}, {"name": "December", "temp": 19.1, "mm": 60.9, "tip": "Arrange gear space and transport early for the holiday rush."}];
function estimate(p){
 const keys=['divers','days','dives','nights','rate'];
 const whole=keys.slice(0,4);
 if(keys.some(k=>!Number.isFinite(p[k])||p[k]<0)||whole.some(k=>p[k]<1||!Number.isInteger(p[k]))||p.days>p.nights+1)return null;
 const qty=p.divers*p.days*p.dives;
 const lines={Dives:p.rate*qty,Stay:p.divers*p.nights*p.stay,Meals:p.divers*(p.nights+1)*p.meal,Equipment:p.divers*p.days*p.gear,'Return transfer':p.transfer,'Park fees':p.divers*p.park,Baggage:p.divers*p.bag};
 return {qty,lines,total:Object.values(lines).reduce((a,b)=>a+b,0)};
}
function route(hash){
 const id=hash.replace(/^#/,'');
 return id.startsWith('s-')?'sources':['home','dive-sites','marine-life','when-to-dive','travel','community','trip','notebook','sources','complete'].includes(id)?id:'home';
}
function byMonth(i){
 const m=MONTHS[i];return '<div class="callout"><b>'+m.name+'</b><p>'+m.temp.toFixed(1)+'°C / '+(m.temp*1.8+32).toFixed(1)+'°F air<br>'+m.mm+' mm / '+(m.mm/25.4).toFixed(1)+' in rain</p>'+m.tip+'</div>';
}
const find=id=>document.getElementById(id), field=id=>find('g-'+id), all=q=>Array.from(document.querySelectorAll(q));
function show(move){
 const curr=route(location.hash);
 for(const s of all('[data-page]'))s.hidden=curr!=='complete'&&curr!==s.id;
 for(const a of all('.guide-links a')){if(a.hash==='#'+curr)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 if(move){const t=find(location.hash.slice(1))||find(curr)||find('home');t.tabIndex=-1;t.focus({preventScroll:true});t.scrollIntoView({block:'start'})}
}
window.addEventListener('hashchange',()=>show(true));show(!!location.hash);
for(const k of ['sites','life']){
 const search=find('find-'+k),list=all('[data-'+k+']');
 function filter(){const words=search.value.toLowerCase().trim().split(/\s+/);let n=0;
 for(const el of list){el.hidden=!words.every(word=>el.textContent.toLowerCase().includes(word));if(!el.hidden)n++}
 find('count-'+k).textContent=n? n+' of '+list.length+' shown':'No matches. Try a shorter search.'}
 search.addEventListener('input',filter);filter()
}
const saved=all('[data-save]'),areas=all('[data-sites]'),animals=all('[data-life]'),key='macro.private.garden-route.1';
let keep=true;
try{let data=JSON.parse(localStorage.getItem(key)||'{}');for(const a of saved)if(Object.hasOwn(data,a.id)){
 if(a.type==='checkbox')a.checked=data[a.id]===true;
 else if(typeof data[a.id]==='string'&&(a.tagName!=='SELECT'||Array.from(a.options).some(o=>o.value===data[a.id])))a.value=data[a.id]
}}catch(e){keep=false}
function persist(){
 if(keep)try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(saved.map(a=>[a.id,a.type==='checkbox'?a.checked:a.value]))))}catch(e){keep=false}
 find('storage').textContent=keep?'Saved in this browser for this guide. There’s no account sync.':'Notes are in memory only. Download a copy before you leave.'
}
function price(){
 const names=['divers','days','dives','nights','rate','stay','meal','gear','transfer','park','bag'];
 const costids=['stay','meal','gear','transfer','park','bag'],p=Object.fromEntries(names.map(k=>[k,Number(field(k).value)]));
 const display=field('currency').value,fx=Number(field('fx').value);find('conversion').hidden=display==='ZAR';
 const r=estimate(p),box=find('sum'),lines=find('lines');lines.replaceChildren();
 if(!r||!field('rate').value||names.some(k=>!field(k).validity.valid)){box.textContent='Check the amounts and dates. Dive days can’t exceed the number of nights plus one.';return 'Estimate incomplete'}
 const showFx=display!=='ZAR'&&fx>0&&field('fx').validity.valid;
 const money=(v,c)=>new Intl.NumberFormat('en',{style:'currency',currency:c,currencyDisplay:'code',maximumFractionDigits:2}).format(v);
 const fmt=v=>money(v,'ZAR')+(showFx?' ≈ '+money(v*fx,display):'');
 const omit=costids.filter(k=>!field(k).value).map(k=>field(k).parentElement.textContent.split(' ·')[0].trim());
 const label=omit.length?'Subtotal per diver':'Estimate per diver';
 const result=label+' · '+fmt(r.total/p.divers)+' · '+fmt(r.total)+' for '+p.divers+' diver'+(p.divers===1?'':'s')+' · '+r.qty+' dives total';
 box.innerHTML=label+'<strong>'+fmt(r.total/p.divers)+'</strong>'+fmt(r.total)+' for the group · '+r.qty+' dives total'+(display!=='ZAR'&&!showFx?'<br>Enter a positive exchange rate to convert.':'');
 for(const [k,v]of Object.entries(r.lines)){if(v>0||k==='Dives'){const row=document.createElement('div');row.className='costrow';row.innerHTML='<b>'+k+'</b><span>'+fmt(v)+'</span>';lines.append(row)}}
 const note=omit.length?'Left out until you add quotes for '+omit.join(', ')+'.':'All listed fields entered. Check extras separately.';
 const tip=document.createElement('p');tip.textContent=note;lines.append(tip);
 return result+'\n'+note
}
function marked(prefix,items){return items.filter((t,i)=>field(prefix+i).checked).map(x=>x.querySelector('h3').textContent).join(', ')||'—'}
let note='';
function refresh(){
 let a=+field('month').value,b=+field('alt').value;
 find('forecast').innerHTML=byMonth(a)+(a!==b?byMonth(b):'<p>Choose another month for a comparison.</p>');
 field('tripmonth').value=String(a);all('[data-month]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.month===a)));
 const cost=price();
 const checks=all('[id^="g-check"]');find('progress').textContent=checks.filter(c=>c.checked).length+' of '+checks.length+' done';
 const summary=[MONTHS[a].name+' · Garden Route',cost,'Dive sites · '+marked('site',areas),'Wish list · '+marked('animal',animals),'Sightings · '+marked('saw',animals),field('media').value+' draft · '+(field('caption').value||'—')].join('\n');
 find('selection').textContent=summary;find('selection').style.whiteSpace='pre-line';
 note=summary+'\n\n'+checks.map(el=>(el.checked?'[x] ':'[ ] ')+el.parentElement.textContent).join('\n')+'\n\n'+field('notes').value;
 persist()
}
saved.forEach(el=>el.addEventListener('input',refresh));field('tripmonth').addEventListener('change',()=>{field('month').value=field('tripmonth').value;refresh()});
all('[data-month]').forEach(el=>el.addEventListener('click',()=>{field('month').value=el.dataset.month;refresh()}));
find('download').addEventListener('click',()=>{const a=document.createElement('a');a.download='Garden Route notes.txt';const u=URL.createObjectURL(new Blob([note],{type:'text/plain'}));a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)});
refresh();
