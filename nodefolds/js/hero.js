// Hero: a big sheet folds itself small and becomes part of the headline. It reacts to the pointer,
// and as you scroll it flies out, opens flat and becomes the page the mission is written on.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, hero = $(".hero2"), stage = $("#stage"), slot = $("#slot"), sheet = NodeFold($("#sheet")), nav = NodeFold($("#navSheet"));
  const words = $$(".in .fw").map(el => ({el, t:el.querySelector(".t"), b:el.querySelector(".b"), open:calm ? 1 : 0, bend:0})), foot = $(".hero2 .foot");
  const page = $(".page"), says = $$(".page .fw").map(el => ({t:el.querySelector(".t"), b:el.querySelector(".b"), bend:0})), pageText = $(".page p"), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), part = (p, a, b) => cl((p - a) / (b - a)), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t;
  nav.draw({fold:1});
  let P = {};
  // Three places for the sheet: the middle of the screen, its slot in the headline, and the whole screen.
  function measure(){
    const h = hero.querySelector(".hold").getBoundingClientRect(), s = slot.getBoundingClientRect(), W = h.width, H = h.height;
    const big = Math.min(W * .8, H * .74), cover = Math.max(W, H) * 1.14, B = Math.round(big); stage.style.setProperty("--B", B + "px");
    const at = (cx, cy, size) => ({x:cx - size / 2, y:cy - size / 2, s:size / B});
    P = {big:at(W / 2, H / 2, big), slot:at(s.left - h.left + s.width / 2, s.top - h.top + s.height / 2, s.width * 1.04), end:at(W / 2, H / 2, big), k:cover / big};
  }
  const st = {fold:calm ? 1 : 0, go:calm ? 1 : 0, out:0, foot:0, tx:0, ty:0, pop:0, l0:0, l1:0, l2:0, l3:0};
  // A word opens from its crease: the top half first, then the bottom half swings down.
  function unfold(w, k){
    const low = io(part(k, .35, 1)), top = io(part(k, 0, .5));
    w.b.style.transform = "rotateX(" + (mix(178, 0, low) + w.bend * low).toFixed(2) + "deg)"; w.b.style.opacity = (low < .5 ? 0 : mix(.35, 1, low * 2 - 1) * (1 - w.bend / 130)).toFixed(3);
    w.t.style.transform = "rotateX(" + mix(-88, 0, top).toFixed(2) + "deg)"; w.t.style.opacity = top < .02 ? 0 : 1;
  }
  function draw(){
    const o = st.out, g = io(st.go), fly = io(part(o, .05, .36)), open = part(o, .08, .38), grow = io(part(o, .36, .58));
    const a = P.big, b = P.slot, e = P.end, s = mix(mix(a.s, b.s, g), e.s, fly) * (1 + st.pop * (1 - fly)) * mix(1, P.k, grow), base = mix(mix(a.s, b.s, g), e.s, fly), B = parseFloat(stage.style.getPropertyValue("--B")), off = (s - base) * B / 2;
    stage.style.transform = "translate3d(" + (mix(mix(a.x, b.x, g), e.x, fly) - off).toFixed(2) + "px," + (mix(mix(a.y, b.y, g), e.y, fly) - off).toFixed(2) + "px,0) scale(" + s.toFixed(5) + ")"; stage.style.visibility = "visible";
    const still = 1 - fly;
    sheet.draw({fold:Math.min(st.fold, 1 - open), lay:.9 * (1 - st.fold / .8) * still, crease:1 - cl(o * 8), tx:st.tx * still, ty:st.ty * still, lift:[st.l0 * still, st.l1 * still, st.l2 * still, st.l3 * still]});
    // once it covers the screen the creases press flat and the mission folds open on it
    if (!calm) { page.style.visibility = o > .56 ? "visible" : "hidden"; page.style.opacity = part(o, .56, .62); const p = part(o, .82, .92); pageText.style.opacity = p; pageText.style.transform = "translateY(" + ((1 - p) * 18).toFixed(1) + "px)"; stage.style.opacity = o > .64 ? 0 : 1; }
    says.forEach((w, i) => unfold(w, calm ? 1 : part(o, .6 + i * .022, .74 + i * .022)));
    words.forEach((w, i) => { const away = io(part(o, .02 + i * .025, .24 + i * .025)), k = Math.min(w.open, 1 - away); unfold(w, k); });
    const f = part(o, 0, .16); foot.style.opacity = (1 - f) * (calm ? 1 : cl(st.foot || 0)); foot.style.transform = "translateY(" + (-f * 24 + (calm ? 0 : (1 - cl(st.foot || 0)) * 18)).toFixed(1) + "px)"; foot.style.visibility = f > .99 ? "hidden" : "visible";
  }
  measure(); draw();
  if (document.fonts) document.fonts.ready.then(() => { measure(); draw(); });
  if (calm) { root.classList.add("calm"); addEventListener("resize", () => { measure(); draw(); }); new IntersectionObserver(e => root.classList.toggle("past-hero", !e[0].isIntersecting)).observe($(".hero2 .fold-btn")); return; }
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ignoreMobileResize:true});
  if (window.Lenis) { const lenis = window.lenis = new Lenis({lerp:.085, anchors:true}); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const intro = gsap.timeline({onUpdate:draw, delay:.1});
  intro.to(st, {fold:1, duration:3, ease:"sine.inOut"}, 0).to(st, {go:1, duration:1.9, ease:"none"}, 1.25).to(st, {foot:1, duration:1, ease:"power2.out"}, 1.9);
  words.forEach((w, i) => intro.to(w, {open:1, duration:1.15, ease:"none"}, 1.35 + i * .14));
  ScrollTrigger.create({trigger:hero, start:"top top", end:"bottom bottom", onUpdate:s => { st.out = s.progress; if (s.progress > .01 && intro.isActive()) intro.timeScale(4); draw(); }, onRefresh:s => { measure(); st.out = s.progress; draw(); }});
  ScrollTrigger.create({trigger:hero, start:"30% top", onEnter:() => root.classList.add("past-hero"), onLeaveBack:() => root.classList.remove("past-hero")});
  // The pointer: the logo turns toward it, its nearest corner lifts, and a word creases under it.
  if (matchMedia("(pointer: fine)").matches) {
    const q = {}; ["tx", "ty", "l0", "l1", "l2", "l3"].forEach(k => { q[k] = gsap.quickTo(st, k, {duration:.7, ease:"power3.out", onUpdate:draw}); });
    const bend = words.map(w => gsap.quickTo(w, "bend", {duration:.6, ease:"power3.out", onUpdate:draw}));
    addEventListener("pointermove", e => {
      if (intro.isActive() || st.out > .3) return; const r = slot.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, reach = r.width * 2.6, d = Math.hypot(dx, dy), near = cl(1 - d / reach);
      q.tx(cl(-dy / innerHeight * 2, -1, 1) * 20); q.ty(cl(dx / innerWidth * 2, -1, 1) * 26);
      const k = dx < 0 ? (dy < 0 ? 0 : 3) : (dy < 0 ? 1 : 2); for (let i = 0; i < 4; i++) q["l" + i](i === k ? near * .42 : near * .1);
      words.forEach((w, i) => { const b = w.el.getBoundingClientRect(), on = e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom; bend[i](on ? 52 : 0); });
    }, {passive:true});
    root.addEventListener("pointerleave", () => { ["tx", "ty", "l0", "l1", "l2", "l3"].forEach(k => q[k](0)); bend.forEach(f => f(0)); });
  }
  // Click or tap the logo: it opens and folds itself again.
  slot.addEventListener("click", () => { if (intro.isActive() || st.busy) return; st.busy = 1; gsap.timeline({onUpdate:draw, onComplete:() => { st.busy = 0; }}).to(st, {fold:0, duration:1.2, ease:"sine.inOut"}).to(st, {pop:.28, duration:1.1, ease:"power2.inOut"}, 0).to(st, {fold:1, duration:1.7, ease:"sine.inOut"}, 1.25).to(st, {pop:0, duration:1.2, ease:"power2.inOut"}, 1.7); });
  const n = {fold:1}, show = () => nav.draw({fold:n.fold}); let idle;
  addEventListener("scroll", () => { gsap.to(n, {fold:.42, duration:.9, ease:"power2.out", overwrite:true, onUpdate:show}); clearTimeout(idle); idle = setTimeout(() => gsap.to(n, {fold:1, duration:1.1, ease:"power2.inOut", overwrite:true, onUpdate:show}), 160); }, {passive:true});
})();
