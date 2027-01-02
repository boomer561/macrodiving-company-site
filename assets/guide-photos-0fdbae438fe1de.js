(()=>{
'use strict';
const root=new URL('../',document.currentScript.src);
const page=decodeURIComponent(location.pathname.slice(root.pathname.length)).replace(/\/$/,'/index.html').replace(/(\/guides\/[^./]+)$/, '$1.html');
const info=window.localSections[page];if(!info)return;
const q=(s,r=document)=>r.querySelector(s);
const make=(tag,text,cls)=>{let e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
function ref(s,text,url){
 if(!url||!/^https?:/.test(url))return;
 let link=make('a',text);link.href=url;link.rel='noopener noreferrer';s.append(' · ',link)
}

function show(item,trigger){
 if(q('dialog.localOriginal[open]'))return;
 let pop,old,position,button;
 old=document.activeElement;position=scrollY;button=trigger;
 pop=make('dialog','','localOriginal');pop.setAttribute('aria-label','Full photograph and credit');
 const top=make('header'),close=make('button','Close'),zoom=make('button','View at full size');
 close.type=zoom.type='button';close.className='localDismiss';zoom.className='localZoom';
 top.append(close,zoom);const windowBox=make('div','','whole'),pic=make('img');
 pic.src=new URL(item.photo,root);pic.alt=item.alt;windowBox.append(pic);
 const footer=make('footer'),name=make('strong',item.alt),by=make('p',item.credit+' · '+item.licence);
 ref(by,'Source',item.sourceURL);ref(by,'License',item.licenceURL);
 const p=make('p',item.scope+' · '+(item.photoNotice||'Original photo.'));
 footer.append(name,by,p);
 const g=item.provenance?.guideRecord;
 if(g&&item.reference){
   const rec=make('p','Identification example only. The guide record is separate. '+[g.accepted,g.basis,g.place,g.date].filter(Boolean).join(' · '));
   ref(rec,'Guide record',g.source);footer.append(rec)
 }
 pop.append(top,windowBox,footer);
 zoom.onclick=()=>{const on=windowBox.classList.toggle('pixels');zoom.textContent=on?'Fit photograph':'View at full size';zoom.setAttribute('aria-pressed',String(on))};
 close.onclick=()=>pop.close();
 pop.addEventListener('close',()=>{pop.remove();if(q('dialog[open]')||!trigger.isConnected)return;(button?.isConnected?button:old)?.focus({preventScroll:true});scrollTo({top:position,behavior:'instant'})},{once:true});
 document.body.append(pop);pop.showModal()
}
function photo(original,item){
 let img=original||make('img');
 img.alt=item.alt;
 img.src=new URL(item.photo,root);
 img.decoding='async';img.classList.add('selectedFrame','crop'+item.slot);
 return img
}
function apply(){
 for(const card of info.pilots||[]){
  const target=q(card.selector);if(!target||target.dataset.replaced)continue;
  target.dataset.replaced='1';photo(target,card);
  const article=target.closest('article'),txt=q('.pad > p',article);
  if(txt)txt.textContent=card.sub;
  const details=q('details',article);
  if(details){
   const a=make('button','Full photograph','openFrame');a.onclick=()=>show(card,a);
   details.replaceChildren(make('summary','Image credit'),a,' · '+card.credit+' · '+card.scope);
   ref(details,'Source',card.sourceURL);ref(details,card.licence,card.licenceURL)
  }
 }
 if(!info.cards)return;
 const grid=q('.lgGrid');if(!grid||grid.dataset.framed||!q('a.lgTile',grid))return;
 const slots=[...grid.querySelectorAll('a.lgTile')].map(tile=>[tile,info.cards.find(i=>i.href===tile.getAttribute('href'))]);
 if(slots.length!==6||!slots.every(pair=>pair[1]))return;
 grid.dataset.framed='yes';
 const notes=make('details','','bw-sources');notes.append(make('summary','Full photos and credits'));
 const entries=make('ol');
 for(const [a,item] of slots){
   a.querySelectorAll('svg.soundings').forEach(el=>el.remove());
   let img=q('img',a);if(!img){img=make('img');a.prepend(img)}
   a.classList.remove('showFull');a.classList.add('realFrame');photo(img,item);
   a.title=item.scope+' · '+item.credit+' · '+item.licence;
   let label=q('small',a);if(label&&item.sub)label.textContent=item.sub;
   const li=make('li'),b=make('button',item.label,'openFrame');b.type='button';
   b.setAttribute('aria-label','Open full photo for '+item.label);
   b.onclick=()=>show(item,b);li.append(b,' · '+item.scope+' · '+item.credit);ref(li,'Source',item.sourceURL);ref(li,item.licence,item.licenceURL);
   entries.append(li);
 }
 notes.append(entries);grid.after(notes)
}
document.addEventListener('DOMContentLoaded',apply);
for(const event of ['pageshow','hashchange'])addEventListener(event,apply);
const container=q('#page');if(container)new MutationObserver(apply).observe(container,{childList:true,subtree:true});
apply();
})();