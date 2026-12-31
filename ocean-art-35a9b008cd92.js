'use strict'

const artPrices=Object.freeze({"8x12":89,"12x18":169,"16x24":279,"20x30":395,"24x36":525,"30x45":795,"32x48":1099,"40x60":1495})
const freightSizes=new Set()
const featuredSizes=["16x24", "24x36", "30x45", "40x60"]
const priceKey=(w,h)=>Math.min(w,h)+'x'+Math.max(w,h)
const usd=n=>'$'+n.toLocaleString('en-US')
const approvedDelivery = Object.freeze({"AL":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"AK":{"8x12":[0,0],"12x18":[0,0],"16x24":[1000,2200],"20x30":[6000,6000],"24x36":[6000,6000],"30x45":[10000,11000],"32x48":[9000,11000],"40x60":[7000,9000]},"AZ":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"AR":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"CA":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"CO":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"CT":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"DE":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"FL":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"GA":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"HI":{"8x12":[0,0],"12x18":[0,0],"16x24":[1000,2200],"20x30":[6000,6000],"24x36":[6000,6000],"30x45":[10000,11000],"32x48":[9000,11000],"40x60":[7000,9000]},"ID":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"IL":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"IN":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"IA":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"KS":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"KY":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"LA":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"ME":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"MD":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"MA":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"MI":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"MN":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"MS":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"MO":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"MT":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"NE":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"NV":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"NH":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"NJ":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"NM":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"NY":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"NC":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"ND":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"OH":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"OK":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"OR":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"PA":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"RI":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"SC":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"SD":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"TN":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"TX":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"UT":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"VT":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"VA":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"WA":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"WV":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"WI":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]},"WY":{"8x12":[0,0],"12x18":[0,0],"16x24":[0,0],"20x30":[0,0],"24x36":[0,0],"30x45":[0,0],"32x48":[0,0],"40x60":[0,0]}})
const destinations = Object.freeze({"":"Select state","AL":"Alabama","AK":"Alaska","AZ":"Arizona","AR":"Arkansas","CA":"California","CO":"Colorado","CT":"Connecticut","DE":"Delaware","FL":"Florida","GA":"Georgia","HI":"Hawaii","ID":"Idaho","IL":"Illinois","IN":"Indiana","IA":"Iowa","KS":"Kansas","KY":"Kentucky","LA":"Louisiana","ME":"Maine","MD":"Maryland","MA":"Massachusetts","MI":"Michigan","MN":"Minnesota","MS":"Mississippi","MO":"Missouri","MT":"Montana","NE":"Nebraska","NV":"Nevada","NH":"New Hampshire","NJ":"New Jersey","NM":"New Mexico","NY":"New York","NC":"North Carolina","ND":"North Dakota","OH":"Ohio","OK":"Oklahoma","OR":"Oregon","PA":"Pennsylvania","RI":"Rhode Island","SC":"South Carolina","SD":"South Dakota","TN":"Tennessee","TX":"Texas","UT":"Utah","VT":"Vermont","VA":"Virginia","WA":"Washington","WV":"West Virginia","WI":"Wisconsin","WY":"Wyoming","other":"Other destination"})
const inGuide = !!document.querySelector('.ocean-index')
const regionControls = [...document.querySelectorAll('select[data-delivery]')]
const quantityControls = [...document.querySelectorAll('select[data-quantity]')]
const rateListeners = []
const memoryKey = 'md-print-options-two-works-20261224'
const printCount = n=>n===1?'1 print':'2 prints'
const centsUSD = c=>'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2})
function asOrder(code,count){
 const amount=Number(count)
 if(!Object.hasOwn(destinations,code)||![1,2].includes(amount))return null
 return {region:code,quantity:amount}
}
function recentOrder(){
 if(!inGuide){
   try{
     const saved=JSON.parse(sessionStorage.getItem(memoryKey))
     return asOrder(saved?.region,saved?.quantity)
   }catch{}
 }
 return null
}
function initialOrder(){
 if(!inGuide){
   const u=new URL(location.href)
   if(u.searchParams.has('delivery')||u.searchParams.has('prints')){
     const code=u.searchParams.get('delivery')??''
     const count=u.searchParams.get('prints')??'1'
     return asOrder(code,count)||{region:'',quantity:1}
   }
   const cached=recentOrder()
   if(cached)return cached
 }
 return {region:'',quantity:1}
}
let {region,quantity}=initialOrder()

// The pair belongs to the visitor, independent of which detail page is open.
const works = Object.freeze({"01": "Stillness", "03": "Adrift", "04": "The Observer", "05": "After Dark", "06": "Filigree", "07": "Iridescence", "08": "Chromodoris", "09": "Sanctuary", "10": "Flight", "11": "The Descent", "12": "The Elder", "13": "Kindred", "14": "Constellation", "15": "The Grazer", "16": "Undertow", "17": "Painted Silk", "18": "Silver Current"})
const workIds = Object.keys(works).sort()
const collection = document.querySelector('[data-collection-formats]')
const validWork = value => typeof value==='string' && Object.hasOwn(works,value) ? value : ''
const validFormat = value => typeof value==='string' && Object.hasOwn(artPrices,value) ? value : ''
const pageId = page => validWork(page?.id?.slice(-2))
const currentPage = () => document.querySelector('.ocean-piece:not([hidden])')
const pairKey = 'md-art-pair-v1'
const pairUIs = []
const defaultSize = '24x36'
let firstWork='', secondWork='', sharedSize=defaultSize
function getPair(fromHistory=false){
 if(inGuide)return
 const query=new URL(location.href).searchParams
 let last={}
 try{last=JSON.parse(sessionStorage.getItem(pairKey))||{}}catch{}
 const explicit=!fromHistory && (query.has('first')||query.has('second'))
 firstWork=validWork(explicit?query.get('first'):last.first)
 secondWork=validWork(explicit?query.get('second'):last.second)
 sharedSize=(!fromHistory&&validFormat(query.get('size')))||validFormat(last.size)||defaultSize
}
getPair()
if(!inGuide) {
 const url=new URL(location.href)
 for(const key of ['first','second']){
   if(url.searchParams.has(key)&&!validWork(url.searchParams.get(key)))url.searchParams.delete(key)
 }
 if(/^#(?:work|room|piece)-[0-9]{2}$/.test(url.hash)&&!validWork(url.hash.slice(-2)))url.hash=''
 if(url.href!==location.href)try{history.replaceState(history.state,'',url.href)}catch{}
}
if(inGuide || (!new URL(location.href).searchParams.has('prints')&&!recentOrder()&&!new URL(location.href).searchParams.has('delivery')&&!firstWork&&!secondWork&&!new URL(location.href).searchParams.has('size'))){
  region='FL';quantity=2;firstWork='01';secondWork='03'
}
function pairLink(url){
 url.searchParams.set('size',sharedSize)
 for(const [key,value] of [['first',firstWork],['second',secondWork]]){
  if(value)url.searchParams.set(key,value)
  else url.searchParams.delete(key)
 }
 return url
}
function rememberPair(){
 if(inGuide)return
 try{sessionStorage.setItem(pairKey,JSON.stringify({first:firstWork,second:secondWork,size:sharedSize}))}catch{}
 try{history.replaceState(history.state,'',tagOrder(new URL(location.href)).href)}catch{}
}
function node(tag,css,text){
 const el=document.createElement(tag)
 el.className=css
 if(text!==undefined)el.textContent=text
 return el
}
function artButton(label,css){
 const el=node('button',css,label)
 el.type='button'
 return el
}
function artThumb(id){
 const image=node('img','pair-thumb')
 image.alt=''
 image.src=inGuide?document.getElementById('work-'+id).closest('article').querySelector('img').src:'assets/shop/ocean/'+id+'.jpg'
 return image
}
function commitPair(){
 rememberPair()
 syncOrderLinks()
 paintPairs()
}
function chooseWork(which,id){
 if(!validWork(id))return
 if(which===0)firstWork=id
 else secondWork=id
 rememberPair()
 refreshDelivery()
}
function formatName(size){
 return size.split('x').join(' × ')+' in'
}
function updateSharedSize(key,source){
 if(!validFormat(key))return
 sharedSize=key
 if(collection){
   pressOffer(collection,key)
   for(const link of document.querySelectorAll('[data-piece]')){
    renderEstimate(link.closest('article').querySelector('.card-quote'),key,'card')
   }
 }
 if(inGuide){
  for(const select of document.querySelectorAll('[data-pick="primary"]')){
   if(select===source)continue
   const value=key.split('x').reverse().join('x')
   if(select.value!==value){
    select.value=value
    select.dispatchEvent(new Event('change'))
   }
  }
 }
 commitPair()
}

const boxFormats = new Set(["8x8", "8x10", "8x12", "10x10", "10x20", "11x14", "12x12", "12x16", "12x18", "12x24", "16x16", "16x20", "16x24", "18x18", "18x24", "20x20", "20x24", "20x30"])
const artAnchors = [[52,54],null,[50,37],[58,48],[70,47],[51,43],[54,55],[82,36],[20,45],[50,52],[48,48],[67,49],[53,43],[41,41],[32,58],[47,52],[35,37],[49,51]]
const mountNames={front:'Front',angle:'Angled',back:'Back'}
function metalButtons(parent,start,action,views=mountNames){
 const choices=node('div','metal-switch')
 choices.setAttribute('role','group')
 choices.setAttribute('aria-label','View of the metal prints')
 function apply(which){
  for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.side===which))
  action(which)
 }
 for(const [key,title] of Object.entries(views)){
   const btn=artButton(title,'metal-tab')
   btn.dataset.side=key
   btn.addEventListener('click',()=>apply(key))
   choices.append(btn)
 }
 parent.append(choices)
 apply(start)
}
function hardwareFor(w,h,custom){
 return custom?'quote':boxFormats.has(priceKey(w,h))?'box':'rail'
}
function setMetal(panel,v){
 const kind=hardwareFor(v.w,v.h,v.custom)
 panel.classList.add('metal-panel')
 panel.dataset.hardware=kind
 panel.style.setProperty('--corner-x',Math.min(3,12.5/v.w)+'%')
 panel.style.setProperty('--corner-y',Math.min(3,12.5/v.h)+'%')
 panel.style.setProperty('--rail-x',200/v.w+'%')
 panel.style.setProperty('--rail-y',200/v.h+'%')
 if(!panel.querySelector('.metal-rear')){
  const rear=node('span','metal-rear')
  rear.setAttribute('aria-hidden','true')
  rear.append(node('span','metal-bracket'))
  panel.append(rear)
 }
 return kind
}

// Room photographs never enter the order or artwork model.
function readRoomSize(bytes,mime){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const t=(i,n)=>String.fromCharCode(...bytes.subarray(i,i+n))
 const be=i=>view.getUint32(i),le=i=>view.getUint32(i,true)
 const size=(w,h)=>{
  if(w<160||h<120||w>8000||h>8000||w*h>16000000||w>5*h||h>5*w)throw Error('dimensions')
  return [w,h]
 }
 if(mime==='image/png'&&be(0)===0x89504e47&&be(4)===0x0d0a1a0a&&be(8)===13&&t(12,4)==='IHDR'){
  for(let i=33;i+12<=bytes.length;i+=12+be(i)){
   if(t(i+4,4)==='acTL')throw Error('animation')
   if(t(i+4,4)==='IDAT')return size(be(16),be(20))
  }
 }
 if(mime==='image/jpeg'&&view.getUint16(0)===0xffd8){
  for(let i=2;i+9<bytes.length;){
   if(bytes[i++]!==255)break
   while(bytes[i]===255)i++
   const marker=bytes[i++],len=view.getUint16(i)
   if(len<2||i+len>bytes.length||marker===218||marker===217)break
   if([192,193,194].includes(marker)&&len>=8)return size(view.getUint16(i+5),view.getUint16(i+3))
   i+=len
  }
 }
 if(mime==='image/webp'&&t(0,4)==='RIFF'&&le(4)+8===bytes.length&&t(8,4)==='WEBP'){
  let expected
  for(let i=12;i+8<=bytes.length;){
   const type=t(i,4),n=le(i+4),base=i+8
   if(base+n>bytes.length||type==='ANIM'||type==='ANMF')break
   if(type==='VP8X'&&n===10){
    if(bytes[base]&2)throw Error('animation')
    const little=j=>bytes[j]+256*bytes[j+1]+65536*bytes[j+2]
    expected=size(little(base+4)+1,little(base+7)+1)
   }
   let actual
   if(type==='VP8L'&&bytes[base]===47&&n>=5){
    const bits=le(base+1)
    actual=size(1+(bits&16383),1+((bits>>>14)&16383))
   }
   if(type==='VP8 '&&n>=10&&bytes[base+3]===157&&bytes[base+4]===1&&bytes[base+5]===42)
     actual=size(view.getUint16(base+6,true)&16383,view.getUint16(base+8,true)&16383)
   if(actual){
    if(expected&&String(actual)!==String(expected))break
    return actual
   }
   i=base+n+(n%2)
  }
 }
 throw Error('format')
}
function wallStudy(w,h,n,sofa,lift,input,layout){
 const {iw,ih,left,right,top}=input,p=(right-left)/sofa
 const gap=n===2?layout.gap:0,width=w*n+gap,mid=(left+right)/2
 const x=mid-width*p/2,high=Math.max(...layout.level.slice(0,n))
 const y=top-(h+high)*p
 // Moving one print changes the gap but must not shrink the wall under its neighbor.
 const frameSpan=width+(n===2?Math.max(0,(layout.frameGap??gap)-gap):0)
 const halfFrame=frameSpan*p/2
 const extension=Math.max(0,halfFrame-mid,mid+halfFrame-iw),rise=y<0?-y+ih*.022:0
 const W=Math.max(iw+(extension?2*extension+iw*.036:0),(ih+rise)*.98),H=Math.max(ih+rise,W/2.15)
 const dx=(W-iw)/2,dy=(H-ih-rise)/2+rise
 const lo=(-x-dx)/p,hi=(W-x-dx-width*p)/p
 // Preserve inches, rather than viewport pixels, across width and view changes.
 layout.shift=Math.min(hi,Math.max(lo,layout.shift))
 const start=x+layout.shift*p
 const edgeL=Math.max(0,(left-start)/p),edgeR=Math.max(0,(start+width*p-right)/p)
 return {W,H,width,gap,p,lo,hi,edgeL,edgeR,extended:start<-.001||start+width*p>iw+.001||y<0,
  maxLift:Math.min(30,(top+dy)/p-h),over:Math.max(edgeL,edgeR),
  backdrop:[dx,dy,iw,ih],slots:Array.from({length:n},(_,i)=>[dx+start+i*(w+gap)*p,dy+top-(h+layout.level[i])*p,w*p,h*p])}
}
function photoPair(a,b){
 if(!a||!b||![...a,...b].every(x=>Number.isFinite(x)&&x>=0&&x<=1)||b[0]-a[0]<.15)return null
 return [a[0],b[0],(a[1]+b[1])/2]
}
function pointInPhoto(x,y,r){
 if(r.width<=0||r.height<=0)return null
 const p=[(x-r.left)/r.width,(y-r.top)/r.height]
 return p.every(n=>Number.isFinite(n)&&n>=0&&n<=1)?p:null
}
function locate(el,rect,m){
 const [x,y,w,h]=rect
 el.style.setProperty('--sx',x*100/m.W+'%')
 el.style.setProperty('--sy',y*100/m.H+'%')
 el.style.setProperty('--sw',w*100/m.W+'%')
 el.style.setProperty('--sh',h*100/m.H+'%')
}
function roomTools(stage,wall,bg,span,notice,info,objects){
 const bar=node('div','my-bar'),label=node('label','my-width'),measure=node('input',''),unit=node('select','')
 measure.type='number';measure.step='any';measure.value='84';measure.inputMode='decimal';measure.autocomplete='off'
 label.append(node('span','','Sofa width'),measure)
 unit.setAttribute('aria-label','Sofa width unit')
 for(const u of ['in','cm']){const a=node('option','',u);a.value=u;unit.append(a)}
 const choose=artButton('Use my room','my-pick'),file=node('input','my-file')
 file.type='file';file.accept='image/jpeg,image/png,image/webp';file.hidden=true
 file.setAttribute('aria-label','Choose room photo')
 const reset=artButton('Reset','my-quiet'),cal=artButton('Mark again','my-quiet'),remove=artButton('Remove photo','my-quiet')
 const detail=node('details','my-help'),why=node('summary','','How to line it up')
 const help=node('p','','Take a level photo straight on. Include both sofa arms and the wall above. Measure the outside width of the sofa. Place each mark on the back at the same height, left edge first. Use the arrow keys and Enter if you prefer.')
 const privacy=node('small','','Only on this device. JPEG, PNG or WebP up to 10 MB and 16 megapixels. Nothing is uploaded or saved. Changing pages clears your photo.')
 const hint=node('div','my-hint');hint.setAttribute('role','status')
 const alert=node('div','my-invalid');alert.setAttribute('role','alert')
 const adjust=node('label','my-height'),height=node('input',''),heightLabel=node('span','')
 height.type='range';height.min='0';height.max='30';height.step='0.01';height.value='8';height.autocomplete='off'
 const position=node('div','my-position')
 adjust.append(heightLabel,height);position.append(adjust,cal,remove,reset)
 detail.append(why,help,privacy)
 bar.append(label,unit,choose,file,node('small','my-local','Your photo stays on this device.'),detail,hint,alert);stage.insertBefore(bar,wall)
 stage.insertBefore(position,span.parentElement.nextSibling)
 const layer=node('div','my-calibrate')
 const marker=node('i','my-dot'),target=node('i','my-dot active'),line=node('i','my-line')
 layer.append(marker,line,target);layer.setAttribute('role','button');layer.tabIndex=0
 layer.setAttribute('aria-label','Set left sofa edge with arrow keys and Enter')
 wall.append(layer)
 let canvas=null,ticket=0,points=[],cursor=[.23,.58],cached=null,sofa=84,loading=false
 const stock={iw:1536,ih:1024,left:350,right:1179,top:592}
 const num=x=>Number(x.toFixed(3)).toLocaleString('en-US',{maximumFractionDigits:3})
 const controls=node('div','pin-editor')
 const move=node('div','pin-modes'),caption=node('strong','','Move')
 move.setAttribute('role','group');move.setAttribute('aria-label','Move prints')
 const modes=['Together','Left','Right'].map((label,i)=>{
   const el=artButton(label,'pin-mode')
   el.addEventListener('click',()=>{abort();mode=i-1;render()})
   return el
 })
 move.append(caption,...modes)
 const guidance=node('p','pin-tip','Drag the art or use the arrows. Swipe the wall to scroll.')
 const spacing=node('div','pin-space'),gapName=node('strong','','Gap')
 const slider=node('input','pin-track'),field=node('input','pin-number'),suffix=node('span','pin-unit')
 slider.type='range';slider.step='any';field.type='number';field.step='any';field.inputMode='decimal'
 for(const el of [slider,field])el.autocomplete='off'
 spacing.append(gapName,slider,field,suffix)
 const bar2=node('div','pin-actions')
 for(const [name,icon,dx,dy]of [['left','←',-1,0],['up','↑',0,1],['down','↓',0,-1],['right','→',1,0]]){
   const arrow=artButton(icon,'pin-arrow')
   arrow.setAttribute('aria-label','Move '+name+' one inch')
   arrow.addEventListener('click',()=>{abort();shiftBy(dx,dy)})
   bar2.append(arrow)
 }
 const center=artButton('Recenter','pin-action'),align=artButton('Align','pin-action')
 bar2.append(center,align)
 const reading=node('div','pin-reading')
 const limit=node('span','pin-error');limit.setAttribute('role','status')
 controls.append(move,guidance,spacing,limit,bar2,reading)
 stage.insertBefore(controls,span.parentElement)
 let layout={shift:0,gap:3,level:[8,8]},mode=-1,draft=null,model=null,writing=false
 const clamp=(x,l,r)=>Math.min(r,Math.max(l,x)),round=x=>Math.round(x*1000)/1000
 function scale(){return unit.value==='cm'?2.54:1}
 const labelLength=x=>num(x*scale())+' '+unit.value
 function resetLayout(){mode=-1;layout={shift:0,gap:3,level:[8,8]};height.value='8';limit.textContent='';field.removeAttribute('aria-invalid')}
 center.addEventListener('click',()=>{abort();layout.shift=0;delete layout.frameGap;render()})
 align.addEventListener('click',()=>{abort();const y=layout.level[Math.max(mode,0)];layout.level=[y,y];render()})
 function gapSet(el,commit=false){
   abort()
   const v=el.valueAsNumber/scale()
   const ok=el.value!==''&&Number.isFinite(v)&&v>=.5-1e-7&&v<=24+1e-7
   field.setAttribute('aria-invalid',String(!ok))
   limit.textContent=ok?'':'Use a gap from '+labelLength(.5)+' to '+labelLength(24)+'.'
   if(!ok){
     if(commit){field.value=String(round(layout.gap*scale()));field.removeAttribute('aria-invalid');limit.textContent+=' Kept '+labelLength(layout.gap)+'.'}
     return
   }
   delete layout.frameGap
   layout.gap=clamp(round(v),.5,24)
   writing=el===field&&!commit
   render();writing=false
 }
 field.addEventListener('input',()=>gapSet(field))
 field.addEventListener('change',()=>gapSet(field,true))
 slider.addEventListener('input',()=>gapSet(slider))
 slider.addEventListener('keydown',e=>{
   const sign={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key]
   if(!sign)return
   e.preventDefault()
   slider.value=String(clamp((layout.gap+sign*.25)*scale(),.5*scale(),24*scale()))
   gapSet(slider)
 })
 function coordinate(m,n){
   model=m
   controls.hidden=!m
   if(!m)return
   if(n===1)mode=-1
   spacing.hidden=align.hidden=move.hidden=n===1
   for(const [i,el] of modes.entries())el.setAttribute('aria-pressed',String(i-1===mode))
   for(const el of [field,slider]){
     el.min=String(round(.5*scale()));el.max=String(round(24*scale()))
     el.setAttribute('aria-label',(el===field?'Gap':'Set gap')+' in '+(scale()===1?'inches':'centimeters'))
     if(!writing||el!==field)el.value=String(round(layout.gap*scale()))
   }
   if(!writing){field.removeAttribute('aria-invalid');limit.textContent=''}
   suffix.textContent=unit.value
   slider.setAttribute('aria-valuetext',labelLength(layout.gap))
   for(let i=0;i<n;i++){
      const wrap=objects[i].wrap
      wrap.classList.toggle('pin-active',mode===i)
      wrap.tabIndex=stage.dataset.view==='room'?0:-1
      wrap.setAttribute('aria-label','Move '+objects[i].title.textContent+' with arrows. '+(mode===-1&&n===2?'Prints move together.':'Move individually.'))
      wrap.setAttribute('role','group')
      bindPin(wrap,i)
   }
   const offset=Math.abs(layout.shift)<.001?'Centered':labelLength(Math.abs(layout.shift))+(layout.shift>0?' right':' left')
   const level=layout.level[0]===layout.level[1]||n===1?labelLength(layout.level[0]):'L '+labelLength(layout.level[0])+' · R '+labelLength(layout.level[1])
   reading.textContent=offset+' · '+level+' above sofa'
   height.value=String(layout.level[Math.max(mode,0)])
   heightLabel.textContent=(mode===-1?'Above sofa':mode===0?'Left height':'Right height')+' · '+labelLength(layout.level[Math.max(mode,0)])
   height.setAttribute('aria-valuetext',labelLength(layout.level[Math.max(mode,0)]))
 }
 function shiftBy(dx,dy,anchor=layout,m=model,index=mode){
   if(!m||!Number.isFinite(dx)||!Number.isFinite(dy))return
   const n=cached[1],l=anchor.level.slice(),all=index<0||n===1
   if(all){
     dx=clamp(dx,m.lo-anchor.shift,m.hi-anchor.shift)
     const heights=l.slice(0,n)
     dy=clamp(dy,-Math.min(...heights),Math.max(0,m.maxLift-Math.max(...heights)))
     layout={shift:round(anchor.shift+dx),gap:anchor.gap,frameGap:n===2?anchor.frameGap:undefined,level:l.map((h,i)=>i<n?clamp(round(h+dy),0,30):h)}
   }else{
     const left=index===0
     dx=left?clamp(dx,Math.max(m.lo-anchor.shift,anchor.gap-24),anchor.gap-.5)
      :clamp(dx,.5-anchor.gap,Math.min(m.hi-anchor.shift,24-anchor.gap))
     const gap=clamp(round(anchor.gap+dx*(left?-1:1)),.5,24)
     l[index]=clamp(round(l[index]+dy),0,Math.min(30,Math.max(m.maxLift,l[index])))
     const frameGap=Math.max(anchor.frameGap??anchor.gap,anchor.gap)
     layout={shift:anchor.shift+(gap-anchor.gap)*(left?-1:1)/2,gap,frameGap,level:l}
   }
   render()
 }
 function releasePin(undo){
   if(!draft)return
   const x=draft;draft=null
   x.el.classList.remove('pin-drag')
   if(x.el.hasPointerCapture?.(x.pointer))x.el.releasePointerCapture(x.pointer)
   if(undo){layout=x.anchor;render()}
 }
 function abort(){releasePin(true)}
 const wired=new WeakSet()
 function bindPin(el,index){
   if(wired.has(el))return
   wired.add(el)
   const usable=()=>stage.dataset.view==='room'&&model&&!el.hidden&&!controls.hidden
   el.addEventListener('pointerdown',e=>{
     if(draft||!usable()||e.button!==0||e.isPrimary===false)return
     const r=wall.getBoundingClientRect()
     if(!r.width||!r.height)return
     if(mode!==-1)mode=index
     try{el.setPointerCapture(e.pointerId)}catch{return}
     el.focus({preventScroll:true})
     draft={el,pointer:e.pointerId,x:e.clientX,y:e.clientY,anchor:layout,model,mode,xScale:model.W/(r.width*model.p),yScale:model.H/(r.height*model.p)}
     el.classList.add('pin-drag');render()
   })
   const handle=e=>{
     if(draft?.el!==el||draft.pointer!==e.pointerId)return
     shiftBy((e.clientX-draft.x)*draft.xScale,(draft.y-e.clientY)*draft.yScale,draft.anchor,draft.model,draft.mode)
   }
   el.addEventListener('pointermove',handle)
   el.addEventListener('pointerup',e=>{if(draft?.el===el&&draft.pointer===e.pointerId){handle(e);releasePin(false)}})
   for(const ev of ['pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{if(draft?.el===el&&draft.pointer===e.pointerId)abort()})
   el.addEventListener('keydown',e=>{
     if(!usable())return
     if(e.key==='Escape'){abort();return}
     const axes={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}
     const dirs=axes[e.key];if(!dirs)return
     e.preventDefault();abort()
     if(mode!==-1)mode=index
     shiftBy(...dirs.map(x=>x*(e.shiftKey?.25:1)))
   })
 }
 window.addEventListener('blur',abort)
 window.addEventListener('resize',abort)
 function setDot(dot,xy){dot.style.left=xy[0]*100+'%';dot.style.top=xy[1]*100+'%'}
 function render(v,n){
   if(v){abort();cached=[v,n]}
   if(!cached)return
   ;[v,n]=cached
   const marking=!!canvas&&points.length<2
   const lift=Number(height.value),bad=sofa===null
   const current=canvas||bg,source=canvas?{iw:canvas.width,ih:canvas.height}:stock
   const {iw,ih}=source
   const hidePrints=marking||bad
   heightLabel.textContent='Above sofa · '+lift+' in'
   height.setAttribute('aria-valuetext',lift+' inches')
   height.disabled=hidePrints
   cal.hidden=remove.hidden=!canvas
   choose.textContent=loading?'Reading…':canvas?'Replace photo':'Use my room'
   choose.disabled=loading
   hint.textContent=marking?(points.length?'Mark the right edge at the same height.':'Mark the left edge of your sofa back.'):''
   if(bad)hint.textContent='Enter 24–240 inches or 60.96–609.6 cm to see the prints.'
   layer.hidden=!marking||bad
   wall.classList.toggle('my-marking',hidePrints)
   wall.classList.toggle('my-user',!!canvas)
   marker.hidden=!points.length;line.hidden=!points.length
   if(marking){
    if(points.length){setDot(marker,points[0]);line.style.top=points[0][1]*100+'%'}
    setDot(target,cursor)
    layer.setAttribute('aria-label','Set '+(points.length?'right':'left')+' sofa edge. Use arrows then Enter, or tap the photo.')
   }
   const pair=photoPair(...points)
   const ref=canvas&&pair?{iw,ih,left:pair[0]*iw,right:pair[1]*iw,top:pair[2]*ih}:stock
   const W=Math.max(iw,ih*.98),H=Math.max(ih,iw/2.15)
   const m=hidePrints?{W,H,backdrop:[(W-iw)/2,(H-ih)/2,iw,ih]}:wallStudy(v.w,v.h,n,sofa,lift,ref,layout)
   wall.style.setProperty('--room-ratio',m.W+' / '+m.H)
   wall.classList.toggle('extended-room',!!m.extended)
   locate(current,m.backdrop,m);locate(layer,m.backdrop,m)
   if(!hidePrints)for(let i=0;i<n;i++)locate(objects[i].wrap,m.slots[i],m)
   coordinate(hidePrints?null:m,n)
   span.textContent=hidePrints?'Scale pending':(n===2?'2 × '+labelLength(v.w)+' + '+labelLength(layout.gap)+' gap':'1 × '+labelLength(v.w))+' = '+labelLength(m.width)+' across'
   const note=hidePrints?'':m.over>.001?(Math.abs(m.edgeL-m.edgeR)<.002?'Extends '+labelLength(m.over)+' past each sofa arm.':'Past sofa arms · left '+labelLength(m.edgeL)+' · right '+labelLength(m.edgeR)+'.')+' Measure the clear wall before choosing.':'Fits within the '+labelLength(sofa)+' sofa width. Allow clearance on your wall.'
   notice.textContent=(m.extended?'Beyond the pictured wall. Stripes show extra space for scale only. Check wall height and width. ':'')+note
   notice.classList.toggle('warn',!!(m.extended||m.over))
   info.textContent=(canvas?'Your photo stays here. Perspective can change how it looks.':'Sample room · AI illustration.')+' Estimated size. Confirm with a tape measure.'
   bg.alt='Illustrated room with a reference sofa.'
 }
 function edit(){
   abort();const raw=measure.valueAsNumber,inch=raw/(unit.value==='cm'?2.54:1)
   sofa=Number.isFinite(inch)&&inch>=24-1e-8&&inch<=240+1e-8?inch:null
   measure.setAttribute('aria-invalid',String(sofa===null));render()
 }
 measure.addEventListener('input',edit)
 unit.addEventListener('change',()=>{
   if(sofa!==null)measure.value=String(+(sofa*(unit.value==='cm'?2.54:1)).toFixed(5))
   render()
 })
 height.addEventListener('input',()=>{
    const value=+height.value;abort()
    if(mode===-1)layout.level=[value,value];else layout.level[mode]=value
    render()
 })
 height.addEventListener('keydown',e=>{
   const dir={ArrowLeft:-1,ArrowDown:-1,ArrowUp:1,ArrowRight:1}[e.key]
   if(dir){e.preventDefault();height.value=String(clamp(+height.value+dir,0,30));height.dispatchEvent(new Event('input'))}
 })
 function start(){
   abort();alert.textContent='';points=[];cursor=[.23,.58];render()
   if(sofa!==null)layer.focus({preventScroll:true});else measure.focus()
   if(wall.scrollIntoView)wall.scrollIntoView({block:'nearest'})
 }
 function point(p){
   if(!canvas||!p||points.length>=2||sofa===null)return
   if(points.length&&(!photoPair(points[0],p)||Math.abs(p[1]-points[0][1])*canvas.height>.09*(p[0]-points[0][0])*canvas.width)){
     alert.textContent='Choose the right edge farther across and level with the left mark. Use a straighter photo if needed.';return
   }
   alert.textContent='';points.push(p);cursor=[Math.max(.77,Math.min(1,p[0]+.3)),p[1]]
   render()
   if(points.length===2)height.focus({preventScroll:true})
 }
 layer.addEventListener('click',e=>{if(e.detail)point(pointInPhoto(e.clientX,e.clientY,canvas.getBoundingClientRect()));else point(cursor)})
 layer.addEventListener('keydown',e=>{
  const deltas={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)point(cursor);return}
  const d=deltas[e.key];if(!d)return
  e.preventDefault();cursor=cursor.map((x,i)=>Math.min(1,Math.max(0,x+d[i]*(e.shiftKey ? .025 : .005))));setDot(target,cursor)
 })
 cal.addEventListener('click',start)
 function discard(){
   points=[];cursor=[.23,.58]
   if(canvas){canvas.remove();canvas.width=canvas.height=0;canvas=null}
 }
 function clear(all){
   abort();if(all)resetLayout()
   ticket++;loading=false;file.value='';discard();alert.textContent=''
   if(all){height.value='8';sofa=84;measure.value='84';unit.value='in';measure.setAttribute('aria-invalid','false');detail.open=false}
   render()
 }
 remove.addEventListener('click',()=>{clear(false);choose.focus({preventScroll:true})})
 reset.addEventListener('click',()=>clear(true))
 choose.addEventListener('click',()=>{file.value='';file.click()})
 file.addEventListener('cancel',()=>{alert.textContent=''})
 async function readPhoto(f){
   if(!f)return
   const id=++ticket
   let bitmap,prepared
   loading=true;alert.textContent='';render()
   try{
    if(!['image/jpeg','image/png','image/webp'].includes(f.type)||!f.size||f.size>10000000)throw Error('file')
    const bytes=new Uint8Array(await f.arrayBuffer())
    if(ticket!==id)return
    const [w,h]=readRoomSize(bytes,f.type)
    const scale=Math.min(1,1920/Math.max(w,h))
    bitmap=await createImageBitmap(f,{imageOrientation:'from-image'})
    if(ticket!==id)return
    if(!((w===bitmap.width&&h===bitmap.height)||(h===bitmap.width&&w===bitmap.height)))throw Error('size')
    prepared=node('canvas','my-canvas')
    prepared.width=Math.round(bitmap.width*scale);prepared.height=Math.round(bitmap.height*scale)
    prepared.setAttribute('role','img');prepared.setAttribute('aria-label','Your private room photo')
    const ctx=prepared.getContext('2d')
    ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,prepared.width,prepared.height)
    discard();canvas=prepared;prepared=null;wall.prepend(canvas);start()
   }catch{
    if(ticket===id)alert.textContent='Could not read this image. Try a still JPEG, PNG or WebP, up to 10 MB and 16 megapixels. Use a clear, straight-on photo.'
   }finally{
    if(bitmap)bitmap.close()
    if(prepared)prepared.width=prepared.height=0
    if(ticket===id){loading=false;render()}
   }
 }
 file.addEventListener('change',()=>{const f=file.files?.[0];file.value='';readPhoto(f)})
 window.addEventListener('pagehide',()=>clear(true))
 window.addEventListener('hashchange',()=>{if(canvas||loading)clear(true)})
 return render
}
function stageFor(section,page){
 const single=pageId(page)
 const stage=node('section','metal-view')
 stage.setAttribute('aria-label','Mounted metal print preview')
 const top=node('div','metal-top'), label=node('strong','','On your wall')
 const wall=node('div','metal-wall')
 const names=node('div','metal-names')
 const caption=node('p','metal-caption')
 const notes=node('div','metal-notes')
 const amount=node('strong','metal-total')
 const estimate=node('span','metal-calc')
 const price=node('div','metal-price')
 const limits=node('span','metal-limits','Illustrative finish and mount. Check a full-scale proof for detail.')
 const info=artButton('About the collection','metal-info')
 info.addEventListener('click',()=>{
   const note=document.getElementById('collection-note')
   note.open=true;note.querySelector('summary').focus()
   note.scrollIntoView({block:'center'})
 })
 price.append(estimate,amount)
 notes.append(limits,info)
 top.append(label)
 stage.append(top,wall,names,price,caption,notes)
 section.prepend(stage)
 const objects=[], tweaks=new Map()
 function describe(){
  const kind=stage.dataset.kind
  caption.textContent=kind==='quote'?'Custom configuration. Finish, mounting and delivery require a quote.':
    stage.dataset.view==='back'?(kind==='box'?'Recessed box mount · box dimensions vary.':'Inset frame · 2″ from each edge · hanging cleat at the top.'):
    stage.dataset.view==='angle'?'Gloss aluminum · 0.045″ edge · ¾″ off the wall.':'Borderless aluminum · ⅛″ rounded corners · ¾″ wall gap.'
 }
 metalButtons(top,'room',side=>{stage.dataset.view=side;describe();for(const item of objects)item.wrap.tabIndex=side==='room'?0:-1},{room:'Living room',...mountNames})
 const bg=node('img','metal-room-bg')
 bg.alt='Illustrated living room with an 84 inch reference sofa.'
 bg.src='assets/shop/ocean/living-room.png'
 wall.prepend(bg)
 const text=node('div','room-only'),span=node('b',''),notice=node('p','')
 text.setAttribute('aria-live','polite')
 const aboutRoom=node('small','')
 text.append(span,notice,aboutRoom)
 stage.insertBefore(text,names)
 const placeRoom=roomTools(stage,wall,bg,span,notice,aboutRoom,objects)
 function add(){
   const panel=node('div','metal-object'), img=node('img','')
   const wrap=node('div','metal-slot')
   const name=node('div','metal-label'),title=node('b',''),dims=node('span','')
   const crop=node('label','metal-crop'), text=node('span','')
   const range=node('input','')
   range.type='range';range.min='0';range.max='100';range.step='1'
   crop.append(text,range)
   name.append(title,dims,crop)
   panel.append(img);wrap.append(panel);wall.append(wrap);names.append(name)
   const item={panel,img,name,title,dims,wrap,crop,text,range}
   range.addEventListener('input',()=>{
     const f=item.focus.slice();f[item.axis]=Number(range.value)
     tweaks.set(item.key,f); item.focus=f
     img.style.objectPosition=f[0]+'% '+f[1]+'%'
   })
   return item
 }
 return function draw(){
   if(section.hidden||page?.hidden||section.closest('.ocean-index')?.hidden)return
   const ids=quantity===2?[firstWork,secondWork]:[single||firstWork||'01']
   const custom=page?.querySelector('[data-pick="primary"]')?.value==='custom'
   const s=page?.mountPrimary
   const v=custom?s:(s&&!s.custom&&priceKey(s.w,s.h)===sharedSize?s:{w:+sharedSize.split('x')[1],h:+sharedSize.split('x')[0],custom:false})
   stage.hidden=!v
   if(!v)return
   stage.dataset.kind=hardwareFor(v.w,v.h,v.custom)
   label.textContent=ids.length===2?'On the wall together':'On the wall'
   const weight=Math.min(92,55+Math.max(v.w,v.h)*.69)
   stage.style.setProperty('--art-size',weight+'%')
   stage.style.setProperty('--count',String(ids.length))
   for(let i=0;i<Math.max(objects.length,ids.length);i++){
     const p=objects[i]||(objects[i]=add()),id=ids[i]
     p.wrap.hidden=p.name.hidden=i>=ids.length
     if(p.wrap.hidden)continue
     p.panel.style.aspectRatio=v.w+' / '+v.h
     p.panel.style.width='min(var(--art-size), '+(v.w/v.h*100)+'cqh)'
     const key=i+':'+id
     if(p.key!==key){
      p.key=key
      if(id){p.img.src=artThumb(id).src;p.img.alt=works[id]}
      else{p.img.removeAttribute('src');p.img.alt=''}
     }
     p.panel.classList.toggle('metal-blank',!id)
     p.title.textContent=works[id]||'Choose artwork below'
     p.dims.textContent=v.w+' × '+v.h+' in'
     setMetal(p.panel,v)
     p.focus=tweaks.get(key)||((page&&id===single&&page.mountFocus)||artAnchors[Number(id)-1]||[50,50])
     p.img.style.objectPosition=p.focus[0]+'% '+p.focus[1]+'%'
     p.axis=v.w*2<v.h*3?0:1
     p.crop.hidden=!id||Math.abs(v.w*2-v.h*3)<1e-10
     p.text.textContent=p.axis?'Vertical crop':'Horizontal crop'
     p.range.setAttribute('aria-label',p.text.textContent+' for '+p.title.textContent+' · print '+(i+1))
     p.range.value=p.focus[p.axis]
   }
   placeRoom(v,ids.length)
   const q=offer(sharedSize,!!custom)
   if(custom){estimate.textContent='Custom size';amount.textContent='By quote'}
   else if(ids.some(id=>!id)){estimate.textContent='Finish choosing both works below.';amount.textContent=''}
   else{
     estimate.textContent=Number.isSafeInteger(q.total)?printCount(quantity)+' × '+usd(q.price)+' = '+centsUSD(q.regular)+(q.saving?' − '+centsUSD(q.saving)+' savings':'')+' + '+centsUSD(q.charge)+(q.freight?' freight':' delivery'):q.message
     amount.textContent=Number.isSafeInteger(q.total)?destinations[region]+' · '+centsUSD(q.total)+' before tax':usd(q.price)+' each'
   }
   describe()
 }
}

function initPair(section){
 const page=section.closest('.ocean-piece')
 const here=pageId(page)
 const draw=stageFor(section,page)
 if(page)page.redrawMount=draw
 const root=node('section','art-pair')
 root.setAttribute('aria-label','Your print pair')
 const head=node('div','pair-head')
 head.append(node('strong','','Your two prints'))
 const measure=node('span','pair-size')
 head.append(measure)
 const slots=node('div','pair-slots')
 const controls=[artButton('','pair-slot'),artButton('','pair-slot')]
 slots.append(...controls)
 const actions=node('div','pair-actions')
 const duplicate=artButton('Same as first · estimate only','pair-copy')
 actions.append(duplicate)
 const useThis=here?artButton('Use '+works[here]+' as first','pair-copy'):null
 if(useThis)actions.append(useThis)
 const picker=node('div','pair-picker')
 picker.hidden=true
 const caption=node('strong','')
 const closePicker=artButton('Close','pair-copy')
 const title=node('div','pair-head');title.append(caption,closePicker)
 const grid=node('div','pair-grid')
 picker.append(title,grid)
 const live=node('div','pair-summary')
 live.setAttribute('role','status')
 live.setAttribute('aria-atomic','true')
 root.append(head,slots,actions,picker,live)
 section.querySelector('.print-duo').after(root)
 let editing=-1
 const close=(focus=true)=>{
   const previous=editing
   editing=-1;picker.hidden=true
   for(const btn of controls)btn.setAttribute('aria-expanded','false')
   if(focus&&previous>=0)controls[previous].focus()
 }
 const buttons=[]
 function open(which){
   if(which===editing){close();return}
   if(!buttons.length){
    for(const id of workIds){
     const btn=artButton('','pair-option')
     btn.append(artThumb(id),node('span','',works[id]))
     btn.addEventListener('click',()=>{
       const slot=editing
       chooseWork(slot,id)
       close(false)
       if(slot===0&&!secondWork)controls[1].focus()
       else controls[slot].focus()
     })
     grid.append(btn);buttons.push(btn)
    }
   }
   editing=which
   const chosen=which===0?firstWork:secondWork
   caption.textContent=which===0?'Choose the first artwork':'Choose the second artwork'
   controls.forEach((btn,i)=>btn.setAttribute('aria-expanded',String(i===which)))
   buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(workIds[i]===chosen)))
   picker.hidden=false
   buttons[Math.max(0,workIds.indexOf(chosen))].focus()
 }
 controls.forEach((btn,i)=>{
   btn.setAttribute('aria-expanded','false')
   btn.addEventListener('click',()=>open(i))
 })
 closePicker.addEventListener('click',()=>close())
 picker.addEventListener('keydown',event=>{
   if(event.key==='Escape'){event.preventDefault();close()}
 })
 duplicate.addEventListener('click',()=>{
   if(!firstWork)return
   close(false);chooseWork(1,firstWork);controls[1].focus()
 })
 if(useThis)useThis.addEventListener('click',()=>{
   close(false);chooseWork(0,here);controls[0].focus()
 })
 function paint(){
   draw()
   section.querySelector('.print-duo strong').textContent=repeatedPair()?'Shipping estimate needed':'20% off the second print for two different designs'
   root.hidden=quantity!==2
   if(root.hidden||page?.hidden||section.hidden){close(false);return}
   const selected=[firstWork,secondWork]
   const custom=page?.querySelector('[data-pick="primary"]')?.value==='custom'
   const size=custom?'Custom size':formatName(sharedSize)
   measure.textContent=size+' · both prints'
   controls.forEach((btn,i)=>{
     const id=selected[i],position=i===0?'first':'second'
     const title=id?works[id]:'Choose artwork'
     if(btn.dataset.work===id)return
     btn.dataset.work=id
     btn.setAttribute('aria-label',(id?'Change ':'Choose ')+position+' artwork'+(id?', '+title:''))
     const stack=node('span','pair-stack')
     stack.append(node('small','',i===0?'First print':'Second print'),node('strong','',title))
     if(id)stack.append(node('span','pair-change','Change'))
     btn.replaceChildren(id?artThumb(id):node('span','pair-empty','+'),stack)
   })
   duplicate.disabled=!firstWork
   if(useThis)useThis.hidden=firstWork===here
   const summary=[]
   if(!firstWork||!secondWork){
     summary.push(node('span','',!firstWork?'Choose your first artwork, then a second.':'Choose another design. Copies require an estimate.'))
     summary.push(node('small','','Select two different designs in one size for the pair price.'))
   }else{
     summary.push(node('strong','',firstWork===secondWork?'Two copies of '+works[firstWork]:works[firstWork]+' + '+works[secondWork]))
     if(repeatedPair()){
       summary.push(node('span','','Shipping estimate needed. Change one design to see the pair price.'))
     }else if(custom){
       summary.push(node('span','','Custom entries don’t qualify. Choose a standard size for both prints.'))
     }else{
       const quote=offer(sharedSize)
       if(quote.saving){
         summary.push(node('span','',centsUSD(quote.regular)+' − '+centsUSD(quote.saving)+' savings · '+quote.message))
       }else summary.push(node('span','',quote.message+(quote.freight||freightSizes.has(sharedSize)?' · No discount':'')))
       if(Number.isSafeInteger(quote.total)){
         summary.push(node('strong','pair-amount',destinations[region]+' · '+centsUSD(quote.total)+' before tax'))
       }
     }
   }
   if(live.textContent!==summary.map(el=>el.textContent).join(''))live.replaceChildren(...summary)
 }
 pairUIs.push(paint)
}
function paintPairs(){for(const paint of pairUIs)paint()}
function initPairs(){
 for(const section of document.querySelectorAll('.ocean-offer'))initPair(section)
 if(quantity===2&&!firstWork&&!secondWork)firstWork=pageId(currentPage())
 paintPairs()
}


// The lookup is for the entire order of the selected format. No neighboring
// state, quantity or size may supply a missing rate.
function incompletePair(){return quantity===2&&(!firstWork||!secondWork)}
function repeatedPair(){return quantity===2&&!!firstWork&&firstWork===secondWork}
function secondPrint(key,other,qty,custom,charge){
 if(qty!==2||incompletePair()||repeatedPair()||custom||key!==other||!Object.hasOwn(artPrices,key)||freightSizes.has(key)||
    !Number.isSafeInteger(charge)||charge<0)return 0
 return Math.round(artPrices[key]*100/5)
}
function offer(key,custom=false){
 if(!Object.hasOwn(artPrices,key))return {message:'Custom size by quote. Confirm the mount and delivery.'}
 const price=artPrices[key],freight=freightSizes.has(key)
 if(repeatedPair())return {price,message:'Shipping estimate needed for two copies of the same design.'}
 if(incompletePair())return {price,message:'Choose both designs to see a total.'}
 if(!region)return {price,message:freight?'Freight and crating by quote':'Choose a state for delivery'}
 const charge=approvedDelivery[region]?.[key]?.[quantity-1]
 if(!Number.isSafeInteger(charge)||charge<0)return {
   price,message:freight?'Freight and crating by quote':'Delivery by quote'
 }
 // Quantity always describes one size. A and B each get their own estimate.
 const regular=price*100*quantity
 const saving=secondPrint(key,key,quantity,custom,charge)
 const merchandise=regular-saving
 const total=merchandise+charge
 if(!Number.isSafeInteger(total))return {price,message:'Delivery by quote'}
 const message=freight?'Est. freight '+centsUSD(charge)+' incl. applicable crating':
    charge===0?'Delivery included ($0)':'Delivery '+centsUSD(charge)
 return {price,regular,saving,merchandise,charge,total,message,freight}
}
function renderEstimate(el,key,mode,custom=false){
 const chart=mode==='chart',card=mode==='card',info=offer(key,custom)
 const text=(tag,c,value)=>{
   const node=document.createElement(tag)
   node.className=c;node.textContent=value
   return node
 }
 const known=Number.isSafeInteger(info.price),lines=[]
 if(card)lines.push(text('span','print-measure',key.replace('x',' × ')+' in · mount included'))
 else if(!chart)lines.push(text('span','print-measure',known?'Mounted print':'Custom print'))
 lines.push(text('b',chart?'chart-price':'print-price',known?usd(info.price)+' each':'By quote'))
 const place=chart||!region?'':' · '+destinations[region]
 lines.push(text('span','print-count',printCount(quantity)+place))
 if(info.saving){
   lines.push(text('span','pair-line','Regular pair '+centsUSD(info.regular)))
   lines.push(text('span','pair-line pair-saving','20% off second print  −'+centsUSD(info.saving)))
   lines.push(text('span','pair-line','Prints after savings '+centsUSD(info.merchandise)))
 }else if(quantity===2 && (custom||freightSizes.has(key))){
   lines.push(text('span','pair-line',custom?'Custom entry · no discount':'Freight size · no discount'))
 }
 lines.push(text('span',chart?'chart-delivery':'print-shipping',info.message))
 if(Number.isSafeInteger(info.total)){
   lines.push(text('strong','print-total','Before tax · '+centsUSD(info.total)))
   if(info.freight)lines.push(text('small','print-note','Final freight quote required.'))
   else if(!chart)lines.push(text('small','print-note','Estimated subtotal including delivery'))
 }else if(known && !chart && region && !incompletePair()){
   lines.push(text('small','print-note','Subtotal available after a delivery quote.'))
 }
 el.replaceChildren(...lines)
}
function renderQuote(el,v){
 if(!v){el.textContent='Check print size';return}
 renderEstimate(el,priceKey(v.w,v.h),'panel',v.custom)
}
function tagOrder(url){
 url.searchParams.set('delivery',region)
 url.searchParams.set('prints',String(quantity))
 return pairLink(url)
}
function syncOrderLinks(){
 if(inGuide)return
 for(const link of document.querySelectorAll('[data-piece], [data-return], .neighbors a, a[href^="shop.html"]')){
   const href=new URL(link.href,location.href)
   if(href.origin!==location.origin)continue
   if(!/(?:^|\/)(?:shop|ocean-art-\d{2})\.html$/.test(href.pathname))continue
   if(!region&&quantity===1&&!firstWork&&!secondWork&&sharedSize===defaultSize&&!href.searchParams.has('delivery')&&!href.searchParams.has('prints'))continue
   if(tagOrder(href).href!==link.href)link.href=href.href
 }
}
function showPairPrices(){
 for(const option of document.querySelectorAll('button[data-format]')){
   const info=offer(option.dataset.format)
   let detail=option.querySelector('.pair-preview')
   if(!info.saving){if(detail)detail.remove();continue}
   if(!detail){detail=document.createElement('span');detail.className='pair-preview';option.appendChild(detail)}
   detail.textContent='Save '+centsUSD(info.saving)+' · '+centsUSD(info.total)+' before tax'
 }
}
function refreshDelivery(){
 showPairPrices()
 for(const box of regionControls)box.value=region
 for(const box of quantityControls)box.value=String(quantity)
 for(const field of document.querySelectorAll('[data-delivery-name]'))field.textContent=destinations[region]+' · '+printCount(quantity)
 for(const listener of rateListeners)listener()
 syncOrderLinks()
 paintPairs()
}
function selectOrder(next){
 if(!next)return
 region=next.region;quantity=next.quantity
 if(quantity===2&&!firstWork&&!secondWork)firstWork=pageId(currentPage())
 rememberPair()
 if(!inGuide){
   try{sessionStorage.setItem(memoryKey,JSON.stringify(next))}catch{}
   try{history.replaceState(history.state,'',tagOrder(new URL(location.href)).href)}catch{}
 }
 refreshDelivery()
}
for(const box of regionControls)box.addEventListener('change',()=>selectOrder(asOrder(box.value,quantity)))
for(const box of quantityControls)box.addEventListener('change',()=>selectOrder(asOrder(region,box.value)))
for(const link of document.querySelectorAll('button[data-edit-delivery]'))link.addEventListener('click',()=>{
 const control=link.closest('.ocean-piece').querySelector('[data-delivery]')
 control.focus({preventScroll:true})
 control.scrollIntoView({block:'center'})
})
function pressOffer(group,key){
 for(const btn of group.querySelectorAll('button[data-format]'))btn.setAttribute('aria-pressed',String(btn.dataset.format===key))
}
function chooseFeatured(page,key){
 if(!featuredSizes.includes(key))return
 const sel=page.querySelector('[data-pick=primary]')
 sel.value=key.split('x').reverse().join('x')
 sel.dispatchEvent(new Event('change',{bubbles:true}))
}
function catalog(){
 const panel=document.querySelector('[data-collection-formats]')
 if(!panel)return
 const standalone=Boolean(document.querySelector('.ocean-index'))
 const amount=key=>{
   sharedSize=key
   pressOffer(panel,key)
   for(const link of document.querySelectorAll('[data-piece]')){
     const quote=link.closest('article').querySelector('.card-quote')
     renderEstimate(quote,key,'card')
     if(!standalone){
       const href=new URL(link.href)
       href.searchParams.set('size',key)
       tagOrder(href)
       link.href=href.href
     }
   }
 }
 rateListeners.push(()=>{
   const key=sharedSize
   for(const link of document.querySelectorAll('[data-piece]'))renderEstimate(link.closest('article').querySelector('.card-quote'),key,'card')
 })
 for(const btn of panel.querySelectorAll('[data-format]'))btn.addEventListener('click',()=>updateSharedSize(btn.dataset.format,null))
 if(!standalone){
   function syncPanel(){
      panel.hidden=!document.querySelector('[data-choice=art][aria-current=page]')
      amount(sharedSize)
      paintPairs()
   }
   new MutationObserver(syncPanel).observe(document.querySelector('[data-choice=art]'),{attributes:true,attributeFilter:['aria-current']})
   syncPanel()
 }
}

function installStudy(page){
 const q=(s,p=page)=>p.querySelector(s)
 const many=(s,p=page)=>[...p.querySelectorAll(s)]
 const original=q('.plate img')
 const compare=q('.side-by-side')
 const view=node('div','metal-inspect')
 view.append(node('strong','','Compare the two sizes'))
 compare.before(view)
 metalButtons(view,'front',side=>{compare.dataset.view=side})
 const artFocus=artAnchors[Number(page.id.slice(-2))-1]
 const inputValue=el=>{
    const text=el.value.trim()
    const n=Number(text)
    const valid=/^(?:\d+\.?\d*|\.\d+)$/.test(text)&&Number.isFinite(n)&&n>=.01&&n<=1000
    el.setAttribute('aria-invalid',String(!valid))
    return valid?n:null
 }
 const num=v=>String(Number(v.toFixed(1)))
 const spec=(w,h)=>{
   const ppi=Math.min(1536/w,1024/h)
   const feet=Math.ceil(2*3438/(12*ppi))/2
   const axis=Math.abs(w*2-h*3)<1e-10?'full':w*2<h*3?'horizontal':'vertical'
   return {w,h,ppi,feet,axis,label:w+' × '+h}
 }
 const fmt=v=>v<.1?'<0.1':num(v)
 const jump=id=>{
   const el=(id=='A'||id=='B')?q('[data-letter='+id+'] select'):q('[data-dest='+id+']')
   el.focus({preventScroll:true})
   el.scrollIntoView({block:id=='A'||id=='B'?'center':'start'})
 }
 const controls=many('.pick').map((box,i)=>{
    const display=many('.study')[i], select=q('select',box), panel=q('.art-panel',display)
    const range=q('input[type=range]',display)
    const img=q('img',panel)
    img.src=original.getAttribute('src')
    return {box,select,display,panel,img,range,focus:artFocus.slice()}
 })
 function read({box,select}){
   const custom=false
   const dims=select.value.split('x').map(Number)
   const ok=!custom&&dims.length===2&&dims.every(x=>Number.isFinite(x)&&x>0)&&validFormat(dims[1]+'x'+dims[0])!==''
   q('.fault',box).textContent=ok?'':'Choose one of the eight full-frame print sizes.'
   return ok?{...spec(...dims),custom}:null
 }
 const table=q('.sizing-chart tbody')
 const presets=[...controls[0].select.options].filter(o=>o.value!=='custom')
 for(const option of presets){
    const v=spec(...option.value.split('x').map(Number)),row=table.insertRow()
    const th=document.createElement('th');th.scope='row';th.textContent=v.label;row.appendChild(th)
    const detail=document.createElement('small')
    detail.className='small-cell';detail.textContent=fmt(v.ppi)+' PPI · '+num(v.feet)+' ft · '+(v.axis==='full'?'Full':'Crop')
    th.appendChild(detail)
    const amount=row.insertCell()
    const key=priceKey(v.w,v.h)
    row.classList.toggle('freight-row',freightSizes.has(key));row.dataset.size=key
    rateListeners.push(()=>renderEstimate(amount,key,'chart'))
    for(const cell of [fmt(v.ppi),num(v.feet),v.axis==='full'?'Full':'Crop']){const item=row.insertCell();item.className='large-cell';item.textContent=cell}
    const choose=row.insertCell()
    controls.forEach(({box,select})=>{
       const btn=document.createElement('button')
       btn.type='button';btn.textContent=box.dataset.letter
       btn.setAttribute('aria-label','Set print '+btn.textContent+' to '+v.label+' inches')
       btn.addEventListener('click',()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));jump(btn.textContent)})
       choose.appendChild(btn)
    })
 }
 function paint(){
    const [wall,tall,seat]=['wall','height','seat'].map(k=>inputValue(q('[data-'+k+']')))
    const valid=wall&&tall&&seat
    q('[data-invalid]').textContent=valid?'':'Enter a positive measurement for each field, from 0.01 to 1,000.'
    const prints=controls.map(read)
    page.mountPrimary=prints[0]
    page.mountFocus=controls[0].focus
    if(page.redrawMount)page.redrawMount()
    const width=Math.max(120,...prints.map(p=>p?p.w+16:0))
    const height=Math.max(106,...prints.map(p=>p?p.h+53:0))
    q('[data-note]').textContent=prints.every(Boolean)?'The full original appears above. Each wall shows the selected edge-to-edge crop. Check the outline with tape before deciding.':'Enter both sizes to see the comparison.'
    controls.forEach(({display,box,img,panel,range,focus},i)=>{
       const find=s=>q(s,display)
       const v=prints[i]
       const letter=box.dataset.letter
       renderQuote(q('[data-price]',box),v)
       renderQuote(find('[data-price]'),v)
       if(i===0)pressOffer(page,v&&!v.custom?priceKey(v.w,v.h):'')
       find('[data-dims]').textContent=v?v.label+' in':'Check size'
       for(const item of many('.simulation,[data-summary],.quality,.advice',display))item.hidden=!v
       find('.position').hidden=!v||v.axis==='full'
       if(!v)return
       const wallBox=find('.simulation')
       wallBox.style.aspectRatio=width+' / '+height
       wallBox.style.setProperty('--u',100/width+'%')
       wallBox.style.setProperty('--v',100/height+'%')
       panel.style.width=v.w/width*100+'%';panel.style.height=v.h/height*100+'%'
       panel.style.bottom=40/height*100+'%'
       setMetal(panel,v)
       const framing=v.axis==='full'?'Full original · 3:2':v.axis==='vertical'?'Crops top and bottom':'Crops left and right'
       wallBox.setAttribute('aria-label',q('.work-title').textContent+', '+v.label+' inches above a 72-inch sideboard. '+framing)
       find('[data-ppi]').textContent=fmt(v.ppi)+' PPI'
       find('[data-feet]').textContent=num(v.feet)+' ft'
       find('.crop-label').textContent=framing
       if(v.axis!=='full'){
         const a=v.axis==='horizontal'?0:1
         range.value=focus[a]
         find('.position span').textContent='Move crop '+(a?'up or down':'left or right')
         range.dataset.axis=a
       }
       img.style.objectPosition=focus[0]+'% '+focus[1]+'%'
       const detail=v.ppi<120?'Below 120 PPI. Check softness on a full-scale proof.':v.ppi<180?'Below the 180 PPI target. Inspect a proof first.':'Meets the 180 PPI target. Review a proof on the intended finish.'
       find('.quality').textContent=detail
       find('.quality').classList.toggle('warn',v.ppi<120)
       const fits=wall>=v.w&&tall>=v.h
       const gap=wall===v.w||tall===v.h
       const fit=fits?(gap?'Exact fit on one or both edges. Check clearance.':'Fits your clear wall area.'):'Too '+[v.w>wall?'wide':'',v.h>tall?'tall':''].filter(Boolean).join(' and ')+' for your wall.'
       find('.advice').textContent=valid?fit+' '+(seat>=v.feet?'Your seat meets the suggested distance.':'Try a smaller print or sit at least '+num(v.feet)+' ft away.'):'Check your wall and seat measurements.'
    })
 }
 for(const b of many('[data-jump]'))b.addEventListener('click',()=>jump(b.dataset.jump))
 for(const {range,focus} of controls)range.addEventListener('input',()=>{focus[Number(range.dataset.axis)]=Number(range.value)})
 for(const l of many('select:not([data-delivery]):not([data-quantity]),input',page)) l.addEventListener(l.tagName==='SELECT'?'change':'input',paint)
 rateListeners.push(paint)
 addEventListener('pageshow',paint)
 for (const btn of many('button[data-format]'))btn.addEventListener('click',()=>chooseFeatured(page,btn.dataset.format))
 const primary=controls[0].select
 if(!inGuide)primary.value=sharedSize.split('x').reverse().join('x')
 primary.addEventListener('change',()=>{
   if(page.hidden)return
   if(primary.value==='custom'){paintPairs();return}
   const value=priceKey(...primary.value.split('x').map(Number))
   updateSharedSize(value,primary)
 })

 paint()
}
document.querySelectorAll('.ocean-piece').forEach(installStudy)
catalog()
if (document.querySelector('.ocean-index')) {
  function showPiece(){
    const key=location.hash.slice(1), target=document.getElementById(key), reader=target?.matches('.ocean-piece')?target:null
    for(const article of document.querySelectorAll('.ocean-piece'))article.hidden=reader!==article
    document.querySelector('.ocean-index').hidden=Boolean(reader)
    if(reader && quantity===2&&!firstWork&&!secondWork)firstWork=pageId(reader)
    paintPairs()
    document.title=(reader?reader.querySelector('.work-title').textContent:'Ocean art')+' · Macro Diving'
    if(reader){window.scrollTo(0,0);reader.querySelector('.work-title').focus({preventScroll:true})}
    else if(target?.matches('[data-piece]')){target.focus({preventScroll:true});target.closest('article').scrollIntoView({block:'center'})}
    else window.scrollTo(0,0)
  }
  document.addEventListener('click',event=>{
   const a=event.target.closest('a[href^="#"]')
   if(!a||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
   const hash=a.getAttribute('href')
   if(!document.getElementById(hash.slice(1)))return
   event.preventDefault()
   if(location.hash===hash)showPiece()
   else location.hash=hash
  })
  addEventListener('hashchange',showPiece)
  showPiece()
} else if(new URL(location.href).searchParams.get('from')==='all'){
  for(const a of document.querySelectorAll('[data-return]')){
    a.href=a.href.replace('?category=art','')
    a.textContent='← All products'
  }
  for(const a of document.querySelectorAll('.neighbors a'))a.search='?from=all'
}
initPairs()
refreshDelivery()
addEventListener('pageshow',event=>{
 if(!inGuide){
   const traversal=event.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward'
   const latest=traversal?recentOrder():null
   if(latest){
      getPair(true)
      if(collection)pressOffer(collection,sharedSize)
      const primary=currentPage()?.querySelector('[data-pick="primary"]')
      if(primary&&primary.value!=='custom')primary.value=sharedSize.split('x').reverse().join('x')
      selectOrder(latest);return
   }
   if(region||quantity!==1||firstWork||secondWork){
     rememberPair()
     try{sessionStorage.setItem(memoryKey,JSON.stringify({region,quantity}))}catch{}
   }
 }
 refreshDelivery()
})
