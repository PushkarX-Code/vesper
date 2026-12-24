// Products page: the headline unfolds once, every picture opens as it scrolls into view.
(() => {
  const {calm, halves, unfold} = Site, all = s => [...document.querySelectorAll(s)].map(halves), words = all(".phead .fw"), pics = all(".uf");
  if (calm) return;
  words.forEach((w, i) => { unfold(w, 0); gsap.to(w, {open:1, duration:1.15, delay:.15 + i * .12, ease:"none", onUpdate:() => unfold(w, w.open)}); });
  pics.forEach(w => { const set = s => unfold(w, .3 + s.progress * .7); ScrollTrigger.create({trigger:w.el, start:"top 95%", end:"center 58%", onUpdate:set, onRefresh:set}); });
})();
