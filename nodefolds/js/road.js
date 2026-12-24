// Roadmap: the scroll pulls one long strip past. Each part opens as it arrives, but the further away it is, the more folded it stays.
(() => {
  const {calm, part, io, mix, halves, unfold} = Site, sec = document.querySelector(".road"); if (!sec) return;
  const $ = q => sec.querySelector(q), $$ = q => [...sec.querySelectorAll(q)], px = v => v.toFixed(2);
  const REST = [0, 26, 46, 62], SHUT = 85, box = $(".in"), top = $(".top"), rs = $(".rs"), lis = $$("li"), key = $(".key");
  const pts = $$(".pt").map((el, j) => ({el, j, ps:[...el.children], n:+el.dataset.n, W:0}));
  let room = 0, x0 = 0, tall = 0, at = calm ? 5 : 0;
  const measure = () => { room = box.clientWidth; tall = rs.offsetHeight; x0 = calm ? 0 : room * (innerWidth > innerHeight ? .8 : .9);
    pts.forEach(t => { t.W = t.ps[0].firstElementChild.offsetWidth; const w = t.W / t.n; t.ps.forEach((p, i) => { p.style.width = px(w + .7) + "px"; p.firstElementChild.style.left = px(-i * w - (t.j ? 2 : 0)) + "px"; }); }); };
  const draw = s => { at = s; let x = 0; const left = [];
    pts.forEach(t => { left.push(x); const o = t.j ? io(part(s, t.j + .1, t.j + 1)) : 1, a = mix(SHUT, REST[t.j], o) * (t.j ? 1 : 0), r = a * Math.PI / 180, w = t.W / t.n, c = w * Math.cos(r), z = w * Math.sin(r);
      t.ps.forEach((p, i) => { p.style.transform = "translate3d(" + px(x + i * c) + "px,0," + px(i % 2 ? -z : 0) + "px) rotateY(" + px(i % 2 ? -a : a) + "deg)"; }); x += t.n * c; });
    const j = Math.min(3, Math.floor(s)), stop = i => i ? Math.min(x0 + left[i - 1], Math.max(x0, x0 + x - room)) : 0;
    const out = io(part(s, 4, 5)), cam = s >= 4 ? mix(stop(4), x0, out) : mix(stop(j), stop(j + 1), s - j), z = mix(1, Math.min(1, room / x), out);
    rs.style.transform = "translateX(" + px((x0 - cam) * z) + "px) scale(" + z.toFixed(4) + ")";
    if (calm) { rs.style.marginBottom = px(tall * (z - 1) + innerHeight * .06) + "px"; return; }
    top.style.transform = "translateX(" + px(-cam) + "px)"; top.style.visibility = s > 1.02 ? "hidden" : "";
    lis.forEach((l, i) => { const v = part(s, i + .72, i + 1) * (1 - part(s, i + 1.02, i + 1.28)); l.style.opacity = v; l.style.transform = "translateY(" + px((1 - v) * (s < i + 1 ? 22 : -14)) + "px)"; l.style.visibility = v ? "visible" : "hidden"; });
    const kv = part(s, 4.55, 4.95); key.style.opacity = kv; key.style.transform = "translateY(" + px((1 - kv) * 26) + "px)"; };
  const lay = () => { rs.style.height = ""; measure(); draw(at); };
  if (calm) rs.style.height = "var(--h)";
  const relay = () => { if (calm) { measure(); draw(5); } else lay(); };
  relay(); addEventListener("resize", relay); if (document.fonts) document.fonts.ready.then(relay);
  if (calm) return;
  const w = $$(".fw").map(halves), say = $(".top .say");
  const head = t => { w.forEach((x, i) => unfold(x, part(t.progress, .22 + i * .1, .56 + i * .1))); say.style.opacity = part(t.progress, .86, 1); };
  // each stop holds for a moment before the strip moves on
  const pull = t => { const q = Math.min(4.9999, t.progress * 5.25), j = Math.floor(q); draw(j + io(part(q - j, .22, .96))); };
  ScrollTrigger.create({trigger:sec, start:"top 78%", end:"top top", onUpdate:head, onRefresh:head});
  ScrollTrigger.create({trigger:sec, start:"top top", end:"bottom bottom", onUpdate:pull, onRefresh:pull});
})();
