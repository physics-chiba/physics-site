// 説明図の SVG を PNG にする： node svg2png.js   → experiment/Claude outputs/guide/img/
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, '..', '..', '..', 'Claude outputs', 'guide', 'img');
const NAMES = { 'radius.svg': 'c_radius_diag.png', 'legend.svg': 'c_legend.png' };   // make_guide.js が読む名前
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ deviceScaleFactor: 2 }); const p = await ctx.newPage();
  fs.mkdirSync(OUT, { recursive: true });
  for (const n of Object.keys(NAMES)) {
    const svg = fs.readFileSync(path.join(__dirname, n), 'utf8'); const m = svg.match(/width="(\d+)" height="(\d+)"/);
    await p.setViewportSize({ width: +m[1], height: +m[2] });
    await p.setContent('<html><body style="margin:0">' + svg + '</body></html>');
    await p.screenshot({ path: path.join(OUT, NAMES[n]), clip: { x: 0, y: 0, width: +m[1], height: +m[2] } });
  }
  await b.close();
})();
