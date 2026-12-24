// How we work: the headline unfolds, then one sheet opens over it, a panel at a time.
(() => {
  const {calm, part, io, halves, unfold} = Site, sec = document.querySelector(".work");
  if (!sec || calm) return;
  const w = [...sec.querySelectorAll(".fw")].map(halves), say = sec.querySelector(".top .say"), fps = [...sec.querySelectorAll(".fp")], at = [.06, .34, .62];
  const head = s => { const p = s.progress; w.forEach((x, i) => unfold(x, part(p, .18 + i * .08, .5 + i * .08))); say.style.opacity = part(p, .86, 1); };
  const open = s => { const p = s.progress; fps.forEach((f, i) => { const k = part(p, at[i], at[i] + .24), v = io(k); f.style.visibility = k > 0 ? "visible" : "hidden"; f.style.transform = v > .999 ? "none" : "rotateX(" + (94 * (1 - v)).toFixed(2) + "deg)"; f.style.setProperty("--sh", ((1 - v) * .5).toFixed(3)); }); };
  ScrollTrigger.create({trigger:sec, start:"top 78%", end:"top top", onUpdate:head, onRefresh:head});
  ScrollTrigger.create({trigger:sec, start:"top top", end:"bottom bottom", onUpdate:open, onRefresh:open});
})();
