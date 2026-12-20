// analysis_simple.html（統計分析ツール）を組み立てる
// 使い方：このフォルダで  node build.js
// src/ の部品と ../_common/（探究ページ共通の見た目・計算・図）と vendor/（SheetJS）を 1 枚にまとめて、../../analysis_simple.html に書き出す。
const fs = require('fs'), path = require('path');
const here = __dirname, rd = (p) => fs.readFileSync(path.join(here, p), 'utf8');
const footer = rd('../_common/99_footer.html');
if (!/公開用の共通フッター/.test(footer)) throw new Error('共通フッターが無い');
const xlsx = rd('vendor/xlsx.full.min.js');
if (/<\/script/i.test(xlsx)) throw new Error('vendor に </script が入っている');
const html = rd('src/00_head.html') +
  '<style>\n' + rd('../_common/tk.css') + '\n' + rd('src/10_page.css') + '\n</style>\n</head>\n<body>\n' +
  rd('src/20_body.html') +
  '\n<script>\n' + xlsx + '\n</script>\n<script>\n' + rd('../_common/tk_stats.js') + '\n' + rd('../_common/tk_ui.js') + '\n' + rd('../_common/tk_plot.js') + '\n' + rd('src/50_app.js') + '\n</script>\n' +
  footer + '\n</body>\n</html>\n';
if (/<script[^>]+src=["']https?:/i.test(html.replace(footer, ''))) throw new Error('外のファイルを読みこんでいる');
const out = path.join(here, '..', '..', 'analysis_simple.html');
fs.writeFileSync(out, html);
console.log('OK', out, html.length, 'chars');
