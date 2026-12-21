/* Prices in integer cents. All choices apply to these historical or fictional examples only. */
(() => {
  "use strict";
  function usd(cents) {
    return (cents / 100).toLocaleString("en-US", {style:"currency", currency:"USD"});
  }
  function result(kind, v) {
    if (kind === "keepers") {
      const note = v.skip ? "You excluded F." : "You included F.";
      if (v.unit === "shots") {
        return ["98 of 140 frames · 70%", note + " It supplied no frames either way. The long burst contributed 100 of the 140 files, so its success dominates this calculation.",70];
      }
      if (v.unit === "bursts") {
        return ["Five bursts · 34% on average", note + " The five recorded bursts get equal weight. Their percentages are 90, 20, 20, 20 and 20. F has no burst and no percentage.",34];
      }
      return v.skip
        ? ["5 of 5 recorded encounters · 100%", "This answers a narrower question. The photographer came home with a keeper from every encounter that produced a file. Include F to see the result for all six chances.",100]
        : ["5 of 6 encounters · 83.3%", "Count each encounter once. A single usable picture is enough. F counts as a missed opportunity even though the camera saved no file.",100*5/6];
    }
    if (kind === "rig") {
      const gap = Number(v.bag)-300;
      const space = gap < 0 ? "The bare arm exceeds this length by " + (-gap) + " mm." : "The bare arm leaves " + gap + " mm along this axis.";
      const why = {
        lift: "The 320 g figure is net lift in water. The amount added to your luggage is still unknown.",
        bolt: "The quarter-inch thread describes the clamp bolt. Check the two ball diameters and the maker’s conditions separately.",
        arm: "Length is the relevant first check. You still need the folded width and depth, padding, adapters and room around the knobs."
      };
      return [space, why[v.fact] + (v.fact !== "arm" ? " Compare the 300 mm arm length with the bag first." : "")];
    }
    if (kind === "prices") {
      const extras = (v.pack ? 25000 : 0) + (v.cell ? 8999 : 0) + (v.cord ? 16000 : 0);
      return ["a6700 " + usd(741696+extras) + " · a7R V " + usd(1054497+extras),
        "You added " + usd(extras) + " to each list. The gap stays " + usd(1054497-741696) + " because the same spares went into both. The selected card pack already includes two cards. Delivery and other open costs are still outside both sums."];
    }
    if (kind === "wet") {
      const wide = v.job === "wide";
      if (v.part === "choose") return ["Check the port and the attachment", "Both options start with the same two gears and flat port 37165. What goes directly between this port and your chosen optic?"];
      if (v.part === "both") return ["Two alternatives got mixed", "These parts belong to different rows. Keep only the attachment specified for your chosen optic, even if a spare ring looks useful."];
      if (wide && v.part !== "bayonet") return ["The spacer belongs to the close-up option", "The WWL-1B row needs the M67 to Bayonet Mount Converter II. A matching thread alone leaves the bayonet connection missing."];
      if (!wide && v.part !== "spacer") return ["Return to the threaded option", "The CMC-1 row here uses the supplied spacer. Adding the converter from the wide option would bring an extra $120 into the wrong list."];
      return wide
        ? ["WWL-1B · $2,870", "This matches the dated wide row. Start with $1,050, add $120 for converter 83250 and $1,700 for optic 83202. The subtotal includes VAT and covers only these optical parts."]
        : ["CMC-1 · $1,520", "This matches the dated close-up row. Start with $1,050 and add $470 for optic 81301. Spacer 81228 is included. The subtotal includes VAT and covers only these optical parts."];
    }
  }
  function connect(section) {
    const panel = section.querySelector(".gear-live");
    const fields = Array.from(panel.querySelectorAll("[data-gear]"));
    const reply = panel.querySelector(".gear-feedback");
    const meter = panel.querySelector("meter");
    function update() {
      const state = {};
      fields.forEach(el => {state[el.dataset.gear] = el.type === "checkbox" ? el.checked : el.value;});
      const [title, why, rate] = result(section.dataset.task, state);
      reply.querySelector("strong").textContent = title;
      reply.querySelector("p").textContent = why;
      if (meter) meter.value = rate;
    }
    function reset() {
      fields.forEach(el => {
        if (el.type === "checkbox") el.checked = false;
        else el.selectedIndex = 0;
      });
      update();
    }
    fields.forEach(el => el.addEventListener("change",update));
    panel.querySelector("button").addEventListener("click",reset);
    reset();
    panel.hidden = false;
  }
  function start() {
    document.querySelectorAll(".gear-reader .gear-try[data-task]").forEach(connect);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})();
