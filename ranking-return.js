/* Only restore the ranking context carried by an internal guide link. */
(() => {
  const q = new URLSearchParams(location.search)
  const category = q.get('wrCategory'), id = q.get('wrPlace')
  const link = document.querySelector('.md-wr-origin')
  if (!link || link.dataset.place !== id || !['overall','macro','scenery','blackwater','muck'].includes(category)) return
  const home = false
  const dest = new URL('/world-rankings.html',location.origin)
  dest.searchParams.set('category',category)
  if(['high','low','az'].includes(q.get('wrSort')))dest.searchParams.set('sort',q.get('wrSort'))
  if (!home) for (const [from,to] of [['wrQuery','q'],['wrCountry','country']]) {
    if (q.get(from)) dest.searchParams.set(to,q.get(from).slice(0,90))
  }
  if (/^why\d{1,2}$|^title$/.test(q.get('wrFocus'))) dest.searchParams.set('wrFocus',q.get('wrFocus'))
  dest.hash = 'rank-'+id
  link.href = dest.href
  link.textContent = '← Back to Compare Destinations'
  for(const node of document.querySelectorAll('.md-wr-origin')) {node.href=link.href;node.textContent=link.textContent;node.hidden=false}
})()
