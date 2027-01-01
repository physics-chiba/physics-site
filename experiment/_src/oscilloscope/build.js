// oscilloscope.html のビルド：src/ をファイル名の順につないで 1 枚にする。
//   使い方： node build.js  →  ../../oscilloscope.html（公開用）
const fs = require('fs'), path = require('path');
const S = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8').split('\r\n').join('\n').replace(/\s*$/, '\n');
const files = fs.readdirSync(path.join(__dirname, 'src')).sort(), of = e => files.filter(f => f.endsWith(e)).map(S).join('\n');
const out = S('00_head.html').replace('</head>', () => '<style>\n' + of('.css') + '</style>\n</head>') + S('20_body.html')
  + '<script>\n' + of('.js') + '</script>\n' + S('99_footer.html') + '</body>\n</html>\n';
for (const t of ['physics-chiba.goatcounter.com', 'sg-glow']) if (!out.includes(t)) { console.error('共通フッターがありません:', t); process.exit(1); }
if (out.replace('「波形データと周波数スペクトル」', '').includes('周波数'))      /* 参考にしたページの題名だけは、もとのまま書く */
  { console.error('「周波数」が残っています（用語は「振動数」）'); process.exit(1); }
const f = path.join(__dirname, '..', '..', 'oscilloscope.html');
fs.writeFileSync(f, out);
console.log(f, (Buffer.byteLength(out) / 1024).toFixed(0) + ' KB');
