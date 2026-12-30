(()=>{'use strict';
const nav=document.getElementById('mdnav');if(!nav)return;
const menu=nav.querySelector('details');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
window.addEventListener('pageshow',()=>{menu.open=false});
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')document.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause()})},true);
})();