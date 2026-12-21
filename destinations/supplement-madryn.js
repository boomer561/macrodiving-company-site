(()=>{
const extras={"newport-oregon": {"url": "https://dan.org/alert-diver/article/oregon-hiding-in-plain-sight/", "name": "Newport Fingers in Brandon Cole’s Oregon story", "text": "Read the section on the third and fourth fingers together. The article groups the two sites, so use the scene as background for both."}, "puerto-madryn": {"url": "https://www.madryn.com/buceo/buceo_lugares.html", "name": "Héctor Monsalve’s photographs of both reefs", "text": "Near the bottom of the Spanish guide, look for Parque Nuevo and Parque Las Piedras. Compare the outlines in the two labelled views.", "extra": "A second local operator lists ARS 230,000 for one tank and ARS 320,000 for two on its wreck trips. The listed difference is ARS 90,000. These prices apply to credit card or bank transfer payments through 31 March 2027. The list gives no party size. Confirm whether the amount covers one diver, whether both dives run that day and which site the boat will visit. Leave the total for two divers open.", "price": "https://www.masterdivers.com.ar/excursion-naufragios.php"}, "bima-bay": {"url": "https://www.divephotoguide.com/underwater-photography-special-features/article/sailing-sirens--underwater-photography-komodo/", "name": "A photographer’s dive at Unusual Suspects", "text": "Look for the section on Bima Bay and the violet sea slug. Notice how little background is visible in the dark water."}, "puerto-galera-blackwater": {"url": "https://scandidivers.com/blackwater-diving-in-puerto-galera/", "name": "Jerome Kim’s offshore photograph in the dive report", "text": "Find the tiny swimming mollusc in the offshore account. Compare it with the two animals on a solid reef below. Only the linked report illustrates the blackwater dive."}, "havelock": {"title": "Elephant Beach, from reef to surface"}}
 const t=extras[G.id],q=G.fresh34
 if(t.title){
   q.title=t.title
   G.items.find(x=>x.key==='havelock::elephant-beach').photo.useAtSite='Reef view'
   const anchor=document.querySelector('.opening')
   if(anchor)for(const h of P.querySelectorAll('.band h2'))if(h.textContent===T.pick)h.textContent=t.title
   T.pick=t.title
 }
 function more(){
   const key=location.hash.slice(1)
   if(t.title){
     const chip=document.querySelector('.siteMenu [data-go="'+G.items.findIndex(x=>x.key==='havelock::elephant-beach')+'"] small')
     if(chip)chip.textContent='Reef view'
     const heading=document.querySelector('.photo34 h2')
     if(heading)heading.textContent=t.title
     return
   }
   const el=document.querySelector('.field34')
   if(!el||el.querySelector('.ext34'))return
   if(['sites','field-notes','credits'].includes(key)){
     const l=el.querySelector('.wide43 + h3')||el.querySelector('.visual34')||el.querySelector('ul')
     l?.insertAdjacentHTML('beforebegin','<div class="ext34"><p>'+URLlink(t.url,t.name)+'<br><small>'+E(t.text)+'</small></p></div>')
   }
   if(t.extra&&['plan','credits'].includes(key))el.insertAdjacentHTML('beforeend','<div class="ext34"><h3>Separate wreck trip</h3><p>'+E(t.extra)+'</p>'+URLlink(t.price,'Check the wreck tariff')+'</div>')
 }
 window.addEventListener('load',more);window.addEventListener('hashchange',()=>setTimeout(more,0))
})()