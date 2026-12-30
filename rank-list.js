'use strict';
(() => {
 const root=document.querySelector('[data-world]');
 if(!root)return;
 const {records,methods}=window.worldRankings;
 const categories={overall:'Overall',macro:'Macro photography',scenery:'Underwater scenery',blackwater:'Blackwater',muck:'Muck'};
 const home=false;
 const query=new URLSearchParams(location.search);
 const valid=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
 let axis=destinationTools.parse(query,true).axis;
 const fold=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('en').trim();
 const make=(tag,cl,text)=>{const el=document.createElement(tag);if(cl)el.className=cl;if(text!=null)el.textContent=text;return el};
 const link=(to,title,cl)=>{const a=make('a',cl,title);a.href=to;return a};
 const title=(a)=>'world-rankings.html?category='+a;
 const group=make('div','wr-choices');group.setAttribute('role','group');group.setAttribute('aria-label','Ranking category');
 const buttons=new Map();
 const expl=make('details','wr-how'),summary=make('summary','','How we rank places'),methodText=make('p'),limit=make('p','','These editorial scores compare diving experiences. Confidence describes the evidence available. A high score cannot guarantee a sighting or conditions on the day.');
 expl.append(summary,methodText,limit);
 for(const [key,name] of Object.entries(categories)){
   const btn=make('button','',name);btn.type='button';buttons.set(key,btn);group.append(btn);
   btn.addEventListener('click',()=>{axis=key;select.value=key;render(true)});
 }
 const note=make('div','wr-note');
 const filters=make('div','wr-filters'),country=make('select'),search=make('input'),reset=make('button','','Reset');
 const label=(text,field)=>{const l=make('label','',text);l.append(field);return l};
 search.type='search';search.maxLength=90;search.placeholder='Try Anilao or Indonesia';search.autocomplete='off';
 search.value=home?'':(query.get('q')||'').slice(0,90);
 country.add(new Option('All countries and territories',''));
 for(const c of [...new Set(records.map(r=>r.country))].sort((a,b)=>a.localeCompare(b,'en')))country.add(new Option(c,c));
 if(!home&&Array.from(country.options).some(o=>o.value===query.get('country')))country.value=query.get('country');
 filters.classList.add('dt-bar');
 const finder=label('Search places',search);finder.className='dt-search';filters.append(finder);
 const sort=destinationTools.ranking(filters,null,query,true);
 const button=make('button','dt-button','Filters'),advanced=make('div','dt-panel');advanced.id='wr-options';
 reset.className='dt-clear';reset.textContent='Clear';
 filters.append(button,reset);
 advanced.append(label('Country or territory',country));
 const controls=destinationTools.reveal(button,advanced,[country]);
 sort.onchange=()=>render(true);
 const count=make('p','wr-count'),rows=make('div','wr-rows'),footer=make('div','wr-go');
 count.setAttribute('role','status');count.setAttribute('aria-live','polite');
 const quick=make('div','rank-short'),
  select=make('select'),labelAxis=label('Dive style',select);
 for(const [k,v]of Object.entries(categories)){const op=make('option','',v);op.value=k;select.append(op)}
 select.id='pick-axis';select.value=axis;
 select.onchange=()=>{axis=select.value;render(true)};
 const jump=link('#ranking-rows','Show results ↓','see-scores');rows.id='ranking-rows';
 quick.append(labelAxis,jump);root.append(quick);
 root.append(group);if(!home)root.append(filters,advanced,note,expl);root.append(count,rows,footer);
 function addRow(r){
   const a=r[axis],scored=a.score!=null;
   const card=make('article','wr-item');card.id='rank-'+r.placeId;
   const number=make('span','wr-number',scored?'#'+a.rank:'—');
   if(scored&&a.tiedCount>1)number.append(make('small','','Tie × '+a.tiedCount));
   const intro=make('div','wr-id'),head=make(home?'h3':'h2');
   const detailURL=new URL(a.href||r.guidePath,location.href);
   const read=link(detailURL.href,r.label,'wr-place');
   head.append(read);intro.append(head,make('span','wr-country',r.country));
   const gap=!scored;
   const chapter=axis==='scenery' && r.placeId==='lembeh-sites';
   const meta=make('div','wr-meta');
   const confidence=axis==='scenery' && a.confidence==='strong'?'High':a.confidence[0].toUpperCase()+a.confidence.slice(1);
   meta.append(make('span','wr-confidence',chapter?'Part of Lembeh Strait':gap?'Insufficient evidence':confidence+' confidence'));
   if(gap)meta.append(make('span','wr-gap','No position assigned.'));
   const rating=make('span','wr-score'+(scored?'':' held'),scored?a.score.toFixed(1):'Unscored');
   if(scored)rating.append(make('small','',' / 10'));
   card.append(number,intro,meta,rating);
   const details=make('details','wr-reason'),why=make('summary','',scored?'Why this score?':'Why unscored?');
   why.setAttribute('aria-label',why.textContent+' '+r.label);
   const reason=make('div','wr-copy');reason.append(make('p','',a.reason),make('p','wr-scope',a.scope));
   const guide=link(detailURL.href,'Open guide →');
   reason.append(guide);
   if(!home)for(const related of (r.related?.[axis]||[])){
     const child=make('section','wr-child');
     child.append(make('strong','','Guide only · no separate score'),make('p','',related.scope),make('p','',related.reason),make('p','wr-scope','Confidence · '+related.confidence),link(axis==='scenery'?related.href.split('#')[0]+'#scenery-evidence':related.href,'Open this guide section →'));
     reason.append(child);
   }
   if(home)reason.append(link(title(axis)+'#rank-'+r.placeId,'See in World Rankings →'));
   if(!home&&r.guidePath&&new URL(r.guidePath,location.href).href!==detailURL.href)reason.append(link(r.guidePath,'Destination overview →'));
   if(axis==='scenery'){
     const evidence=new URL(detailURL.href);
     evidence.hash='scenery-evidence';
     reason.append(link(evidence.href,'Why we scored it this way →'));
   }
   details.append(why,reason);
   card.append(details);
   for(const [el,kind]of [[read,'title'],...[...reason.querySelectorAll('a')].map((a,i)=>[a,'why'+i])]){
     const href=new URL(el.href)
     if(href.origin===location.origin && !href.pathname.endsWith('/world-rankings.html')){
       href.searchParams.set('wrCategory',axis)
       href.searchParams.set('wrSort',sort.value)
       href.searchParams.set('wrPlace',r.placeId)
       href.searchParams.set('wrFocus',kind)
       if(home)href.searchParams.set('wrHome','1')
       if(search.value)href.searchParams.set('wrQuery',search.value)
       if(country.value)href.searchParams.set('wrCountry',country.value)
       el.href=href.href
     }
     el.addEventListener('click',()=>history.replaceState({...history.state,wrFocus:[r.placeId,kind]},''))
   }
   return card;
 }
 function render(changed=false){
   for(const [k,b]of buttons)b.setAttribute('aria-pressed',String(k===axis));
   const validRows=records.filter(r=>r[axis]);
   const q=fold(search.value),total=validRows.length;
   const matches=validRows.filter(r=>(!country.value||country.value===r.country)&&(!q||fold(r.label+' '+r.country+' '+(axis==='overall'?(r.searchAliases||[]).join(' '):'')).includes(q)));
   const rated=matches.filter(r=>Number.isFinite(r[axis].score)).sort((a,b)=>b[axis].score-a[axis].score||a.label.localeCompare(b.label,'en'));
   const held=matches.filter(r=>r[axis].score==null).sort((a,b)=>a.label.localeCompare(b.label,'en'));
   destinationTools.order(rated,r=>r,axis,sort.value);
   controls.sync();
   const active=Number(!!q)+Number(!!country.value);
   const shown=home?rated.filter(r=>r[axis].rank<=5):rated;
   count.textContent=home?categories[axis]+' · '+shown.length+' shown of '+rated.length+' ranked':matches.length+' of '+total+' places · '+rated.length+' ranked · '+held.length+' unscored · '+active+' active filter'+(active===1?'':'s');
   reset.hidden=reset.disabled=!active;
   const frag=document.createDocumentFragment();
   if(axis==='scenery'&&!home){
     const chapters=held.filter(r=>r.placeId==='lembeh-sites').length;
     count.textContent=count.textContent.replace(held.length+' unscored',(held.length-chapters)+' insufficient evidence'+(chapters?' · 1 related guide':''));
   }
   note.replaceChildren(make('span','',categories[axis]+' · '+total+' places'));
   if(axis==='blackwater'||axis==='muck')note.append(link(axis==='muck'?'muck-diving.html':'blackwater-diving.html','Explore '+categories[axis]+' diving →'));
   methodText.textContent=methods[axis];
   if(!matches.length)frag.append(make('p','wr-empty','No places match. Clear a filter or choose another category.'));
   for(const r of shown)frag.append(addRow(r));
   if(!home&&held.length){
     frag.append(make('h2','wr-held','Unscored places'),make('p','wr-help','These entries stay outside the ranking. Open the explanation to see why.'));
     for(const r of held)frag.append(addRow(r));
   }
   rows.replaceChildren(frag);
   for(const anchor of document.querySelectorAll('.wr-back,.wr-foot a')){
     const url=new URL(anchor.href);url.searchParams.set('ocean',axis);url.searchParams.set('sort',sort.value);
     if(search.value)url.searchParams.set('q',search.value);else url.searchParams.delete('q');
     if(url.pathname.endsWith('destinations.html') && country.value)url.searchParams.set('country',country.value);else url.searchParams.delete('country');
     anchor.href=url.href;
   }
   
   if(changed){
     const url=new URL(location.href);
     for(const [key,value]of [['category',axis],['sort',sort.value],['q',search.value],['country',country.value]])value?url.searchParams.set(key,value):url.searchParams.delete(key);
     url.searchParams.delete('ocean');url.searchParams.delete('wrFocus');if(!home)url.hash='';
     history.replaceState({...history.state,wrFocus:null},'',url);
   }
 }
 function resume(){
   const targetKind=new URLSearchParams(location.search).get('wrFocus');
   const prior=history.state?.wrFocus || (location.hash.startsWith('#rank-') && /^(title|why[0-9]{1,2})$/.test(targetKind)?[location.hash.slice(6),targetKind]:null);
   const deep=location.hash.startsWith('#rank-')?location.hash.slice(1):'';
   const card=document.getElementById(prior?'rank-'+prior[0]:deep);
   if(!card||!root.contains(card))return;
   const details=card.querySelector('details');
   if(!prior||prior[1].startsWith('why'))details.open=true;
   const target=(prior?.[1].startsWith('why')&&details.querySelectorAll('a')[Number(prior[1].slice(3))])||card.querySelector('.wr-place');
   requestAnimationFrame(()=>{target.focus({preventScroll:true});card.scrollIntoView({block:'center'})});
 }
 reset.addEventListener('click',()=>{search.value=country.value='';controls.show(false);render(true);search.focus()});
 search.addEventListener('input',()=>render(true));country.addEventListener('change',()=>render(true));
 render();resume();addEventListener('pageshow',e=>{if(e.persisted)resume()});addEventListener('hashchange',resume);
})();