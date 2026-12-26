(() => {
 const guide = location.pathname.split('/').pop().replace(/\.html$/,'');
 const source = new URLSearchParams(location.search);
 const back = new URL('/destinations.html',location.href);
 for (const k of ['q','country','kind','animal','species','ocean','sort','env','dive'])if(source.get(k))back.searchParams.set(k,source.get(k));
 back.hash='place-'+guide;
 function connect(anchor){
  const link=new URL(anchor.href,location.href);
  if(link.origin!==location.origin)return;
  const route=link.pathname;
  if(route==='/destinations/index.html' && location.pathname.includes('/guides/')){
   anchor.href=back.pathname+back.search+back.hash;
   return;
  }
  if(/\/(?:v\d+-)?portraits\.html$/.test(route)||/\/evidence\/.*(?:Photos|Photo-credits)\.csv$/i.test(route)){
   anchor.href='/destinations/photo-credits.html#'+guide;
   anchor.textContent='Photo credits';return;
  }
  if(/\/(?:visitor-\d+|evidence)\/|\/(?:preview|compare|ratings|three-coasts)\.html$/.test(route)||/\.(?:md|csv|json)$/i.test(route)){
   anchor.removeAttribute('href');anchor.hidden=true;
  }
 }
 function inspect(node){
   if(node.nodeType!==1)return;
   if(node.matches('a[href]'))connect(node);
   node.querySelectorAll('a[href]').forEach(connect);
 }
 inspect(document.body);
 new MutationObserver(changes=>{for(const c of changes)c.addedNodes.forEach(inspect)}).observe(document.body,{childList:true,subtree:true});
})();