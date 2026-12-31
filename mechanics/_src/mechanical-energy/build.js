#!/usr/bin/env node
/* mechanical-energy.html のビルド（第32回から）
 * src/ の部品をこの順につないで dist/mechanical-energy.html を作る。
 * KaTeX（CSS はフォントを base64 で埋めこみ済み・JS）は 05_katex.css・25_katex.js にそのまま入っている（完全オフライン）。
 * つなぎ目の文字列（</style><style> など）はここに書く。src を足すときは CSS・JS の並びに名前を足す。 */
'use strict';
/* スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider.css・19_slider_page.css を </head> の直前に、88_slider.js・88_slider_cfg.js を共通フッターの直前に入れる */
function addSlider(h) {
  const fs = require('fs'), path = require('path'), rd = n => fs.readFileSync(path.join(__dirname, 'src', n), 'utf8');
  const foot = rd('99_footer.html').trim().slice(0, 60), a = h.indexOf('</head>'), b = h.lastIndexOf(foot);
  if (a < 0 || b < a) throw new Error('スライダーの部品を入れる場所がない');
  return h.slice(0, a) + '<style>\n' + rd('19_slider.css') + rd('19_slider_page.css') + '</style>\n' + h.slice(a, b) + '<script>\n' + rd('88_slider.js') + rd('88_slider_cfg.js') + '</script>\n' + h.slice(b);
}
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, 'src'), OUT = path.join(__dirname, '..', '..', 'mechanical-energy.html');
const rd = (n) => fs.readFileSync(path.join(SRC, n), 'utf8');
const has = (n) => fs.existsSync(path.join(SRC, n));
const CSS = ['10_style.css', '12_layout.css', '13_design.css', '16_hero.css', '17_effects.css', '18_map.css'].filter(has);
const JS = ['30_physics.js', '40_draw.js', '45_defs.js', '47_step.js', '50_mode1.js', '60_mode2.js', '70_mode3.js',
  '80_ui.js', '82_page.js', '84_sitenav.js', '85_design.js', '86_secpin.js', '90_boot.js'].filter(has);
let html = rd('00_head.html') + rd('05_katex.css');
CSS.forEach(n => { html += '</style>\n<style>\n' + rd(n); });
html += '</style>\n</head>\n' + rd('20_body.html') + '<script>' + rd('25_katex.js') + '</script>\n<script>\n';
JS.forEach(n => { html += rd(n); });
html += '</script>\n' + rd('99_footer.html');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, addSlider(html));
console.log('built', OUT, Buffer.byteLength(html), 'bytes');
