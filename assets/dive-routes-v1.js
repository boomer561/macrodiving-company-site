(function(){
"use strict";
const media={photo:'Photos',film:'Videos'},period={week:'Week',month:'Month','three-months':'3 months','six-months':'6 months',year:'Year',all:'All time'};
const own=(dict,k)=>Object.hasOwn(dict,k);
function ranking(m,p){if(!own(media,m)||!own(period,p))throw Error('Choose a listed medium and period');return {name:'gallery.rankings',args:{query:{media:m,period:p}}}}
function feed(mode){if(!['for-you','following'].includes(mode))throw Error('Unknown feed');return {name:mode==='for-you'?'discovery.forYou':'feed.list',args:{query:mode==='for-you'?{media:'all'}:{tab:'following',media:'all'}}}}
Object.assign(globalThis,{DiveRoutes:Object.freeze({media:Object.freeze(media),period:Object.freeze(period),ranking,feed})});
})();