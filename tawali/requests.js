(() => {
  "use strict";
  if (!["https://macrodiving.com","https://www.macrodiving.com"].includes(location.origin) ||
      window.top !== window.self || !window.fetch || !window.AbortController || Date.now() >= Date.UTC(2027,10,30,14)) return;
  const $=id=>document.getElementById(id), start=$("request-start"), box=$("trip-panel"), form=$("trip-details"),
    fields=$("trip-fields"), review=$("trip-review"), email=$("trip-email"), month=$("trip-month"), people=$("trip-count"),
    plan=$("trip-plan"), consent=$("trip-consent"), send=$("trip-send"), edit=$("trip-edit"), cancel=$("trip-cancel"), status=$("trip-status");
  let draft=null, locked=false, abort=null, epoch=0;
  const current=new Date(), monthFmt=new Intl.DateTimeFormat("en-US",{month:"short",year:"numeric",timeZone:"UTC"});
  for(let i=0;i<=24;i++){
    const d=new Date(Date.UTC(current.getUTCFullYear(),current.getUTCMonth()+i,1));
    month.add(new Option(monthFmt.format(d),d.toISOString().slice(0,7)));
  }
  for(let i=1;i<=12;i++) people.add(new Option(i,i));
  function state(){
    return {scope:"tawali-md-review-v1",consent:true,email:email.value.trim(),month:month.value,people:Number(people.value),plan:plan.value};
  }
  const list=review.querySelector("dl");
  function clearReview(){
    draft=null;consent.checked=false;send.disabled=true;list.replaceChildren();review.hidden=true;status.textContent="";
  }
  function reset(){
    epoch++;abort?.abort();abort=null;locked=false;clearReview();form.reset();fields.hidden=false;fields.disabled=false;
    consent.disabled=edit.disabled=cancel.disabled=false;form.hidden=false;start.hidden=false;box.hidden=true;
    start.setAttribute("aria-expanded","false");
  }
  addEventListener("pagehide",reset);
  addEventListener("pageshow",e=>{if(e.persisted)reset()});
  start.onclick=()=>{reset();start.hidden=true;box.hidden=false;start.setAttribute("aria-expanded","true");$("request-heading").focus()};
  cancel.onclick=()=>{if(!locked){reset();start.focus()}};
  function revise(){
    if(locked)return;
    clearReview();fields.hidden=fields.disabled=false;email.focus();
  }
  edit.onclick=revise;
  form.onsubmit=e=>{
    e.preventDefault();
    if(locked || fields.hidden || !form.reportValidity())return;
    clearReview();draft=JSON.stringify(state());
    for(const [term,value] of [["Reply to",email.value],["Month",month.selectedOptions[0].text],["Guests",people.value],["Plans",plan.selectedOptions[0].text]]){
      const a=document.createElement("dt"),b=document.createElement("dd");a.textContent=term;b.textContent=value;list.append(a,b);
    }
    fields.hidden=fields.disabled=true;review.hidden=false;review.querySelector("h4").focus();
  };
  consent.onchange=()=>{send.disabled=locked||!consent.checked||!draft};
  send.onclick=async()=>{
    if(locked || !draft || !consent.checked || review.hidden)return;
    if(draft!==JSON.stringify(state())){revise();return}
    const token=++epoch;
    locked=consent.disabled=edit.disabled=cancel.disabled=send.disabled=true;
    status.textContent="Sending your request…";
    const controller=new AbortController();abort=controller;
    const timeout=setTimeout(()=>controller.abort(),9500);
    let code=0;
    try{
      const reply=await fetch("https://members.macrodiving.com/trip/tawali",{
        method:"POST",mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",
        signal:controller.signal,headers:{"Content-Type":"application/json"},body:draft
      });
      code=reply.status;
    }catch{}finally{clearTimeout(timeout)}
    if(epoch!==token)return;
    abort=null;
    if(code===202){
      clearReview();form.reset();form.hidden=true;
      status.textContent="Macro Diving received your request for review. Nothing has been shared with Tawali or booked.";
    }else if(code===422 || code===429 || code===503){
      locked=consent.disabled=edit.disabled=cancel.disabled=false;consent.checked=false;
      status.textContent=code===422?"Please edit the request and check your email, travel month and group size.":"Requests are paused. Clear these details or review them again later.";
    }else{
      clearReview();form.reset();form.hidden=true;
      status.textContent="We couldn’t confirm receipt. To avoid a duplicate, please don’t submit again. No booking was made.";
    }
    status.focus();
  };
  reset();$("paused").hidden=true;start.disabled=false;
})();