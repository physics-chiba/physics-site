/* スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider.css・19_slider_page.css を </head> の直前に、88_slider.js・88_slider_cfg.js を共通フッターの直前に入れる */
function addSlider(h) {
  const fs = require('fs'), path = require('path'), rd = n => fs.readFileSync(path.join(__dirname, 'src', n), 'utf8');
  const foot = rd('99_footer.html').trim().slice(0, 60), a = h.indexOf('</head>'), b = h.lastIndexOf(foot);
  if (a < 0 || b < a) throw new Error('スライダーの部品を入れる場所がない');
  return h.slice(0, a) + '<style>\n' + rd('19_slider.css') + rd('19_slider_page.css') + '</style>\n' + h.slice(a, b) + '<script>\n' + rd('88_slider.js') + rd('88_slider_cfg.js') + '</script>\n' + h.slice(b);
}
// thermal-energy.html を src/ から 1 枚にまとめる（node build.js）
// KaTeX（katex.css・katex.js）と共通の見た目（site.css）は simple-harmonic-motion.html から取り出したもの。
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, 'src');
const r = (n) => fs.readFileSync(path.join(D, n), 'utf8');
const JS = ['10_core.js', '20_thermo.js', '49_m1t.js', '50_m1.js', '51_m13.js', '52_m1b.js', '53_m15.js', '60_m2.js', '62_m23.js', '80_page.js', '84_sitenav.js', '85_design.js', '86_secpin.js'];
const html =
  r('00_head.html') +
  '<style>' + r('katex.css') + '</style>\n' +
  '<style>' + r('site.css') + r('15_page.css') + '</style>\n' +
  '</head>\n<body id="top">\n' +
  '<header class="hero" id="hero"></header><nav class="tabs" id="tabs" aria-label="モードの切りかえ"></nav><div class="wrap" id="wrap"></div>\n' +
  '<script>' + r('katex.js') + '</script>\n' +
  '<script>\n' + JS.map(r).join('\n') + '</script>\n' +
  r('99_footer.html') + '\n</body>\n</html>\n';
/* 共通フッター（GoatCounter・スタートの発光）が無ければ止まる。
   sg-glow は site.css にもあるので、できあがりだけでなく 99_footer.html そのものも確かめる */
for (const t of ['physics-chiba.goatcounter.com', 'sg-glow']) {
  if (!html.includes(t) || !r('99_footer.html').includes(t)) { console.error('共通フッターがありません: ' + t); process.exit(1); }
}
/* Windows の git は、取り出すときに改行を CRLF に変えることがある。公開版と同じになるように LF にそろえる */
const outHtml = addSlider(html.split('\r\n').join('\n'));
/* 2027 年 1 月末までは、同じものを thermo/（本物）と mechanics/ の 2 か所に書き出す（thermo/CLAUDE.md） */
const OUTS = [
  path.join(__dirname, '..', '..', 'thermal-energy.html'),                   // thermo/thermal-energy.html
  path.join(__dirname, '..', '..', '..', 'mechanics', 'thermal-energy.html'), // mechanics/thermal-energy.html
];
for (const out of OUTS) {
  fs.writeFileSync(out, outHtml);
  console.log(out, Buffer.byteLength(outHtml));
}
