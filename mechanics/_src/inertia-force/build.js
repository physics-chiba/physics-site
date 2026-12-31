#!/usr/bin/env node
/* inertia-force.html のビルド（node build.js）
 * ソースが残っていなかったので、2026-12-30 に公開中の HTML を部品に切り分けた（公開版は空白を詰めた JS・CSS なので、10_style.min.css・30_app.min.js は詰めたまま。もっと古い読みやすいソースは old/ の zip）。
 * ORDER の順に、そのままつなぐだけ（つなぎ目の改行も部品の中に入っている）。出力は 1 つ上の分野フォルダ。
 * 共通フッター 99_footer.html は一字も変えない。 */
'use strict';
/* スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider.css・19_slider_page.css を </head> の直前に、88_slider.js・88_slider_cfg.js を共通フッターの直前に入れる */
function addSlider(h) {
  const fs = require('fs'), path = require('path'), rd = n => fs.readFileSync(path.join(__dirname, 'src', n), 'utf8');
  const foot = rd('99_footer.html').trim().slice(0, 60), a = h.indexOf('</head>'), b = h.lastIndexOf(foot);
  if (a < 0 || b < a) throw new Error('スライダーの部品を入れる場所がない');
  return h.slice(0, a) + '<style>\n' + rd('19_slider.css') + rd('19_slider_page.css') + '</style>\n' + h.slice(a, b) + '<script>\n' + rd('88_slider.js') + rd('88_slider_cfg.js') + '</script>\n' + h.slice(b);
}
const fs = require('fs'), path = require('path');
const ORDER = [
  'src/00_head.html',
  'vendor/katex.css.html',
  'src/09_open.html',
  'src/10_style.min.css',
  'src/19_close.html',
  'src/20_body.html',
  'vendor/katex.js.html',
  'src/28_open.html',
  'src/29_img.js',
  'src/30_app.min.js',
  'src/98_close.html',
  'src/99_footer.html',
];
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const html = ORDER.map(read).join('');
const out = path.join(__dirname, '..', '..', 'inertia-force.html');
fs.writeFileSync(out, addSlider(html));
console.log(out, Buffer.byteLength(html));
