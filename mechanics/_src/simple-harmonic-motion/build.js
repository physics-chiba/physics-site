#!/usr/bin/env node
/* 単振動（simple-harmonic-motion.html）の単一 HTML ビルド
 * src/ の部品を決まった順に連結する。KaTeX は CSS / JS / フォント(woff2 を base64) をすべて埋め込み、完全オフライン。
 * 共通フッター（src/99_footer.html）は </body> の直前にそのまま入れる（一字も変えない）。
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

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, '..', '..', 'simple-harmonic-motion.html');
const VEN = path.join(ROOT, 'vendor');      /* 2026-12-30：公開版から取り出した KaTeX（フォント埋め込み済み） */

/* 2026-11-11：公開用のファイルだけ、自前の JS・CSS の説明書き（コメント）と空白を詰める（src/ はそのまま）。
   名前の付けかえ（mangle）はしない＝関数名・変数名はそのまま残り、テストやほかのファイルからの呼び出しも変わらない。
   node build.js --no-min で、詰めない版（読みやすい版）を出す。 */
const MIN = process.argv.indexOf('--no-min') === -1;
function minJs(code) { return MIN ? require('esbuild').transformSync(code, { loader: 'js', minifyWhitespace: true, minifySyntax: true, legalComments: 'none', charset: 'utf8' }).code : code; }
function minCss(code) { return MIN ? require('esbuild').transformSync(code, { loader: 'css', minify: true, legalComments: 'none', charset: 'utf8' }).code : code; }
function read(p) { return fs.readFileSync(p, 'utf8'); }

const CSS = ['10_style.css', '15_page.css', '16_shm.css'];
const JS = [
  '30_physics.js',
  '40_draw.js',
  '42_parts.js',
  '45_sim.js',
  '47_graph.js',
  '50_mode1.js',
  '52_mode2.js', '53_m2tunnel.js', '54_mode2s8.js', '56_mode3.js', '57_m3img.js', '58_mode4.js', '59_mode4b.js', '60_m4launch.js',
  '80_page.js',
  '84_sitenav.js',
  '85_design.js',
  '90_boot.js'
];

function build() {
  const katexCss = read(path.join(VEN, 'katex.css'));
  const katexJs = read(path.join(VEN, 'katex.js'));
  const css = CSS.map(f => '/* ===== ' + f + ' ===== */\n' + read(path.join(SRC, f))).join('\n');
  const js = JS.filter(f => fs.existsSync(path.join(SRC, f)))
    .map(f => '/* ===== ' + f + ' ===== */\n' + read(path.join(SRC, f))).join('\n');
  const html = '<!DOCTYPE html>\n<html lang="ja">\n<head>\n' + read(path.join(SRC, '00_head.html')) +
    '<style>' + katexCss + '</style>\n<style>\n' + minCss(css) + '\n</style>\n</head>\n<body id="top">\n' +
    read(path.join(SRC, '20_body.html')) +
    '<script>' + katexJs + '</script>\n<script>\n' + minJs(js) + '\n</script>\n' +
    read(path.join(SRC, '99_footer.html')) + '\n</body>\n</html>\n';
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, addSlider(html), 'utf8');
  console.log('出力: ' + OUT + ' (' + (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB)');
}
build();
