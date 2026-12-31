/* スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider.css・19_slider_page.css を </head> の直前に、88_slider.js・88_slider_cfg.js を共通フッターの直前に入れる */
function addSlider(h) {
  const fs = require('fs'), path = require('path'), rd = n => fs.readFileSync(path.join(__dirname, 'src', n), 'utf8');
  const foot = rd('99_footer.html').trim().slice(0, 60), a = h.indexOf('</head>'), b = h.lastIndexOf(foot);
  if (a < 0 || b < a) throw new Error('スライダーの部品を入れる場所がない');
  return h.slice(0, a) + '<style>\n' + rd('19_slider.css') + rd('19_slider_page.css') + '</style>\n' + h.slice(a, b) + '<script>\n' + rd('88_slider.js') + rd('88_slider_cfg.js') + '</script>\n' + h.slice(b);
}
// build.js -- build.ps1 と同じ連結順で src/ を 1 枚の HTML にする（Node 版）
const fs=require('fs'),path=require('path');
const root=__dirname, src=path.join(root,'src'), out=path.join(root,'..','..','circuit-water-model-3d.html');   // 公開している elemag/circuit-water-model-3d.html に直接書き出す（2026-12-15 に _src へ移した）
const R=p=>fs.readFileSync(path.join(src,p),'utf8').replace(/^﻿/,'');
const head=R('00_head.html'), style=R('vendor/katex.inlined.css')+'\n'+R('10_style.css')+'\n'+R('12_design.css');
const heroCss=R('05_hero_css.html'), heroJs=R('97_hero_js.html');          // ヒーロー（見本から。</head> の直前・</body> の直前へ）
const body=R('19_hero.html')+R('20_body.html'), footer=R('99_footer.html');
const files=['vendor/katex.min.js','vendor/auto-render.min.js','30_circuit.js','40_grid.js','44_shared.js','45_draw2d.js','50_draw3d.js','60_graph.js','70_ui.js','75_presets.js','80_quiz.js','84_sitenav.js','85_design.js','95_mizu_img.js','90_boot.js'];
const js=files.map(f=>'/* ===== '+f+' ===== */\n'+R(f)+'\n;').join('\n');
const html=`<!DOCTYPE html>
<html lang="ja">
<head>
${head}
<style>
${style}
</style>
${heroCss}
</head>
<body>
${body}
<script>
${js}
</script>
${heroJs}
${footer}
</body>
</html>
`;
for(const m of ['physics-chiba.goatcounter.com','sg-glow','KaTeX_Main','renderMathInElement','id="hero-css"','id="hero-js"','id="hero"','buildSiteDrawer'])
  if(html.indexOf(m)<0) throw new Error('ビルド不良：'+m+' が見つかりません');
fs.writeFileSync(out,'﻿'+addSlider(html),'utf8');
console.log('built:',out,Math.round(fs.statSync(out).size/1024)+' KB');
