/* スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider.css・19_slider_page.css を </head> の直前に、88_slider.js・88_slider_cfg.js を共通フッターの直前に入れる */
function addSlider(h) {
  const fs = require('fs'), path = require('path'), rd = n => fs.readFileSync(path.join(__dirname, 'src', n), 'utf8');
  const foot = rd('99_footer.html').trim().slice(0, 60), a = h.indexOf('</head>'), b = h.lastIndexOf(foot);
  if (a < 0 || b < a) throw new Error('スライダーの部品を入れる場所がない');
  return h.slice(0, a) + '<style>\n' + rd('19_slider.css') + rd('19_slider_page.css') + '</style>\n' + h.slice(a, b) + '<script>\n' + rd('88_slider.js') + rd('88_slider_cfg.js') + '</script>\n' + h.slice(b);
}
// thermo-dynamics.html を src/ から 1 枚にまとめる（node build.js）
// KaTeX（katex.css・katex.js）と共通の見た目（site.css・15_page.css）、10_core.js・20_thermo.js・84_sitenav.js・99_footer.html は
// 兄弟ページ thermal-energy.html のソースから取ったもの。
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, 'src');
const r = (n) => fs.readFileSync(path.join(D, n), 'utf8');
const JS = ['10_core.js', '20_thermo.js', '30_gas.js', '50_m1.js', '51_m11.js', '60_m2.js', '70_m3.js', '75_m4.js', '77_m5.js', '78_m6.js','79_m2b.js', '80_page.js', '84_sitenav.js', '85_design.js', '86_secpin.js'];
const html =
  r('00_head.html') +
  '<style>' + r('katex.css') + '</style>\n' +
  '<style>' + r('site.css') + r('15_page.css') + r('16_td.css') + '</style>\n' +
  '</head>\n<body id="top">\n' +
  /* 第9回：スケルトン画面。読みこみ中は骨組み（灰色の形）を先に出す。JS が中身を入れると、そのまま置きかわる */
  '<header class="hero" id="hero"><div class="sk-hero" aria-hidden="true"><div class="sk sk-crumb"></div><div class="sk sk-t1"></div><div class="sk sk-t2"></div><div class="sk sk-lead"></div><div class="sk sk-lead s2"></div><div class="sk sk-stage"></div></div></header>' +
  '<nav class="tabs" id="tabs" aria-label="章の切りかえ"><div class="sk-tabs" aria-hidden="true"><span class="sk"></span><span class="sk"></span><span class="sk"></span><span class="sk"></span><span class="sk"></span><span class="sk"></span></div></nav>' +
  '<div class="wrap" id="wrap"><div class="sk-page" role="status" aria-label="読みこみ中"><div class="sk-mh"><span class="sk sk-num"></span><span class="sk sk-ttl"></span></div><div class="sk sk-pills"></div>' +
  '<div class="sk-sec"><div class="sk-l"><div class="sk sk-h"></div><div class="sk sk-line"></div><div class="sk sk-line s2"></div><div class="sk sk-ctrl"></div><div class="sk sk-canvas"></div></div>' +
  '<div class="sk-r"><div class="sk sk-card"></div><div class="sk sk-card s2"></div></div></div></div></div>\n' +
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
  path.join(__dirname, '..', '..', 'thermo-dynamics.html'),                   // thermo/thermo-dynamics.html
  path.join(__dirname, '..', '..', '..', 'mechanics', 'thermo-dynamics.html'), // mechanics/thermo-dynamics.html
];
for (const out of OUTS) {
  fs.writeFileSync(out, outHtml);
  console.log(out, Buffer.byteLength(outHtml));
}
