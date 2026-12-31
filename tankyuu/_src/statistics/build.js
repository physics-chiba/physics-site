/* スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider.css・19_slider_page.css を </head> の直前に、88_slider.js・88_slider_cfg.js を共通フッターの直前に入れる */
function addSlider(h) {
  const fs = require('fs'), path = require('path'), rd = n => fs.readFileSync(path.join(__dirname, 'src', n), 'utf8');
  const foot = fs.readFileSync(path.join(__dirname, '..', '_common', '99_footer.html'), 'utf8').trim().slice(0, 60), a = h.indexOf('</head>'), b = h.lastIndexOf(foot);
  if (a < 0 || b < a) throw new Error('スライダーの部品を入れる場所がない');
  return h.slice(0, a) + '<style>\n' + rd('19_slider.css') + rd('19_slider_page.css') + '</style>\n' + h.slice(a, b) + '<script>\n' + rd('88_slider.js') + rd('88_slider_cfg.js') + '</script>\n' + h.slice(b);
}
// statistics.html（データ分析を学ぼう）を組み立てる
// 使い方：このフォルダで  node build.js
// src/ の部品と ../_common/（探究ページ共通の見た目・計算・図）と parts/soccer.json（サッカーのデータ）を 1 枚にまとめて、../../statistics.html に書き出す。
const fs = require('fs'), path = require('path');
const here = __dirname, rd = (p) => fs.readFileSync(path.join(here, p), 'utf8');
const footer = rd('../_common/99_footer.html');
if (!/公開用の共通フッター/.test(footer)) throw new Error('共通フッターが無い');
const soccer = JSON.stringify(JSON.parse(rd('parts/soccer.json')));
let app = rd('src/50_app.js');
if (app.indexOf('__SOCCER__') < 0) throw new Error('__SOCCER__ の印が無い');
app = app.replace('__SOCCER__', soccer);
const html = rd('src/00_head.html') +
  '<style>\n' + rd('../_common/tk.css') + '\n' + rd('src/10_page.css') + '\n</style>\n</head>\n<body>\n' +
  rd('src/20_body.html') +
  '\n<script>\n' + rd('../_common/tk_stats.js') + '\n' + rd('../_common/tk_ui.js') + '\n' + rd('../_common/tk_plot.js') + '\n' + app + '\n</script>\n' +
  footer + '\n</body>\n</html>\n';
if (/<script[^>]+src=["']https?:/i.test(html.replace(footer, ''))) throw new Error('外のファイルを読みこんでいる');
if (!/class="navhome"/.test(html)) throw new Error('ホームボタンが無い');
const out = path.join(here, '..', '..', 'statistics.html');
fs.writeFileSync(out, addSlider(html));
console.log('OK', out, html.length, 'chars');
