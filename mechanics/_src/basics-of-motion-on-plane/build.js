#!/usr/bin/env node
/* basics-of-motion-on-plane.html（一次元運動と平面運動のグラフ・シミュレーション）の単一 HTML ビルド
 * src/ の部品を決まった順に連結する。KaTeX は src/vendor/ に CSS（フォントは base64 埋め込み済み）と JS をそのまま持つ。
 * 共通フッター（src/99_footer.html）は </body> の直前にそのまま入れる（一字も変えない）。
 * 2026-12-13：それまで 1 枚の HTML を直接直していたので、目印（/* ===== 30_physics.js ===== *\/ など）で src/ に分けた。
 */
'use strict';
/* スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider.css・19_slider_page.css を </head> の直前に、88_slider.js・88_slider_cfg.js を共通フッターの直前に入れる */
function addSlider(h) {
  const fs = require('fs'), path = require('path'), rd = n => fs.readFileSync(path.join(__dirname, 'src', n), 'utf8');
  const foot = rd('99_footer.html').trim().slice(0, 60), a = h.indexOf('</head>'), b = h.lastIndexOf(foot);
  if (a < 0 || b < a) throw new Error('スライダーの部品を入れる場所がない');
  return h.slice(0, a) + '<style>\n' + rd('19_slider.css') + rd('19_slider_page.css') + '</style>\n' + h.slice(a, b) + '<script>\n' + rd('88_slider.js') + rd('88_slider_cfg.js') + '</script>\n' + h.slice(b);
}
const fs = require('fs');
const path = require('path');
const ROOT = __dirname, SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, '..', '..', 'basics-of-motion-on-plane.html');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const strip1 = t => t.replace(/\n$/, '');          /* 各ファイルの最後の改行を 1 つだけ外して、元の HTML と同じ並びにする */

const CSS = (process.env.CSS_LIST || '10_base.css,12_layout.css,13_design.css,16_hero.css,17_effects.css,18_map.css').split(',');
const JS = ['30_physics.js', '40_draw.js', '45_defs.js', '50_mode1.js', '55_mode1b.js', '60_mode2.js',
  '70_mode3.js', '75_mode4.js', '80_ui.js', '82_page.js', '84_sitenav.js', '85_design.js', '86_secpin.js', '90_boot.js'].concat(
  (process.env.JS_EXTRA || '').split(',').filter(Boolean));
const FOOTER = process.env.FOOTER || '99_footer.html';

function build() {
  const parts = [];
  parts.push('<!DOCTYPE html>\n<html lang="ja">\n<head>\n' + strip1(read('00_head.html')));
  parts.push('<style>\n' + strip1(read('vendor/katex.css')) + '\n</style>');
  CSS.forEach(f => parts.push('<style>\n' + strip1(read(f)) + '\n</style>'));
  parts.push('</head>\n<body>\n' + strip1(read('20_body.html')));
  parts.push('<script>' + strip1(read('vendor/katex.js')) + '\n</script>');
  parts.push('<script>\n' + JS.map(f => '/* ===== ' + f + ' ===== */\n' + strip1(read(f))).join('\n') + '\n</script>');
  parts.push(strip1(read(FOOTER)) + '\n</body>\n</html>\n');
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, addSlider(parts.join('\n')));
  console.log('built', OUT, fs.statSync(OUT).size, 'bytes');
}
build();
