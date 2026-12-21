(()=>{
 const f=G.field41, a=f.price
 const block=(t,body)=>'<section class="extra41"><h3>'+E(t)+'</h3>'+body+'</section>'
 const text=t=>'<p>'+E(t)+'</p>'
 const plate=s=>'<div class="tiles41">'+s+'</div>'
 const fee=()=>'<dl class="terms41">'+[['What the price covers',a.mode+' · '+a.duration],['Party',a.party],['Price basis',a.currency+' · '+a.unit],['In the water',a.guide],['Included or requested',a.included],['Check separately',a.excluded],['Still to confirm',a.gap]].map(([k,v])=>'<dt>'+E(k)+'</dt><dd>'+E(v)+'</dd>').join('')+'</dl>'+refs(a.sources)
 function quotes(){
  if(G.id==='puerto-galera-blackwater')return block('One evening, two ways to price it','<label>Number of divers <select id="divers41"><option>1</option><option selected>2</option><option>3</option></select></label><div role="status" id="menu41"></div><small>The second menu uses $. Confirm the currency before converting. A regular night dive has a separate fee. Don’t add it to either supplement unless the crew confirms it. Check light rental and a dive computer separately.</small>')
  if(['bima-bay','puerto-madryn','newport-oregon'].includes(G.id)){
   let c={'bima-bay':['IDR','Day boat','Guide for the group','Tanks, weights and personal extras'],'puerto-madryn':['USD','Extra transport','Extra group charge','Guided outing and personal extras'],'newport-oregon':['USD','Parking for the car','Guide for the group','Cylinder, air and personal extras']}[G.id]
   return block('Split a day’s quote','<p>Use one confirmed quote in '+c[0]+'. Enter 0 for a cost that’s included or doesn’t apply. A blank stays unknown. Use the per-diver figure once in your trip budget. These entries clear when you leave this page.</p><div id="split41" class="split41" data-unit="'+c[0]+'">'+['Divers',...c.slice(1)].map((s,j)=>'<label>'+s+(j===3?' · each':j?' · once':'')+'<input type="number" inputmode="'+(j?'decimal':'numeric')+'" min="'+(j?'0':'1')+'" '+(j?'step="0.01"':'step="1" value="2"')+'></label>').join('')+'</div><p id="total41" role="status">Waiting for a full quote.</p>')
  }
  return ''
 }
 function pricing(t){
  let d=t.querySelector('details')
  if(d)d.remove()
  const h=t.querySelector('.kicker')
  if(h)h.textContent=({'guide fee':'Separate guide price','guided package':'Guided outing','unconfirmed':'Guide price still open'})[a.status]+' · 18 Dec 2026'
  t.insertAdjacentHTML('beforeend','<div class="added41">'+(f.addition&&!["davao","utila","los-molles","tobago","lakshadweep"].includes(G.id)?text(f.addition):'')+quotes()+fold('Check the price and inclusions',fee())+fold('Earlier comparison and sources',text(f.before)+refs(G.fresh34.sources))+'</div>')
  const n=t.querySelector('#divers41')
  if(n){
   const view=()=>{let j=Number(n.value),k=j-1
    const row=(name,base,extra)=>'<div><b>'+name+'</b><p>$'+base+' + $'+extra[k]+' each</p><strong>$'+(base+extra[k])*j+' total</strong> · $'+(base+extra[k])+' per person</div>'
    t.querySelector('#menu41').innerHTML='<p><b>Flat menu</b> · '+(j===3?'Ask about another group. The limit is two.':'PHP '+(3500*j).toLocaleString('en-US')+' total for either outing.')+'</p><b>Base plus supplement</b>'+plate(row('Blackwater',41,[100,50,38])+row('Bonfire',38,[60,30,20]))}
   n.addEventListener('change',view);view()
  }
  const grid=t.querySelector('#split41')
  if(grid&&G.id==='puerto-madryn'){let fields=grid.querySelectorAll('input');fields[1].value=0;fields[2].value=0;fields[3].value=120;grid.previousElementSibling.textContent='For one dive, start with US$120 per certified diver. The guide is already included. Add only agreed extras or change the fare for a confirmed site price. Use USD throughout. This example clears when you leave.';t.querySelector('#total41').textContent='USD 240 total · USD 120 per diver, starting estimate.'}
  if(grid)grid.addEventListener('input',()=>{
   let inn=[...grid.querySelectorAll('input')], [j,b,g,v]=inn.map(i=>i.valueAsNumber),sum=b+g+j*v
   let money=x=>grid.dataset.unit+' '+x.toLocaleString('en-US',{maximumFractionDigits:2})
   t.querySelector('#total41').textContent=inn.every(i=>i.value!==''&&i.validity.valid)&&Number.isFinite(sum)&&sum<Number.MAX_SAFE_INTEGER?money(sum)+' total · '+money(sum/j)+' per diver, rounded':'Enter a whole party size and all three costs.'
  })
 }
 function show(){
  const k=location.hash.slice(1)||'home',t=P.querySelector('.field34')
  if(!t||t.dataset.new41)return
  if(k==='plan')pricing(t)
  if((k==='sites'||k==='field-notes')&&f.choices){
   const line=t.querySelector('.visual34')||t.querySelector('details')
   line?.insertAdjacentHTML('beforebegin',block('What would you frame?',plate(f.choices.map(([s,b])=>'<div><b>'+E(s)+'</b>'+text(b)+'</div>').join(''))+fold('Where these observations came from',refs(f.timingRefs))))
  }
  if(k==='when'&&f.timing){
   let table=f.months?'<div class="months41">'+f.months.map(m=>'<div><b>'+m.month+'</b><span>'+m.c.toFixed(1)+' °C</span><small>'+m.f.toFixed(1)+' °F</small></div>').join('')+'</div>'+fold('How to read these temperatures',text('NOAA South Beach station SBEO3, 2017–2022. Each monthly value is the median of daily medians from days with at least eight water readings, using UTC. There were 150–186 days per month across the six years. The 2023–25 files had no usable water readings. These station observations cannot predict bottom temperature at the jetty, current, visibility or safe access.')):''
   const title=f.months?'South Beach water · 2017–2022':({'puerto-madryn':'Check the pier thermometer','bima-bay':'Two mornings in the bay','puerto-galera-blackwater':'Before you pick your first night'})[G.id]
   t.insertAdjacentHTML('beforeend',block(title,table+text(f.timing)+refs(f.timingRefs.slice(0,2))))
  }
  if(k==='sites'&&f.readings.length&&!f.choices)t.insertAdjacentHTML('beforeend',fold('Original site accounts and galleries',refs(f.readings)))
  if(k==="sites"&&f.choices===undefined&&f.addition&&["davao","utila","los-molles","tobago","lakshadweep"].includes(G.id))t.querySelector(".visual34")?.insertAdjacentHTML("beforebegin",text(f.addition))
  if(k==='credits')t.insertAdjacentHTML('beforeend',fold('Field and price references · 18 December',refs([...(f.timingRefs||[]),...a.sources,...f.readings])))
  if(k==='sites'&&f.regional){
   const frames=f.regional.map(src=>media(G.gallery.find(x=>x.src===src),'frame'))
   const place=t.querySelector('.visual34')
   if(place){
    place.insertAdjacentHTML('beforebegin','<section class="wide43"><div class="kicker">Golfo Nuevo · regional comparison</div><h3>From the overhang to a single tentacle</h3><p>The first image shows a rocky reef in the gulf. The two close-ups were made four months later in the Puerto Madryn area. They show how to pick out a subject on a ledge. The photographer didn’t label either named dive site.</p>'+frames[0]+'<div class="visual34">'+frames.slice(1).join('')+'</div></section><h3>Another day in the bay</h3>')
   }
  }
  if(k==='sites'&&['la-paz','gulen-coast','el-quseir'].includes(G.id)){
   const mark=()=>G.items.forEach((item,j)=>{
    if(!item.photo?.src.startsWith('r42-'))return
    const lbl=P.querySelector('.siteMenu [data-go="'+j+'"] small')
    if(lbl)lbl.textContent='Mapped photo'
   })
   mark();setTimeout(mark,0)
  }
  t.dataset.new41='y'
 }
 window.addEventListener('hashchange',show);show()
})()

