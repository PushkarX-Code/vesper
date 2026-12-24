// Shared by the redesigned pages: outside links, smooth scroll, the folding nav logo and words that unfold.
// Every outside link lives here. Leave a value empty to hide that link until it exists.
const LINKS = {
  windows: "https://github.com/PushkarX-Code/vesper/releases/latest",
  android: "https://vesper.nodefolds.com",
  web: "https://vesper.nodefolds.com",
  msstore: "", appstore: "", playstore: "",   // add store links here when Vesper is listed
  kofi: "https://ko-fi.com/buymeacofi",
  github: "https://github.com/PushkarX-Code/vesper",
  privacy: "privacy",
  terms: "terms",
  email: "mailto:hello@nodefolds.com",
  x: "https://x.com/nodefolds", reddit: "", instagram: "", youtube: "", linkedin: ""
};
document.querySelectorAll("[data-link]").forEach(a => { const u = LINKS[a.dataset.link]; if (!u) { a.hidden = true; return; } a.href = u; if (/^https?:/.test(u) && !u.includes(location.host)) { a.target = "_blank"; a.rel = "noopener"; } });
window.Site = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), part = (p, a, b) => cl((p - a) / (b - a)), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t;
  // Something with a crease through its middle opens: the top half first, then the bottom half swings down.
  const halves = el => ({el, t:el.querySelector(".t"), b:el.querySelector(".b"), open:calm ? 1 : 0, bend:0});
  function unfold(w, k){
    const low = io(part(k, .35, 1)), top = io(part(k, 0, .5));
    w.b.style.transform = "rotateX(" + (mix(178, 0, low) + w.bend * low).toFixed(2) + "deg)"; w.b.style.opacity = (low < .5 ? 0 : mix(.35, 1, low * 2 - 1) * (1 - w.bend / 130)).toFixed(3);
    w.t.style.transform = "rotateX(" + mix(-88, 0, top).toFixed(2) + "deg)"; w.t.style.opacity = top < .02 ? 0 : 1;
  }
  const nav = NodeFold(document.querySelector("#navSheet")); nav.draw({fold:1});
  if (calm) document.documentElement.classList.add("calm");
  else {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ignoreMobileResize:true});
    if (window.Lenis) { const lenis = window.lenis = new Lenis({lerp:.085, anchors:true}); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    const n = {fold:1}, show = () => nav.draw({fold:n.fold}); let idle;
    addEventListener("scroll", () => { gsap.to(n, {fold:.42, duration:.9, ease:"power2.out", overwrite:true, onUpdate:show}); clearTimeout(idle); idle = setTimeout(() => gsap.to(n, {fold:1, duration:1.1, ease:"power2.inOut", overwrite:true, onUpdate:show}), 160); }, {passive:true});
  }
  return {calm, cl, part, io, mix, halves, unfold};
})();
