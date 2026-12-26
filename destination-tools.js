/* Shared visitor controls. Use the same per-place scores as World Rankings. */
const destinationTools = (() => {
  const axes = {overall:'Overall',macro:'Macro photography',scenery:'Underwater scenery',blackwater:'Blackwater',muck:'Muck diving'};
  const sorts = {high:'Highest first',low:'Lowest first',az:'A–Z',picks:'Browse order'};
  const records = new Map(worldRankings.records.map(r=>[r.placeId,r]));
  const has=(set,key)=>Object.hasOwn(set,key);
  const el=(name,cls,text)=>{
    const item=document.createElement(name);
    if (cls) item.className=cls;
    if (text) item.textContent=text;
    return item;
  };
  function parse(params,world=false){
    const key=params.get('ocean'),value=params.get('sort')||params.get('order');
    const legacy={browse:'picks',relevance:'picks',name:'az',asc:'low',desc:'high',rank:'high',highest:'high',lowest:'low'};
    const axis=[key,params.get('category'),value].find(x=>has(axes,x))||'overall';
    let sort=[value,key].map(k=>has(legacy,k)?legacy[k]:k).find(x=>has(sorts,x))||'high';
    if(world && sort==='picks')sort='high';
    return {axis,sort};
  }
  function field(label,control,options,selected){
    const node=el('label','dt-field',label);
    control.hidden=false;
    control.removeAttribute('aria-label');
    control.replaceChildren();
    for (const [key,title] of Object.entries(options))control.add(new Option(title,key,key===selected,key===selected));
    node.append(control);
    return node;
  }
  function ranking(bar,axisControl,params,world=false){
    const initial=parse(params,world);
    const sort=el('select'); sort.name='sort'; sort.id='dt-sort';
    const available={...sorts}; if(world)delete available.picks;
    if(axisControl)bar.append(field('Ranking',axisControl,axes,initial.axis));
    bar.append(field('Sort',sort,available,initial.sort));
    return sort;
  }
  function order(list,record,axis,sort){
    if(sort==='picks')return;
    const access=item=>record(item)?.[axis];
    const name=(a,b)=>record(a).label.localeCompare(record(b).label,'en');
    list.sort((a,b)=>{
      const x=access(a)?.score,y=access(b)?.score;
      const left=Number.isFinite(x),right=Number.isFinite(y);
      if(left!==right)return left?-1:1;
      if(!left||sort==='az'||x===y)return name(a,b);
      return sort==='low'?x-y:y-x;
    });
  }
  function arrange(list,id,axis,sort,note){
    const record=item=>records.get(diveDiscovery.place(id(item)));
    order(list,record,axis,sort);
    const ranked=list.filter(item=>Number.isFinite(record(item)?.[axis]?.score)).length;
    note.hidden=!list.length;
    note.textContent=axes[axis]+' · '+ranked+' ranked'+(ranked<list.length?' · '+(list.length-ranked)+' unranked':'');
    document.body.dataset.ocOrder=axis;
  }
  function specialty(score,id,axis){
    score.querySelector(':scope > .dt-special')?.remove();
    if(axis!=='muck'&&axis!=='blackwater')return;
    const r=records.get(diveDiscovery.place(id)), value=r?.[axis];
    const label=el('div','dt-special'),rated=Number.isFinite(value?.score);
    label.append(el('strong','',axes[axis]+(rated?' · '+(value.tiedCount>1?'Tied ':'')+'#'+value.rank+' · '+value.score.toFixed(1)+'/10':' · Unranked')));
    if(value){
      const a=el('a','',rated?'Why this score?':'See evidence');
      a.href='/world-rankings.html?category='+axis+'#rank-'+r.placeId;
      label.append(a);
    }
    score.prepend(label);
  }
  function reveal(button,panel,fields){
    const count=el('span','dt-count');
    button.type='button';button.append(count);
    button.setAttribute('aria-controls',panel.id);
    const show=on=>{panel.hidden=!on;button.setAttribute('aria-expanded',String(on))};
    button.addEventListener('click',()=>show(panel.hidden));
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();show(false);button.focus()}});
    show(false);
    return {show,sync(){
      const n=fields.filter(f=>f.value).length;
      count.hidden=!n;count.textContent=n||'';
      button.setAttribute('aria-label',n?'Filters, '+n+' active':'Filters');
    }};
  }
  function directory(box){
    const tools=box.querySelector('[data-tools]'),water=box.querySelector('#underwater');
    const current=box.querySelector('#oc-order'),bar=el('div','dt-bar');
    bar.setAttribute('role','search');
    const search=box.querySelector('[name=q]').closest('label'),clear=box.querySelector('.choices [data-clear]');
    search.querySelector('input').placeholder='Place, country or region';
    search.className='dt-search';search.firstChild.nodeValue='Search destinations';
    bar.append(search);
    const sort=ranking(bar,current,new URLSearchParams(location.search));
    sort.dataset.control='';
    const button=el('button','dt-button','Filters');
    clear.className='dt-clear';clear.textContent='Clear';
    bar.append(button,clear);
    const panel=el('div','dt-panel');panel.id='dt-options';
    const other=box.querySelector('.choices');
    other.removeAttribute('role');
    const opt=Array.from(other.querySelectorAll('label'));
    water.prepend(...opt);
    const info=box.querySelector('.dir-quick');
    const links=box.querySelector('.ds-explore');
    const method=box.querySelector('.oc-method'),methodNote=box.querySelector('#worldwide-note');
    method.querySelector('summary').after(methodNote);
    const note=box.querySelector('#overall-note');
    panel.append(water,info);
    const tags=el('div','dt-tags');tags.setAttribute('role','group');tags.setAttribute('aria-label','Active filters');
    const compare=box.querySelector('#compare-places');
    const counts=box.querySelector('.dir-count');
    const helper=counts.querySelector('p');
    const top=document.querySelector('.oc-dive-links'),mapLink=top.querySelector('.pick-path');
    mapLink.textContent='Trip Map →';
    const night=top.querySelector('a[href*="nights"]');
    const more=el('div','dt-resources');
    more.append(links,night,method,helper);
    panel.append(more);
    top.append(compare);
    tools.replaceChildren(bar,tags,panel);
    counts.append(note);
    const fields=[...water.querySelectorAll('select')];
    const advanced=reveal(button,panel,fields);
    const close=()=>advanced.show(false);
    return {close,sort,advanced,show(data,visible){
      advanced.sync();
      tags.replaceChildren();
      for(const input of fields.filter(x=>x.value)){
        const text=input.selectedOptions[0].textContent.replace(/\s*\(\d+\)$/,'');
        const chip=el('button','',text+' ×');chip.type='button';chip.setAttribute('aria-label','Remove '+text);
        chip.onclick=()=>{input.value='';input.dispatchEvent(new Event('change',{bubbles:true}));button.focus()};
        tags.append(chip);
      }
      clear.hidden=clear.disabled=!data.q&&!tags.childElementCount;
      arrange(visible,row=>row.id.slice(6),data.ocean,data.sort,note);
      for(const row of visible){
        const id=row.id.slice(6),place=records.get(diveDiscovery.place(id)),rank=place?.[data.ocean];
        specialty(row.querySelector(':scope > .oc-card'),id,data.ocean);
        const title=row.querySelector('.dir-copy');
        if(title){
          let badge=title.querySelector('.dt-position');
          if(!badge){badge=el('span','dt-position');title.prepend(badge)}
          badge.textContent=Number.isFinite(rank?.score)?(rank.tiedCount>1?'Tied ':'')+'#'+rank.rank+' · '+rank.score.toFixed(1)+'/10':'Unranked';
          badge.setAttribute('aria-label',axes[data.ocean]+' · '+badge.textContent);
          badge.title=axes[data.ocean]+' · '+place.label;
          badge.classList.toggle('dt-placed',Number.isFinite(rank?.score));
        }
      }
    }};
  }
  function map(params){
    const bar=document.querySelector('.tm-controls'),rank=document.getElementById('tm-order');
    rank.parentElement.remove();
    const button=bar.querySelector('#refine'),clear=bar.querySelector('#tm-reset');
    document.getElementById('underwater').prepend(bar.querySelector('[name=dive]').closest('label'));
    bar.classList.add('dt-bar');
    const sort=ranking(bar,rank,params);
    bar.append(button,clear);
    clear.textContent='Clear';
    return sort;
  }
  return {parse,ranking,order,arrange,specialty,reveal,directory,map};
})();
