'use strict';
(() => {
 const records = [
 [
  [
   "Select a continuous mode that covers the subject. Confirm how the light responds to nearby flashes before relying on uninterrupted footage.",
   "Flash detection is unconfirmed. Look for the exact revision and an explicit interruption setting. Red mode answers a colour question.",
   "There is no documented pause here to compare with the exposure. Keep this requirement open."
  ],
  [
   "The maker describes disabling the detector for continuous footage. Check the selector and avoid full power out of water.",
   "The pause begins when a flash is detected. Check which pulse triggers it if the camera sends a preflash.",
   "A 0.2-second pause covers only part of a one-second exposure. A second detection is conditional. The whole exposure remains unverified."
  ]
 ],
 [
  [
   "The area stayed on target. Compare the gap with adjacent texture and look for directional streaks. A focus indicator alone cannot separate motion from focus placement.",
   "The area left the intended detail. Check what became sharp instead. Try a pass where you keep the area over the gap before changing modes.",
   "Leave sharpness unassessed. Check the actual release setting and whether a frame was recorded."
  ],
  [
   "A lock at the starting distance can become stale. Compare fresh focus acquisition with supported continuous adjustment while keeping the area on target.",
   "Both distance and selection changed. Repeat with only sideways movement before judging whether distance tracking helped.",
   "Record the distance change separately. Without a file you cannot say how sharp the strokes were."
  ],
  [
   "You know where the area was, but you cannot rule out a distance change. Mark the start and finish positions on the practice table.",
   "The area slipped. Keep the distance field unknown. Repeat at a marked distance to separate the two causes.",
   "Both distance and file evidence are missing. Leave the outcome open and record one stationary attempt first."
  ]
 ],
 [
  [
   "Promising. The named original is available in the restored tree. Still check that the restored catalogue, edit history and expected full-size output agree for this example.",
   "The path looks right, but the editor is showing a proxy. Availability of the restored original remains unverified."
  ],
  [
   "The old working original is available. The restored folder could still be missing its own copy. Check which path the restored catalogue uses.",
   "The editor points to the old tree and only shows a preview. Neither observation establishes a restored original."
  ],
  [
   "The original for that entry is the JPEG. It is a delivery file. Look for the separate capture in Restored/Images.",
   "A preview of an export can look perfect. Find the capture entry and check its full path and availability."
  ]
 ],
 [
  [
   "Useful first measurement. Ten millimetres remain in the example. Measure the padded folded assembly along all three axes before deciding.",
   "Lift in water gives neither dry weight nor length. Check the outside dimensions of the packed branch.",
   "Socket diameter cannot tell you how the assembled light and clamp fold. Sketch their position in the bag."
  ],
  [
   "Length affects placement, but does not tell you how the rig will balance. Account for each component in water and where it sits.",
   "This is one contribution. The housing, light, clamps, tray and their positions still matter. Overall balance is unknown.",
   "A socket size says little about lift or trim. Record the complete branch and the positions of its parts."
  ],
  [
   "Length alone does not specify the two ends. Check the exact ball dimensions and mating surfaces.",
   "Net lift is not a clamp load limit. Check both connections and any published load restrictions.",
   "You have one half of a match. Verify the ball on the arm and the mating ball at each joint, then check load and clearance."
  ]
 ],
 [
  [
   "That is a defensible endpoint. To continue, look for both edges of the next segment.",
   "A visible bend can support one joint. It does not establish another hidden beyond it."
  ],
  [
   "Good stopping point. The crossing interrupts the outline. Look for the same two edges on the far side before continuing.",
   "A crossing can imitate a bend. A second leg may simply lie in front. Leave the next joint unresolved."
  ],
  [
   "Record the limb as continuing out of view. The edge of the picture is a limit on your observation.",
   "The frame edge hides the rest. It provides no evidence for another joint."
  ]
 ],
 [
  [
   "The exact label survives. Record the proposed comparison, leaving full genus, confirmed species, matched identifier and confidence open.",
   "You preserved the spelling, but the name lookup belongs to notebook A. B lacks enough context to attach the record."
  ],
  [
   "Leaving the match open is useful. Restore both “cf.” and “?” so a future reader can see the writer’s hesitation.",
   "The qualifier and punctuation are gone, and a record has been assigned without a supported genus. Restore the literal label first."
  ],
  [
   "You filled in an unsupported genus. Keep Stenopus as a possible comparison in a separate note only if you can explain why.",
   "The lookup confirms that a name exists. It cannot expand this abbreviation or identify the photographed animal. Keep the original wording."
  ]
 ],
 [
  [
   "Partly. The intended path is described. The H to J termination still needs its own entry.",
   "No physical test took place. Keep the result unperformed and identify the fitting first."
  ],
  [
   "Yes, if the exact revisions and both mating requirements agree. Keep the physical result unperformed.",
   "Matching documentation allows a plan. It cannot provide a firing observation."
  ],
  [
   "An observed fit would belong in a separate physical column. It cannot supply missing manufacturer documentation.",
   "A fit observation would establish geometry only. The supported mode and actual firing result still need evidence."
  ]
 ],
 [
  [
   "The shape supports a sea-star comparison. Keep the actual outline in your note and leave species open.",
   "Many species share a broad join. A confirmed name needs further diagnostic evidence."
  ],
  [
   "A brittle-star comparison makes sense here. Record the sharp change in width and any hidden surfaces.",
   "The disc boundary helps compare groups. It cannot establish a particular brittle-star species."
  ],
  [
   "Both groups can show five arms. Without the centre, keep even the group uncertain.",
   "Five visible tips resolve neither the group nor a species. The joining region would be much more useful."
  ]
 ],
 [
  [
   "Start with manual output at the strobe. Change one thing and compare the subject highlight while keeping framing and distance steady.",
   "The 26302 path is manual. Choose a documented TTL path if you need the camera to set flash exposure.",
   "A successful manual flash at one speed proves no HSS support. Check the entire path and allowable speeds."
  ],
  [
   "The label describes a strobe. Check the trigger, cable, chosen input and manual settings for your exact path.",
   "Verify the matching Sony TTL trigger and settings in the MF-3 manual. A TTL label on one component cannot complete a chain.",
   "Check body, housing, trigger and strobe together. HSS capability on the strobe alone leaves the working combination open."
  ]
 ],
 [
  [
   "That is a useful clue if you can really separate the bases. Check other features and keep the identification tentative.",
   "Separate bases deserve another look. One long notched fin can create two peaks, but confirmed separate bases are a different observation."
  ],
  [
   "A notch is ambiguous. Trace the fin all the way down. If the base disappears into the background, write that down.",
   "A blenny can have a deeply notched dorsal. The notch alone cannot confirm its identity."
  ],
  [
   "Keep the proposed group open unless another feature supports it. A supplied name and what you can see are separate notes.",
   "Head features can help, but a portrait with the back hidden is weak evidence for a firm conclusion."
  ]
 ]
];
 const prompt = 'Choose one option in each group for feedback.';
 function transition(index, state, axis, value) {
   if (axis === 'reset') return [null, null];
   const row = records[index];
   if (!row || (axis !== 0 && axis !== 1) || !Number.isInteger(value) ||
       value < 0 || value >= (axis ? row[0].length : row.length)) return state.slice();
   return state.map((previous, i) => i === axis ? value : previous);
 }
 function response(index, [x,y]) {
   if (x === null && y === null) return prompt;
   if (x === null || y === null) return 'Choose an option in the other group to complete the comparison.';
   return records[index][x][y];
 }
 function fit(text) {
   if (text === '') return 'Enter the usable length to compare it with the bare arm.';
   const size = Number(text);
   if (!Number.isInteger(size) || size < 1 || size > 5000) return 'Use a whole length from 1 to 5,000 mm.';
   const spare = size - 300;
   if (spare === 0) return 'Exactly 300 mm. No room remains along this axis for fittings or padding.';
   if (spare < 0) return String(-spare)+' mm short along this axis, even before fittings and padding.';
   return String(spare)+' mm left along this axis. Check the folded branch, padding and other two dimensions separately.';
 }
 function literal(text) {
   if (!text.length) return 'Keep the spaces and punctuation. Only the fictional label belongs here.';
   if (text === 'S. cf. hispidus?') return 'Exact transcription. The genus and identification still remain open.';
   if (!text.startsWith('S. ')) return 'Keep the abbreviated genus exactly as written, including the period and following space.';
   if (!text.includes('cf.')) return 'The qualifier is part of the source wording. Include the period after cf.';
   if (!text.endsWith('?')) return 'Look again at the punctuation at the end of the entry.';
   return 'Compare the spacing, spelling and letter case with notebook B.';
 }
 function mount(section) {
   const index = Number(section.dataset.choice);
   const container = section.closest('.dive17');
   const fields = [...section.querySelectorAll('fieldset')];
   const output = section.querySelector('[data-response]');
   const bag = section.querySelector('[data-bag]');
   const note = section.querySelector('[data-note]');
   const zoom = container.querySelector('[data-magnify]');
   const startLabel = zoom ? zoom.textContent : '';
   const setZoom = enabled => {
     if (!zoom) return;
     container.classList.toggle('zoom17',enabled);
     zoom.setAttribute('aria-pressed',String(enabled));
     zoom.textContent = enabled ? 'Return to both full frames' : startLabel;
   };
   let state = [null,null];
   const render = () => {
     output.textContent = response(index,state);
     if (bag) section.querySelector('[data-calc]').textContent = fit(bag.value);
     if (note) section.querySelector('[data-literal]').textContent = literal(note.value);
   };
   fields.forEach((field,axis) => field.querySelectorAll('input').forEach(input => {
     input.addEventListener('change',() => {
       if (!input.checked) return;
       state = transition(index,state,axis,Number(input.value));
       render();
     });
     if (input.checked) state = transition(index,state,axis,Number(input.value));
   }));
   if (bag) bag.addEventListener('input',render);
   if (note) note.addEventListener('input',render);
   if (zoom) {
     zoom.hidden = false;
     zoom.addEventListener('click',() => setZoom(zoom.getAttribute('aria-pressed')!=='true'));
   }
   section.querySelector('[data-restart]').addEventListener('click',() => {
     state = transition(index,state,'reset');
     section.querySelectorAll('input,select').forEach(field => {
       if (field.type === 'radio') field.checked = false;
       else field.value = '';
     });
     setZoom(false);
     render();
     fields[0].querySelector('input').focus();
   });
   render();
 }
 document.querySelectorAll('.dive17 .practice17').forEach(mount);
})();
