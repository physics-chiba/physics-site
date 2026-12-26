// 保存則クイズ 2 ページを src/ から 1 枚ずつにまとめる
//   node build.js            … 本番（mechanics/conservation-quiz-*.html に書き出す）
//   node build.js --check    … 書き出さず、公開中の HTML と一致するかだけ確かめる
//   node build.js --draft    … 下書き（全問。mechanics/Claude outputs/ に書き出す。リンクの確認用に名前は本番と同じ）
const fs=require('fs'),path=require('path');
const S=path.join(__dirname,'src'), M=path.join(__dirname,'..','..');
const r=(n)=>fs.readFileSync(path.join(S,n),'utf8').split('\r\n').join('\n');
const O=process.argv.includes('--draft')?path.join(M,'Claude outputs'):M;
const CSS=['10_style.css','14_hero.css','12_quiz.css'];
function build(k,out){
  const J=['30_engine.js',k+'/40_scenes.js',k+'/50_probs.js',k+'/52_probs2.js',...(k==='advanced'?['advanced/58_adv.js']:[]),k+'/60_info.js','84_sitenav.js','78_quiz.js','80_page.js','85_design.js','86_secpin.js'];
  const html='<!DOCTYPE html>\n<html lang="ja">\n<head>\n'+r(k+'/00_head.html')+'<style>'+r('katex.css')+'</style>\n<style>\n'+CSS.map(r).join('\n')+'</style>\n</head>\n<body id="top">\n'+
    r(k+'/05_config.html')+
    '<header class="hero" id="hero"></header><nav class="tabs" id="tabs" aria-label="章の切りかえ"></nav><div class="wrap" id="wrap"></div>\n'+
    '<script>'+r('katex.js')+'</script>\n<script>\n'+J.map(r).join('\n')+'</script>\n'+r('99_footer.html')+'\n</body>\n</html>\n';
  for(const t of ['physics-chiba.goatcounter.com','sg-glow']) if(!r('99_footer.html').includes(t)){ console.error('共通フッターがありません: '+t); process.exit(1); }
  if(process.argv.includes('--check')){ console.log(path.basename(out),fs.readFileSync(out,'utf8')===html?'一致':'★ちがう'); return; }
  fs.writeFileSync(out,html); console.log(out,Buffer.byteLength(html));
}
for(const k of ['basic','advanced']) build(k,path.join(O,'conservation-quiz-'+k+'.html'));
