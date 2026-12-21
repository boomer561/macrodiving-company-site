'use strict';
(() => {
const lessons = [
 {
  "title": "Spend now or wait?",
  "caption": "These are fictional costs. Your phone is already paid for. Allow for a housing, light, mount and any charging gear you still need.",
  "fields": [
   {
    "label": "What can you confirm?",
    "options": [
     "Only the fit chart",
     "Manual focus appears for this lens",
     "There is no manual focus option"
    ],
    "start": 0
   },
   {
    "label": "What would you add?",
    "options": [
     "Nothing yet",
     "A close-up optic · 65 credits",
     "Charging kit · 25 credits"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "How often did you get a keeper?",
  "caption": "Switch the question, then decide whether to keep the encounter with no file in your notes.",
  "fields": [
   {
    "label": "Count by",
    "options": [
     "Encounter with a keeper",
     "Individual frame",
     "Average burst percentage"
    ],
    "start": 0
   },
   {
    "label": "Encounter F",
    "options": [
     "Keep the missed opportunity",
     "Exclude it"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "Plan the framing",
  "caption": "Change just one number at a time. Watch the required magnification change.",
  "fields": [
   {
    "label": "Subject width in mm",
    "start": 12,
    "min": 1,
    "max": 200
   },
   {
    "label": "Active frame width in mm",
    "start": 24,
    "min": 1,
    "max": 100
   },
   {
    "label": "Share of frame in %",
    "start": 70,
    "min": 1,
    "max": 100
   }
  ]
 },
 {
  "title": "Where are you now?",
  "caption": "Assume the playback view is enlarged. Decide what the next action establishes.",
  "fields": [
   {
    "label": "Camera action",
    "options": [
     "Move the enlarged area",
     "Press MENU to leave zoom",
     "Press the wheel centre to leave zoom"
    ],
    "start": 0
   },
   {
    "label": "Housing evidence",
    "options": [
     "A product listing only",
     "A control map for the exact revision"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "Which clue would you follow?",
  "caption": "Choose what you observed. Change the second answer to test whether it explains the symptom.",
  "fields": [
   {
    "label": "What happened?",
    "options": [
     "No flash seen",
     "Flash seen, frame dark",
     "Output seems unchanged"
    ],
    "start": 0
   },
   {
    "label": "What did you find?",
    "options": [
     "Flash disabled in this camera mode",
     "A preflash before the exposure",
     "A manual-only trigger",
     "No further evidence"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "Would you keep the comparison?",
  "caption": "A pair is useful when the change answers the question. Choose a subject and the notes that came home with it.",
  "fields": [
   {
    "label": "Exercise",
    "options": [
     "Peg spring",
     "Stack of blocks",
     "Plum highlight"
    ],
    "start": 0
   },
   {
    "label": "Your notes",
    "options": [
     "One intended change, same framing",
     "Camera moved too",
     "One of the frames is missing"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "Move the pool of light",
  "caption": "The target radius is 10 mm. Try 8 and 0 first. Then try 15 and 7. Only one of the two misses can be fixed by moving the light alone.",
  "fields": [
   {
    "label": "Light radius in mm",
    "start": 8,
    "min": 1,
    "max": 25
   },
   {
    "label": "Offset to the right in mm",
    "start": 0,
    "min": 0,
    "max": 20
   }
  ]
 },
 {
  "title": "Would you publish that sentence?",
  "caption": "Give the picture a purpose. Then decide whether the proposed detail belongs in the description.",
  "fields": [
   {
    "label": "Purpose",
    "options": [
     "Explain sharpness",
     "Point out camouflage"
    ],
    "start": 0
   },
   {
    "label": "Detail",
    "options": [
     "The eye stands out against softer branches",
     "Pink bumps echo the surrounding fan",
     "The seahorse hid from the camera at night"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "Check the order line",
  "caption": "Assume an Ikelite electrical housing bulkhead and the electrical DS165 version in this example. Choose how many strobes share the connection.",
  "fields": [
   {
    "label": "Strobes on one bulkhead",
    "options": [
     "One",
     "Two"
    ],
    "start": 0
   },
   {
    "label": "Cord on the order",
    "options": [
     "45151 single",
     "45152 dual",
     "Unidentified from a photograph"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "Budget your light-on time",
  "caption": "Include setup, retakes and the time between shots if the light stays on. Compare one fully charged battery against the published figure.",
  "fields": [
   {
    "label": "Number of clips",
    "start": 12,
    "min": 1,
    "max": 200
   },
   {
    "label": "Minutes on per clip",
    "start": 5,
    "min": 1,
    "max": 180
   },
   {
    "label": "Mode for the entire plan",
    "options": [
     "MW-4300 · full wide",
     "MW-4300 · full macro",
     "SL680 · 5,000 lm Color Boost",
     "SL680 · plain white",
     "Mixed beam or power levels"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "Which cuts would you take to a fitter?",
  "caption": "Use a fictional 85 cm chest and 69 cm waist. Heights and hip measurements below are examples. No personal details are needed.",
  "fields": [
   {
    "label": "Height",
    "options": [
     "164 cm",
     "169 cm",
     "166 cm"
    ],
    "start": 0
   },
   {
    "label": "Hips",
    "options": [
     "96 cm",
     "102 cm"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "Does the mouthpiece change the fit?",
  "caption": "Imagine a dry fit check with the same mask. Look at the contact line and say what you know.",
  "fields": [
   {
    "label": "Before adding a mouthpiece",
    "options": [
     "Only one cheek visible",
     "Even contact around the skirt",
     "One side lifts"
    ],
    "start": 0
   },
   {
    "label": "After adding a mouthpiece",
    "options": [
     "Still to check",
     "An edge lifts",
     "Even contact, no local pressure reported"
    ],
    "start": 0
   }
  ]
 },
 {
  "title": "Will the kit and case both fit?",
  "caption": "The fictional kit is 480 × 250 × 150 mm. Add the same allowance on every face. A second check uses the outside of the case, including its wheels.",
  "fields": [
   {
    "label": "Padding on each face in mm",
    "start": 15,
    "min": 0,
    "max": 60
   },
   {
    "label": "Ticket information",
    "options": [
     "Standard article confirmed",
     "Personal item only",
     "Allowance unknown"
    ],
    "start": 0
   }
  ]
 }
];
function reset(index) { return lessons[index].fields.map(f => f.start); }
function lesson(index,values){
 const shape=lessons[index].fields;
 for (const [k,f] of shape.entries()){
   const n=values[k],lo=f.min??0,hi=f.max??(f.options.length-1);
   if(!Number.isInteger(n)||n<lo||n>hi) return ['Check the entry',f.label+' needs a whole number from '+lo+' to '+hi+'.'];
 }
 const [a,b,c]=values;
 switch(index){
 case 0:
   return [(400+[0,65,25][b])+' credits · '+['check the control','confirm reach','pause this purchase'][a],
     ['The fit chart answers the size question. Look for Manual focus on the chosen phone lens.','Now check that the housing lets you change focus while composing the picture. Can the light still reach the near subject?','The control you wanted is missing. Look for a different supported lens or setup before spending money.'][a]+' '+
     ['You still need a charging plan.','The optic adds magnification. It cannot supply a missing focus setting. Charging is still open.','The charger is counted. Check its compatibility and any remaining fittings.'][b]];
 case 1:
   if(a===0)return b===0?['5 of 6 encounters · 83.3%','The sixth encounter counts as a missed opportunity. You have no file to establish why.']:['5 of 5 encounters · 100%','This answers how often a recorded burst produced a keeper. The missed encounter has disappeared.'];
   if(a===1)return ['98 of 140 frames · 70%', 'A supplies 100 of the 140 frames. '+(b===0?'F adds zero frames, so the fraction stays the same.':'Excluding F removes no frames. Its absence changes the encounter question.')];
   return ['Five burst rates · 34%','Each burst gets one vote. (90 + 20 + 20 + 20 + 20) ÷ 5 = 34.'+(b===0?' F has no burst. Zero divided by zero has no percentage.':' F was excluded. You still have only five bursts.')];
 case 2:{
   const size=b*c/100,ratio=size/a;
   const show=n=>Number(n.toFixed(4));
   return [show(size)+' mm image · '+show(ratio)+'× required', b+' × '+c+'% ÷ '+a+' = '+show(ratio)+'×. '+
    (b*c>140*a?'This exceeds the example lens’s 1.4× native maximum. Try less frame coverage or investigate another optical path.':'This is within the example’s native magnification ceiling. Confirm the port and working range before relying on it.')+' Subject clearance remains unknown.'];
 }
 case 3:
   return [[ 'Still in the enlarged view','Zoom exit documented','Zoom exit documented'][a],
    ['Moving the area changes which part you see. First leave enlargement.','MENU exits enlargement in the cited instructions. Record normal playback as the last supported step.','The wheel centre is another documented way out of zoom. Check how to leave playback next.'][a]+' '+
    (b===0?'A general listing cannot confirm the relevant housing button.':'Use the matching map to trace the button. Return to shooting and usable reach still need their own checks.')];
 case 4:{
   const matrix=[
   [['Check the shutter setting first','An unavailable flash signal can explain the silence. On the α6700, confirm the permitted shutter mode before checking the cord.'],['Which pulse was missing?','A preflash may be easy to miss. Check whether the camera actually sent the expected signal, then trace the connection.'],['Manual can still fire','The trigger label tells you who sets power. Now check flash permission and the signal path.'],['Start at the camera','Check shutter mode and flash permission first. Then follow each connection to the strobe.']],
   [['Check which flash you saw','A disabled camera flash and a visible pulse require a closer look. Establish the source of the pulse before changing a cable.'],['Was the light too early?','A strobe responding to the first pulse may miss the exposure. Verify the strobe’s documented preflash handling, then check aim.'],['Inspect the light on the subject','Record manual output, beam direction and sync timing. A flash alone tells you little about exposure.'],['Separate timing from aim','Use a fixed target. Check whether the flash contributes to the recorded image, then compare the illuminated area.']],
   [['Separate the observations','If the camera cannot send a pulse, verify the source of the light before assessing power.'],['Check timing before output','A response to an early pulse can conceal a later output change. Check timing and mode.'],['Adjust the strobe itself','A manual-only trigger does not carry a TTL power command. Keep the setup fixed and compare two documented manual levels.'],['Find the power control','Identify manual or TTL operation on every part of the path. A firing signal alone cannot prove automatic power control.']]];
   return matrix[a][b];
 }
 case 5:
   return [['Compare the same detail','Repeat with fixed framing','Record an incomplete pair'][b],
    ['Check the same section of spring in both files at equal size.','Check one rear block and note the shutter speed in both frames.','Compare the highlight boundary and shadow position, keeping lamp distance similar.'][a]+' '+
    ['Write down which view shows your chosen feature better and why.','A new camera position also changes the view. The effect of your first change is still open.','One image can support an observation. It cannot show what changed between two shots.'][b]];
 case 6:{
   const margin=a-10-b;
   return [margin===0?'Just touches the edge':Math.abs(margin)+' mm '+(margin>0?'to spare':'short'),
      a<10?'Widen the pool first. At this radius, even perfect centring leaves '+(10-a)+' mm uncovered around the edge.':
      margin<0?'The beam is wide enough. Move its centre at least '+(-margin)+' mm back toward the target to reach the far edge.':
      margin===0?'The ideal circles touch. Even a small shift could lose coverage.':'The outline is inside the ideal pool. Check actual edge softness, subject depth and clearance separately.'];
 }
 case 7:
   if(b===2)return ['Leave the story open','The photograph cannot establish intent or time of day. '+(a===0?'Describe the visible eye and softer fan.':'Compare the pink shapes on the body with the fan.')];
   if(a===b)return ['A detail that serves the purpose',a===0?'The comparison describes visible sharpness without claiming a focus setting.':'The colour and shape link the animal to its surroundings without claiming why it is there.'];
   return ['Useful detail, different purpose',a===0?'Add what looks sharper and where it sits. Matching colours tell a different story.':'Show what makes the outline hard to follow. Compare the bumps and branches.'];
 case 8:
   if(b===2)return ['Do not order from appearance alone','Find the exact electrical bulkhead and cord identifiers for '+(a===0?'one strobe.':'the pair.')+' Then match both ends against their documents.'];
   if(a!==b)return ['Change the cord selection',a===0?'The maker excludes the dual 45152 for a single strobe. Compare 45151.':'The 45151 supports a single strobe on this path. Compare the 45152 dual option for the pair.'];
   return [[45151,45152][b]+' · documented candidate','The listed configuration fits this paper example. Physical check still unperformed. No firing, TTL or water readiness result follows.'];
 case 9:{
   const need=a*b,available=[50,110,60,null,null][c];
   if(available===null)return [need+' min needed · runtime unknown',c===3?'The matched 60-minute rating specifies Color Boost. Obtain the exact plain-white mode and revision before comparing.':'Record minutes in each mode. One single-mode rating cannot predict the combined discharge.'];
   const gap=available-need;
   return [need+' min needed · '+(gap===0?'no margin':Math.abs(gap)+' min '+(gap>0?'spare':'short')),
   'Published figure '+available+' minutes. '+['Wide covers a different area from macro.','Check that the narrow beam still covers the shot.','This figure applies to 5,000 lumens with Color Boost.'][c]+' '+(gap<=0?'Shorten your plan or verify additional power.':'Keep a reserve for the conditions.')];
 }
 case 10:{
   const h=[164,169,166][a],hips=[96,102][b];
   const matches=[['Small Short',160,165],['Small',163,168],['Small Tall',166,171]].filter(r=>h>=r[1]&&h<=r[2]&&hips<=99&&hips>=94).map(r=>r[0]);
   return [matches.length?matches.join(' and '):'None of these three cuts',
    matches.length?'Chart candidates only. Compare the same reach, knee bend and pressure points with the same layers. Every physical result is still untried.':'The hip measurement falls outside the three listed ranges. Look beyond this subset with a fitter.'];
 }
 case 11:
   if(b===1)return ['Revisit the contact line',a===1?'The rim lifted after the mouthpiece went in. Compare the same setup with and without it and check the attachment with a fitter.':'An edge lifts now. Recheck the entire perimeter with a fitter before attributing it to one change.'];
   if(a===2)return ['The first check is still open','Contact changed between checks or was never even. Check that side again with a fitter before relying on this combination.'];
   if(b===0)return ['Check with the mouthpiece',a===0?'Start by checking the unseen side and entire skirt. Repeat with the mouthpiece in place.':'Now repeat while holding the mouthpiece. Check the cheek, nose and lip area.'];
   return ['Keep the scope narrow',a===0?'The second observation tells you about this setup. The original photograph still leaves part of the rim hidden.':'Record the comfortable dry check. It cannot establish performance underwater or fit of any boot and fin pair.'];
 case 12:{
   const size=[480,250,150].map(n=>n+2*a),left=[521,287,191].map((n,i)=>n-size[i]);
   const issues=left.map((n,k)=>n<0?['length','width','depth'][k]+' short by '+(-n)+' mm':'').filter(Boolean);
   return [size.join(' × ')+' mm · '+(issues.length?issues.join(', '):'within nominal dimensions'),
    'Total space left, in order, is '+left.join(' / ')+' mm. '+
    ['Outside, 559 mm exceeds 550 mm by 9 mm. Thinner foam cannot change that.','Your ticket excludes a standard case. Use the personal-item rules for that ticket.','Check which article the ticket allows. Even the standard size limit would be exceeded by 9 mm.'][b]+' The dimensions do not rate protection.'];
 }
 }
}
function bind(el){
 const index=Number(el.dataset.lab),groups=[...el.querySelectorAll('[data-field]')], fields=[...el.querySelectorAll('input')];
 const spot=el.querySelector('[data-light]');
 function draw(){
   const values=groups.map(group=>{const e=group.querySelector('input[type=number],input:checked');return !e||e.value===''?NaN:Number(e.value);});
   const [headline,copy]=lesson(index,values);
   el.querySelector('[data-finding]').textContent=headline;
   el.querySelector('[data-follow]').textContent=copy;
   if(spot){
     const ok=headline!=='Check the entry';
     
     spot.ownerSVGElement.setAttribute('display',ok?'block':'none');
     if(ok){spot.setAttribute('cx',100+2*values[1]);spot.setAttribute('r',2*values[0]);}
   }
 }
 fields.forEach(e=>e.addEventListener(e.type==='radio'?'change':'input',draw));
 el.querySelector('[data-again]').addEventListener('click',()=>{
  reset(index).forEach((v,i)=>{groups[i].querySelectorAll('input').forEach(e=>{if(e.type==='radio')e.checked=Number(e.value)===v;else e.value=String(v);});});draw();fields[0].focus();
 });
 draw();el.hidden=false;
}
document.querySelectorAll('.work18 [data-lab]').forEach(bind);
document.querySelectorAll('.work18 [data-clear18]').forEach(button=>{
 const field=button.closest('.jot18').querySelector('[data-note18]');
 button.addEventListener('click',()=>{field.value='';field.focus();});button.hidden=false;
});
})();
