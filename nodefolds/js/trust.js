// Trust: the statement unfolds with the scroll. Then three words on paper that do what they say.
(() => {
  const {calm, part, io, mix, halves, unfold} = Site, $ = s => document.querySelector(s), px = v => v.toFixed(2);
  const dim = (el, v) => { el.style.backgroundColor = "rgb(" + [242, 241, 238].map(c => Math.round(c * (1 - v))).join(",") + ")"; };
  const act = n => $("[data-act=" + n + "]");

  // Private: its own sheet folds up over it. Point at it or tap it and it shuts completely.
  const cover = act("private").querySelector(".cover"), note = cover.firstElementChild, pv = {k:0, shut:0};
  const drawPrivate = () => { const a = mix(mix(24, 116, io(pv.k)), 180, pv.shut), up = Math.sin(a * Math.PI / 180); cover.style.transform = "rotateX(" + px(a) + "deg)"; dim(cover, a < 90 ? up * .5 : .04 + up * .22); note.style.opacity = part(a, 150, 178); };

  // Yours: the sheet takes the visitor's name. Nothing is stored or sent.
  const own = $("#own"), size = own.previousElementSibling, sheet = own.parentElement;
  const fit = () => { size.textContent = own.value || "Yours"; sheet.style.fontSize = ""; const room = sheet.parentElement.clientWidth, w = (size.style.width = "max-content", size.offsetWidth), base = parseFloat(getComputedStyle(sheet).fontSize); if (w > room) sheet.style.fontSize = (base * room / w * .99).toFixed(1) + "px"; size.style.width = ""; };
  own.addEventListener("input", fit); own.addEventListener("keydown", e => { if (e.key === "Enter") own.blur(); });
  const drawYours = k => { const v = io(k); sheet.style.transform = v > .999 ? "none" : "perspective(2400px) rotateX(" + px(-84 * (1 - v)) + "deg)"; };

  // Simple: the fine print between its two halves pleats shut until they meet.
  const strip = act("simple").querySelector(".strip"), L = strip.querySelector(".l"), R = strip.querySelector(".r"), mids = [...strip.querySelectorAll(".mid")]; let wl = 0, wm = 0, sk = 0;
  const measure = () => { wl = L.offsetWidth; wm = (strip.clientWidth - wl - R.offsetWidth) / 4; mids.forEach((m, i) => { m.style.width = wm + .6 + "px"; m.firstElementChild.style.width = wm * 4 - 16 + "px"; m.firstElementChild.style.left = 8 - i * wm + "px"; }); };
  const drawSimple = k => { sk = k; const v = io(k), t = v * Math.PI / 2, c = Math.cos(t), s = Math.sin(t), d = v * 90;
    mids.forEach((m, i) => { m.style.transform = "translate3d(" + px(wl + i * wm * c) + "px,0," + px(i % 2 ? -wm * s : 0) + "px) rotateY(" + px(i % 2 ? -d : d) + "deg)"; dim(m, s * (i % 2 ? .12 : .42)); m.style.visibility = v > .995 ? "hidden" : ""; });
    R.style.transform = "translateX(" + px(wl + 4 * wm * c - (v > .995 ? .5 : 0)) + "px)"; };

  const lay = () => { fit(); measure(); drawSimple(calm ? 1 : sk); };
  if (calm) pv.k = 1;
  lay(); drawPrivate(); addEventListener("resize", lay); if (document.fonts) document.fonts.ready.then(lay);

  const shut = v => { if (calm) { pv.shut = v; drawPrivate(); } else gsap.to(pv, {shut:v, duration:v ? .75 : 1.1, ease:"power2.inOut", overwrite:true, onUpdate:drawPrivate}); };
  const ps = act("private").querySelector(".sheet"); let open = true;
  ps.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") shut(1); });
  ps.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") shut(0); });
  ps.addEventListener("click", e => { if (e.pointerType === "mouse") return; open = !open; shut(open ? 0 : 1); });
  if (calm) return;

  const sec = $(".trust"), hold = sec.querySelector(".hold"), words = sec.querySelectorAll(".fw"), w = [...words].map(halves), say = sec.querySelector(".say"), at = [.16, .2, .36, .4, .44, .66];
  const set = s => { const p = s.progress; w.forEach((x, i) => unfold(x, part(p, at[i], at[i] + .2))); const v = part(p, .82, .92); say.style.opacity = v; say.style.transform = "translateY(" + ((1 - v) * 18).toFixed(1) + "px)"; };
  ScrollTrigger.create({trigger:sec, start:"top 75%", end:() => "+=" + (innerHeight * .75 + (sec.offsetHeight - hold.offsetHeight) * .8), onUpdate:set, onRefresh:set});
  const scrub = (el, start, end, fn) => ScrollTrigger.create({trigger:el, start, end, onUpdate:s => fn(s.progress), onRefresh:s => fn(s.progress)});
  scrub(ps, "top 80%", "center 46%", p => { pv.k = p; drawPrivate(); });
  scrub(sheet.parentElement, "top 88%", "top 34%", drawYours);
  scrub(strip, "top 74%", "center 42%", drawSimple);
})();
