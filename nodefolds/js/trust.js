// Trust: the statement unfolds with the scroll. Below it a letter seals, a laptop opens and a crowded panel folds into one switch.
(() => {
  const {calm, cl, part, io, mix, halves, unfold} = Site, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const dim = (el, v) => { el.style.filter = ""; el.style.backgroundColor = "rgb(" + [242, 241, 238].map(c => Math.round(c * (1 - v))).join(",") + ")"; };
  const px = v => v.toFixed(2);
  const draw = {
    // a letter goes in, the flap folds down, the seal locks it
    private(q, k){ const l = io(part(k, 0, .42)), f = io(part(k, .36, .8)), s = io(part(k, .76, 1)); q(".letter").style.transform = "translateY(" + px(mix(-46, 0, l)) + "%) translateZ(1px)"; const e = q(".flap"); e.style.transform = "translateZ(" + px(mix(.5, 4, f)) + "px) rotateX(" + px(180 * (1 - f)) + "deg)"; dim(e, Math.sin(Math.PI * f) * .35 + (1 - f) * .25); const x = q(".seal"); x.style.opacity = s; x.style.transform = "translateZ(6px) scale(" + px(mix(1.35, 1, s)) + ")"; },
    // the lid folds up and the reply is there, on your own machine
    yours(q, k){ const v = io(part(k, 0, .62)); q(".lid").style.transform = "rotateX(" + px(-86 * (1 - v)) + "deg)"; [".q", ".a", ".a.two"].forEach((n, i) => { const o = io(part(k, .58 + i * .12, .76 + i * .12)); q(n).style.opacity = o; q(n).style.transform = "scaleX(" + px(mix(.3, 1, o)) + ")"; q(n).style.transformOrigin = i ? "0 50%" : "100% 50%"; }); },
    // a crowded control panel folds shut and leaves one switch, which turns on
    simple(q, k){ const v = io(part(k, 0, .7)), o = io(part(k, .72, 1)); q(".turn").style.transform = "translateZ(" + px(v * 2) + "px) rotateY(" + px(-180 * v) + "deg)"; q(".on").style.opacity = o; q(".knob").style.transform = "translateY(" + px(mix(128, 0, o)) + "%)"; }
  };
  const obs = $$(".ob").map(el => ({el, q:n => el.querySelector(n), k:calm ? 1 : 0, draw:draw[el.dataset.ob]})), stand = (o, k) => o.draw(o.q, k);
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
