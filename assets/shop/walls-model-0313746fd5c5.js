"use strict";
const shop=(()=>{
const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
const ocean=Object.keys(C.art).sort((a,b)=>('13,14,15,16,17,18,01,03,04,05,06,07,08,09,10,11,12'.indexOf(a)-'13,14,15,16,17,18,01,03,04,05,06,07,08,09,10,11,12'.indexOf(b)));
const coast=['10','3','6','17','22','18',...Object.keys(C.photos).filter(k=>!['10','3','6','17','22','18'].includes(k))];
const clone=o=>JSON.parse(JSON.stringify(o)), pick=(k,sz)=>k==='ocean'?ocean:coast.filter(id=>C.photos[id].sizes.includes(+sz));
function fresh(k){return {k,ids:k==='ocean'?['13']:coast.slice(0,4),size:k==='ocean'?'24x36':'16',room:'living',layout:'row',gap:2,dx:0,dy:0}}
const editions=Object.freeze(['03','12','02','04','22W']);
function valid(l){
 if(!l||typeof l!=='object'||typeof l.size!=='string')return false;
 if(l.k==='enhanced')return l.size==='32x18'&&Array.isArray(l.ids)&&l.ids.length===1&&editions.includes(l.ids[0])&&Object.keys(l).length===3;
 if(l.k==='shirts')return typeof l.id==='string'&&own(C.shirts,l.id)&&C.shirts[l.id].sizes.includes(l.size)&&Number.isInteger(l.n)&&l.n>0&&l.n<=99;
 if(!['ocean','abaco'].includes(l.k)||!Array.isArray(l.ids)||!l.ids.length||!own(l.k==='ocean'?C.prices:C.rates,l.size))return false;
 let a=pick(l.k,l.size);
 return l.ids.length<=(l.k==='ocean'?2:C.rates[l.size].length)&&l.ids.every(x=>a.includes(x))&&(l.k==='ocean'||(new Set(l.ids)).size===l.ids.length)
 &&typeof l.room==='string'&&(own(C.rooms,l.room)||l.room==='mine')&&['row','stack','grid'].includes(l.layout)&&[l.dx,l.dy,l.gap].every(Number.isFinite)&&l.gap>=0&&l.gap<=12&&Math.abs(l.dx)<=1&&Math.abs(l.dy)<=1
}
function clean(l){
 if(!valid(l))return null;
 if(l.k==='enhanced')return {k:'enhanced',size:'32x18',ids:[l.ids[0]]};
 if(l.k==='shirts')return {k:l.k,id:l.id,n:l.n,size:l.size};
 let s=fresh(l.k);for(const k in s)s[k]=l[k];if(s.room==='mine'){s.room='living';s.dx=s.dy=0}
 return clone(s)
}
function resize(s,size,n=s.ids.length,history=[]){
 if(!own(s.k==='ocean'?C.prices:C.rates,size))throw Error('Size');
 let a=pick(s.k,size),ids=s.ids.filter(i=>a.includes(i)).slice(0,n);
 for(const i of [...history,...a])if(ids.length<n&&!ids.includes(i)&&a.includes(i))ids.push(i);
 return {...s,size,ids,layout:ids.length<3&&s.layout==='grid'?'row':s.layout}
}
function metric(s){
 const n=s.ids.length,oa=s.k==='ocean',w=oa?C.guide[s.size].width:+s.size,hs=s.ids.map(i=>oa?C.guide[s.size].height:w*C.photos[i].h/C.photos[i].w),cols=s.layout==='stack'?1:s.layout==='grid'?2:n,g=s.gap,rows=Math.ceil(n/cols);
 let rowHeights=Array.from({length:rows},(_,i)=>Math.max(...hs.slice(i*cols,i*cols+cols)));
 const W=Math.min(cols,n)*w+(Math.min(n,cols)-1)*g,H=rowHeights.reduce((a,b)=>a+b,0)+(rows-1)*g;
 let rects=hs.map((h,i)=>{let r=Math.floor(i/cols),nc=Math.min(cols,n-r*cols);return {x:(i%cols)*(w+g)+(W-w*nc-g*(nc-1))/2,y:rowHeights.slice(0,r).reduce((a,b)=>a+b,0)+r*g+(rowHeights[r]-h)/2,w,h}});
 return {W,H,w,hs,rects}
}
// Keep duplicate selections editable and restorable, but never quote them.
function repeatedArt(items){
 const ids=items.filter(l=>l.k==='ocean').flatMap(l=>l.ids);
 return new Set(ids).size!==ids.length
}
function price(l){
 if(l.k==='enhanced'){if(!valid(l))throw Error('Print selection');return {base:42900,save:0}}
 if(l.k==='shirts')return {base:C.shirts[l.id].price*100*l.n,save:0};
 let n=l.ids.length,u=(l.k==='abaco'?C.rates[l.size][0]:C.prices[l.size])*100;
 return {base:n*u,save:l.k==='abaco'?n*u-C.rates[l.size][n-1]*100:n===2&&!repeatedArt([l])?u*C.secondPercent/100:0}
}
function quote(items,state){
 if(!items.every(valid))throw Error('Invalid cart');
 const groups=[];let base=0,save=0,shipping=0;
 for(const k of ['abaco','enhanced','ocean','shirts']){
  const list=items.filter(i=>i.k===k); if(!list.length)continue;
  const n=list.reduce((v,l)=>v+(k==='shirts'?l.n:l.ids.length),0),sz=list[0].size;
  let goods=0,off=0,post=null,reason='';
  for(const i of list){const q=price(i);goods+=q.base;if(k==='abaco')off+=q.save}
  if(k==='enhanced'&&(n!==1||items.some(l=>l.k==='abaco'||l.k==='ocean')))reason='Multiple prints need a shipping estimate. No discount on 32 × 18″ prints.';
  else if(k==='ocean'&&repeatedArt(list))reason='Shipping estimate needed for copies of the same design. Choose two different designs in one size for the pair offer.';
  else if(k==='ocean'&&(n>2||list.some(i=>i.size!==sz)))reason='Mixed sizes or more than two prints need an estimate.';
  else if(k==='abaco'&&list.length>1)reason='Separate Abaco sets need a combined shipping estimate.';
  else if(k==='ocean'&&n===2)off=goods*C.secondPercent/200;
  if(!reason){
   if(!state)reason='Choose a delivery state.';
   else if(!own(C.delivery,state))reason='We need a shipping estimate for this destination.';
   else if(k==='shirts')post=n>=2?0:C.shirtPostage;
   else if(k==='enhanced'){
    if(!/^(?:AL|AZ|AR|CA|CO|CT|DE|FL|GA|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)$/.test(state))reason='Free standard shipping applies to one print in the contiguous 48 states. Other destinations need an estimate.';
    else post=0
   }
   else if(k==='abaco'){if(['AK','HI'].includes(state))reason='Abaco delivery to Alaska or Hawaii needs an estimate.';else post=0}
   else{let rate=C.delivery[state][sz]?.[n-1];if(Number.isInteger(rate)&&rate>=0)post=rate;else reason='Shipping estimate needed.'}
  }
  groups.push({k,n,goods,off,post,reason});base+=goods;save+=off;if(post!==null)shipping+=post;
 }
 const pending=groups.some(g=>g.post===null);
 return {groups,base,save,shipping:pending?null:shipping,total:pending?null:base-save+shipping}
}
return {own,ocean,coast,pick,fresh,valid,clean,clone,resize,metric,price,quote,repeatedArt}
})();
