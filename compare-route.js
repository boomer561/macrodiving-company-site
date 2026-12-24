(() => {
 const query = new URLSearchParams(location.search);
 const axis = [query.get('category'),query.get('sixSort'),query.get('ocean')].find(x=>['overall','macro','scenery','blackwater','muck'].includes(x)) || 'overall';
 const u=new URL('world-rankings.html',location.href);
 u.searchParams.set('category',axis);
 for(const k of ['q','country'])if(query.get(k))u.searchParams.set(k,query.get(k).slice(0,90));
 if(/^#six-[a-z0-9-]+$/.test(location.hash)) u.hash=location.hash.replace('#six-','#rank-');
 location.replace(u.href);
})();
