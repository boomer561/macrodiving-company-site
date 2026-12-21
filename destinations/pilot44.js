(()=>{
const $=x=>document.getElementById(x),palm=location.pathname.includes('palm-beach'),key='md-night44-'+(palm?'palm':'cozumel')
const months=[...document.querySelectorAll('[data-month]')]
const records={0:'b · 2023, a young fish and a tube anemone',1:'a shoal of young sharptail molas in 2021',3:'c · 2019, a larval bream',5:'a · 2020, the fish carrying a yellow larva',7:'f · 2023, a tentative jack identification',9:'d · 2018, a bream with a yellow larva'}
function month(j){
 months.forEach((v,k)=>v.setAttribute('aria-pressed',String(j===k)))
 let prefix=months[j].textContent+' · '
 let time=j===2||j===10?'This month straddles a timetable change. One boat switches on March 9 and November 3.':j<2||j===11?'One charter lists a typical 6.30 pm departure and a 5.45 pm latest arrival.':'One charter lists a typical 7.30 pm departure and a 6.45 pm latest arrival.'
 $('monthline').textContent=prefix+(palm?time+' Confirm local times.'+(j in records?' A published record from this month includes '+records[j]+'.':' No encounter is predicted for this date.'):((j===5?'The gibberfish photo was taken in June 2023. ':'')+'Choose a night with a spare evening before you leave the island. Confirm the exact local sunset meeting time, port status and minimum group. No monthly success rate is available.'))
}
months.forEach((b,j)=>b.addEventListener('click',()=>month(j)));month(new Date().getMonth())
let previous=2
function cost(){
 const n=$('n').valueAsNumber,f=$('fare').value,mx=f==='mx'
 if(!palm){
 $('parkbox').hidden=mx
 $('basis').textContent=mx?'The menu shows MXN 2,500. This scenario assumes one fare per diver. Confirm the unit, fees and tank choice. The listed 80 cu ft air tank is included.':'USD 120 per diver plus 16% IVA on the dive and a listed USD 14 daily park fee. Confirm any tax on extras.'
 }
 const amount=(x)=>new Intl.NumberFormat('en-US',{style:'currency',currency:mx?'MXN':'USD',currencyDisplay:'code',minimumFractionDigits:2}).format(x)
 if(palm&&Number.isSafeInteger(n)&&n>0){if($('tanks').valueAsNumber===previous)$('tanks').value=n;previous=n}
 if([...document.querySelectorAll('input[type=number]')].some(t=>!t.validity.valid||!Number.isSafeInteger(t.valueAsNumber)||t.valueAsNumber>1e6)){
 $('total').textContent='Enter a positive whole number of divers and fill each cost count. Use 0 for a rental you don’t need.';return}
 let charges=palm?[['Blackwater · '+n+' × 115',n*115],['Air tanks · '+$('tanks').value+' × 10',$('tanks').valueAsNumber*10],['Parking · '+$('park').value+' × 15',$('park').valueAsNumber*15]]:mx?[['Outing · '+n+' × 2,500',n*2500]]:[['Dive · '+n+' × 120',n*120],['IVA · 16%',n*120*.16],['Park · '+n+' × '+$('park').value,n*Number($('park').value)]]
 let sum=charges.reduce((s,q)=>s+q[1],0)
 $('total').innerHTML='<div class="eyebrow">One trip · estimate for '+n+'</div>'+charges.map(([s,x])=>'<div class="charge"><span>'+s+'</span><b>'+amount(x)+'</b></div>').join('')+'<div class="amount">'+amount(sum)+'</div><p>'+amount(sum/n)+' per diver</p><small>'+(palm?'Parking is shared once per charge, however many nights you stay.':n<4?'The minimum is four. Check whether other divers are joining.':'Meeting the minimum does not confirm a sailing.')+'</small>'
}
document.querySelector('.planner').addEventListener('input',cost)
$('fare').addEventListener('change',cost);cost()
const checks=[...document.querySelectorAll('[name=check]')]
function update(){
 const selected=checks.map(x=>x.checked)
 $('progress').textContent=selected.filter(Boolean).length+' of '+checks.length+' checked'
 try{localStorage.setItem(key,JSON.stringify({selected,memo:$('memo').value}))}catch{$('local').textContent='Storage unavailable. Download a copy before leaving.'}
}
try{let v=JSON.parse(localStorage.getItem(key));if(v){checks.forEach((e,i)=>e.checked=!!v.selected[i]);$('memo').value=v.memo||''}}catch{}
document.querySelector('.checks').addEventListener('input',update)
$('reset').onclick=()=>{if((checks.some(v=>v.checked)||$('memo').value)&&!confirm('Clear these notes for this destination?'))return;checks.forEach(v=>v.checked=false);$('memo').value='';update()}
$('save').onclick=()=>{
 let s=[document.title,$('monthline').textContent,...checks.map(c=>(c.checked?'[x] ':'[ ] ')+c.parentElement.innerText),$('memo').value].join('\n\n')
 let a=document.createElement('a');a.download=key+'.txt';a.href=URL.createObjectURL(new Blob([s],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
update()
})()
