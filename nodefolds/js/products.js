// Products page: the headline unfolds, each product name opens like a sheet, its screens fold over one another and the facts open row by row.
(() => {
  const {calm, cl, part, io, mix, halves, unfold} = Site, all = (q, r = document) => [...r.querySelectorAll(q)];
  if (!calm) all(".phead .fw").map(halves).forEach((w, i) => { unfold(w, 0); gsap.to(w, {open:1, duration:1.15, delay:.15 + i * .12, ease:"none", onUpdate:() => unfold(w, w.open)}); });
  all(".prod").forEach(prod => {
    // the name: the top half is there, the bottom half swings down
    const low = prod.querySelector(".name .low");
    if (!calm) { const set = s => { const k = io(s.progress); low.style.transform = "rotateX(" + mix(172, 0, k).toFixed(2) + "deg)"; low.style.opacity = k < .5 ? 0 : mix(.4, 1, k * 2 - 1); }; ScrollTrigger.create({trigger:prod.querySelector(".name"), start:"top 88%", end:"bottom 82%", onUpdate:set, onRefresh:set}); }
    // the screens: each one is two halves, the top half folds down and brings the next screen on its back
    const sec = prod.querySelector(".show"), flip = sec.querySelector(".flip"), tops = all(".half.top", flip), lows = all(".half.low", flip), items = all(".tabs li", sec), N = tops.length; let now = -1, trig = null;
    const face = (el, z, on, deg, shade) => { el.style.visibility = on ? "visible" : "hidden"; if (!on) return; el.style.zIndex = z; el.style.transform = deg ? "rotateX(" + deg.toFixed(2) + "deg)" : "none"; el.lastElementChild.style.opacity = shade.toFixed(3); };
    const draw = pos => {
      const at = Math.min(N - 1, Math.floor(pos)), q = io(cl(pos - at)), deg = 180 * q, up = Math.sin(Math.PI * q);
      tops.forEach((el, i) => { if (i === at) face(el, 3, q < .5, -deg, up * .55); else face(el, 1, i === at + 1 && q > 0, 0, (1 - q) * .6); });
      lows.forEach((el, i) => { if (i === at) face(el, 1, q < 1, 0, q < .5 ? up * .35 : .35); else face(el, 3, i === at + 1 && q >= .5, 180 - deg, up * .4); });
      const n = Math.min(N - 1, Math.round(pos)); if (n !== now) { now = n; items.forEach((li, i) => { li.classList.toggle("on", i === n); li.firstElementChild.setAttribute("aria-expanded", i === n); }); }
    };
    // every screen rests for a while, then folds during the last part of its step
    const rest = p => { const x = p * N, i = Math.min(N - 1, Math.floor(x)); return i === N - 1 ? i : i + part(x - i, .52, 1); };
    const go = i => { if (calm) return draw(i); lenisTo(trig.start + (trig.end - trig.start) * (i + .22) / N); };
    const lenisTo = y => window.lenis ? lenis.scrollTo(y, {duration:1.2}) : scrollTo({top:y, behavior:"smooth"});
    items.forEach((li, i) => li.firstElementChild.addEventListener("click", () => go(i)));
    flip.addEventListener("click", () => go((now + 1) % N));
    draw(0);
    if (!calm) trig = ScrollTrigger.create({trigger:sec, start:"top top", end:"bottom bottom", onUpdate:s => draw(rest(s.progress)), onRefresh:s => draw(rest(s.progress))});
    // the facts
    if (!calm) all(".sp", prod).forEach(row => { const ws = all(".fw", row).map(halves), set = s => ws.forEach((w, i) => unfold(w, part(s.progress, i * .12, .7 + i * .1))); ScrollTrigger.create({trigger:row, start:"top 92%", end:"top 55%", onUpdate:set, onRefresh:set}); });
  });
})();
