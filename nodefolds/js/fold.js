// The Node Folds sheet: one square of paper, white in front and orange behind, that folds into the real logo.
// All numbers come from design/nodefolds/mark.svg (a 100 by 100 drawing, the sheet spans 8 to 92).
// tx and ty tilt it, lift opens single corners a little.
// quarters folds each quarter by itself, as four numbers from 0 to 1.
// sheet.draw({fold, lay}) draws any moment: fold 0 is flat, 1 is the logo. lay 1 is lying down, 0 faces you.
window.NodeFold = (() => {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const part = (p, a, b) => clamp((p - a) / (b - a));
  const pct = v => ((v - 8) / 42 * 100).toFixed(2) + "%";
  const poly = pts => "polygon(" + pts.map(p => pct(p[0]) + " " + pct(p[1])).join(",") + ")";
  // The curve that opens the star in the middle, for the top left quarter.
  const N = 44, curve = Array.from({length:N + 1}, (_, i) => { const t = 1 - i / N, u = 1 - t, b = (a, c, d, e) => u * u * u * a + 3 * u * u * t * c + 3 * u * t * t * d + t * t * t * e; return [b(8, 38, 48, 50), b(50, 48, 38, 8)]; });
  const arc = (cx, cy, r, from, to, n = 14) => Array.from({length:n + 1}, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  function body(s){
    const m = 50 - 1.6 * s, r = Math.max(.01, 6 * s), cap = p => [Math.min(p[0], m), Math.min(p[1], m)];
    return poly([[8, 27], [27, 8], ...arc(50 - r, 8 + r, r, -90, 0).map(cap), ...curve.filter(p => p[1] >= 8 + r && p[0] >= 8 + r).map(cap), ...arc(8 + r, 50 - r, r, 90, 180).map(cap)]);
  }
  const tip = c => poly([...curve, ...curve.slice().reverse().map(p => { const d = (50 - Math.max(p[0], p[1])) * c; return [p[0] + d, p[1] + d]; })]);
  const el = (cls, parent) => { const e = document.createElement("i"); e.className = cls; parent.append(e); return e; };
  const SX = [-1, 1, 1, -1], SY = [-1, -1, 1, 1];
  return function(host){
    host.classList.add("nf-sheet"); host.setAttribute("aria-hidden", "true"); host.innerHTML = "";
    const cam = el("nf-cam", host), Q = SX.map(() => { const q = el("nf-q", cam), b = el("nf-body", q), bs = el("nf-shade", b), cast = el("nf-cast", b), t = el("nf-tip", q), ts = el("nf-shade", t), f = el("nf-flap", q), fr = el("nf-front", f), bk = el("nf-back", f); return {q, b, bs, cast, t, ts, f, fs:el("nf-shade", fr), ks:el("nf-shade", bk)}; });
    
    return {draw({fold = 1, lay = 0, crease = 1, tx = 0, ty = 0, lift = null, quarters = null}){
      if (quarters) crease = 0;
      const L = io(clamp(lay)), A = crease * Math.sin(Math.PI * part(fold, .02, .28)), B = crease * Math.sin(Math.PI * part(fold, .2, .46));
      cam.style.transform = "scale(" + (1 - .14 * L).toFixed(4) + ") rotateX(" + (56 * L + tx).toFixed(3) + "deg) rotateY(" + ty.toFixed(3) + "deg) rotateZ(" + (-38 * L).toFixed(3) + "deg)";
      Q.forEach((o, i) => {
        const k = quarters ? quarters[i] : 0, s = io(quarters ? part(k, .72, 1) : part(fold, .84, 1)), c = Math.cos(io(quarters ? part(k, .42, .85) : part(fold, .66, .9)) * Math.PI / 2);
        if (s !== o.s) { o.b.style.clipPath = body(s); o.s = s; }
        if (c !== o.c) { o.t.style.clipPath = tip(c); o.t.style.opacity = c < .004 ? 0 : 1; o.c = c; }
        o.q.style.transform = "rotateY(" + (SX[i] * -34 * A).toFixed(3) + "deg) rotateX(" + (SY[i] * 34 * B).toFixed(3) + "deg) rotateZ(" + i * 90 + "deg)";
        const shade = A * (SX[i] > 0 ? .34 : .06) + B * (SY[i] > 0 ? .34 : .06); o.bs.style.opacity = shade.toFixed(3); o.ts.style.opacity = Math.max(shade, (1 - c) * .82).toFixed(3);
        const f = io(quarters ? part(k, 0, .6) : part(fold, .4 + i * .035, .64 + i * .035)) * (1 - (lift ? lift[i] : 0)), up = Math.sin(Math.PI * f);
        o.f.style.transform = "translateZ(" + (f * .6).toFixed(2) + "px) rotate3d(1,-1,0," + (-180 * f).toFixed(3) + "deg)";
        o.fs.style.opacity = Math.min(.6, shade + up * .4).toFixed(3); o.ks.style.opacity = (up * .3).toFixed(3); o.cast.style.opacity = (f > .5 ? (.1 + up * .22) : 0).toFixed(3);
      });
    }};
  };
})();
