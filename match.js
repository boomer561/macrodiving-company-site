/* Pilot search. Keep the same matching rules in the home picker and card lists. */
const guideSearch = (() => {
  const normalize = s => String(s || '').normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g,' ').trim();
  function index([name,url,group,subtitle,tags,aliases = []]) {
    const title=normalize(name), extra=aliases.map(normalize);
    const words=new Set(title.split(' '));
    return {name,url,group,subtitle,title,extra,words,
      tokens:new Set([title,...extra,normalize(group+' '+subtitle+' '+tags)].join(' ').split(' '))};
  }
  function score(row, query, parts) {
    if (row.title===query) return 1000;
    if (row.extra.includes(query)) return 900;
    if ((' '+row.title+' ').includes(' '+query+' ')) return 800;
    // Whole words outrank partial typing. Match starts of words only, never "trip" inside "striped".
    let n=0, partial=false;
    for (const part of parts) {
      if (row.words.has(part)) n+=6;
      else if (row.tokens.has(part)) n+=2;
      else if (part.length>=2 && [...row.tokens].some(token=>token.startsWith(part))) {
        partial=true; n+=[...row.words].some(w=>w.startsWith(part)) ? 3 : 1;
      } else return 0;
    }
    return (partial ? 100 : 400) + n/parts.length;
  }
  function ranked(rows, raw) {
    const q=normalize(raw);
    if (!q) return rows.slice();
    const parts=[...new Set(q.split(' '))];
    return rows.map(row=>({row,rank:score(row,q,parts)}))
      .filter(hit=>hit.rank).sort((a,b)=>b.rank-a.rank).map(hit=>hit.row);
  }
  return {index,normalize,ranked};
})();
const allResults=macroIndex.map(guideSearch.index);
