"use strict";
const shop=(()=>{
const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
const ocean=Object.keys(C.art).sort((a,b)=>('13,14,15,16,17,18,01,03,04,05,06,07,08,09,10,11,12'.indexOf(a)-'13,14,15,16,17,18,01,03,04,05,06,07,08,09,10,11,12'.indexOf(b)));
const coast=['10','3','6','17','22','18',...Object.keys(C.photos).filter(k=>!['10','3','6','17','22','18'].includes(k))];
const clone=o=>JSON.parse(JSON.stringify(o)), pick=(k,sz)=>k==='ocean'?ocean:coast;
function fresh(k){return {k,ids:k==='ocean'?['13']:coast.slice(0,4),size:k==='ocean'?'24x36':'16',room:'living',layout:'row',gap:2,dx:0,dy:0}}
const editions=Object.freeze(['03','12','02','04','22W','14','29']);
function valid(l){
 if(!l||typeof l!=='object'||typeof l.size!=='string')return false;
 if(l.k==='enhanced')return l.size==='32x18'&&Array.isArray(l.ids)&&l.ids.length===1&&editions.includes(l.ids[0])&&Object.keys(l).length===3;
 if(l.k==='shirts')return typeof l.id==='string'&&own(C.shirts,l.id)&&C.shirts[l.id].sizes.includes(l.size)&&Number.isInteger(l.n)&&l.n>0&&l.n<=99;
 if(!['ocean','abaco'].includes(l.k)||!Array.isArray(l.ids)||!l.ids.length||!own(l.k==='ocean'?C.prices:C.rates,l.size))return false;
 if(l.k==='abaco'&&(!l.ids.every(id=>coast.includes(id))||estimated(l)))return false;
 let a=pick(l.k,l.size);
 return l.ids.length<=(l.k==='ocean'?2:C.rates[l.size].length)&&l.ids.every(x=>a.includes(x))&&(l.k==='ocean'||(new Set(l.ids)).size===l.ids.length)
 &&typeof l.room==='string'&&(own(C.rooms,l.room)||l.room==='mine')&&['row','stack','grid'].includes(l.layout)&&[l.dx,l.dy,l.gap].every(Number.isFinite)&&l.gap>=0&&l.gap<=12&&Math.abs(l.dx)<=1&&Math.abs(l.dy)<=1
}
function spec(s,id){
 const p=C.photos[id],w=+s.size,actual=p.options[s.size],fullH=w===32?p.wide.height:w*p.h/p.w;
 if(!actual||s.uncut&&actual.lossPercent>0)return {size:[w,fullH],frame:null,sourcePPI:p.w/w,lossPercent:0,cssPct:[100,100,0,0],study:true};
 return actual;
}
// Retail proposal only. Dollar rates and independently matched panel totals in cents.
const panels=Object.freeze({"16x8":13900,"16x9":13900,"16x8+16x8":24900,"16x8+16x9":24900,"16x9+16x9":24900,"16x8+16x8+16x9":34900,"16x8+16x9+16x9":34900,"16x9+16x9+16x9":34900,"16x8+16x8+16x9+16x9":45900,"16x8+16x9+16x9+16x9":45900,"16x9+16x9+16x9+16x9":45900,"18x10":17900,"18x9":17900,"18x10+18x10":32900,"18x10+18x9":32900,"18x9+18x9":32900,"18x10+18x10+18x10":46900,"18x10+18x10+18x9":46900,"18x10+18x9+18x9":46900,"18x10+18x10+18x10+18x10":60900,"18x10+18x10+18x10+18x9":60900,"18x10+18x10+18x9+18x9":60900,"20x10":19900,"20x11":19900,"20x10+20x10":36900,"20x10+20x11":36900,"20x11+20x11":36900,"20x10+20x10+20x11":52900,"20x10+20x11+20x11":52900,"20x11+20x11+20x11":52900,"20x10+20x10+20x11+20x11":68900,"20x10+20x11+20x11+20x11":68900,"20x11+20x11+20x11+20x11":68900,"22x11":22900,"22x12":22900,"22x11+22x11":41900,"22x11+22x12":41900,"22x12+22x12":41900,"22x11+22x11+22x12":60900,"22x11+22x12+22x12":60900,"22x12+22x12+22x12":60900,"22x11+22x11+22x12+22x12":78900,"22x11+22x12+22x12+22x12":78900,"22x12+22x12+22x12+22x12":78900,"24x12":26900,"24x14":26900,"24x12+24x14":49900,"24x14+24x14":49900,"24x12+24x14+24x14":72900,"24x14+24x14+24x14":72900,"24x12+24x14+24x14+24x14":95900,"24x14+24x14+24x14+24x14":95900,"32x18":42900,"32x18+32x18":81900,"32x18+32x18+32x18":120900,"32x18+32x18+32x18+32x18":159900});
const lower48=state=>/^(?:AL|AZ|AR|CA|CO|CT|DE|FL|GA|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)$/.test(state);
function setPrice(s){
 if(!s||s.k!=='abaco'||typeof s.size!=='string'||!own(C.rates,s.size)||!Array.isArray(s.ids))return null;
 const n=s.ids.length;
 if(!n||n>4||new Set(s.ids).size!==n||!s.ids.every(id=>coast.includes(id)))return null;
 const shapes=s.ids.map(id=>spec(s,id));
 if(shapes.some(p=>p.study||p.size[0]!==+s.size||!Number.isInteger(p.size[1])))return null;
 const key=shapes.map(p=>p.size.join('x')).sort().join('+');
 const rate=C.rates[s.size][n-1]*100;
 if(!Number.isSafeInteger(rate)||rate<1||!own(panels,key)||panels[key]!==rate)return null;
 const base=C.rates[s.size][0]*100*n;
 return {base,save:base-rate,total:rate};
}
function estimated(s){return s.k==='abaco'&&!setPrice(s)}
function planOK(s){
 if(!s||s.k!=='abaco')return valid(s);
 return typeof s.size==='string'&&(s.size==='32'||own(C.rates,s.size))&&Array.isArray(s.ids)&&s.ids.length>0&&s.ids.length<=5&&new Set(s.ids).size===s.ids.length&&s.ids.every(i=>coast.includes(i))&&valid({...s,size:'16',uncut:false,ids:s.ids.slice(0,4)})
}
function savePlan(s){
 if(!planOK(s))return null;
 const a=fresh(s.k);for(const k of Object.keys(a))a[k]=s[k];
 if(s.uncut===true&&a.k==='abaco')a.uncut=true;
 if(a.room==='mine'){a.room='living';a.dx=a.dy=0}
 return clone(a)
}
function clean(l){
 if(!valid(l))return null;
 if(l.k==='enhanced')return {k:'enhanced',size:'32x18',ids:[l.ids[0]]};
 if(l.k==='shirts')return {k:l.k,id:l.id,n:l.n,size:l.size};
 let s=fresh(l.k);for(const k in s)s[k]=l[k];if(s.room==='mine'){s.room='living';s.dx=s.dy=0}
 return clone(s)
}
function resize(s,size,n=s.ids.length,history=[]){
 if(!(s.k==='abaco'&&size==='32')&&!own(s.k==='ocean'?C.prices:C.rates,size))throw Error('Size');
 n=Math.min(n,s.k==='ocean'?2:5);let a=pick(s.k,size),ids=s.ids.filter(i=>a.includes(i)).slice(0,n);
 const added=[...new Set([...history,...a])].filter(i=>a.includes(i));
 if(s.k==='abaco')added.sort((i,j)=>Number(!!spec({...s,size},i).study)-Number(!!spec({...s,size},j).study));
 for(const i of added)if(ids.length<n&&!ids.includes(i)&&a.includes(i))ids.push(i);
 return {...s,size,ids,uncut:s.size===size&&!!s.uncut,layout:ids.length<3&&s.layout==='grid'?'row':s.layout}
}
function metric(s){
 const n=s.ids.length,oa=s.k==='ocean',w=oa?C.guide[s.size].width:+s.size,hs=s.ids.map(i=>oa?C.guide[s.size].height:spec(s,i).size[1]),cols=s.layout==='stack'?1:s.layout==='grid'?(n===5?3:2):n,g=s.gap,rows=Math.ceil(n/cols);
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
 if(l.k==='abaco'){
  const q=setPrice(l);if(!q)return {base:null,save:0};
  return {base:q.base,save:q.save}
 }
 if(l.k==='shirts')return {base:C.shirts[l.id].price*100*l.n,save:0};
 let n=l.ids.length,u=C.prices[l.size]*100;
 return {base:n*u,save:n===2&&!repeatedArt([l])?u*C.secondPercent/100:0}
}
function quote(items,state){
 if(!items.every(valid))return {groups:[],base:null,save:0,shipping:null,total:null,held:true};
 const separated=items.filter(l=>l.k==='abaco').length>1;
 const combined=items.some(l=>l.k==='enhanced')&&items.some(l=>l.k==='abaco'||l.k==='ocean')||
  items.some(l=>l.k==='abaco'&&l.size==='32')&&items.some(l=>l.k==='ocean');
 const groups=[];let base=0,save=0,shipping=0;
 for(const k of ['abaco','enhanced','ocean','shirts']){
  const list=items.filter(i=>i.k===k); if(!list.length)continue;
  const n=list.reduce((v,l)=>v+(k==='shirts'?l.n:l.ids.length),0),sz=list[0].size;
  let goods=0,off=0,post=null,reason='';
  for(const i of list){const q=price(i);goods+=q.base;if(k==='abaco'&&!separated&&!combined)off=q.save}
  if(k!=='shirts'&&combined)reason='These prints need a combined freight estimate.';
  else if(k==='enhanced'&&n!==1)reason='Separate 32-inch prints need a shipping estimate. Edit one wall to price a set.';
  else if(k==='ocean'&&repeatedArt(list))reason='Shipping estimate needed for copies of the same design. Choose two different designs in one size for the pair offer.';
  else if(k==='ocean'&&(n>2||list.some(i=>i.size!==sz)))reason='Mixed sizes or more than two prints need an estimate.';
  else if(k==='abaco'&&list.length>1)reason='Separate Abaco sets need a combined shipping estimate.';
  else if(k==='ocean'&&n===2)off=goods*C.secondPercent/200;
  if(!reason){
   if(!state)reason='Choose a delivery state.';
   else if(!own(C.delivery,state))reason='We need a shipping estimate for this destination.';
   else if(k==='shirts')post=n>=2?0:C.shirtPostage;
   else if(k==='enhanced'){
    if(!lower48(state))reason='Free standard shipping applies to one print in the contiguous 48 states. Other destinations need an estimate.';
    else post=0
   }
   else if(k==='abaco'){if(!lower48(state))reason='We need a delivery estimate for this destination.';else post=0}
   else{let rate=C.delivery[state][sz]?.[n-1];if(Number.isInteger(rate)&&rate>=0)post=rate;else reason='Shipping estimate needed.'}
  }
  groups.push({k,n,goods,off,post,reason});base+=goods;save+=off;if(post!==null)shipping+=post;
 }
 const pending=groups.some(g=>g.post===null);
 return {groups,base,save,shipping:pending?null:shipping,total:pending?null:base-save+shipping}
}
return {setPrice,lower48,spec,estimated,planOK,savePlan,own,ocean,coast,pick,fresh,valid,clean,clone,resize,metric,price,quote,repeatedArt}
})();
