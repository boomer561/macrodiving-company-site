;(()=>{

const months=[{"name": "January", "waterKey": "warm", "visKey": "lower", "rideKey": "first", "rainDays": 14, "mm": 236, "inch": "9.3"}, {"name": "February", "waterKey": "warm", "visKey": "lower", "rideKey": "first", "rainDays": 12, "mm": 213, "inch": "8.4"}, {"name": "March", "waterKey": "warm", "visKey": "general", "rideKey": "first", "rainDays": 12, "mm": 194, "inch": "7.6"}, {"name": "April", "waterKey": "general", "visKey": "general", "rideKey": "first", "rainDays": 11, "mm": 180, "inch": "7.1"}, {"name": "May", "waterKey": "general", "visKey": "general", "rideKey": "first", "rainDays": 12, "mm": 182, "inch": "7.2"}, {"name": "June", "waterKey": "general", "visKey": "general", "rideKey": "first", "rainDays": 11, "mm": 168, "inch": "6.6"}, {"name": "July", "waterKey": "cool", "visKey": "general", "rideKey": "second", "rainDays": 8, "mm": 124, "inch": "4.9"}, {"name": "August", "waterKey": "cool", "visKey": "general", "rideKey": "second", "rainDays": 6, "mm": 74, "inch": "2.9"}, {"name": "September", "waterKey": "sept", "visKey": "general", "rideKey": "second", "rainDays": 5, "mm": 59, "inch": "2.3"}, {"name": "October", "waterKey": "warm", "visKey": "clearer", "rideKey": "second", "rainDays": 8, "mm": 121, "inch": "4.8"}, {"name": "November", "waterKey": "warm", "visKey": "clearer", "rideKey": "second", "rainDays": 11, "mm": 177, "inch": "7.0"}, {"name": "December", "waterKey": "warm", "visKey": "clearer", "rideKey": "second", "rainDays": 12, "mm": 185, "inch": "7.3"}], $=id=>document.getElementById(id)
const buttons=[...document.querySelectorAll('#choices button')],pics=[...document.querySelectorAll('#gallery figure')]
buttons.forEach((b,i)=>b.onclick=()=>buttons.forEach((c,j)=>{c.setAttribute('aria-pressed',i===j);pics[j].hidden=i!==j}))
let first=2,other=8
const water=[
 ['28–29°C · 82–84°F','Seasonal range, Oct–Mar.'],
 ['26–29°C · 79–84°F','Year-round reference only.'],
 ['25–26°C · 77–79°F','Seasonal range, Jul–Aug.'],
 ['About 25°C · 77°F','PADI’s Jul–Sep estimate.'],
 ['Local accounts differ','One guide calls this a warm month. Another places it among the coolest. Check recent dives.']
]
const rides=[
 'Often less wind. Exposed northern sites can still get choppy.',
 'The first half of the year often brings lighter winds.',
 'Wind can pick up at exposed sites as early as June.',
 'Wind and waves can change which sites boats visit.',
 'Expect a chance of choppier crossings in the second half of the year.'
]
function describe(i){
 const m=months[i], [w,t]=water[[0,0,0,1,1,1,2,2,3,4,4,0][i]], r=rides[[0,0,1,1,1,2,3,3,3,4,4,4][i]]
 return '<div><dt>Water</dt><dd><b>'+w+'</b><small>'+t+'</small></dd></div><div><dt>Boat ride</dt><dd>'+r+'</dd></div><div><dt>Rain on land</dt><dd><b>About '+m.rainDays+' days</b><small>Bitung · '+m.mm+' mm / '+m.inch+' in</small></dd></div>'
}
const events={2:'March 8–15 and 25–28 include holidays and shared leave. Recheck Eid dates.',4:'May 17–20 includes holidays and shared leave.'}
months.forEach((m,i)=>{
 const b=document.createElement('button');b.textContent=m.name.slice(0,3);b.setAttribute('aria-label',m.name);b.setAttribute('aria-controls','compare')
 b.onclick=()=>{if(i===other)other=first;first=i;show()}
 $('months').append(b);$('other').add(new Option(m.name,i))
})
$('other').onchange=()=>{other=Number($('other').value);show()}
function show(){
 if(window.monthChanged)window.monthChanged(first)
 $('a').textContent=months[first].name
 ;[...$('months').children].forEach((b,j)=>b.setAttribute('aria-pressed',first===j))
 ;[...$('other').options].forEach((b,j)=>b.disabled=first===j);$('other').value=other
 $('left').innerHTML=describe(first);$('right').innerHTML=describe(other)
 const tips=[first,other].sort((i,j)=>i-j).map(i=>events[i]).filter(Boolean)
 $('holiday').hidden=!tips.length;$('holiday').innerHTML=tips.length?'<b>Traveling in 2027?</b> '+tips.join(' ')+' Confirm flights and transfers for those dates.':''
}
show()


;(()=>{
const sourceFX={
  "asOf": "2026-12-15",
  "meaning": "IDR per one currency unit. Bank Indonesia snapshot for comparison only. JPY reference divided by 100.",
  "sources": [
    "https://www.bi.go.id/en/statistik/informasi-kurs/jisdor/Default.aspx",
    "https://www.bi.go.id/en/statistik/informasi-kurs/kurs-acuan-non-usd-idr/default.aspx"
  ],
  "data": {
    "IDR": 1,
    "USD": 18438,
    "EUR": 19789.51,
    "GBP": 23653.19,
    "AUD": 11907.26,
    "CAD": 12784.63,
    "NZD": 9864.33,
    "SGD": 14182.53,
    "JPY": 113.9238,
    "CHF": 21262.76,
    "MYR": 4409.95,
    "PHP": 287.76,
    "THB": 543.33,
    "INR": 200.22,
    "AED": 5020.28,
    "SAR": 4911.89,
    "KRW": 13.76,
    "CNY": 2752.08
  }
}

'use strict'
const $=id=>document.getElementById(id), el=(tag,s)=>{const e=document.createElement(tag);if(s!=null)e.textContent=s;return e}
const val=id=>$(id).value, num=id=>Number(val(id)), tick=id=>$(id).checked, put=(id,s)=>$(id).textContent=s, visible=(id,v)=>$(id).hidden=!v
const bind=(id,f,ev='click')=>$(id).addEventListener(ev,f)
let overrides={}, state
function customize(on){
 $('customize').hidden=!on
 $('openCustom').setAttribute('aria-expanded',String(on))
 $('controls').classList.toggle('editing',on)
}
function finishEditing(){
 customize(false)
 $('openCustom').focus({preventScroll:true})
 if(matchMedia('(max-width:760px)').matches)jump('estimate')
 else jump('plan')
}
const locale=navigator.language||'en', preferred='md-lembeh-preview-display-currency-v1'
const fx=sourceFX.data, currencies=Object.keys(fx)
const symbols={IDR:'Rp',USD:'US$',EUR:'€',GBP:'£',JPY:'¥',AUD:'A$',NZD:'NZ$',CAD:'CA$',SGD:'S$',CHF:'CHF ',INR:'₹',PHP:'₱',CNY:'CN¥',SAR:'SAR ',AED:'AED ',THB:'฿',KRW:'₩',MYR:'RM '}
const names={IDR:'Indonesian rupiah',USD:'US dollar',GBP:'British pound',EUR:'Euro',JPY:'Japanese yen',CHF:'Swiss franc',CAD:'Canadian dollar',AUD:'Australian dollar',NZD:'New Zealand dollar',SGD:'Singapore dollar',PHP:'Philippine peso',MYR:'Malaysian ringgit',CNY:'Chinese yuan',INR:'Indian rupee',THB:'Thai baht',KRW:'Korean won',SAR:'Saudi riyal',AED:'UAE dirham'}
function suggest(){
 try{const remembered=localStorage.getItem(preferred);if(currencies.includes(remembered))return remembered}catch{}
 let region;try{region=new Intl.Locale(locale).region}catch{}
 const map={ID:'IDR',US:'USD',GB:'GBP',JP:'JPY',CH:'CHF',CA:'CAD',NZ:'NZD',AU:'AUD',SG:'SGD',PH:'PHP',MY:'MYR',CN:'CNY',IN:'INR',TH:'THB',KR:'KRW',SA:'SAR',AE:'AED'}
 return map[region]||('AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES BG'.split(' ').includes(region)?'EUR':'USD')
}
const rate=c=>overrides[c]??fx[c]
const digits=(n,d=2)=>n.toLocaleString(locale,{maximumFractionDigits:d})
function cash(n,c){return symbols[c]+digits(n,['IDR','KRW','JPY'].includes(c)?0:2)}
function quoted(v,c){const places=['IDR','KRW','JPY'].includes(c)?0:2;return symbols[c]+v.toLocaleString(locale,{minimumFractionDigits:places,maximumFractionDigits:places})}
const local=n=>cash(n,'IDR')
function display(rp){const c=val('money');return quoted(rp/rate(c),c)}
function options(id,start,end,fallback,labels){
 const a=$(id),old=a.value
 const list=[];for(let i=start;i<=end;i++)list.push(new Option(labels?labels[i]:String(i),i))
 a.replaceChildren(...list);a.value=String(Math.max(start,Math.min(end,old===''?fallback:Number(old))))
}
function initialize(){
 for(const c of currencies){$('money').add(new Option(c+' · '+names[c],c));document.querySelectorAll('#plan .units').forEach(s=>s.add(new Option(c,c)))}
 $('money').value=suggest()
 document.querySelectorAll('#plan .amount').forEach(s=>{const input=s.querySelector('input'),label=s.closest('label');if(label&&input){label.htmlFor=input.id;input.setAttribute('aria-label',label.firstChild.textContent.trim()+' · '+(s.querySelector('b')?.textContent||'amount'))}})
 options('goMonth',0,11,first,months.map(m=>m.name))
 for(const a of document.querySelectorAll('#plan .units'))a.value=a.dataset.base
 options('guests',1,8,2);options('nights',1,30,7);options('bagCount',0,40,2)
 options('days',0,7,5);options('dives',1,4,3);options('cases',0,2,1)
}
function jump(id){if(id==="fxedit")customize(true);const section=$(id);if(section.tagName==='DETAILS')section.open=true;section.scrollIntoView({block:'start'});if(section.tagName==='DETAILS')section.querySelector('summary').focus({preventScroll:true})}
const resetDefaults={mealBasis:'board',diveBasis:'each',transferType:'door',goMonth:2,guests:2,nights:7,days:5,dives:3,bagCount:2,cases:1,hire:0,computer:0,share:2,capacity:3,late:0,bagType:'none'}
function reset(silent=false){
 for(const input of document.querySelectorAll('#plan input')){input.value=input.defaultValue;input.checked=input.defaultChecked}
 document.querySelectorAll('#plan .units').forEach(s=>s.value=s.dataset.base)
 overrides={};put('fxMessage','');customize(false)
 $('explainMath').open=false;$('costs').replaceChildren()
 $('diveBasis').value='each'
 for(const id of ['goMonth','guests','nights','bagCount'])$(id).value=resetDefaults[id]
 setFields();for(const [id,value] of Object.entries(resetDefaults))$(id).value=value
 document.querySelectorAll('#controls details').forEach(a=>a.open=false)
 first=2;if(other===2)other=8;show();render();if(!silent)jump('plan')
}
function standardRoom(){return val('stayUnit')==='EUR'&&num('islandBudget')===80}
function setFields(){
 const n=num('guests'),m=num('goMonth'),separate=val('mealBasis')==='separate',byDay=val('diveBasis')==='day'
 options('days',0,num('nights'),5)
 options('dives',byDay?2:1,byDay?3:4,3)
 const d=num('days'),activity=d*num('dives')
 $('dives').disabled=d===0
 options('hire',0,n,0);options('computer',0,n,0);options('cases',0,num('bagCount'),1)
 visible('fullBoard',!separate);visible('separateMeals',separate)
 visible('pricedDives',!byDay);visible('pricedDay',byDay)
 put('diveCount',activity===0?'No dives planned':activity+' dive'+(activity===1?'':'s')+' per person')
 const tips=['January and February can be wet. Ask about access to exposed sites.','March often brings lighter winds. Check holiday transfers for March 2027.','Consider the boat ride and check recent water temperatures.','Water can be cooler and exposed sites choppy.','September tends to be drier on land. Expect cooler water.','Accounts of water warmth differ this time of year.','Check holiday surcharges and the last boat before you book.']
 const holiday=m===11?' Check compulsory dinners on 24 and 31 December.':''
 put('travelNote',tips[[0,0,1,2,2,2,3,3,4,5,5,6][m]]+holiday+' Changing the month keeps the same base rates.')
 put('stayExample',standardRoom()?'Two share at €80 each. '+(n%2?'One diver has a single room at €120 per night. ':'')+'For a different rate, enter the average per person including meals and any single rooms.':'Enter the average per person including meals and any single rooms.')
 const lunches=byDay?d:0, paid=3*num('nights')-(tick('breakfast')?num('nights'):0)-lunches
 put('mealNote','Allow for '+paid+' paid meal'+(paid===1?'':'s')+' per person after any included breakfasts'+(lunches?' and day-trip lunches':'')+'.')
 const rooms=Math.ceil(n/num('share'))
 put('stayNote',!separate?'Meals included':rooms+' room'+(rooms===1?'':'s'))
 visible('divePanel',d>0)
 put('service',byDay?'Two dives cost Rp1,650,000 per person, three cost Rp1,900,000. Boat, guide, lunch, pickup, gear and the listed marine fee are included. Confirm the pickup area and computer rental.':'The €55 daytime rate includes the boat, guide, air tank, weights and snacks. Keep the extra boat fee at zero unless your quote lists a separate fee.')
 visible('rentalFields',!byDay);visible('guideExtras',tick('personal'))
 put('diveNote',tick('personal')?'Private guide':byDay?'Day rate':num('hire')||num('computer')?'With rentals':num('boat')?'Separate fee':'Boat included')
 const route=val('transferType')
 const solo=route==='door'&&n===1
 visible('rideDoor',route==='door'&&!solo);visible('rideCustom',solo||['quote','split'].includes(route));visible('waterExtra',route==='split')
 put('roadLabel',route==='split'?'All road travel for the group':solo?'Solo airport fare for both ways':'Airport fare for the group')
 $('road').setAttribute('aria-label',$('roadLabel').textContent)
 put('rideHelp',route==='split'?'Check the boat times for both crossings.':solo?'The €85 fare requires two people. Enter the full solo fare including the crossing, or choose Already covered.':'Enter the total for all airport journeys you need, including any tolls and crossings. Count each journey once.')
 put('rideNote',solo?'Solo fare':({door:'Both ways',split:'Road + crossing',quote:'Your quote',free:'Covered'})[route])
 const kind=val('bagType'),large=num('cases')
 visible('bagKg',kind==='airport');visible('bagQuotes',kind!=='none');visible('bagOutLabel',kind==='manual')
 const bags=num('bagCount')+' checked bag'+(num('bagCount')===1?'':'s')+' · '+large+' large '+(large===1?'case':'cases')
 put('bagNote',kind==='none'?'Check allowances':kind==='manual'?'Quoted fees':num('kg')+' kg extra')
 put('bagTip',(large?'Confirm space for the hard cases before pickup. ':'')+'Bag counts help plan pickup. They don’t determine airline fees.')
 put('caseLine',n+' '+(n===1?'diver':'divers')+' · '+bags+'. Confirm that everyone and their equipment fit on both legs.')
 visible('scootPrice',num('scoot')>0)
 put('extraNote',num('scoot')||val('extras')?'Added':'Optional')
 return {n,d,nights:num('nights'),separate,byDay,activity,paid,route,kind,bags}
}
function calculate(ctx){
 const {n,d,nights,separate,byDay,activity,paid,route,kind}=ctx
 let section='stay'
 const rows=[],issues=[]
 const count=(n,text)=>n+' '+text+(n===1?'':'s')
 for(const a of document.querySelectorAll('#plan [aria-invalid]'))a.removeAttribute('aria-invalid')
 function error(id,msg,hard=true){
  $(id).setAttribute('aria-invalid','true')
  issues.push({id,msg,hard})
 }
 function read(id,name,required=true){
  const input=$(id),v=input.valueAsNumber
  if(input.validity.badInput||input.value!==''&&(!Number.isFinite(v)||!input.validity.valid)){
   error(id,name+' · '+(input.step==='1'?'use a whole number':'enter an amount')+' from 0 to '+digits(+input.max)+'.');return null}
  if(input.value===''){if(required)error(id,'Add '+name+'.',false);return null}
  return v
 }
 const add=(name,value,c,formula,origin='')=>{
  rows.push({section,name,value,c,formula,origin,rp:value===null?null:value*rate(c)})
 }
 const entered=(name,id,c,unit,k=1,source='Your amount',required=true)=>{
   const r=read(id,name.toLowerCase(),required)
   if(r===null&&!required&&val(id)===''&&!$(id).validity.badInput)return
   add(name,r===null?null:r*k,c,r===null?'Amount pending':unit+' × '+cash(r,c),val(id)!==$(id).defaultValue?'Your amount':source)
 }
 const incl=(name,formula)=>add(name,0,'IDR',formula,'Included')
 const update=(id,normal='Published example')=>$(id).value!==$(id).defaultValue?'Your amount':normal
 if(!separate){
  const single=standardRoom()&&n%2===1
  if(single){
   if(n>1)add('Shared rooms',(n-1)*nights*80,'EUR',count(n-1,'diver')+' × '+count(nights,'night')+' × €80','Published example')
   add('Single room',nights*120,'EUR','1 diver × '+count(nights,'night')+' × €120','Published example')
  }else entered('Stay with meals','islandBudget',val('stayUnit'),count(n,'diver')+' × '+count(nights,'night'),n*nights,standardRoom()?'Published example':'Your amount')
  incl('Meals','Included in the room rate. Check meals on arrival and departure days.')
 }else{
  const rooms=Math.ceil(n/num('share'))
  entered('Hotel','townBudget','IDR',count(rooms,'room')+' × '+count(nights,'night'),rooms*nights,'Budget allowance')
  entered('Meals','meal','IDR',count(n,'diver')+' × '+count(paid,'meal'),n*paid,'Village meal estimate')
 }
 section='dive'
 if(d>0){
  if(!byDay){
   entered('Guided dives','air','EUR',count(n,'diver')+' × '+count(activity,'dive'),n*activity,'Published example')
   if(val('boat')===''||!$('boat').validity.valid||num('boat')!==0)entered('Extra boat fee','boat','EUR',count(d,'boat day'),d)
   else incl('Dive boat','The guided dive price covers the boat. No extra daily boat fee.')
   if(tick('nitrox'))add('Nitrox',6*n*activity,'EUR',(n*activity)+' dives × €6','Published example')
   const kits=num('hire'),comp=num('computer'),kitRate=d===1?25:20,compRate=d===1?13:10
   if(kits||comp)add('Gear rental',(kits*kitRate+comp*compRate)*d,'EUR',count(d,'day')+' × ('+kits+' sets × €'+kitRate+' + '+comp+' computers × €'+compRate+')','Published example')
  }else{
   const r=num('dives')===2?1650000:1900000
   if(val('townDay')!==''||$('townDay').validity.badInput)entered('Dive trips','townDay','IDR',count(n,'diver')+' × '+count(d,'day'),n*d)
   else add('Dive trips',r*n*d,'IDR',count(n,'diver')+' × '+count(d,'day')+' × '+local(r),'Published example')
   incl('Lunch & gear','Lunch and the listed rental kit come with the day dives. Check the computer separately.')
  }
  if(tick('personal'))entered('Private guide','guide',val('guideUnit'),'One group supplement')
 }
 section='ride'
 if(route==='free')incl('Airport pickup and return','Already covered. No additional fare.')
 else if(route==='door'&&n>1){
   const late=num('late'),cars=Math.ceil(n/num('capacity'))
   put('rideFormula','€85 per person covers the car and boat both ways, once per trip. Allow €10 per booking for each pickup outside regular hours. Check group exemptions. Plan for '+count(cars,'vehicle')+' and confirm luggage space. The fare is per person regardless of vehicle count.')
   add('Airport pickup and return',85*n,'EUR',count(n,'diver')+' × €85 once per trip for both journeys','Published example')
   if(late)add('Outside regular hours',10*late,'EUR','1 booking × '+count(late,'direction')+' × €10','Published example')
 }else{
   entered(route==='split'?'Return road travel':route==='door'?'Solo airport fare':'Airport travel','road',val('rideUnit'),'Group fare once per trip')
   if(route==='split')entered('Passenger boat','localBoat','IDR',count(n,'diver')+' × 2 crossings',n*2,'Estimated fare')
 }
 section='extras'
 if(kind==='airport'){
   const w=read('kg','excess weight'),p=read('kgPrice','per-kg baggage rate')
   add('Outbound bags',w===null||p===null?null:w*p,'IDR',(w??'?')+' kg × '+(p===null?'?':local(p))+' · CGK to MDC only',update('kgPrice','Check-in estimate'))
 }
 if(kind==='manual')entered('Outbound bags','outFee',val('bagUnit'),'Whole group')
 if(kind!=='none')entered('Return bags','inFee',val('bagUnit'),'Whole group')
 entered('Flights','flight',val('flightUnit'),'Whole group, return',1,'Your amount',false)
 const s=read('scoot','scooter days')
 if(s>0)entered('Scooters','scootCost','IDR',s+' scooter days',s)
 entered('Other costs','extras',val('extraUnit'),'Whole group',1,'Your amount',false)
 const total=rows.reduce((t,l)=>t+(l.rp??0),0)
 const excluded=[val('flight')?'':'flights',kind==='none'?'excess bags':'',val('extras')?'':'insurance, tips and unlisted fees'].filter(Boolean)
 return {rows,issues,total,invalid:issues.some(x=>x.hard),excluded}
}

function drawPrices(){
 const list=[
  ['Village snack or drink',10000,'IDR','One snack, coffee or tea.'],
  ['Local meal',30000,'IDR','Per person. A serving of fish meatballs is listed separately at Rp15,000.'],
  ['Passenger crossing',5000,'IDR','Ruko Pateten to Papusungan, one way. The planner uses a separate allowance for a different landing.'],
  ['Stay with meals',80,'EUR','Per adult per night sharing a room. A single room is €120.'],
  ['Airport pickup and return',85,'EUR','Once per person, including car and boat both ways. At least two people, 08:00–17:00.'],
  ['Guided boat dive',55,'EUR','Per person for a daytime dive with a guide, air tank and weights.'],
  ['Two-dive day trip',1650000,'IDR','Per diver with lunch, gear and pickup. Three dives cost Rp1,900,000.'],
  ['Rental set',20,'EUR','Per day for multiple days, plus €10 for a computer. A single day costs €25 plus €13 for a computer.'],
  ['Extra luggage example',120000,'IDR','Assumed per extra kg at check-in on one Jakarta to Manado route. Confirm before relying on it.']
 ]
 const container=$('priceList');container.replaceChildren()
 for(const [i,[title,amount,c,hint]] of list.entries()){
  const row=el('div');row.className='rateRow'
  const original=el('span');original.append(el('b',cash(amount,c)))
  const rp=amount*rate(c),parts=[]
  if(c!=='IDR')parts.push(local(rp))
  if(val('money')!=='IDR'&&val('money')!==c)parts.push(display(rp))
  if(parts.length)original.append(el('small','≈ '+parts.join(' · ')))
  const name=el('b',title);name.prepend(icon(['cup','bowl','boat','bed','car','mask','boat','tank','bag'][i]));row.append(name,original,el('span',hint));container.append(row)
 }
}
function lineExplanation(x){
 if(x.value===null)return x.formula+'. Use the matching section to complete this line.'
 if(x.origin==='Included')return x.formula
 const original=cash(x.value,x.c)
 return x.origin+' · '+x.formula+' = '+original+(x.c==='IDR'?'':' · ≈ '+local(x.rp))
}
function bringTo(id){
 customize(true)
 const i=$(id);for(let p=i.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true
 i.focus({preventScroll:true});i.scrollIntoView({block:'center'})
}
function outAmount(x){return x.origin==='Included'?'Included':x.rp===null?'Add price':display(x.rp)}
function refreshFX(){
 const c=val('money'),modified=Object.keys(overrides)
 let line=c==='IDR'?'Local prices in rupiah':'1 '+c+' ≈ Rp'+digits(rate(c),6)
 put('rateHint',line+' · '+(modified.length?'Custom rates':'15 Dec 2026'))
 put('fxInfo',line+'. '+(modified.length?'Your custom rates replace the bank figures wherever these currencies are used. '+modified.map(k=>k+' = Rp'+digits(rate(k),6)).join(' · ')+'.':'Using the 15 December 2026 Bank Indonesia snapshot.'))
 visible('fxLabel',c!=='IDR');$('fxLabel').parentElement.hidden=c==='IDR';$('applyRate').hidden=c==='IDR'
 put('fxLabel','Rupiah for 1 '+c)
}
function roundPrice(rp){
 const c=val('money'),amount=rp/rate(c)
 return Math.abs(amount)<10&&amount!==0?display(rp):symbols[c]+digits(amount,0)
}
function render(){
 const ctx=setFields(),data=calculate(ctx)
 state={...ctx,...data}
 const {n,d,nights,activity,byDay,separate,route}=ctx,{rows,total,invalid,issues,excluded}=data
 const partial=issues.length>0,waiting=partial&&total===0
 const price=invalid?'Check costs':waiting?'Price needed':roundPrice(total/n)
 const group=section=>{
   const list=rows.filter(x=>x.section===section)
   return list.some(x=>x.rp===null)?null:list.reduce((a,x)=>a+x.rp,0)
 }
 const dive=group('dive'),stay=group('stay'),rides=group('ride'),allDives=activity*n
 const unit=(cost,amount)=>cost===null?'Price needed':!amount?'—':roundPrice(cost/amount)
 const groupName=n===1?'1 diver':n+' divers'
 const sumLine=months[first].name+' · '+nights+' night'+(nights===1?'':'s')+' · '+groupName+' · '+$('diveCount').textContent
 state.tripDescription=sumLine
 put('partyLine',months[first].name+' · '+nights+' night'+(nights===1?'':'s')+' · '+(activity?activity+' dive'+(activity===1?'':'s')+(n>1?' each':''):'No dives'))
 put('per',price);$('per').classList.toggle('long',price.length>12)
 put('quickCost',invalid||waiting?price:price+' per person'+(partial?' · partial':''))
 $('headline').querySelector('span').hidden=invalid||waiting
 put('perLocal',val('money')==='IDR'||invalid||waiting?'':'≈ '+local(total/n)+' each')
 put('totalTitle',(partial?'Subtotal':'Total')+' for '+groupName)
 put('all',invalid||waiting?'—':roundPrice(total))
 visible('total',n>1)
 const addOns=rows.some(x=>['Nitrox','Gear rental','Private guide'].includes(x.name))
 const roomDefault=!separate&&standardRoom(),tripFare=route==='door'&&n>1
 const custom=partial||!roomDefault||byDay||addOns||num('boat')!==0||num('air')!==55||!tripFare||num('late')!==0||rows.some(r=>r.section==='extras')
 const match=!custom&&nights===7&&d===5&&num('dives')===3&&n===2
 const samePrices=tripFare&&num('late')===0
 const normalDive=!byDay&&num('boat')===0&&num('air')===55
 const hasBoatFee=!byDay&&num('boat')>0
 const fareLabel=route==='quote'?'Airport travel':'Airport pickup and return'
 const rideDetail=route==='free'?'Already covered':route==='quote'?'Your fare · once per trip':tripFare?'Car and boat both ways · once per trip':'Both ways · once per trip'
 const sharing=roomDefault?(n===1?'Single room':n%2?'Shared rooms + 1 single':'Two per room'):separate?'Room and food budgets':'Your nightly rate'
 put('eachLabel',n%2===1&&n>1&&roomDefault?'Average cost per person':'Trip costs per person')
 put('stayLabel','Stay & meals · '+nights+' night'+(nights===1?'':'s'))
 put('staySub',sharing)
 put('perStay',unit(stay,n))
 put('diveLabel','Diving · '+activity+' dive'+(activity===1?'':'s'))
 put('diveSub',dive===null?'Check your dive costs':unit(dive,allDives)+' per dive with boat'+(byDay?' and gear':'')+(addOns?' and extras':''))
 put('perDive',unit(dive,n));visible('metricDive',activity>0)
 put('rideLabel',fareLabel);put('rideSub',rideDetail)
 put('perRide',route==='free'?'Included':unit(rides,n))
 visible('metricExtra',rows.some(r=>r.section==='extras'));put('perExtra',unit(group('extras'),n))
 const diveDesc=byDay?'Day trips include the boat, guide, lunch and listed gear.':hasBoatFee?'The daily boat fee is split across the group.':normalDive?'The daytime rate includes the boat, guide, weights and air tank.':'Your price includes the boat.'
 const roomDesc=roomDefault?(n%2?(n===1?'One single room at €120 with meals.':'One person pays €120 for a single room and the others share at €80 each. The estimate splits the total evenly.'):'Two adults share each room. Breakfast, lunch and dinner are included.'):(separate?'Room and meal costs are separate estimates.':'Your room rate includes meals.')
 const rideDesc=tripFare?'Airport pickup and return cost €85 per person once per trip, covering both the car and the island crossing each way.'+(samePrices?'':' Add €10 per booking for each pickup outside regular hours.'):route==='free'?'Airport travel is covered.':route==='split'?'The road fare covers the group. Two passenger crossings are counted per person.':rides===null?'Add the missing airport fare.':'Your airport fare is counted once for the trip.'
 const splitAmounts=!custom&&val('money')!=='EUR'?'Converted amounts per person · '+[stay,...(activity?[dive]:[]),rides].map(cost=>display(cost/n)).join(' + ')+' ≈ '+display(total/n)+'.':''
 put('conversionMath',splitAmounts)
 visible('conversionMath',Boolean(splitAmounts))
 put('personMath',!custom?'Per person · '+nights+' × €80 for the stay'+(activity?' + '+activity+' × €55 for diving':'')+' + €85 for airport travel = '+cash(nights*80+activity*55+85,'EUR')+' ('+display(total/n)+'). Rates include government taxes.':roomDesc+(partial?' Add the missing or corrected prices to finish.':' Costs are split evenly across the group.'))
 put('rideMath',rideDesc)
 put('diveMath',!allDives?'No dives planned. Dive and boat charges are excluded.':(dive===null?'Add the missing diving costs.':display(dive/n)+' per person ÷ '+activity+' dive'+(activity===1?'':'s')+' = '+display(dive/allDives)+' per dive.')+' '+diveDesc+(addOns?' Selected diving extras are included.':''))
 put('nightMath',partial?'The whole-trip nightly average needs all selected costs.':'Whole-trip average · '+display(total/n)+' per person ÷ '+nights+' night'+(nights===1?'':'s')+' = '+display(total/n/nights)+' per night. This includes all selected costs'+(route==='free'?'.':', with airport travel counted once.'))
 put('groupMath',(partial?'Group subtotal':'Trip total')+' · '+(invalid||waiting?'Waiting for prices':display(total)+(val('money')==='IDR'?'':' · '+local(total)))+'. Open a line for the group calculation. Totals use unrounded amounts.')
 visible('comparison',match)
 const refs=[1001*rate('EUR'),1470*rate('EUR'),2141*rate('USD')]
 put('comparisonRange',match?roundPrice(Math.min(...refs))+'–'+roundPrice(Math.max(...refs)):'')
 put('comparisonText',match?'Two sharing, 7 nights with meals, 15 dives each and airport travel both ways. '+(refs[0]<refs[1]&&refs[1]<refs[2]?'Your estimate uses the middle price.':'The estimate uses example 2.'):'')
 const basics=roomDesc+(activity?' '+diveDesc:'')+(n===1&&activity?' Confirm a scheduled boat for one diver.':'')
 put('assumptions',basics)
 put('miniNote',(n===1&&activity?'Confirm a scheduled boat for one diver. ':'')+(n>1&&n%2&&roomDefault?'One single room included. ':'')+'Base prices stay the same each month.')
 put('sumTitle',invalid?'Check the highlighted amounts':partial?'Partial estimate':custom?'Customized trip cost':'Estimated trip cost')
 const al=$('alertList');al.hidden=!partial;al.replaceChildren()
 if(partial)al.append(el('b',invalid?'Check your entries.':'These costs are missing.'))
 for(const issue of issues){
   const p=el('div'),a=el('a',issue.msg)
   a.href='#'+issue.id;a.onclick=e=>{e.preventDefault();bringTo(issue.id)};p.append(a);al.append(p)
 }
 const expanded=[...document.querySelectorAll('#costs details[open]')].map(e=>e.dataset.name)
 const list=$('costs');list.replaceChildren()
 rows.forEach(r=>{
  const details=el('details'),summary=el('summary'),row=el('span')
  details.dataset.name=r.name;details.open=expanded.includes(r.name);row.className='recRow'
  row.append(el('span',r.name),el('b',outAmount(r)));summary.append(row)
  const math=el('div',lineExplanation(r));math.className='math'
  details.append(summary,math);list.append(details)
 })
 put('excluded','Totals use prices before rounding. '+(num('goMonth')===11?'Check holiday dinner fees. ':'')+(excluded.length?'Excludes '+excluded.join(', ')+'. ':'')+(Object.keys(overrides).length?'Custom exchange rates applied.':''))
 $('openCustom').classList.toggle('needs',partial)
 $('savePlan').disabled=invalid
 put('downloadNote','')
 refreshFX()
 sizeSummary()
 if(window.updateTrip)window.updateTrip()
}
function sizeChoices(){
 const compact=$('money').clientWidth<200
 for(const opt of $('money').options){
  const code=opt.value,title=code+' · '+names[code],label=(compact||title.length>18)?code:title
  if(opt.textContent!==label)opt.textContent=label
  opt.title=title
  opt.setAttribute('aria-label',title)
 }
 const short=$('goMonth').clientWidth<138
 for(const opt of $('goMonth').options){
  const title=months[Number(opt.value)].name,label=short?title.slice(0,3):title
  if(opt.textContent!==label)opt.textContent=label
  opt.title=title
  opt.setAttribute('aria-label',title)
 }
}
function sizeSummary(){
 const s=$('estimate');s.classList.toggle('compact',s.offsetHeight+35<window.innerHeight)
}
function save(){
 if(state.invalid)return
 const {total,n,rows,issues,bags}=state
 const codes=[...new Set([val('money'),...rows.map(r=>r.c)])]
 const lines=['MACRO DIVING  /  LEMBEH STRAIT','Private trip estimate',state.tripDescription,bags,
  'This is a planning estimate. Confirm prices, pickups and baggage with your providers.','',
  issues.length&&total===0?'ESTIMATE PENDING':(issues.length?'PARTIAL SUBTOTAL':'GROUP TOTAL')+'   '+display(total)+'   /   '+local(total),
  issues.length&&total===0?'Enter the missing prices below.':'Per diver   '+display(total/n)+'   /   '+local(total/n),
  ...issues.map(i=>'Missing · '+i.msg),'',
  $('personMath').textContent,...($('conversionMath').hidden?[]:[$('conversionMath').textContent]),$('rideMath').textContent,
  $('diveMath').textContent,$('nightMath').textContent,'',
  ...($('comparison').hidden?[]:['Three published examples · '+$('comparisonRange').textContent+' per person. '+$('comparisonText').textContent]),
  $('travelNote').textContent,'Base prices through 31 March 2027. Check extras for your dates.','',
  'Itemized group costs', ...rows.map(r=>r.name+'    '+outAmount(r)+'\n  '+lineExplanation(r)),'',
  'Excluded items · '+(state.excluded.join(', ')||'Anything outside the entered prices'),
  'Airport checklist · check the last boat, car capacity, case sizes, jetty, after-hours fees and return pickup.',
  'Bank Indonesia reference rates · 15 December 2026. IDR per unit. Amounts rounded for display.',
  ...codes.map(c=>'1 '+c+' = '+rate(c)+' IDR'+(overrides[c]?' (custom)':'')),
  ...sourceFX.sources,'','Reference pages',
  ...[...document.querySelectorAll('#rateSources a')].map(a=>a.textContent+' · '+a.href)]
 const file=URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}))
 const a=el('a');a.download='Lembeh-'+months[first].name+'-estimate.txt';a.href=file;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(file),3000)
 put('downloadNote','Download requested. Your plan stays on this device.')
}
function changeCurrency(){
 $('customRate').value=overrides[val('money')]??'';put('fxMessage','')
 try{localStorage.setItem(preferred,val('money'))}catch{}
 drawPrices();render()
}
function setFX(){
 const c=val('money'),r=$('customRate')
 if(c==='IDR')return
 if(!r.validity.valid||!Number.isFinite(r.valueAsNumber)||r.valueAsNumber<=0){put('fxMessage','Enter a positive rate between 0.0001 and 100,000,000. The previous rate is still in use.');return}
 overrides[c]=r.valueAsNumber;put('fxMessage','Custom '+c+' rate applied to all conversions involving '+c+'.');drawPrices();render()
}
const paths={"bed":"M3 5v15m18 0v-7a3 3 0 0 0-3-3h-7v6M3 16h18M3 9h4a2 2 0 0 1 2 2v2H3","mask":"M5 6h14a2 2 0 0 1 2 2v5a5 5 0 0 1-5 5h-1l-2-4a1.1 1.1 0 0 0-2 0l-2 4H8a5 5 0 0 1-5-5V8a2 2 0 0 1 2-2ZM3 9H1.5v4H3m18-4h1.5v4H21M7 10h2m6 0h2","boat":"M4 17 2 11l10-3 10 3-2 6M6 10V5h12v5M12 5V2m0 6v8M2 20q2.5 2 5 0t5 0 5 0 5 0","car":"M4 10l1.8-5A2 2 0 0 1 7.7 4h8.6a2 2 0 0 1 1.9 1l1.8 5M4 10h16l1 3v5H3v-5l1-3ZM3 9H2m19 0h1M6 14h2m8 0h2M5 18v2m14-2v2","moon":"M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11Z","cup":"M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V9Zm14 1h2a3 3 0 0 1 0 6h-2M7 6Q5 4.5 7 3m5 3q-2-1.5 0-3","bowl":"M2 11h20a10 10 0 0 1-20 0Zm6 10h8M11 11l7-8m-3 8 7-6M5 8q1.5-2 4 0","bag":"M6 6h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM9 6V3h6v3M8 10v6m8-6v6M7 20v2m10-2v2","tank":"M10 6V3h4v3m0-2h4m0-1.5v3M10 6a5 5 0 0 0-3 4.6V20a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 20v-9.4A5 5 0 0 0 14 6ZM7 12h10M7 18h10"}
function icon(name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','pict')
 p.setAttribute('d',paths[name]);svg.append(p);return svg
}
document.querySelectorAll('#plan [data-icon]').forEach(x=>x.append(icon(x.dataset.icon)))
initialize();sizeChoices()
window.addEventListener('resize',sizeChoices)
bind('showSources',e=>{e.preventDefault();jump('rateSources')})
bind('openCustom',()=>customize($('customize').hidden))
bind('closeCustom',finishEditing)
bind('money',changeCurrency,'change')
bind('clearRate',()=>{overrides={};$('customRate').value='';put('fxMessage','Bank rates restored.');drawPrices();render()})
bind('applyRate',setFX)
bind('rateHint',e=>{e.preventDefault();jump('fxedit')})
bind('resetMobile',()=>{reset();drawPrices()})
bind('savePlan',save);bind('startOver',()=>{reset();drawPrices()})
$('controls').addEventListener('input',e=>{
 if(e.target.id==='money'||e.target.id==='customRate')return
 if(e.target.id==='stayUnit')$('islandBudget').value=''
 if(e.target.id==='dives'||e.target.id==='diveBasis')$('townDay').value=''
 if(['transferType','guests'].includes(e.target.id))$('road').value=''
 if(e.target.id==='goMonth'){
   const pick=num('goMonth');if(other===pick)other=first;first=pick;show()
 }
 render()
})
$('months').addEventListener('click',()=>{$('goMonth').value=String(first);render()})
$('costs').addEventListener('toggle',sizeSummary,true)
window.addEventListener('resize',sizeSummary)
if(window.ResizeObserver)new ResizeObserver(sizeSummary).observe($('estimate'))
drawPrices();render()
if(location.hash==='#fxedit')jump('fxedit')

const controls=[...document.querySelectorAll('#controls select,#controls input')].filter(e=>e.id&&e.id!=='customRate')
const snapshot=()=>({fields:Object.fromEntries(controls.map(e=>[e.id,e.type==='checkbox'?e.checked:e.value])),rates:{...overrides},other})
function valid(b){
 if(!b||!b.fields||!b.rates||typeof b.rates!=='object'||!Number.isInteger(b.other)||b.other<0||b.other>11)return false
 if(!Object.entries(b.rates).every(([k,v])=>currencies.includes(k)&&k!=='IDR'&&Number.isFinite(v)&&v>=.0001&&v<=1e8))return false
 return controls.every(e=>{
  const v=b.fields[e.id];if(e.type==='checkbox')return typeof v==='boolean'
  if(typeof v!=='string'||v.length>=90)return false
  if(e.tagName==='SELECT'){
    const max=({cases:40,days:30,dives:4,hire:8,computer:8})[e.id]
    if(max)return /^\d+$/.test(v)&&Number(v)<=max
    return [...e.options].some(o=>o.value===v)
  }
  const c=e.cloneNode(true);c.value=v;return c.value===v&&c.validity.valid
 })
}
function restore(b,legacy){
 reset(true)
 if(b&&valid(b)){
  overrides={...b.rates}
  const apply=e=>{if(e.type==='checkbox')e.checked=b.fields[e.id];else e.value=b.fields[e.id]}
  controls.filter(e=>!['days','dives','cases','hire','computer'].includes(e.id)).forEach(apply)
  setFields();controls.forEach(apply)
  first=num('goMonth');other=b.other===first?(first+6)%12:b.other
  $('customRate').value=overrides[val('money')]??''
 }else if(legacy){
  $('nights').value=legacy.nights
  if(+legacy.people<=8)$('guests').value=legacy.people
 }
 show();drawPrices();render()
 if(!b&&legacy&&(+legacy.people>8||legacy.packageCost||legacy.flightCost||legacy.extraCost)){
  $('downloadNote').textContent='Older notebook. Check group size and re-enter your quoted costs in the new estimator.'
 }
}
window.tripBudget={valid,snapshot,restore,refresh:render,summary:()=>state?($('sumTitle').textContent+' · '+$('per').textContent+' per diver'+(state.n>1?' · '+$('all').textContent+' for '+state.n:'')+' · '+$('diveCount').textContent):''}


})();
})();
