/* =========================================================================
   36_study.js：「それぞれの物理について勉強する」の表（コースの部分ごとに、同じサイトの力学のページへのリンク）
   名前とアドレスは physics-site の index.html の SITE に合わせてある（2026-12-23）。同じ mechanics/ の中なので相対アドレス。
   ========================================================================= */
var STUDY_PAGES = { basic:["basics-of-motion-on-plane.html","一次元と平面の運動"], drill:["slope-drills_kadai.html","斜面ドリル"], energy:["mechanical-energy.html","力学的エネルギーと非保存力の仕事の関係"], rigid:["rigid-body-dynamics.html","剛体と力のモーメント"], mom:["momentum-and-collision.html","運動量と力積、2物体の衝突と反発係数"], circ:["circular-motion.html","円運動"], shm:["simple-harmonic-motion.html","単振動"], quiz:["conservation-quiz-basic.html","保存則クイズ　基本編"] };
var STUDY_ROWS = {
  slope:["斜面",[["basic","#1-1","1-1 なめらかな面をすべる物体（水平面・斜面）"],["energy","#m1-3","1-3 直線の滑台（すべり下りる・のぼる）"],["energy","#m1-5","1-5 曲線の滑台"],["drill","",""]]],
  loopK:["ループコースター",[["energy","#m1-7","1-7 ジェットコースター"],["circ","#3-1","③-1 円筒面・ループを上る小球（物理）"],["circ","#3-3","③-3 高さのあるループコースター（物理）"]]],
  loopB:["ループコースター",[["circ","#3-1","③-1 円筒面・ループを上る小球"],["circ","#3-3","③-3 高さのあるループコースター"],["circ","#4-1","④-1 最高点まで昇る条件"],["energy","#m1-7","1-7 ジェットコースター"]]],
  jump:["斜方投射（ジャンプ）",[["basic","#3-3","3-3 斜方投射"],["energy","#m1-8","1-8 自由落下・斜方投射"],["basic","#3-5","3-5 かごにボールを蹴り入れよう！"]]],
  fric:["粗い面（摩擦）",[["energy","#m2-1","2-1 摩擦があるとき（水平面・斜面・ばね）"],["basic","#1-5","1-5 力を加えて動かす（摩擦あり・なし）"],["basic","#1-8","1-8 氷の上のカーリングゲーム"]]],
  springK:["ばね",[["energy","#m1-9","1-9 水平ばね"]]],
  springB:["ばね",[["energy","#m1-9","1-9 水平ばね"],["shm","#4-1","④-1 ばねで打ち出される小球"],["shm","#3-2","③-2 単振動のエネルギー"]]],
  pend:["振り子",[["energy","#m1-6","1-6 振り子"],["circ","#3-5","③-5 糸による円運動"],["shm","#2-6","②-6 単振り子"]]],
  coll:["小球の衝突",[["mom","#2-3-1","②-3-1 ニュートンのゆりかご"],["mom","#3-1","③-1 反発係数（床との衝突・2 物体）"],["mom","#4-1","④-1 2物体の衝突（様々な e）"],["quiz","",""]]],
  rod:["倒れる棒",[["rigid","#1-1","①-1 力のモーメント（回転させるはたらき）とは何か"],["rigid","#5-1","⑤-1 安定なつりあい・不安定なつりあい"]]] };
function studyHTML(keys){ return '<table class="study"><thead><tr><th>コースの部分</th><th>シミュレーション</th></tr></thead><tbody>'+keys.map(function(k){ var r=STUDY_ROWS[k]; return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1].map(function(x){ var p=STUDY_PAGES[x[0]]; return '<a href="'+p[0]+x[1]+'" target="_blank" rel="noopener">'+(x[2]||p[1])+(x[2]? '<small>'+p[1]+'</small>' : '')+'</a>'; }).join("")+'</td></tr>'; }).join("")+'</tbody></table>'; }
