// What we build: the mission page shrinks into a sheet. Each word opens and folds one quarter; the fourth completes the logo.
(() => {
  const {calm, cl, part, io, mix, halves, unfold} = Site, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const sec = $(".build"), hold = sec.querySelector(".hold"), stage = $("#bstage"), slot = $("#bslot"), blank = $(".blank"), sheet = NodeFold($("#bsheet")), words = $$(".bw .fw").map(halves), says = $$(".bt .say");
  const step = i => .17 + i * .155, END = .8, DX = [-1, 1, 1, -1], DY = [-1, -1, 1, 1];
  let P = {}, p = 0;
  function measure(){
    const h = hold.getBoundingClientRect(), s = slot.getBoundingClientRect(), B = Math.round(s.width); stage.style.setProperty("--B", B + "px");
    P = {x:s.left - h.left, y:s.top - h.top, B, W:h.width, H:h.height, k:Math.max(h.width, h.height) * 1.14 / B};
  }
  function draw(){
    const g = io(part(p, .015, .14)), k = mix(P.k, 1, g), size = P.B * k, cx = mix(P.W / 2, P.x + P.B / 2, g), cy = mix(P.H / 2, P.y + P.B / 2, g);
    stage.style.transform = "translate3d(" + (cx - size / 2).toFixed(2) + "px," + (cy - size / 2).toFixed(2) + "px,0) scale(" + k.toFixed(5) + ")";
    blank.style.opacity = 1 - part(p, 0, .03);
    const q = DX.map((_, i) => part(p, step(i), step(i) + .12)), bow = q.map(v => Math.sin(Math.PI * v));
    sheet.draw({fold:0, quarters:q, tx:bow.reduce((a, v, i) => a - v * DY[i] * 9, 0), ty:bow.reduce((a, v, i) => a + v * DX[i] * 9, 0)});
    const all = io(part(p, END, END + .06));
    words.forEach((w, i) => {
      unfold(w, part(p, .1 + i * .012, .16 + i * .012) * .5 + part(p, step(i), step(i) + .08) * .5);
      const on = part(p, step(i), step(i) + .06), past = i < 3 ? part(p, step(i + 1), step(i + 1) + .06) : 0; w.el.style.opacity = mix(mix(mix(.3, 1, on), .4, past), 1, all).toFixed(3);
    });
    says.forEach((el, i) => { const a = i < 4 ? step(i) : END, b = i < 3 ? step(i + 1) : i === 3 ? END : 2, inn = part(p, a + .025, a + .06), out = part(p, b - .01, b + .02); el.style.opacity = (inn * (1 - out)).toFixed(3); el.style.transform = "translateY(" + ((1 - inn) * 16 - out * 16).toFixed(1) + "px)"; });
  }
  if (calm) { const still = () => { measure(); stage.style.transform = "translate(" + P.x + "px," + P.y + "px)"; sheet.draw({fold:1}); }; still(); addEventListener("resize", still); if (document.fonts) document.fonts.ready.then(still); return; }
  measure(); draw();
  ScrollTrigger.create({trigger:sec, start:"top top", end:() => "+=" + (sec.offsetHeight - hold.offsetHeight), onUpdate:s => { p = s.progress; sec.classList.toggle("on", p > 0); draw(); }, onRefresh:s => { measure(); p = s.progress; sec.classList.toggle("on", p > 0); draw(); }});
})();
