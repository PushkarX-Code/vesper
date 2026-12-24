// Trust: the statement unfolds with the scroll. Private seals itself, Yours becomes a pocket, Simple folds many into one.
(() => {
  const {calm, cl, part, io, mix, halves, unfold} = Site, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const dim = (el, v) => { el.style.filter = ""; el.style.backgroundColor = "rgb(" + [242, 241, 238].map(c => Math.round(c * (1 - v))).join(",") + ")"; };
  // as a sheet folds it moves to stand on the line above its name: its left edge, its bottom edge, its size
  const REST = {private:[22, 78, 1.286], yours:[14, 72, 1.12], simple:[1, 80, 1.2]};
  const stand = (o, k) => { const [l, b, z] = REST[o.el.dataset.ob], v = io(k); o.rig.style.transform = "translate(" + (-l * z * v).toFixed(2) + "%," + ((100 - b * z) * v).toFixed(2) + "%) scale(" + mix(1, z, v).toFixed(4) + ")"; o.draw(o.el, k); };
  const draw = {
    private(el, k){ el.querySelectorAll(".fl4>i").forEach((f, i) => { const v = io(part(k, i * .13, .5 + i * .13)), a = 180 * v; f.style.transform = "translateZ(" + (v * (1 + i)).toFixed(2) + "px) rotateX(" + (-a).toFixed(2) + "deg)"; dim(f, Math.sin(Math.PI * v) * .35 + v * [.03, .1, .16, .1][i]); }); },
    yours(el, k){ const v = io(part(k, 0, .55)), s = io(part(k, .45, 1)), f = el.querySelector(".front"); f.style.transform = "translateZ(" + (v * 4).toFixed(2) + "px) rotateX(" + (180 * v).toFixed(2) + "deg)"; dim(f, Math.sin(Math.PI * v) * .4 + v * .13); el.querySelector(".slip").style.transform = "translateY(" + mix(-22, 14, s).toFixed(2) + "%) translateZ(2px)"; el.querySelector(".slip").style.opacity = part(k, .38, .5); },
    simple(el, k){ const v = io(k), ps = el.querySelectorAll(".pl"); ps.forEach((p, i) => { if (!i) return; p.style.transform = "rotateY(" + ((i % 2 ? -1 : 1) * mix(24, 179.4, v)).toFixed(2) + "deg)"; dim(p, i % 2 ? mix(.22, .5, Math.sin(Math.PI * v)) * (1 - part(v, .9, 1)) : 0); }); }
  };
  const obs = $$(".ob").map(el => ({el, rig:el.querySelector(".rig"), k:calm ? 1 : 0, draw:draw[el.dataset.ob]}));
  obs.forEach(o => stand(o, o.k));
  if (calm) return;
  const sec = $(".trust"), hold = sec.querySelector(".hold"), words = sec.querySelectorAll(".fw"), w = [...words].map(halves), say = sec.querySelector(".say"), at = [.16, .2, .36, .4, .44, .66];
  const set = s => { const p = s.progress; w.forEach((x, i) => unfold(x, part(p, at[i], at[i] + .2))); const v = part(p, .82, .92); say.style.opacity = v; say.style.transform = "translateY(" + ((1 - v) * 18).toFixed(1) + "px)"; };
  ScrollTrigger.create({trigger:sec, start:"top 75%", end:() => "+=" + (innerHeight * .75 + (sec.offsetHeight - hold.offsetHeight) * .8), onUpdate:set, onRefresh:set});
  obs.forEach((o, i) => {
    const to = (k, d, delay = 0) => gsap.to(o, {k, duration:d, delay, ease:"sine.inOut", overwrite:true, onUpdate:() => stand(o, o.k)}), wide = innerWidth > 760;
    ScrollTrigger.create({trigger:o.el, start:"center 72%", onEnter:() => to(1, 1.9, wide ? i * .25 : 0), onLeaveBack:() => to(0, 1.1)});
    // point at it or tap it and it opens, then folds itself again
    const again = () => { if (o.k < 1) return; gsap.timeline({onUpdate:() => stand(o, o.k)}).to(o, {k:0, duration:.9, ease:"sine.inOut"}).to(o, {k:1, duration:1.5, ease:"sine.inOut"}, "+=.15"); };
    o.el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") again(); }); o.el.addEventListener("click", again);
  });
})();
