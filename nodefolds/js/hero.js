// Hero: the sheet folds into the logo once, rests, and opens again as you scroll on.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = s => document.querySelector(s);
  const hero = $(".hero2"), big = NodeFold($("#sheet")), nav = NodeFold($("#navSheet")), root = document.documentElement;
  const done = () => root.classList.add("past-hero");
  nav.draw({fold:1});
  if (calm || !window.gsap || !window.ScrollTrigger) { root.classList.add("calm"); big.draw({fold:1}); new IntersectionObserver(e => root.classList.toggle("past-hero", !e[0].isIntersecting)).observe($(".hero2 .cta")); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) { const lenis = new Lenis({lerp:.085, anchors:true}); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); window.lenis = lenis; }
  // One number for the opening, one for the scroll. The sheet is always drawn from both, so it can never get stuck halfway.
  const st = {intro:0, out:0}, stage = $("#stage"), text = $("#heroText"), io = gsap.parseEase("power2.inOut");
  let path = {x:0, y:0, s:1};
  const measure = () => { const t = stage.style.transform; stage.style.transform = "none"; const r = stage.getBoundingClientRect(), p = $(".hero2 .hold").getBoundingClientRect(); stage.style.transform = t; path = {x:p.left + p.width / 2 - (r.left + r.width / 2), y:p.top + p.height / 2 - (r.top + r.height / 2), s:Math.min(p.width * .8, p.height * .74) / r.width}; };
  const draw = () => {
    const o = st.out, open = io(gsap.utils.clamp(0, 1, o / .92)), m = io(o);
    big.draw({fold:Math.min(st.intro, 1 - open * .62), lay:1 - st.intro / .8, crease:1 - gsap.utils.clamp(0, 1, o * 6)});
    stage.style.transform = "translate3d(" + (path.x * m).toFixed(2) + "px," + (path.y * m).toFixed(2) + "px,0) scale(" + (1 + (path.s - 1) * m).toFixed(4) + ")";
    const g = gsap.utils.clamp(0, 1, o / .42); text.style.transform = "rotateX(" + (g * 62).toFixed(2) + "deg)"; text.style.opacity = 1 - g; text.style.visibility = g > .99 ? "hidden" : "visible";
  };
  measure(); draw();
  const opening = gsap.to(st, {intro:1, duration:4.4, delay:.15, ease:"sine.inOut", onUpdate:draw});
  gsap.fromTo(".hero2 .ln>span", {rotateX:-92, opacity:0}, {rotateX:0, opacity:1, duration:1.35, stagger:.13, delay:.2, ease:"power3.out"});
  gsap.fromTo(".hero2 .up", {y:18, opacity:0}, {y:0, opacity:1, duration:1.1, stagger:.12, delay:.75, ease:"power3.out"});
  ScrollTrigger.create({trigger:hero, start:"top top", end:"bottom bottom", onUpdate:s => { st.out = s.progress; if (s.progress > .02 && opening.isActive()) opening.timeScale(3); draw(); }, onRefresh:s => { measure(); st.out = s.progress; draw(); }});
  ScrollTrigger.create({trigger:hero, start:"35% top", onEnter:done, onLeaveBack:() => root.classList.remove("past-hero")});
  // The small logo opens while the page moves and folds shut again when it stops.
  const n = {fold:1}, show = () => nav.draw({fold:n.fold}); let idle;
  addEventListener("scroll", () => { gsap.to(n, {fold:.42, duration:.9, ease:"power2.out", overwrite:true, onUpdate:show}); clearTimeout(idle); idle = setTimeout(() => gsap.to(n, {fold:1, duration:1.1, ease:"power2.inOut", overwrite:true, onUpdate:show}), 160); }, {passive:true});
})();
