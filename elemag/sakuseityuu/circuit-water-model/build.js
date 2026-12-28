// build.js -- build.ps1 と同じ連結順で src/ を 1 枚の HTML にする（Node 版）
const fs=require('fs'),path=require('path');
const root=__dirname, src=path.join(root,'src'), out=path.join(root,'circuit-water-model-3d.html');
const R=p=>fs.readFileSync(path.join(src,p),'utf8').replace(/^﻿/,'');
const head=R('00_head.html'), style=R('vendor/katex.inlined.css')+'\n'+R('10_style.css');
const body=R('20_body.html'), footer=R('99_footer.html');
const files=['vendor/katex.min.js','vendor/auto-render.min.js','30_circuit.js','40_grid.js','44_shared.js','45_draw2d.js','50_draw3d.js','60_graph.js','70_ui.js','75_presets.js','80_quiz.js','85_design.js','95_mizu_img.js','90_boot.js'];
const js=files.map(f=>'/* ===== '+f+' ===== */\n'+R(f)+'\n;').join('\n');
const html=`<!DOCTYPE html>
<html lang="ja">
<head>
${head}
<style>
${style}
</style>
</head>
<body>
${body}
<script>
${js}
</script>
${footer}
</body>
</html>
`;
for(const m of ['physics-chiba.goatcounter.com','sg-glow','KaTeX_Main','renderMathInElement'])
  if(html.indexOf(m)<0) throw new Error('ビルド不良：'+m+' が見つかりません');
fs.writeFileSync(out,'﻿'+html,'utf8');
console.log('built:',out,Math.round(fs.statSync(out).size/1024)+' KB');
