/* スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider.css・19_slider_page.css を </head> の直前に、88_slider.js・88_slider_cfg.js を共通フッターの直前に入れる */
function addSlider(h) {
  const fs = require('fs'), path = require('path'), rd = n => fs.readFileSync(path.join(__dirname, 'src', n), 'utf8');
  const foot = rd('99_footer.html').trim().slice(0, 60), a = h.indexOf('</head>'), b = h.lastIndexOf(foot);
  if (a < 0 || b < a) throw new Error('スライダーの部品を入れる場所がない');
  return h.slice(0, a) + '<style>\n' + rd('19_slider.css') + rd('19_slider_page.css') + '</style>\n' + h.slice(a, b) + '<script>\n' + rd('88_slider.js') + rd('88_slider_cfg.js') + '</script>\n' + h.slice(b);
}
// fluid-force.html を src/ から 1 枚にまとめる（node build.js）
// KaTeX（katex.css・katex.js）と共通の見た目（site.css）は simple-harmonic-motion.html から取り出したもの。
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, 'src');
const r = (n) => fs.readFileSync(path.join(D, n), 'utf8');
const JS = ['10_core.js', '47_m09.js', '48_m10.js', '50_m1.js', '52_m14.js', '55_m12_3d.js', '60_m2.js', '65_m3.js', '70_illust.js', '80_page.js', '84_sitenav.js', '85_design.js'];
const html =
  r('00_head.html') +
  '<style>' + r('katex.css') + '</style>\n' +
  '<style>' + r('site.css') + r('15_page.css') + '</style>\n' +
  '</head>\n<body id="top">\n' +
  '<header class="hero" id="hero"></header><nav class="tabs" id="tabs" aria-label="モードの切りかえ"></nav><div class="wrap" id="wrap"></div>\n' +
  '<script>' + r('katex.js') + '</script>\n' +
  '<script>\n' + JS.map(r).join('\n') + '</script>\n' +
  r('99_footer.html') + '\n</body>\n</html>\n';
const out = path.join(__dirname, '..', '..', 'fluid-force.html');
fs.writeFileSync(out, addSlider(html));
console.log(out, Buffer.byteLength(html));
