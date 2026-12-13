// Renders blog art with the preinstalled Playwright Chromium:
//   nodefolds/img/blog/<slug>.webp     cover for the article page and cards (art only, 2400 x 1260)
//   nodefolds/img/blog/<slug>-og.jpg   share image (1200 x 630, art plus headline)
// Run: node design/blog/covers.mjs   Needs: playwright (preinstalled), sharp is not used; webp comes from Chromium.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = join(HERE, "..", "..", "nodefolds");
const OUT = join(SITE, "img", "blog");
mkdirSync(OUT, { recursive: true });
const posts = JSON.parse(readFileSync(join(HERE, "posts.json"), "utf8"));
const data = f => "data:image/" + (f.endsWith(".svg") ? "svg+xml" : "webp") + ";base64," + readFileSync(join(SITE, "img", f)).toString("base64");
const font = "data:font/woff2;base64," + readFileSync(join(SITE, "inter-var.woff2")).toString("base64");
const MARK = data("nodefolds-mark-white.svg");

const shot = (f, glow) => `<div class="glow" style="background:radial-gradient(closest-side,${glow},transparent 70%)"></div><div class="frame"><img src="${data(f)}"></div>`;
const ART = {
  fold: () => `<div class="glow" style="background:radial-gradient(closest-side,rgba(255,96,24,.55),transparent 70%)"></div><img class="bigmark" src="${MARK}">`,
  pc: () => shot("app-pc.webp", "rgba(110,168,255,.45)"),
  details: () => shot("app-details.webp", "rgba(255,110,40,.42)"),
  key: () => `<div class="glow" style="background:radial-gradient(closest-side,rgba(110,168,255,.42),transparent 70%)"></div>
    <div class="kcard"><div class="kh"><span>Providers</span><b>Saved on this device</b></div>
      <div class="krow"><div class="kdot" style="background:#7aa7ff"></div><div><div class="kt">OpenRouter</div><div class="kk">••••••••••••••••••••  7f3a</div></div><span class="kon">Connected</span></div>
      <div class="krow"><div class="kdot" style="background:#ff8a4c"></div><div><div class="kt">Groq</div><div class="kk">••••••••••••••••••••  b21c</div></div><span class="kon">Connected</span></div>
      <div class="krow"><div class="kdot" style="background:#5fe0a6"></div><div><div class="kt">Google Gemini</div><div class="kk">Add a key</div></div><span class="kadd">Add</span></div>
    </div>`
};

const page = (p, og) => `<!doctype html><html><head><style>
@font-face{font-family:Inter;src:url(${font}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0}html,body{width:1200px;height:630px;background:#000;overflow:hidden;font-family:Inter,sans-serif;color:#f5f5f4;-webkit-font-smoothing:antialiased}
.bg{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 0%,#121216,#000 70%)}
.grain{position:absolute;inset:0;opacity:.05;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.art{position:absolute;inset:0;display:grid;place-items:center}
.og .art{left:520px}
.glow{position:absolute;width:900px;height:900px;left:50%;top:58%;transform:translate(-50%,-50%);filter:blur(10px)}
.bigmark{position:relative;width:330px;filter:drop-shadow(0 30px 80px rgba(255,90,20,.45))}
.og .bigmark{width:280px}
.frame{position:absolute;left:50%;top:92px;transform:translateX(-50%);width:940px;padding:9px;border-radius:22px;background:linear-gradient(160deg,#2a2a30,#111114);box-shadow:0 0 0 1px rgba(255,255,255,.12),0 40px 100px rgba(0,0,0,.8)}
.frame img{display:block;width:100%;border-radius:14px}
.og .frame{left:40px;transform:none;top:110px;width:820px}
.kcard{position:relative;width:560px;padding:26px;border-radius:26px;background:rgba(20,20,24,.82);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 40px 100px rgba(0,0,0,.7)}
.og .kcard{width:520px;transform:scale(.92)}
.kh{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;font-size:15px;color:#8e8e8b}.kh b{font-weight:600;color:#7ee8a0;font-size:13px;letter-spacing:.06em;text-transform:uppercase}
.krow{display:flex;align-items:center;gap:16px;padding:16px 4px;border-top:1px solid rgba(255,255,255,.08)}
.kdot{width:38px;height:38px;border-radius:11px;opacity:.9}
.kt{font-size:19px;font-weight:600;letter-spacing:-.01em}.kk{margin-top:4px;font-size:15px;color:#8e8e8b;letter-spacing:.06em}
.kon{margin-left:auto;font-size:13px;font-weight:600;color:#7ee8a0;background:rgba(126,232,160,.12);padding:6px 11px;border-radius:999px}
.kadd{margin-left:auto;font-size:13px;font-weight:600;color:#000;background:#f5f5f4;padding:6px 14px;border-radius:999px}
.txt{position:absolute;left:64px;top:0;bottom:0;width:500px;display:flex;flex-direction:column;justify-content:center;z-index:2}
.cat{font-size:15px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#ff8a4c}
h1{margin-top:18px;font-size:52px;font-weight:600;letter-spacing:-.045em;line-height:1.04}
.by{position:absolute;left:64px;bottom:52px;display:flex;align-items:center;gap:10px;font-size:18px;font-weight:600;letter-spacing:-.01em;z-index:2}.by img{width:26px}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#000 34%,rgba(0,0,0,.7) 48%,transparent 66%);z-index:1}
</style></head><body class="${og ? "og" : ""}"><div class="bg"></div><div class="art">${ART[p.cover]()}</div><div class="grain"></div>
${og ? `<div class="fade"></div><div class="txt"><div class="cat">${p.category}</div><h1>${p.title}</h1></div><div class="by"><img src="${MARK}">Node Folds Blog</div>` : ""}
</body></html>`;

const browser = await chromium.launch();
for (const p of posts) {
  for (const og of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: og ? 1 : 2 });
    const pg = await ctx.newPage();
    await pg.setContent(page(p, og), { waitUntil: "load" });
    await pg.evaluate(() => document.fonts.ready);
    if (og) await pg.screenshot({ path: join(OUT, p.slug + "-og.jpg"), type: "jpeg", quality: 88 });
    else {
      const png = await pg.screenshot({ type: "png" });
      const webp = await pg.evaluate(async b64 => { const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode(); const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; c.getContext("2d").drawImage(img, 0, 0); return c.toDataURL("image/webp", .84).split(",")[1]; }, png.toString("base64"));
      writeFileSync(join(OUT, p.slug + ".webp"), Buffer.from(webp, "base64"));
    }
    await ctx.close();
  }
}
await browser.close();
console.log("Rendered " + posts.length * 2 + " images into nodefolds/img/blog");
