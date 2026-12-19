// analysis_simple.html を組み立てる（部品をページの中に埋めこむ）
// 使い方：このフォルダで  node build.js
// src/analysis_simple.html の <!--@INLINE vendor/○○--> を、vendor/ のファイルの中身を入れた <script> にかえて、
// ../../analysis_simple.html（tankyuu/analysis_simple.html）に書き出す。
const fs = require('fs'), path = require('path');
const here = __dirname;
let html = fs.readFileSync(path.join(here, 'src', 'analysis_simple.html'), 'utf8');
let n = 0;
html = html.replace(/<!--@INLINE (vendor\/[\w.\-]+)-->/g, (m, f) => {
  let js = fs.readFileSync(path.join(here, f), 'utf8');
  if (/<\/script/i.test(js)) throw new Error(f + ' に </script が入っている');
  n++;
  return '<script>\n' + js + '\n</script>';
});
if (n !== 2) throw new Error('埋めこんだ部品が ' + n + ' 個（2 個のはず）');
if (/https?:\/\/cdn\./.test(html)) throw new Error('CDN の読みこみが残っている');
const out = path.join(here, '..', '..', 'analysis_simple.html');
fs.writeFileSync(out, html);
console.log('OK', out, html.length, 'chars');
