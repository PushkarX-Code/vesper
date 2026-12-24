// Ending: a white page asks a question, folds into the logo, and the logo lands as the full stop of the last line.
(() => {
  const {calm, part, io, mix, halves, unfold} = Site, $ = q => document.querySelector(q), sec = $(".fin"); if (!sec) return;
  const hold = sec.querySelector(".hold"), stage = $("#fstage"), slot = $("#fslot"), page = $(".page0"), sheet = NodeFold($("#fsheet")), foot = $(".foot2"), btn = foot.querySelector(".fold-btn");
  const words = q => [...sec.querySelectorAll(q + " .fw")].map(halves), ask = words(".ask"), line = words("h2");
  let P = {}, p = 0, came = 0; const hand = {k:0};
  // the slot is measured against its line, so nothing that moves can shift it
  const measure = () => { const h = hold.getBoundingClientRect(), s = slot.getBoundingClientRect(), B = s.width * 1.19; stage.style.setProperty("--B", B + "px"); P = {x:s.left - h.left - (B - s.width) / 2, y:s.top - h.top - (B - s.width) / 2, B, W:h.width, H:innerHeight, k:Math.max(h.width, h.height) * 1.14 / B, mid:Math.min(h.width * .82, innerHeight * .66) / B}; };
  const lifted = () => [hand.k * .34, hand.k * .5, hand.k * .34, hand.k * .22];
  const draw = () => {
    const g = io(part(p, .12, .34)), f = part(p, .3, .7), go = io(part(p, .66, .84)), k = mix(mix(P.k, P.mid, g), 1, go), size = P.B * k;
    const cx = mix(P.W / 2, P.x + P.B / 2, go), cy = mix(P.H / 2 + 20 * g, P.y + P.B / 2, go);
    stage.style.transform = "translate3d(" + (cx - size / 2).toFixed(2) + "px," + (cy - size / 2).toFixed(2) + "px,0) scale(" + k.toFixed(5) + ")";
    page.style.opacity = 1 - part(p, .1, .13);
    sheet.draw({fold:f, lift:hand.k ? lifted() : null});
    ask.forEach((w, i) => unfold(w, part(came, .3 + i * .11, .66 + i * .11) * (1 - part(p, .05 + i * .012, .12 + i * .012))));
    line.forEach((w, i) => unfold(w, part(p, .72 + i * .045, .86 + i * .045)));
    const v = part(p, .9, .98); foot.style.opacity = v; foot.style.transform = "translateY(" + ((1 - v) * 18).toFixed(1) + "px)"; foot.style.visibility = v ? "visible" : "hidden";
  };
  // pointing at the button lifts the corners of the logo
  const lift = k => gsap.to(hand, {k, duration:.6, ease:"power2.out", overwrite:true, onUpdate:draw});
  if (calm) { p = 1; const still = () => { measure(); stage.style.transform = "translate(" + P.x + "px," + P.y + "px)"; sheet.draw({fold:1}); }; still(); addEventListener("resize", still); if (document.fonts) document.fonts.ready.then(still); return; }
  btn.addEventListener("pointerenter", () => lift(1)); btn.addEventListener("pointerleave", () => lift(0));
  btn.addEventListener("focus", () => lift(1)); btn.addEventListener("blur", () => lift(0));
  measure(); draw(); if (document.fonts) document.fonts.ready.then(() => { measure(); draw(); });
  ScrollTrigger.create({trigger:sec, start:"top 85%", end:"top top", onUpdate:s => { came = s.progress; draw(); }, onRefresh:s => { came = s.progress; draw(); }});
  ScrollTrigger.create({trigger:sec, start:"top top", end:"bottom bottom", onUpdate:s => { p = s.progress; draw(); }, onRefresh:s => { measure(); p = s.progress; draw(); }});
})();
