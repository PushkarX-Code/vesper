// Render an icon page to the export set.
// Usage: node render.js <icon.html> <OutName> [outDir]
// The page reads its mode from the hash: "" full square tile, "round" rounded tile, "mark" glyph only on transparent.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [src, name = 'Icon', out = '.'] = process.argv.slice(2);
if (!src) { console.log('node render.js <icon.html> <OutName> [outDir]'); process.exit(1); }
(async () => {
  fs.mkdirSync(path.join(out, 'sizes'), { recursive: true });
  const b = await chromium.launch();
  const modes = [['', `${name}-icon-1024.png`], ['round', `${name}-icon-rounded-1024.png`], ['mark', `${name}-mark-1024.png`]];
  for (const [mode, file] of modes) {
    const p = await (await b.newContext({ viewport: { width: 1024, height: 1024 } })).newPage();
    await p.goto('file://' + path.resolve(src) + (mode ? '#' + mode : ''));
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(out, file), omitBackground: true });
    await p.close();
  }
  // smaller sizes from the square master, rendered sharp by the browser
  for (const s of [512, 256, 192, 180, 167, 152, 120, 64, 32]) {
    const p = await (await b.newContext({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: s / 1024 })).newPage();
    await p.goto('file://' + path.resolve(src));
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(out, 'sizes', `${name}-icon-${s}.png`) });
    await p.close();
  }
  await b.close();
  console.log('done', out);
})();
