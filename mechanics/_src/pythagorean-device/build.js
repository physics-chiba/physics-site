/* スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider.css・19_slider_page.css を </head> の直前に、88_slider.js・88_slider_cfg.js を共通フッターの直前に入れる */
function addSlider(h) {
  const fs = require('fs'), path = require('path'), rd = n => fs.readFileSync(path.join(__dirname, 'src', n), 'utf8');
  const foot = rd('99_footer.html').trim().slice(0, 60), a = h.indexOf('</head>'), b = h.lastIndexOf(foot);
  if (a < 0 || b < a) throw new Error('スライダーの部品を入れる場所がない');
  return h.slice(0, a) + '<style>\n' + rd('19_slider.css') + rd('19_slider_page.css') + '</style>\n' + h.slice(a, b) + '<script>\n' + rd('88_slider.js') + rd('88_slider_cfg.js') + '</script>\n' + h.slice(b);
}
// pythagorean-device.html を src/ から 1 枚にまとめる：node build.js（出力は ../../pythagorean-device.html。別の場所に出すときは node build.js <出力ファイル>）
// 3D の部分を直したときは、先に npm i と npm run bundle（scene/scene3d.js → src/scene.bundle.js）。bundle 済みなので、ほかを直すだけなら npm は不要。
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'src');
const r=n=>fs.readFileSync(path.join(D,n),'utf8').split('\r\n').join('\n');
const sk='<div class="sk-page" role="status" aria-label="読みこみ中"></div>';
const poster=r('poster_mode1.b64.txt').trim();   // 静止画は文字で持つ（jpg のままだと、PC へ写すときに来歴の情報がついて中身が変わるため）
const JS=['10_core.js','30_physics.js','32_physics2.js','34_camera.js','36_study.js','38_hand.js','40_ebar.js','42_vec.js','45_graph.js','50_sim.js','52_modes.js','80_page.js','81_chapter2.js','82_chapter3.js','83_chapter4.js','84_sitenav.js','85_design.js','86_secpin.js'];
const js=JS.map(r).join('\n').split('/*__POSTER__*/').join(poster).split('/*__POSTER2__*/').join(fs.existsSync(path.join(D,'poster_mode2.b64.txt'))? r('poster_mode2.b64.txt').trim() : '');
const js2=js.split('/*__POSTER3__*/').join(fs.existsSync(path.join(D,'poster_mode1_pov.b64.txt'))? r('poster_mode1_pov.b64.txt').trim() : '').split('/*__POSTER4__*/').join(fs.existsSync(path.join(D,'poster_mode2_pov.b64.txt'))? r('poster_mode2_pov.b64.txt').trim() : '').split('/*__POSTER5__*/').join(fs.existsSync(path.join(D,'poster_mode3.b64.txt'))? r('poster_mode3.b64.txt').trim() : '');   // 小球の後ろから追う動画の静止画
const html=r('00_head.html')+'<style>'+r('katex.css')+'</style>\n<style>'+r('site.css')+r('15_page.css')+'</style>\n</head>\n<body id="top">\n'+
  '<header class="hero" id="hero"></header><nav class="tabs" id="tabs" aria-label="モードの切りかえ"></nav><div class="wrap" id="wrap">'+sk+'</div>\n'+
  '<script>'+r('katex.js')+'</script>\n<script>'+r('scene.bundle.js').split('</script').join('<\\/script')+'</script>\n<script>\n'+js2+'</script>\n'+r('99_footer.html')+'\n</body>\n</html>\n';
for(const t of ['physics-chiba.goatcounter.com','sg-glow']) if(!r('99_footer.html').includes(t)){ console.error('共通フッターがありません: '+t); process.exit(1); }
const out=process.argv[2]||path.join(__dirname,'..','..','pythagorean-device.html'); fs.writeFileSync(out,addSlider(html)); console.log(out,Buffer.byteLength(html));
