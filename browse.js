(() => {
  'use strict';
  const first = s => document.querySelector(s);
  const words = s => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const matches = (v, t) => t.every(w => v.includes(w));
  const q = first('#sea-search');
  if (q && typeof macroIndex !== 'undefined') {
    const hits = first('#hits');
    const idx = macroIndex.map(([name,url,group,subtitle,tags]) => ({name,url,group,subtitle,title:words(name),hay:words([name,group,subtitle,tags].join(' '))}));
    const search = () => {
      const raw=words(q.value), tokens=raw.split(' ');
      hits.replaceChildren();
      hits.hidden = !raw;
      if (!raw) return;
      const results=idx.filter(r=>matches(r.hay,tokens)).sort((a,b)=>Number(b.title.includes(raw))-Number(a.title.includes(raw)));
      const status=document.createElement('p');
      status.setAttribute('role','status');
      status.textContent=results.length ? 'Showing '+Math.min(results.length,8)+' of '+results.length+(results.length===1?' match':' matches') : 'No match. Try a country, subject or camera technique.';
      hits.append(status);
      results.slice(0,8).forEach(r=>{
        const a=document.createElement('a'), small=document.createElement('small');
        a.href=r.url;
        a.textContent=r.name;
        small.textContent=r.group+' · '+r.subtitle;
        a.append(small);
        hits.append(a);
      });
      if (results.length>8) {
        const routes={'Destinations':'destinations','Marine Life':'marine-life','Learn':'learn','Gear':'gear'};
        for(const [group,route] of Object.entries(routes)) {
          const n=results.filter(r=>r.group===group).length;
          if(!n)continue;
          const a=document.createElement('a');
          a.href=route+'.html#q='+encodeURIComponent(q.value.trim());
          a.textContent='See all in '+group+' ('+n+') →';
          hits.append(a);
        }
      }
    };
    q.addEventListener('input',search);
    hits.addEventListener('keydown',e=>{
      if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
      e.preventDefault();const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;
      if(next?.tagName==='A') next.focus();else if(e.key==='ArrowUp')q.focus();
    });
    q.addEventListener('focus',search);
    const choose = () => {q.focus();search();if(!hits.hidden)hits.querySelector('a')?.focus();};
    q.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();choose();}});
    first('#go').addEventListener('click',choose);
    first('#find').addEventListener('keydown',e=>{if(e.key==='Escape'){q.focus();hits.hidden=true;}});
    document.addEventListener('click',e=>{if(!e.target.closest('#find'))hits.hidden=true;});
    first('#find').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget))hits.hidden=true;});
    const jump=()=>{if(location.hash==='#find')q.focus({preventScroll:true});};
    addEventListener('hashchange',jump);jump();
  }
  const filter=first('[data-query]');
  if (!filter) return;
  const topic=first('[data-topic-select]'), count=first('[data-count]'), more=first('.next-items');
  const all=Array.from(document.querySelectorAll('.catalogue [data-tags]'),el=>({el,search:words(el.dataset.tags)}));
  const params=new URLSearchParams(location.hash.slice(1));
  let size=12, cap=Math.max(size,Math.min(Math.floor(Number(params.get('show')))||size,all.length));
  filter.value=(params.get('q')||'').slice(0,100);
  if(topic && [...topic.options].some(opt=>opt.value===params.get('type')))topic.value=params.get('type');
  const refresh=(extend=false)=>{
    const t=words(filter.value).split(' '), group=topic?.value;
    let n=0;
    for (const r of all) {
      const ok=(!group||r.el.dataset.topic===group)&&matches(r.search,t);
      r.el.hidden=!(ok&&++n<=cap);
      if (extend && ok && n===cap-size+1)r.el.querySelector('a').focus({preventScroll:true});
    }
    count.textContent=n ? 'Showing '+Math.min(cap,n)+' of '+n : 'No results. Try a broader search or reset the filters.';
    more.hidden=cap>=n;
    more.textContent='Show '+Math.min(size,Math.max(0,n-cap))+' more';
    if (/^https?:$/.test(location.protocol)) {
      const url=new URL(location.href), local=new URLSearchParams();
      if(filter.value.trim())local.set('q',filter.value.trim());
      if(group)local.set('type',group);
      if(cap>size)local.set('show',cap);
      url.hash=local.toString();
      if (location.href!==url.href) history.replaceState(null,'',url);
    }
  };
  const resetSize=()=>{cap=size;refresh();};
  first('.filterline').hidden=false;
  filter.addEventListener('input',resetSize);
  topic?.addEventListener('change',resetSize);
  first('[data-clear]').addEventListener('click',()=>{filter.value='';if(topic)topic.value='';resetSize();filter.focus();});
  more.addEventListener('click',()=>{cap+=size;refresh(true);});
  refresh();
})();
