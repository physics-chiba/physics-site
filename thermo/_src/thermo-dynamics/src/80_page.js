/* =========================================================================
   ページの骨組み：ヒーロー・タブ列・章の扉・節のカード・目次・アドレス（#1-2）
   骨組みは兄弟ページ thermal-energy.html の 80_page.js と同じ
   ========================================================================= */
var MODES = [
  {id:"mode1", name:"気体の法則", en:"Gas Laws",
   lead:"気体の状態は、物質量 "+tex("n")+"・圧力 "+tex("p")+"・体積 "+tex("V")+"・温度 "+tex("T")+" の 4 つの量で表せる。これらの間には、ボイルの法則・シャルルの法則、まとめると<b>理想気体の状態方程式</b> "+tex("pV=nRT")+" が成り立つ。",
   secs:["s11","s12","s13","s14","s15"]},
  {id:"mode2", name:"気体分子運動論と内部エネルギー", en:"Kinetic Theory and Internal Energy",
   lead:"気体の圧力は、たくさんの分子が壁に衝突して与える力積から生まれる。分子の運動から圧力を求めると、<b>温度は分子の平均の運動エネルギー</b>を表していることが分かる。",
   secs:["s21","s22","s23","s24","s25","s26"]},
  {id:"mode3", name:"状態変化と p-V 図", en:"Changes of State and p-V Diagrams",
   lead:"気体の内部エネルギーは、熱と仕事で変わる（"+tex("\\Delta U=Q+"+WD)+"）。気体がした仕事は p-V 図の面積で表せる。4 つの変化とモル比熱を、p-V 図とエネルギーの観点で理解しよう。<br>※ この章からは、気体がした仕事を "+tex(WS)+"（＝外力がされた仕事）、気体がされた仕事を "+tex(WD)+"（＝外力がした仕事）と表す。教科書の表し方と違うので注意。",
   secs:["s31","s32","s3c","s33"]},
  {id:"mode4", name:"熱サイクルと熱機関", en:"Heat Cycles and Heat Engines",
   lead:"状態を変化させて元に戻すことをくり返すと、熱を仕事に変え続けられる（<b>熱機関</b>）。p-V 図で囲まれた面積が、1 サイクルで取り出せる仕事になる。",
   secs:["s41","s43"]},
  {id:"mode5", name:"入試物理", en:"Entrance Exam Problems",
   lead:"大学入試の問題を、動かして確かめる。ばね付きのピストン、水がもれていくピストン、熱気球、浮沈子。どれも、ここまでの <b>状態方程式・力のつり合い・熱力学第一法則・p-V 図</b> で読み解ける。浮力については、水中は「流体の力」の <a href='../mechanics/fluid-force.html#1-6'>1-6</a>、空気中は <a href='../mechanics/fluid-force.html#2-2'>2-2</a> を参考にしよう。",
   secs:["s51","s52","s53","s54"]},
  {id:"mode6", name:"大学の内容", en:"Beyond High School",
   lead:"高校の範囲の少し先へ。洗濯物が乾くわけを<b>ボルツマン分布</b>で考える。小さな温度差で回る<b>スターリングエンジン</b>。2 つの温度の間ではたらく熱機関の中で熱効率が最も大きい<b>カルノーサイクル</b>。ガソリンエンジンを理想化した<b>オットーサイクル</b>。",
   secs:["s6w","s4s","s61","s63"]}
];
/* 第9回：④-1 の右の解説（選んでいるサイクル）と、4 つのサイクルの比較 */
var CYCDESC={
  rect:'<p class="qt">長方形のサイクル（定積＋定圧）</p><p>① 定積加圧（A→B）：ピストンを固定し、おもりを乗せたまま高温の物体から熱を受け取って、圧力を上げる。</p><p>② 定圧膨張（B→C）：固定をはずすと、おもりとつり合う圧力のまま膨張し、外に仕事をする。</p><p>③ 定積減圧（C→D）：固定して、おもりをおろし、熱を放出して圧力を下げる。</p><p>④ 定圧圧縮（D→A）：固定をはずし、熱を放出しながら圧縮されて A に戻る。</p><p>熱を受け取るのは ①・②、放出するのは ③・④。</p>',
  tri:'<p class="qt">定積＋定圧＋等温のサイクル</p><p>① 定積加圧（A→B）：ピストンを固定して加熱し、圧力を 2 倍にする（温度も 2 倍）。</p><p>② 等温膨張（B→C）：恒温槽に入れ、手でゆっくり引いて体積を 2 倍にする。温度が変わらないので、受け取った熱はすべて外にする仕事になる。</p><p>③ 定圧圧縮（C→A）：圧力一定のまま熱を放出し、圧縮されて A に戻る。</p><p>熱を受け取るのは ①・②、放出するのは ③。</p>',
  stir:'<p class="qt">スターリングサイクル（等温＋定積）</p><p>① 等温膨張（A→B）：高温（500 K）の恒温槽で、熱を受け取って膨張し、仕事をする。</p><p>② 定積減圧（B→C）：固定して、300 K まで熱を放出する。</p><p>③ 等温圧縮（C→D）：低温（300 K）の恒温槽で圧縮され、熱を放出する。</p><p>④ 定積加圧（D→A）：固定して、500 K まで熱を受け取る。</p><p>② で放出した熱を蓄えておき、④ で使い戻す（<b>再生器</b>）と、外から受け取る熱は ① だけになり、熱効率はカルノーサイクルと同じになる。</p>',
  carnot:'<p class="qt">カルノーサイクル（等温＋断熱）</p><p>① 等温膨張（A→B）：高温（500 K）の恒温槽から熱を受け取る。</p><p>② 断熱膨張（B→C）：断熱材で囲み、膨張して温度が 300 K まで下がる。</p><p>③ 等温圧縮（C→D）：低温（300 K）の恒温槽へ熱を放出する。</p><p>④ 断熱圧縮（D→A）：断熱材で囲み、圧縮して 500 K に戻る。</p><p>同じ高温・低温のあいだで働く熱機関の中で、熱効率がいちばん大きい（'+tex("e=1-\\dfrac{T_\\mathrm{L}}{T_\\mathrm{H}}")+'）。詳しくは <a href="#6-3">⑥-3</a>。</p>'
};
var CYCCMP='<div class="qcard cyccmp"><p class="qt">4 つのサイクルの比較（単原子分子 1 mol）</p><p class="cmpnote">あくまで上に示した状態変化の場合の値。各サイクルの正確な値は、そのサイクルの p, V, T 次第で変わる。</p><table class="nstab"><tr><td>サイクル</td><td>熱を受け取る変化</td><td>'+tex("Q_\\mathrm{in}")+'〔J〕</td><td>'+tex(WS)+'〔J〕</td><td>熱効率 '+tex("e")+'</td><td>温度</td></tr>'+
  '<tr><td>定積＋定圧（長方形）</td><td>①・②</td><td>13000</td><td>2000</td><td>0.154</td><td>241〜963 K</td></tr>'+
  '<tr><td>定積＋定圧＋等温</td><td>①・②</td><td>5773</td><td>773</td><td>0.134</td><td>241〜481 K</td></tr>'+
  '<tr><td>スターリング（等温＋定積）</td><td>①・④</td><td>5373</td><td>1152</td><td>0.214</td><td>300〜500 K</td></tr>'+
  '<tr><td>カルノー（等温＋断熱）</td><td>①</td><td>2880</td><td>1152</td><td><b>0.400</b></td><td>300〜500 K</td></tr></table>'+
  '<p>・どのサイクルも、1 周で '+tex("\\Delta U=0")+'、'+tex(WS+"=Q_\\mathrm{in}-Q_\\mathrm{out}")+'（p-V 図で囲まれた面積）で、'+tex("e<1")+'。</p>'+
  '<p>・スターリングとカルノーは、同じ 500 K と 300 K のあいだで働き、した仕事 '+tex(WS)+' も同じ。スターリングは定積の ④ でも熱を受け取るので '+tex("Q_\\mathrm{in}")+' が大きく、熱効率は小さい（再生器を使えばカルノーと同じ 0.400）。</p>'+
  '<p>・長方形と定積＋定圧＋等温は、最高温度・最低温度が違うので、そのままは比べられない。たとえば長方形と同じ 963 K と 241 K のあいだのカルノーサイクルなら '+tex("e=1-\\dfrac{241}{963}\\fallingdotseq 0.75")+'。</p>'+
  '<p>・同じ温度のあいだで働く熱機関の熱効率の上限は、カルノーサイクルの熱効率 '+tex("1-\\dfrac{T_\\mathrm{L}}{T_\\mathrm{H}}")+'。</p></div>';
var DEFS = {
  s11:{num:1, mode:0, title:"気体の <i>n</i>, <i>p</i>, <i>V</i>, <i>T</i> と状態方程式", short:"n, p, V, T と状態方程式", sim:S11, noplay:true,
    desc:'シリンダーに閉じ込めた気体の状態は、物質量 '+tex("n")+'・圧力 '+tex("p")+'・体積 '+tex("V")+'・温度 '+tex("T")+' で表せる。<span class="todo">ポンプを押して分子を入れ、① 準備を選んでから ② 加熱・冷却をしてみよう。</span><br>注目点：どんな操作をしても、'+tex("pV")+' と '+tex("nRT")+' はいつも等しい（右の列）。',
    /* 第40回：「n, p, V, T とは何か」「準備（ピストン固定や容器）の意味」はたたんで上に。状態方程式のカードは p・V・T・n のパネルと同じ高さに（S11.alignEq） */
    right:function(){ return '<details class="qcard qdet"><summary class="qt">'+tex("n,\\ p,\\ V,\\ T")+' とは何か<span class="qdh">（クリックで開く）</span></summary><table class="nstab">'+
      '<tr><td>物質量 '+tex("n")+'〔mol〕</td><td>分子の数の目安。'+tex("6.02\\times10^{23}")+' 個で 1 mol（アボガドロ定数 '+tex("N_\\mathrm{A}")+'）。分子の数は '+tex("N=nN_\\mathrm{A}")+'</td></tr>'+
      '<tr><td>圧力 '+tex("p")+'〔Pa〕</td><td>気体が面を押す、単位面積あたりの力。分子が壁に次々に衝突して生まれる（→ <a href="#2-1-2">②-1-2</a>）。'+tex("1\\,\\mathrm{Pa}=1\\,\\mathrm{N/m^2}")+'</td></tr>'+
      '<tr><td>体積 '+tex("V")+'〔m³〕</td><td>気体が占める空間の大きさ。気体は容器いっぱいに広がる</td></tr>'+
      '<tr><td>温度 '+tex("T")+'〔K〕</td><td>絶対温度。分子の熱運動の激しさを表す（→ <a href="#2-2">②-2</a>）。'+tex("T=t+273")+'</td></tr></table></details>'+
      '<details class="qcard qdet"><summary class="qt">準備（ピストン固定や容器）の意味<span class="qdh">（クリックで開く）</span></summary><table class="nstab">'+
      '<tr><td>ピストン 固定</td><td>体積が変わらない</td></tr><tr><td>ピストン 自由</td><td>気体の圧力が大気圧と同じになる位置で止まる（圧力が変わらない）</td></tr>'+
      '<tr><td>断熱材</td><td>外との熱の出入りがない（ヒーターの熱だけが出入りする）</td></tr><tr><td>恒温槽</td><td>温度が一定に保たれる</td></tr></table></details>'+
      '<div class="qcard eqc11"><p class="qt">理想気体の状態方程式</p><div class="qeq">'+tex("pV=nRT",true)+'</div><p>'+tex("R=8.31\\,\\mathrm{J/(mol\\cdot K)}")+'：気体定数</p>'+
      '<p>いまの値を入れると</p><div class="eqlive"></div><p>どんな操作をしても、両辺はいつも等しい。</p></div>'; }},
  s12:{num:2, mode:0, title:"ピストンの力のつり合い", short:"力のつり合い", sim:S12, noplay:true, resetInRow:true,
    desc:'質量 '+tex("m")+' のピストンが、力がつり合って止まっている。変化は全て等温変化とする。<span class="todo">シリンダーの向きを切り替えて、ピストンにはたらく力を見よう。</span><br>注目点：向きによって、気体の圧力 '+tex("p")+' は大気圧 '+tex("p_0")+' より大きくなったり小さくなったりする。',
    opts: H_seg("dir","シリンダーの向き",[["h","水平"],["u","鉛直上向き"],["uw","鉛直上向き（おもりあり）"],["d","鉛直下向き"]],"h")+
      '<span class="fchks"><span class="fcl">ピストンへの</span>'+H_chk("fgas","中の気体からの力を表示",false)+H_chk("fatm","大気からの力を表示",false)+H_chk("fgrav","重力などを表示",false)+'</span>',
    right:function(){
      return '<div class="qcard"><p class="qt">向きごとのつり合いの式</p>'+
      '<p>ピストンの質量 '+tex("m")+'、断面積 '+tex("S")+'、おもりの質量 '+tex("M")+'、大気圧 '+tex("p_0")+'、気体の圧力 '+tex("p")+'。</p>'+
      '<table class="nstab eqtab">'+
      '<tr data-dir="h"><td>水平</td><td>'+tex("pS=p_0S")+'<br>'+tex("\\therefore\\ p=p_0")+'</td></tr>'+
      '<tr data-dir="u"><td>鉛直上向き</td><td>'+tex("pS=p_0S+mg")+'<br>'+tex("\\therefore\\ p=p_0+\\dfrac{mg}{S}")+'</td></tr>'+
      '<tr data-dir="uw"><td>鉛直上向き<br>（おもりあり）</td><td>'+tex("pS=p_0S+mg+Mg")+'<br>'+tex("\\therefore\\ p=p_0+\\dfrac{(m+M)g}{S}")+'</td></tr>'+
      '<tr data-dir="d"><td>鉛直下向き</td><td>'+tex("pS+mg=p_0S")+'<br>'+tex("\\therefore\\ p=p_0-\\dfrac{mg}{S}")+'</td></tr></table>'+
      '<p>問題によっては、ピストンの質量を無視することもある（そのときは '+tex("m=0")+' として考える）。</p></div>'; }},
  s13:{num:3, mode:0, title:"ボイルの法則", short:"ボイルの法則", sim:S13, noplay:true,
    desc:'温度を一定に保ったまま、ピストンをゆっくり動かして気体の体積を変える。<span class="todo">② 操作の「押す（圧縮）」か「引く（膨張）」を押し、p-V 図に打たれていく点と、ピストンに分子が当たる回数を見よう。</span><br>注目点：体積が半分になると、1 秒あたりにピストンに当たる回数は 2 倍になり、圧力も 2 倍になる。',
    opts: H_seg("tb","温度",[["300","300 K"],["600","600 K"]],"300"),
    right:function(){ return '<div class="qcard"><p class="qt">ボイルの法則</p><p>温度が一定のとき、一定質量の気体の体積 '+tex("V")+' は圧力 '+tex("p")+' に反比例する。</p>'+
      '<div class="qeq">'+tex("pV=\\text{一定}",true)+'</div><p>p-V 図のグラフは反比例のグラフ（双曲線）。温度が高いほど、グラフは右上にある。</p></div>'+
      '<div class="qcard"><p class="qt">分子で考えると</p><p>体積が半分になると、分子が壁の間を往復する距離が短くなり、同じ時間に壁に当たる回数が 2 倍になる。1 回あたりの力積は変わらないので（温度が同じ）、圧力が 2 倍になる。</p></div>'; }},
  s14:{num:4, mode:0, title:"シャルルの法則", short:"シャルルの法則", sim:S14, noplay:true,
    desc:'ピストンが自由に動くので、気体の圧力は大気圧と同じで一定。その中で気体の温度を変える。<span class="todo">② 操作の「加熱する」か「冷却する」を押そう。</span><br>注目点：V–T グラフは原点を通る直線。直線をのばすと、0 K（−273 ℃）で体積が 0 になる。',
    opts: '',
    right:function(){ return '<div class="qcard"><p class="qt">シャルルの法則</p><p>圧力が一定のとき、一定質量の気体の体積 '+tex("V")+' は絶対温度 '+tex("T")+' に比例する。</p>'+
      '<div class="qeq">'+tex("\\dfrac{V}{T}=\\text{一定}",true)+'</div>'+
      '<p>セルシウス温度 '+tex("t")+'〔℃〕で表すと、温度が 1 K 上がるごとに、0 ℃ のときの体積 '+tex("V_0")+' の '+tex("\\dfrac{1}{273}")+' ずつ増える。</p>'+
      '<div class="qeq">'+tex("V=V_0+\\dfrac{t}{273}V_0=\\dfrac{273+t}{273}V_0",true)+'</div><p>'+tex("T=t+273")+' を使うと '+tex("\\dfrac{V}{T}=\\dfrac{V_0}{273}")+' となる。</p></div>'; }},
  s15:{num:5, mode:0, title:"ボイル・シャルルの法則", short:"ボイル・シャルルの法則", sim:S15, noplay:true,
    desc:'一定量の気体の圧力・体積・温度の関係を、まとめて確かめる。<span class="todo">「変化」を選ぶと、準備のボタンが自動で切り替わる。ピストンをドラッグしたり、加熱・冷却したりしよう。</span><br>注目点：どう変化させても、'+tex("\\dfrac{pV}{T}")+' の値はいつも同じ。',
    opts: H_seg("chg","変化",[["boyle","温度一定＝ボイルの法則"],["charles","圧力一定＝シャルルの法則"],["free","自由に変化させる"]],"boyle"),
    right:function(){ return '<div class="qcard"><p class="qt">ボイル・シャルルの法則</p><p>一定質量の気体の体積 '+tex("V")+' は、圧力 '+tex("p")+' に反比例し、絶対温度 '+tex("T")+' に比例する。</p>'+
      '<div class="qeq">'+tex("\\dfrac{pV}{T}=\\text{一定}",true)+'</div>'+
      '<p>温度一定なら '+tex("pV=\\text{一定}")+'（ボイルの法則、<a href="#1-3">①-3</a>）、圧力一定なら '+tex("\\dfrac{V}{T}=\\text{一定}")+'（シャルルの法則、<a href="#1-4">①-4</a>）。</p>'+
      '<p>一定の値は '+tex("nR")+' に等しく、これが状態方程式 '+tex("pV=nRT")+'（<a href="#1-1">①-1</a>）。</p>'+
      '<p>いまの値を入れると</p><div class="eqlive"></div><p>どんな操作をしても、いつも同じ値（'+tex("nR")+'）になる。</p></div>'+
      '<div class="qcard"><p class="qt">「自由に動かす」で断熱材のとき</p><p>熱の出入りがないので、ピストンを押しこむと温度が上がり、引き出すと温度が下がる（断熱変化、→ <a href="#3-2">③-2</a>）。それでも '+tex("\\dfrac{pV}{T}")+' は一定。</p></div>'; }},

  s21:{num:"1-1", mode:1, title:"p を導く① 〜分子 1 個が壁に与える力〜", short:"p を導く①（分子 1 個の力）", sim:S21, noplay:true,
    above:'<div class="parts21"><div class="pt21" data-p="1"><span class="ptl">式①</span><button class="b play" type="button">▶ スタート</button><button class="b slowb" type="button">🐢 スロー</button>'+H_timebar()+'</div></div>',
    desc:'一辺 '+tex("L")+' の立方体の容器の中を、質量 '+tex("m")+' の分子 1 個が、壁に弾性衝突しながら飛び回る。<span class="todo">「式①」と「式②〜⑤」を通して、1 分子の及ぼす力を求めよう。</span><br>注目点：'+tex("x")+' 方向だけを見ると、分子は速さ '+tex("v_x")+' のまま、壁 S と反対側の壁の間を一定の速さで往復している。<div class="credit">本教材の画面構成・機能は、数研出版様のシミュレーションを参考に作成しました。</div>',
    right:function(){ return '<div class="qcard"><p class="qt">式</p><div class="steps21"></div>'+
      '</div>'; }},
  s22:{num:"1-2", mode:1, title:"p を導く② 〜N 個の分子の圧力〜", short:"p を導く②（N 個の分子）", sim:S22, mid:H_timebar(),
    desc:tex("N")+' 個の分子が、壁 S に次々に衝突する。<span class="todo">分子の数 '+tex("N")+' と温度を変えて、スタートを押そう。</span><br>注目点：壁 S が受ける力はぎざぎざだが、時間で平均すると一定の値に近づく。これが気体の圧力。',
    sliders: '<div class="nTrow"><span class="nseg">'+H_seg("N","分子の数 N",[["1","1 個"],["10","10 個"],["20","20 個"],["100","100 個"]],"20")+'</span>'+H_slider("T","温度 $T$",100,900,50,300)+'</div>',
    right:function(){ return '<div class="qcard"><p class="qt">⑥ 壁 S が受ける圧力</p><p>1 個の分子が壁 S に及ぼす平均の力は '+tex("\\overline{f}=\\dfrac{m{v_x}^2}{L}")+'（→ <a href="#2-1-1">②-1-1</a>）。'+tex("N")+' 個では、'+tex("{v_x}^2")+' を平均の '+tex(VX2B)+' にして</p>'+
      '<div class="qeq">'+tex("F=\\dfrac{Nm"+VX2B+"}{L},\\qquad p=\\dfrac{F}{L^2}=\\dfrac{Nm"+VX2B+"}{V}",true)+'</div></div>'+
      '<div class="qcard"><p class="qt">⑦ 空間的等方性をもとに '+tex(V2B)+' で表す</p><p>'+tex("v^2={v_x}^2+{v_y}^2+{v_z}^2")+'。分子は特定の方向にかたよらずに動くので、3 方向の平均は等しい。</p>'+
      '<div class="qeq">'+tex(VX2B+"=\\overline{{v_y}^2}=\\overline{{v_z}^2}=\\dfrac{1}{3}"+V2B,true)+'</div><p>よって</p>'+
      '<div class="qeq">'+tex("p=\\dfrac{Nm"+V2B+"}{3V}",true)+'</div></div>'; }},
  s23:{num:2, mode:1, title:"温度と分子の運動エネルギー", short:"温度と運動エネルギー", sim:S23, noplay:true,
    desc:'同じ温度の窒素（または二酸化炭素）・ネオン・ヘリウムの分子の動きを比べる。<span class="todo">温度を変えてみよう。</span><br>注目点：分子 1 個の平均の運動エネルギーは、気体の種類によらず温度だけで決まる。そのため、質量の大きい分子ほど遅い。',
    sliders: H_slider("T","温度 $T$",100,1000,50,300),
    right:function(){ return '<div class="qcard"><p class="qt">平均の運動エネルギーと温度</p><p>'+tex("p=\\dfrac{Nm"+V2B+"}{3V}")+' を '+tex("pV=\\dfrac{Nm"+V2B+"}{3}")+' と変形し、状態方程式 '+tex("pV=nRT")+'（'+tex("N=nN_\\mathrm{A}")+'）と比べると</p>'+
      '<div class="qeq">'+tex("\\dfrac{1}{2}m"+V2B+"=\\dfrac{3}{2}\\dfrac{R}{N_\\mathrm{A}}T=\\dfrac{3}{2}kT",true)+'</div>'+
      '<p>'+tex("k=\\dfrac{R}{N_\\mathrm{A}}=1.38\\times10^{-23}\\,\\mathrm{J/K}")+'：ボルツマン定数</p></div>'+
      '<div class="qcard"><p class="qt">二乗平均速度</p><p>モル質量を '+tex("M")+'〔kg/mol〕とすると '+tex("mN_\\mathrm{A}=M")+' なので</p>'+
      '<div class="qeq">'+tex("\\sqrt{"+V2B+"}=\\sqrt{\\dfrac{3RT}{M}}",true)+'</div><p>速さの 2 乗の平均 '+tex(V2B)+' の平方根をとったもので、単位は m/s（速さの次元）。これを<b>二乗平均速度</b>といい、分子の速さの目安になる。</p></div>'+
      '<div class="qcard"><p class="qt">参考：分子の速さの分布</p><p>分子はいろいろな速さで飛び回っている。速さの分布は気体の種類と温度で決まり、温度が高いほど、山は低く、速い方へ広がる。</p></div>'; }},
  s24:{num:3, mode:1, title:"内部エネルギー", short:"内部エネルギー", sim:S24, noplay:true,
    desc:'単原子分子の理想気体の<b>内部エネルギー</b> '+tex("U")+' は、全ての分子の運動エネルギーの和。<span class="todo">温度・物質量・体積を変えてみよう。</span>下はヘリウム分子が書かれている。<br>注目点：体積を変えても '+tex("U")+' は変わらない。'+tex("U")+' は温度と物質量だけで決まる。',
    sliders: '<div class="pair3">'+H_slider("T","温度 $T$",100,600,100,300)+H_slider("n","物質量 $n$",0.5,2.0,0.5,1.0)+H_slider("V","体積 $V$",1.0,5.0,1.0,3.0)+'</div>',
    right:function(){ return '<div class="qcard"><p class="qt">単原子分子の理想気体の内部エネルギー</p><p>理想気体では分子間の力が無視できるので、内部エネルギーは分子の運動エネルギーの和。1 mol では '+tex("N_\\mathrm{A}\\times\\dfrac{1}{2}m"+V2B+"=\\dfrac{3}{2}RT")+'。</p>'+
      '<div class="qeq">'+tex("U=\\dfrac{3}{2}nRT",true)+'</div></div>'+
      '<div class="qcard"><p class="qt">内部エネルギーと二乗平均速度の変化の違い</p><p>温度を 2 倍（300 K → 600 K）にすると</p>'+
      '<p>・内部エネルギー '+tex("U=\\dfrac{3}{2}nRT")+' は '+tex("T")+' に比例するので、<b>2 倍</b>になる。</p>'+
      '<p>・二乗平均速度 '+tex("\\sqrt{"+V2B+"}=\\sqrt{\\dfrac{3RT}{M}}")+' は '+tex("\\sqrt{T}")+' に比例するので、<b>'+tex("\\sqrt{2}")+' 倍（約 1.4 倍）</b>にしかならない。</p>'+
      '<p>分子 1 個の運動エネルギー '+tex("\\dfrac{1}{2}m"+V2B)+' が 2 倍になるとき、速さの 2 乗の平均 '+tex(V2B)+' が 2 倍になるので、その平方根である二乗平均速度は '+tex("\\sqrt{2}")+' 倍。左の図で温度を 600 K にして、基準と現在の状態の '+tex("U")+' の値と、速さの分布の「平均」の値を比べよう。</p></div>'+
      '<div class="qcard"><p class="qt">二原子分子</p><p>酸素 '+tex("\\mathrm{O_2}")+' のような二原子分子では、回転の運動エネルギーも加わる（→ <a href="#3-4">③-4</a>）。</p></div>'; }},

  /* 第21回：②-4 断熱自由膨張、②-5 熱力学第一法則（復習） */
  s25:{num:4, mode:1, title:"断熱自由膨張 〜内部エネルギーが保存するケース〜", short:"断熱自由膨張", sim:S25, mid:H_timebar(),
    desc:'真空の容器（または別の気体が入った容器）とコックでつないだ気体。コックを開くと、気体は真空へ一気に広がり、2 つの気体は混ざり合う。<span class="todo">それぞれの容器の物質量と温度を決めて、「スタート（コックを開く）」を押そう。</span><br>注目点：熱の出入りも仕事もないので、内部エネルギーの合計 '+tex("U")+' は変わらない。',
    sliders: '<div class="ogboxes"><div class="ogbox sub"><p class="oghead">容器 A<small>0.20 m³</small></p>'+H_slider("nA","物質量 $n_\\mathrm{A}$",2,20,2,6)+H_slider("TA","温度 $T_\\mathrm{A}$",200,500,20,320)+'</div>'+
      '<div class="ogbox ref"><p class="oghead">容器 B<small>0.40 m³</small></p>'+H_slider("nB","物質量 $n_\\mathrm{B}$",0,20,2,0)+H_slider("TB","温度 $T_\\mathrm{B}$",200,500,20,320)+'</div></div>',
    right:function(){ return '<div class="qcard"><p class="qt">内部エネルギーが保存されたわけ</p>'+
      '<p>容器 A（0.20 m³）に単原子分子の理想気体、容器 B（0.40 m³）は真空。コックを開くと、気体は容器全体に広がる。</p>'+
      '<p>容器と周りとの熱のやりとりはない（断熱）ので '+tex("Q=0")+'。容器の体積は変わらず、気体は真空に向かって広がるだけで、押し返す相手（ピストンなど）がいないので、気体は仕事をされない：'+tex(WD+"=0")+'。</p>'+
      '<p><a href="#2-5">熱力学第一法則（②-5）</a>'+tex("\\Delta U=Q+"+WD)+' で、'+tex("Q")+' も '+tex(WD)+' も 0 だったから</p>'+
      '<div class="qeq">'+tex("\\Delta U=0",true)+'</div>'+
      '<p>⇔ 内部エネルギーの変化がない ⇔ 内部エネルギーが保存された、と理解できる。<b>あくまで '+tex("Q")+' と '+tex(WD)+' が 0 だっただけ</b>で、内部エネルギーが保存される理由は熱力学第一法則にある。</p></div>'+
      '<div class="qcard"><p class="qt">混ざったあとの温度と圧力</p>'+
      '<p>単原子分子の理想気体では '+tex("U=\\dfrac32 nRT")+'。内部エネルギーの合計が一定なので</p>'+
      '<div class="qeq">'+tex("\\dfrac32 n_\\mathrm{A}RT_\\mathrm{A}+\\dfrac32 n_\\mathrm{B}RT_\\mathrm{B}=\\dfrac32 (n_\\mathrm{A}+n_\\mathrm{B})RT",true)+'</div>'+
      '<p>B が真空（'+tex("n_\\mathrm{B}=0")+'）なら '+tex("T=T_\\mathrm{A}")+'：温度は変わらない。たとえば 6 mol・320 K なら、混ざったあとも 320 K で、圧力は</p>'+
      '<div class="qeq">'+tex("p=\\dfrac{nRT}{V}=\\dfrac{6\\times8.3\\times320}{0.20+0.40}\\fallingdotseq2.7\\times10^4\\ \\mathrm{Pa}",true)+'</div><p>（コックを開く前の A の圧力 '+tex("8.0\\times10^4\\ \\mathrm{Pa}")+' の 3 分の 1。体積が 3 倍になったから）</p></div>'+
      '<div class="qcard"><p class="qt">＜上級者向け＞ 非準静的変化</p>'+
      '<p>コックを開いた直後、気体は一様ではない（場所によって圧力も温度も違う）。このように、途中の状態がつり合いの状態（平衡状態）の続きになっていない変化を<b>非準静的変化</b>という。途中の状態は 1 つの '+tex("p,\\ V,\\ T")+' で表せないので、p-V 図には初めと終わりの点しかかけない。</p>'+
      '<table class="nstab"><tr><td>断熱自由膨張<br>（非準静的変化）</td><td>真空へ広がる。押し返す相手がいないので '+tex(WS+"=0")+'。'+tex("Q=0")+' なので '+tex("\\Delta U=0")+'：理想気体の温度は変わらない。元には戻らない（不可逆）</td></tr>'+
      '<tr><td>断熱膨張<br>（準静的断熱変化）</td><td>ピストンをゆっくり動かす。気体はピストンを押して仕事をする（'+tex(WS+">0")+'）。'+tex("Q=0")+' なので '+tex("\\Delta U=-"+WS+"<0")+'：温度が下がる（<a href="#3-2">③-2</a> の断熱変化、'+tex("pV^\\gamma=")+'一定）</td></tr></table>'+
      '<p>どちらも「断熱」で '+tex("Q=0")+' だが、仕事をするかどうかで結果がまったく違う。</p></div>'; }},
  s26:{num:5, mode:1, title:"熱力学第一法則（復習）", short:"熱力学第一法則", sim:S26, noplay:true, full:true,
    desc:'物理基礎（<a href="../thermo/thermal-energy.html#2-1">熱とエネルギー ②-1</a>）の復習だが、重要なので再掲する。気体の分子の運動エネルギーの和が<b>内部エネルギー</b> '+tex("U")+'。<span class="todo">① 準備を選んでから、② 操作のボタンを押そう。</span><br>注目点：熱 '+tex("Q")+' でも、仕事 '+tex(WD)+' でも、内部エネルギーは変わる。いつでも '+tex("\\Delta U=Q+"+WD)+'。',
    right:function(){ return ''; },
    leftBelow:function(){ return '<div class="qcard"><p class="qt">熱力学第一法則</p>'+
      '<p>気体が外から熱 '+tex("Q")+'〔J〕を受け取り、外から仕事 '+tex(WD)+'〔J〕をされると、内部エネルギーの変化 '+tex("\\Delta U")+'〔J〕は</p>'+
      '<div class="qeq">'+tex("\\Delta U=Q+"+WD,true)+'</div><p>これを<b>熱力学第一法則</b>という。熱も含めたエネルギー保存則にあたる。気体がした仕事 '+tex(WS+"=-"+WD)+' を使うと '+tex("Q=\\Delta U+"+WS)+'：気体が受け取った熱は、内部エネルギーの増加と、気体が外にした仕事に使われる。</p>'+
      '<table class="nstab"><tr><td>ピストン固定・断熱材</td><td>加熱・冷却 → 定積変化。'+tex(WD+"=0")+' なので '+tex("\\Delta U=Q")+'</td></tr>'+
      '<tr><td>ピストン自由・断熱材</td><td>加熱・冷却 → 定圧変化。'+tex("Q=\\Delta U+"+WS)+'</td></tr>'+
      '<tr><td>手で動かす・断熱材</td><td>押す・引く → 断熱変化。'+tex("Q=0")+' なので '+tex("\\Delta U="+WD)+'</td></tr>'+
      '<tr><td>手で動かす・恒温槽</td><td>押す・引く → 等温変化。'+tex("\\Delta U=0")+' なので '+tex("Q=-"+WD)+'</td></tr>'+
      '<tr><td>固定か自由・恒温槽</td><td>加熱しても、熱は恒温槽に逃げて、気体の温度は変わらない</td></tr></table>'+
      '<p>ピストンを押しているときは、近づいてくるピストンにぶつかった分子がはね返って速くなる（'+tex("U")+' が増える）。引いているときは、遠ざかるピストンにぶつかった分子が遅くなる。この先の <a href="#3-1">③ 章</a> で、4 つの変化をくわしく調べる。</p></div>'; }},
  s31:{num:1, mode:2, title:"気体がする仕事と p-V 図", short:"仕事と p-V 図", sim:S31, noplay:true, full:true,
    desc:'気体が膨張すると、ピストンを押して外に仕事をする。<span class="todo">「変化」を選び、ピストンの上の「操作」のボタン（加熱・冷却、または 押す・引く）を押そう。</span><br>注目点：気体がした仕事 '+tex(WS)+' は、p-V 図のグラフと '+tex("V")+' 軸の間の面積に等しい（圧縮のときは負）。',
    opts: H_seg("path","変化",[["V","定積"],["P","定圧"],["T","等温"],["A","断熱"]],"P"),
    right:function(){ return ''; }},   /* 第5回：右の解説はなし（千葉さん） */
  s32:{num:2, mode:2, title:"4 つの状態変化", short:"4 つの状態変化", sim:S32, noplay:true, full:true,
    desc:'同じ「初め」の状態から、4 つの変化をさせて比べる（単原子分子の理想気体 1 mol）。<span class="todo">「変化」を選び、図の中の「操作」のボタン（加熱・冷却、または 押す・引く）を押そう。</span><br>注目点：定積では '+tex(WD+"=0")+'、等温では '+tex("\\Delta U=0")+'、断熱では '+tex("Q=0")+'。p-V 図の断熱の曲線は、等温の曲線より傾きが急。',
    opts: H_seg("kind","変化",[["V","定積"],["P","定圧"],["T","等温"],["A","断熱"]],"V"),
    right:function(){ return ''; },
    leftBelow:function(){ return '<p class="secnote">等温変化は <a href="#1-3">①-3 ボイルの法則</a>、定圧変化は <a href="#1-4">①-4 シャルルの法則</a> に関連。ほかに受験物理では、<a href="#5-1">ばね付きピストン（⑤-1）</a>、<a href="#5-2">ピストン上の水（⑤-2）</a> の 2 つのパターンがある。</p>'; }},
  /* 第9回：③-3 連続する状態変化（shin-phys の熱力学第一法則シミュレーターを参考に） */
  s3c:{num:3, mode:2, title:"連続する状態変化 〜「1サイクル」にできますか？〜", short:"連続する状態変化", sim:S3C, noplay:true, full:true,
    desc:'変化を続けて入力して、p-V 図の上で気体の状態を動かす（単原子分子の理想気体 1 mol、シリンダーは上向き）。<span class="todo">「変化」を選んで、図の中の「操作」のボタンを押そう。6 回以内の変化で初めの点「A」に戻ると 1 サイクル完了とみなす。そうなることを目指そう。</span><br>'+
      'おもり 1 個で、ピストンが自由なときにつり合う圧力が 0.5 ×10⁵ Pa 大きくなる（おもりの乗せ下ろしはピストンを固定しているときだけ可能とする）。',
    opts: H_seg("kind3","変化",[["V","定積"],["P","定圧"],["T","等温"],["A","断熱"]],"V")+
      '<span class="diag3"><span class="pl2">直線で動かす</span><span class="dgrid"><button type="button" class="b dg" data-dv="-1" data-dp="1" aria-label="左上へ">↖</button><button type="button" class="b dg" data-dv="1" data-dp="1" aria-label="右上へ">↗</button>'+
      '<button type="button" class="b dg" data-dv="-1" data-dp="-1" aria-label="左下へ">↙</button><button type="button" class="b dg" data-dv="1" data-dp="-1" aria-label="右下へ">↘</button></span></span>'+
      '<button type="button" class="b undo3" style="margin-left:4em">↩ 1つ戻す</button>',
    right:function(){ return ''; }},
  s33:{num:4, mode:2, title:"モル比熱", short:"モル比熱", sim:S33, full:true, playFirst:true,
    desc:'気体 1 mol を 1 K 上げるのに必要な熱量を<b>モル比熱</b>と呼ぶ（物理基礎の比熱は質量当たりの比熱（<a href="thermal-energy.html#1-3">熱とエネルギー ①-3</a>））。1 mol の気体を、定積（ピストン固定）と定圧（ピストンは自由）で、同じヒーターで同じ熱量を加えて温める。<span class="todo">スタートを押そう。上の段は単原子分子、下の段（クリックで開く）は二原子分子。操作の「冷却する」も試そう。</span><br>注目点：定圧のほうが温度が上がりにくい。気体が外に仕事をする分だけ、多くの熱が必要になる（'+tex("C_p=C_V+R")+'）。',
    sliders: '<div class="ogboxes"><div class="ogbox ref"><p class="oghead">定積<small>ピストン固定</small></p></div><div class="ogbox sub"><p class="oghead">定圧<small>ピストンは自由</small></p></div></div>',
    mid: H_timebar(),
    right:function(){ return '<div class="qcard"><p class="qt">モル比熱</p><p>1 mol の温度を 1 K 上げるのに必要な熱量。'+tex("Q=nC\\Delta T")+'。</p>'+
      '<p><b>定積モル比熱</b> '+tex("C_V")+'：体積一定。熱は全て内部エネルギーになる。'+tex("\\Delta U=nC_V\\Delta T")+'</p>'+
      '<p><b>定圧モル比熱</b> '+tex("C_p")+'：圧力一定。気体が外に仕事 '+tex(WS+"=p\\Delta V=nR\\Delta T")+' をする。</p>'+
      '<div class="qeq">'+tex("C_p=C_V+R",true)+'</div><p>（マイヤーの関係）</p><p>比熱比 '+tex("\\gamma=\\dfrac{C_p}{C_V}")+'</p>'+
      '<p class="mini"><b>参考：</b>比熱の '+tex("C")+' は Capacity（容量）の C であるが、なぜ容量というのか。それは、「冷却する」の操作をすると分かるように、'+tex("C")+' が大きいと熱を蓄える（＝温度を保つ）性質が強いからである。</p></div>'+   /* 第37回：モル比熱のカードの一番下に参考 */
      '<div class="qcard"><p class="qt">単原子分子と二原子分子</p><table class="nstab"><tr><td></td><td>'+tex("C_V")+'</td><td>'+tex("C_p")+'</td><td>'+tex("\\gamma")+'</td></tr>'+
      '<tr><td>単原子分子</td><td>'+tex("\\dfrac{3}{2}R")+'</td><td>'+tex("\\dfrac{5}{2}R")+'</td><td>'+tex("\\dfrac{5}{3}")+'</td></tr>'+
      '<tr><td>二原子分子</td><td>'+tex("\\dfrac{5}{2}R")+'</td><td>'+tex("\\dfrac{7}{2}R")+'</td><td>'+tex("\\dfrac{7}{5}")+'</td></tr></table>'+
      '<p>二原子分子は、並進運動（3 方向）に加えて、2 つの軸の周りの回転にも 1 方向あたり '+tex("\\dfrac{1}{2}RT")+' ずつエネルギーをもつので、'+tex("U=\\dfrac{5}{2}nRT")+'。</p></div>'; }},

  s41:{num:1, mode:3, title:"熱サイクル", short:"熱サイクル", sim:S41, mid:H_timebar(), full:true,
    desc:'気体を A → B → C → D → A と変化させて元に戻す（<b>サイクル</b>）。<span class="todo">サイクルを選んでスタートを押そう。時間のバーの A・B・C… を押すと、その状態へとぶ。</span>',
    opts: H_seg("cyc","サイクル",[["rect","定積＋定圧（長方形）"],["tri","定積＋定圧＋等温"],["stir","スターリングサイクル（等温＋定積）"],["carnot","カルノーサイクル（等温＋断熱）"]],"rect"),
    right:function(){ return '<div class="qcard"><p class="qt">熱効率</p><p>1 サイクルで、高温の物体から受け取る熱を '+tex("Q_\\mathrm{in}")+'、低温の物体へ放出する熱を '+tex("Q_\\mathrm{out}")+' とする。1 周すると '+tex("\\Delta U=0")+' なので、気体がした仕事は</p>'+
      '<div class="qeq">'+tex(WS+"=Q_\\mathrm{in}-Q_\\mathrm{out}",true)+'</div>'+
      '<div class="qeq">'+tex("e=\\dfrac{"+WS+"}{Q_\\mathrm{in}}=\\dfrac{Q_\\mathrm{in}-Q_\\mathrm{out}}{Q_\\mathrm{in}}",true)+'</div>'+
      '<p>熱機関は必ず '+tex("Q_\\mathrm{out}")+' を放出するので、'+tex("e<1")+'。</p>'+
      '<p class="qt2">エネルギーの流れ（1 サイクル）</p><div class="flowbox eng"></div><p class="mini">高温の物体から熱を受け取り、その一部を外への仕事にして、残りを低温の物体へ捨てる。<a href="#4-2">④-2 ヒートポンプ</a>はこの向きを逆にしたもの。</p></div>'+
      '<div class="qcard cycdesc">'+CYCDESC.rect+'</div>'+CYCCMP; }},
  s4s:{num:2, mode:5, title:"スターリングエンジン", short:"スターリングエンジン", sim:S4S, mid:H_timebar(),   /* 第26回：⑥-3 と同じく右は解説の欄（full をやめた） */
    opts: H_seg("src","置く場所",[["hot","熱湯の上"],["ice","氷の上"]],"hot"),
    desc:'<b>低温度差スターリングエンジン</b>は、上下 2 枚のアルミニウムの板に温度差があれば、空気を温めたり冷やしたりして回り続ける。<span class="todo">スタートを押して、ディスプレーサとピストンの動きと、p-V 図の点を見比べよう。「氷の上」も試そう。</span><br>注目点：空気を熱い側と冷たい側に行き来させるのは<b>ディスプレーサ</b>。仕事を取り出すのは<b>パワーピストン</b>。2 つは 90° ずれて動く。',
    right:function(){ return '<div class="qcard"><p class="qt">低温度差スターリングエンジンの 4 つの行程</p><table class="nstab">'+
      '<tr><td>加熱</td><td>ディスプレーサが上がり、空気が熱い下の板の側へ移る。空気が温められて圧力が上がる（体積はほとんど変わらない）</td></tr>'+
      '<tr><td>膨張</td><td>高い圧力の空気がパワーピストンを押し上げ、フライホイールを回す（気体が仕事をする）</td></tr>'+
      '<tr><td>冷却</td><td>ディスプレーサが下がり、空気が冷たい上の板の側へ移る。空気が冷やされて圧力が下がる</td></tr>'+
      '<tr><td>圧縮</td><td>フライホイールの勢いでピストンが下がり、空気を押し縮める（低い圧力で縮めるので、必要な仕事は小さい）</td></tr></table>'+
      '<p>熱い空気で膨らませ、冷たい空気で縮めるので、膨張でする仕事が圧縮でされる仕事より大きい。その差が 1 周で取り出せる仕事（p-V 図で囲まれた面積）。理想化すると <a href="#4-1">④-1</a> のスターリングサイクル（2 つの等温変化＋2 つの定積変化）になる。</p></div>'+
      ''+
      '<p class="secnote">参考：海上技術安全研究所「スターリングエンジンの仕組み」 <a href="https://www.nmri.go.jp/archives/eng/khirata/stirling/howtowork/howtowork.html" target="_blank" rel="noopener">howtowork</a>・<a href="https://www.nmri.go.jp/archives/eng/khirata/stirling/principle/principle_a.html" target="_blank" rel="noopener">principle</a></p>'; }},


  s43:{num:2, mode:3, title:"ヒートポンプ", short:"ヒートポンプ", sim:S43, mid:H_timebar(), full:true,   /* 第27回：④-1 と同じ作り（左右を合わせ、下に連続図と解説） */
    desc:'④-1 の熱機関を逆向きに回すと、外から仕事をして、低温の物体から高温の物体へ熱を運べる（エアコンの暖房・冷蔵庫）。<span class="todo">外気の温度を選んで、スタートを押そう。時間のバーの A・D・C・B を押すと、その状態へとぶ。</span><br>注目点：室内へ出す熱 '+tex("Q_\\mathrm{H}")+' は、加えた仕事 '+tex("W")+' より大きい（'+tex("Q_\\mathrm{H}=Q_\\mathrm{L}+W")+'）。④-1 の熱機関と、エネルギーの流れが逆向きの対になっている。',
    sliders: '<div class="pair2">'+H_slider("TL","外気の温度 $T_\\mathrm{L}$",240,300,5,260)+'</div>',
    right:function(){ return '<div class="qcard"><p class="qt">成績係数（COP）</p><p>1 サイクルで、外気（低温）から吸う熱を '+tex("Q_\\mathrm{L}")+'、室内（高温）へ出す熱を '+tex("Q_\\mathrm{H}")+'、外から気体にする仕事を '+tex("W")+' とする。1 周すると '+tex("\\Delta U=0")+' なので</p>'+
      '<div class="qeq">'+tex("Q_\\mathrm{H}=Q_\\mathrm{L}+W",true)+'</div>'+
      '<p>運んだ熱と加えた仕事の比を<b>成績係数</b>という。理想的な（カルノーの）ヒートポンプでは</p>'+
      '<div class="qeq">'+tex("\\dfrac{Q_\\mathrm{H}}{W}=\\dfrac{T_\\mathrm{H}}{T_\\mathrm{H}-T_\\mathrm{L}}",true)+'</div>'+
      '<p class="qt2">エネルギーの流れ（1 サイクル）</p><div class="flowbox hp"></div><p class="mini">外から仕事をして、低温の外気から熱を吸い、高温の室内へ出す。<a href="#4-1">④-1 の熱機関</a>（高温 → 熱機関 → 低温、外へ仕事）と矢印の向きがすべて逆。</p></div>'+
      '<div class="qcard"><p class="qt">ヒートポンプのしくみ</p>'+
      '<p>カルノーサイクルを逆向き（p-V 図で反時計回り）に回す。</p>'+
      '<table class="nstab"><tr><td>A→D</td><td>断熱膨張。温度が外気より低くなる</td></tr><tr><td>D→C</td><td>外気の中で等温膨張。外気から熱 '+tex("Q_\\mathrm{L}")+' を吸う</td></tr>'+
      '<tr><td>C→B</td><td>断熱圧縮。温度が室内より高くなる</td></tr><tr><td>B→A</td><td>室内で等温圧縮。室内へ熱 '+tex("Q_\\mathrm{H}")+' を出す</td></tr></table>'+
      '<p>'+tex("W")+' は外から気体にした仕事（p-V 図で囲まれた面積）。熱は自然には低温から高温へ移らない（熱力学第二法則）。仕事を加えることで、初めて運べる。</p></div>'+
      '<div class="qcard accard"><div class="achead"><p class="qt">エアコンの室外機と室内機<span class="acwhen">（暖房のとき）</span></p><button type="button" class="acsw" aria-pressed="false"><span class="sw"><i></i></span>冷房のとき</button></div>'+'<div class="acmode heat"><svg class="acsvg" viewBox="0 0 520 300" role="img" aria-label="エアコンの室外機と室内機の図（暖房のとき）"><defs><marker id="acA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1f6fb2"/></marker><marker id="acB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e07b18"/></marker><marker id="acG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1c8f4a"/></marker></defs><rect x="0" y="0" width="520" height="300" fill="#eef6fc"/><rect x="0" y="268" width="520" height="32" fill="#cfe6b8"/><path d="M232 268 L232 122 L366 40 L500 122 L500 268 Z" fill="#fde9e1" stroke="#d9a08c" stroke-width="3"/><text x="366" y="104" font-size="13" font-weight="800" fill="#9b2b21" text-anchor="middle">室内（高温）</text><text x="70" y="40" font-size="13" font-weight="800" fill="#1f5f99" text-anchor="middle">外気（低温）</text><rect x="356" y="132" width="110" height="38" rx="8" fill="#fff" stroke="#5b636e" stroke-width="2"/><text x="411" y="156" font-size="13" font-weight="800" fill="#14171c" text-anchor="middle">室内機</text><rect x="96" y="196" width="112" height="70" rx="6" fill="#fff" stroke="#5b636e" stroke-width="2"/><circle cx="140" cy="231" r="24" fill="none" stroke="#9aa1ab" stroke-width="2"/><path d="M120 223 h40 M118 231 h44 M120 239 h40" stroke="#9aa1ab" stroke-width="2"/><text x="186" y="214" font-size="11.5" font-weight="800" fill="#14171c" text-anchor="middle">室外機</text><rect x="170" y="232" width="30" height="24" rx="4" fill="#ece3fb" stroke="#6b4a9a"/><text x="185" y="248" font-size="9" font-weight="800" fill="#5b2a9e" text-anchor="middle">圧縮機</text><path d="M208 244 L300 244 L300 160 L356 160" fill="none" stroke="#e07b5a" stroke-width="7" stroke-linejoin="round"/><path d="M356 145 L286 145 L286 230 L208 230" fill="none" stroke="#6fa8dc" stroke-width="7" stroke-linejoin="round"/><text x="318" y="210" font-size="10.5" font-weight="700" fill="#b5462e">熱い冷媒</text><text x="246" y="222" font-size="10.5" font-weight="700" fill="#1f5f99" text-anchor="middle">冷たい冷媒</text><path d="M14 190 L86 220" stroke="#1f6fb2" stroke-width="4" marker-end="url(#acA)"/><path d="M14 236 L86 236" stroke="#1f6fb2" stroke-width="4" marker-end="url(#acA)"/><path d="M14 280 L86 252" stroke="#1f6fb2" stroke-width="4" marker-end="url(#acA)"/><text x="10" y="168" font-size="12" font-weight="800" fill="#1f5f99">① 外気から熱を吸う</text><text x="10" y="184" font-size="12" font-weight="800" fill="#1f5f99" font-style="italic">Q<tspan font-size="9" dy="3" font-style="normal">L</tspan></text><path d="M384 176 Q370 196 384 214" fill="none" stroke="#e07b18" stroke-width="4" marker-end="url(#acB)"/><path d="M412 178 Q398 200 412 222" fill="none" stroke="#e07b18" stroke-width="4" marker-end="url(#acB)"/><path d="M440 176 Q426 196 440 214" fill="none" stroke="#e07b18" stroke-width="4" marker-end="url(#acB)"/><text x="412" y="246" font-size="12" font-weight="800" fill="#c9670c" text-anchor="middle">③ 室内へ熱を出す <tspan font-style="italic">Q</tspan><tspan font-size="9" dy="3">H</tspan></text><path d="M185 290 L185 262" stroke="#1c8f4a" stroke-width="4" marker-end="url(#acG)"/><text x="196" y="292" font-size="11.5" font-weight="800" fill="#1c6b3a">② 電気で圧縮（仕事 W）</text></svg><div class="actext">'+
      '<table class="nstab"><tr><td>室外機の熱交換器</td><td>冷たくなった冷媒が、外気から熱を吸う（D→C にあたる）。外気が冷たくても、冷媒がもっと冷たければ熱は冷媒へ流れこむ</td></tr>'+
      '<tr><td>圧縮機（室外機の中）</td><td>電気で動くモーターが冷媒を押し縮め、温度を上げる（C→B の断熱圧縮。ここで仕事 '+tex("W")+' を加える）</td></tr>'+
      '<tr><td>室内機の熱交換器</td><td>熱くなった冷媒が、室内の空気に熱を出す（B→A にあたる）</td></tr>'+
      '<tr><td>膨張弁</td><td>冷媒を一気に膨らませて冷やし、室外機へ戻す（A→D にあたる）</td></tr></table>'+
      '<p>電気は、電気ストーブのように熱に変えて使うのではなく、<b>熱を運ぶための仕事</b>として使う。だから、使った電気のエネルギーより多くの熱を室内へ運べる（成績係数 ＞ 1）。</p></div></div>'+
      '<div class="acmode cool"><svg class="acsvg" viewBox="0 0 520 300" role="img" aria-label="エアコンの室外機と室内機の図（冷房のとき）"><defs><marker id="acA2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1f6fb2"/></marker><marker id="acB2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e07b18"/></marker><marker id="acG2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1c8f4a"/></marker></defs><rect x="0" y="0" width="520" height="300" fill="#fff3e6"/><rect x="0" y="268" width="520" height="32" fill="#cfe6b8"/><path d="M232 268 L232 122 L366 40 L500 122 L500 268 Z" fill="#e3f0fb" stroke="#8fb3d4" stroke-width="3"/><text x="366" y="104" font-size="13" font-weight="800" fill="#1f5f99" text-anchor="middle">室内（低温）</text><text x="70" y="40" font-size="13" font-weight="800" fill="#9b2b21" text-anchor="middle">外気（高温）</text><rect x="356" y="132" width="110" height="38" rx="8" fill="#fff" stroke="#5b636e" stroke-width="2"/><text x="411" y="156" font-size="13" font-weight="800" fill="#14171c" text-anchor="middle">室内機</text><rect x="96" y="196" width="112" height="70" rx="6" fill="#fff" stroke="#5b636e" stroke-width="2"/><circle cx="140" cy="231" r="24" fill="none" stroke="#9aa1ab" stroke-width="2"/><path d="M120 223 h40 M118 231 h44 M120 239 h40" stroke="#9aa1ab" stroke-width="2"/><text x="186" y="214" font-size="11.5" font-weight="800" fill="#14171c" text-anchor="middle">室外機</text><rect x="170" y="232" width="30" height="24" rx="4" fill="#ece3fb" stroke="#6b4a9a"/><text x="185" y="248" font-size="9" font-weight="800" fill="#5b2a9e" text-anchor="middle">圧縮機</text><path d="M208 244 L300 244 L300 160 L356 160" fill="none" stroke="#6fa8dc" stroke-width="7" stroke-linejoin="round"/><path d="M356 145 L286 145 L286 230 L208 230" fill="none" stroke="#6fa8dc" stroke-width="7" stroke-linejoin="round" stroke-dasharray="0"/><text x="316" y="210" font-size="10.5" font-weight="700" fill="#1f5f99">冷たい冷媒</text><path d="M384 214 Q370 196 384 178" fill="none" stroke="#1f6fb2" stroke-width="4" marker-end="url(#acA2)"/><path d="M412 222 Q398 200 412 180" fill="none" stroke="#1f6fb2" stroke-width="4" marker-end="url(#acA2)"/><path d="M440 214 Q426 196 440 178" fill="none" stroke="#1f6fb2" stroke-width="4" marker-end="url(#acA2)"/><text x="412" y="246" font-size="12" font-weight="800" fill="#1f5f99" text-anchor="middle">① 室内から熱を吸う <tspan font-style="italic">Q</tspan><tspan font-size="9" dy="3">L</tspan></text><path d="M86 220 L14 190" stroke="#e07b18" stroke-width="4" marker-end="url(#acB2)"/><path d="M86 236 L14 236" stroke="#e07b18" stroke-width="4" marker-end="url(#acB2)"/><path d="M86 252 L14 280" stroke="#e07b18" stroke-width="4" marker-end="url(#acB2)"/><text x="10" y="156" font-size="12" font-weight="800" fill="#c9670c">③ 外へ熱を出す</text><text x="10" y="172" font-size="12" font-weight="800" fill="#c9670c" font-style="italic">Q<tspan font-size="9" dy="3" font-style="normal">H</tspan></text><path d="M185 290 L185 262" stroke="#1c8f4a" stroke-width="4" marker-end="url(#acG2)"/><text x="196" y="292" font-size="11.5" font-weight="800" fill="#1c6b3a">② 電気で圧縮（仕事 W）</text></svg><div class="actext">'+
      '<p>冷房では、冷媒の流れる向きを<b>四方弁</b>で逆にして、室内機と室外機の役目を入れかえる。熱を運ぶ向きは「室内（低温）→ 外気（高温）」になる。</p>'+
      '<table class="nstab"><tr><td>室内機の熱交換器</td><td>冷たくなった冷媒が、室内の空気から熱を吸う（D→C にあたる。低温側が室内）。だから部屋が冷える</td></tr>'+
      '<tr><td>圧縮機（室外機の中）</td><td>冷媒を押し縮めて、温度を外気より高くする（C→B の断熱圧縮。ここで仕事 '+tex("W")+' を加える）</td></tr>'+
      '<tr><td>室外機の熱交換器</td><td>熱くなった冷媒が、外気に熱を出す（B→A にあたる。高温側が外気）。室外機から熱い風が出るのはこのため</td></tr>'+
      '<tr><td>膨張弁</td><td>冷媒を一気に膨らませて冷やし、室内機へ送る（A→D にあたる）</td></tr></table>'+
      '<p>外へ出す熱は '+tex("Q_\\mathrm{H}=Q_\\mathrm{L}+W")+' で、室内から吸った熱より、加えた仕事のぶんだけ多い。冷房の成績係数は、室内から運び出した熱と仕事の比 '+tex("\\dfrac{Q_\\mathrm{L}}{W}")+' で表す。</p></div></div>'+
      '<p class="mini">実際のエアコンの冷媒は、液体と気体の間を行き来する（蒸発・凝縮のときの熱を使う）。このページでは、理想気体のカルノーサイクルで考えている。</p>'+
      '<p class="secnote">参考：パナソニック「ヒートポンプとは？」 <a href="https://solution.hvac.panasonic.com/blog/arch/what-is-a-heat-pump" target="_blank" rel="noopener">what-is-a-heat-pump</a></p></div>'; }},

  s51:{num:1, mode:4, title:"ばね付きピストン（東北学院大 2018）", short:"ばね付きピストン", sim:S51, mid:H_timebar(),
    desc:'水平な容器の中の気体（単原子分子 1 mol）を、温度調節器でゆっくり温める。ピストンはばねで右の壁とつながっている。<span class="todo">スタートを押して、ばねが 2'+tex("L")+' 縮むまで温めよう。</span><br>注目点：ばねの力が加わるので、圧力は体積の 1 次関数。p-V 図は右上がりの直線になり、仕事は台形の面積。',
    opts: H_chk("force","力を表示",true),
    right:function(){ return H_exam("東北学院大 2018 改",'<p>断面積 '+tex("S")+' のピストンが、ばね定数 '+tex("k")+' のばねで容器とつながっている。容器とピストンは断熱材。大気圧 '+tex("P_0")+'。初めはばねが自然の長さで、気体の長さは '+tex("L")+'。温めてばねが '+tex("2L")+' 縮むまで。</p>'+
      '<p class="mini">このページの数値：'+tex("S=0.10\\,\\mathrm{m^2}")+'、'+tex("L=0.25\\,\\mathrm{m}")+'、'+tex("P_0=1.0\\times10^5\\,\\mathrm{Pa}")+'、'+tex("k=1.0\\times10^4\\,\\mathrm{N/m}")+'</p>')+
      '<div class="qcard"><p class="qt">考え方</p>'+
      '<p><b>初め</b>：ばねは自然の長さなので '+tex("P_0\\cdot SL=RT_0")+' より '+tex("T_0=\\dfrac{P_0SL}{R}")+'</p>'+
      '<p><b>ピストンのつり合い</b>：ばねの縮みが '+tex("x")+' のとき '+tex("pS=P_0S+kx")+'。縮み '+tex("2L")+' では</p><div class="qeq">'+tex("P_1=P_0+\\dfrac{2kL}{S}",true)+'</div>'+
      '<p>状態方程式 '+tex("P_1\\cdot 3SL=RT_1")+' より '+tex("T_1=\\dfrac{3P_1SL}{R}")+'</p>'+
      '<p><b>p-V 図</b>：'+tex("V=S(L+x)")+' より '+tex("p=P_0+\\dfrac{k}{S^2}(V-SL)")+'。右上がりの直線。</p>'+
      '<p><b>仕事</b>：台形の面積</p><div class="qeq">'+tex(WS+"=\\dfrac{(P_0+P_1)\\cdot 2SL}{2}=2P_0SL+2kL^2",true)+'</div><p>大気を押す仕事 '+tex("P_0\\cdot2SL")+' と、ばねにたくわえられるエネルギー '+tex("\\frac{1}{2}k(2L)^2")+' の和。</p>'+
      '<p><b>熱</b>：'+tex("Q=\\Delta U+"+WS)+'、'+tex("\\Delta U=\\dfrac{3}{2}R(T_1-T_0)")+'</p></div>'; }},
  s52:{num:2, mode:4, title:"液体が広い部分へ流れ出すピストン（東大 2011）", short:"液体の乗ったピストン", sim:S52, mid:H_timebar(),
    desc:'質量の無視できるピストンの上に液体が乗っている（液体の上は真空）。気体を加熱すると、ピストンが上がり、液体は上の広い部分へ流れ出していく。<span class="todo">スタートを押して、p-V 図と、加えた熱 '+tex("Q")+' のグラフを見よう。</span><br>注目点：液体が広い部分へ流れ出すと、液体の柱が低くなって圧力が下がる。'+tex("Q")+' が最大になる高さ '+tex("X")+' を超えると、つり合いが保てず、ピストンが急に上がる。',
    right:function(){ return H_exam("東大 2011 をもとに",'<p>鉛直な容器。下の部分は断面積 '+tex("S")+'、高さ '+tex("2h")+' より上は断面積 '+tex("2S")+'。ピストンの上には密度 '+tex("\\rho")+' の液体があり、気体の高さが '+tex("h")+' のとき、液体の表面はちょうど広い部分との境目にある。気体は単原子分子。</p>'+
      '<p class="mini">元の問題の数値は図の中にあり読みとれないので、断面積の比（'+tex("1:2")+'）などはこのページで決めた。</p>')+
      '<div class="qcard"><p class="qt">考え方</p>'+
      '<p><b>Ⅰ 液体が細い部分だけ</b>：液体の柱の高さは '+tex("h")+' のまま。ピストンのつり合い '+tex("pS=\\rho g h\\cdot S")+' より、圧力は一定 '+tex("p=\\rho gh")+'（定圧変化）。</p>'+
      '<p><b>Ⅱ 広い部分へ流れ出す</b>（'+tex("x>h")+'）：細い部分の液体は '+tex("2h-x")+'、広い部分には体積 '+tex("S(x-h)")+' が移り、高さは '+tex("\\dfrac{x-h}{2}")+'。</p>'+
      '<div class="qeq">'+tex("p=\\rho g\\left\\{(2h-x)+\\dfrac{x-h}{2}\\right\\}=\\rho g\\left(\\dfrac{3h}{2}-\\dfrac{x}{2}\\right)",true)+'</div>'+
      '<p>'+tex("V=Sx")+' なので、p-V 図は右下がりの直線。仕事は台形の面積。</p>'+
      '<p><b>熱</b>：'+tex("Q=\\Delta U+"+WS)+'、'+tex("U=\\dfrac{3}{2}pV")+'。これを '+tex("x")+' の関数で表すと上に凸の 2 次関数になり、'+tex("\\dfrac{dQ}{dx}=0")+' となる '+tex("x=X")+' で最大。</p>'+
      '<div class="qeq">'+tex("X=\\dfrac{15}{8}h",true)+'</div><p>これより多くの熱を加えると、つり合いの位置がなくなり、ピストンは急に上がる。</p></div>'; }},
  s53:{num:3, mode:4, title:"熱気球（大阪工大 2016）", short:"熱気球", sim:S53, noplay:true,
    desc:'熱気球の球体内の空気を温めると、空気が膨らんで開口部から出ていき、球体内の空気が軽くなる。<span class="todo">「浮くまでのみ加熱する」を押して、重力 '+tex("F")+' と浮力 '+tex("f")+' のグラフを見よう。質量 '+tex("M")+' も変えてみよう。</span><br>注目点：浮力 '+tex("f")+' は温度によらず一定。重力 '+tex("F")+' は温度が上がると小さくなり、'+tex("F<f")+' になると浮き上がる。<br>浮力（空気中）の考え方は「流体の力」の <a href="../mechanics/fluid-force.html#2-2">2-2</a> を参考にしよう。',
    sliders: '<div class="pair2">'+H_slider("M","球体内の空気を除いた質量 $M$",300,800,10,500)+'</div>',
    right:function(){ return H_exam("大阪工大 2016〔B〕以降",'<p>体積 '+tex("V")+' の球体（変形しない、断熱性の高い素材）の下に開口部があり、中の空気の圧力は外と同じ。球体内の空気を除いた全質量は '+tex("M")+'。外の空気の温度は '+tex("T_0")+'、密度は '+tex("\\rho_0")+'。球体内の空気の温度 '+tex("T")+' を温度調節器で変えられる。</p>'+
      '<p class="mini">このページの数値：'+tex("V=2000\\,\\mathrm{m^3}")+'、'+tex("\\rho_0=1.2\\,\\mathrm{kg/m^3}")+'、'+tex("T_0=300\\,\\mathrm{K}")+'</p>')+
      '<div class="qcard"><p class="qt">考え方</p>'+
      '<p><b>密度と温度</b>：圧力が一定なら、状態方程式から '+tex("\\rho T=\\text{一定}")+'。</p><div class="qeq">'+tex("\\rho=\\rho_0\\dfrac{T_0}{T}",true)+'</div>'+
      '<p><b>重力</b>：'+tex("F=(M+\\rho V)g=\\left(M+\\dfrac{\\rho_0T_0V}{T}\\right)g")+'（温度が上がると小さくなる）</p>'+
      '<p><b>浮力</b>：球体と同じ体積の外の空気の重さ '+tex("f=\\rho_0Vg")+'（温度によらない）</p>'+
      '<p><b>浮き上がる温度</b>：'+tex("F=f")+' より</p><div class="qeq">'+tex("T_r=\\dfrac{\\rho_0VT_0}{\\rho_0V-M}",true)+'</div></div>'; }},
  s54:{num:4, mode:4, title:"浮沈子（東大 2015）", short:"浮沈子", sim:S54, noplay:true,
    desc:'下が開いた容器に空気を閉じこめて水に沈めた「浮沈子」。空気の体積は水圧で変わる。<span class="todo">「少し沈める」「少し持ち上げる」を押したり、水面を押す圧力 '+tex("P")+' を変えたりしよう。</span><br>注目点：つり合いの深さ '+tex("h")+' は不安定。少しでも深くなると浮力が減って沈み続け、浅くなると浮力が増えて浮き上がる。<br>浮力（水中）の考え方は「流体の力」の <a href="../mechanics/fluid-force.html#1-6">1-6</a> を参考にしよう。',
    sliders: '<div class="pair2">'+H_slider("P","水面を押す圧力 $P$",0.990,1.020,0.001,1.0)+'</div>',
    right:function(){ return H_exam("東大 2015 第 3 問 Ⅲ",'<p>質量 '+tex("m")+' の容器に、温度 '+tex("T")+' の空気（物質量 '+tex("n")+'）が閉じこめられ、水（密度 '+tex("\\rho")+'）の中で静止している。水面の圧力は '+tex("P")+'。空気の温度は変わらないとする。</p>'+
      '<p class="mini">このページの数値：'+tex("m=10\\,\\mathrm{g}")+'、'+tex("P=1.00\\times10^5\\,\\mathrm{Pa}")+' のときのつり合いの深さが '+tex("1.00\\,\\mathrm{m}")+' になるように '+tex("nRT")+' を決めた。</p>')+
      '<div class="qcard"><p class="qt">考え方</p>'+
      '<p><b>力のつり合い</b>：空気の体積を '+tex("V")+' とすると '+tex("mg=\\rho Vg")+'</p>'+
      '<p><b>圧力</b>：容器内の水面の深さ '+tex("h")+' の水圧と、空気の圧力は等しい。'+tex("p=P+\\rho gh")+'</p>'+
      '<p><b>状態方程式</b>：'+tex("pV=nRT")+'。3 つの式から</p><div class="qeq">'+tex("h=\\dfrac{nRT}{mg}-\\dfrac{P}{\\rho g}",true)+'</div>'+
      '<p><b>安定か</b>：少し深くなると水圧が増えて空気が縮み、浮力が減る → さらに沈む。少し浅くなると浮力が増える → 浮き上がる。<b>不安定なつり合い</b>。</p>'+
      '<p><b>浮沈子のしくみ</b>：ペットボトルをにぎって '+tex("P")+' を大きくすると '+tex("h")+' が浅くなる。浮沈子はつり合いの深さより深い所にいることになり、沈む。</p></div>'; }},

  s6w:{num:1, mode:5, title:"なぜ洗濯物が乾くのか 〜ボルツマン分布〜", short:"洗濯物が乾くわけ", sim:S6W, mid:H_timebar(),
    desc:'水は 100 ℃ にならなくても、洗濯物から少しずつ水蒸気になって出ていく（<b>蒸発</b>）。水の中の分子は速さ（運動エネルギー）がばらばらで、たまたまエネルギーの大きい分子だけが、水面から飛び出せるから。<span class="todo">気温・湿度・風を決めて、スタートを押そう。乾くようすと分布のすそを見比べよう。</span><br>注目点：温度は分布の形（飛び出せる分子の割合）を変える。湿度と風は、飛び出した分子が戻ってくる数を変える。',
    sliders: '<div class="pair3">'+H_slider("Tc","気温",5,35,1,25)+H_slider("RH","湿度",20,100,5,60)+H_slider("wind","風の強さ",0,5,1,1)+'</div>',
    right:function(){ return '<div class="qcard"><p class="qt">ボルツマン分布と蒸発</p><p>ある温度の分子の運動エネルギーは、どれも同じではなく、平均（1 個あたり '+tex("\\dfrac32kT")+'）の周りに広くばらついている。このばらつきかたを<b>ボルツマン分布</b>（マクスウェル・ボルツマン分布）という。</p>'+
      '<p>水の分子どうしは引き合っている（水素結合）ので、水面から飛び出すには、その引力を振り切るだけの大きなエネルギーがいる。分布の右のすそにいる、ごく一部の速い分子だけが飛び出せる。飛び出せる分子の割合はおよそ '+tex("e^{-E^{*}/kT}")+' に比例し、温度が少し上がるだけで大きく増える（25 ℃ → 35 ℃ で約 1.8 倍）。</p>'+
      '<p>速い分子が抜けると、残った水の平均のエネルギーは下がる。蒸発で熱が奪われる（気化熱）ので、ぬれた服はひんやりする。</p></div>'+
      '<div class="qcard"><p class="qt">湿度と風</p><p>空気中の水蒸気の分子も、ときどき水面に戻ってくる。湿度が高いほど戻る分子が多く、湿度 100 % では飛び出す数と戻る数が等しくなって乾かない。風は、服の表面の湿った空気を乾いた空気と入れ替えるので、戻る分子が減って乾きやすくなる。</p></div>'+
      '<div class="qcard"><p class="qt">蒸発と沸騰の違い</p><table class="nstab">'+
      '<tr><td>蒸発</td><td>どんな温度でも、<b>液体の表面</b>から起こる。エネルギーの大きい分子だけが表面から飛び出す。洗濯物が乾く、水たまりが消える</td></tr>'+
      '<tr><td>沸騰</td><td>飽和水蒸気圧が周りの圧力（大気圧）と等しくなる温度（1 気圧で 100 ℃）で、<b>液体の内部</b>からも気体（泡）ができる。熱を加えても温度は沸点のまま</td></tr></table>'+
      '<p>山の上のように気圧が低いと、低い温度で飽和水蒸気圧が気圧に追いつくので、沸点が下がる。</p></div>'+
      '<p class="secnote">参考：日本科学未来館 科学コミュニケーターブログ「<a href="https://blog.miraikan.jst.go.jp/articles/20110724post-249.html" target="_blank" rel="noopener">洗濯物が乾く仕組み</a>」、<a href="https://note.com/sho_katsu/n/n4b876f63c5e6" target="_blank" rel="noopener">note の解説記事</a></p>'; }},
  s63:{num:4, mode:5, title:"オットーサイクル（ガソリンエンジン）", short:"オットーサイクル", sim:S42, mid:H_timebar(),
    desc:'ガソリンエンジンは、吸気・圧縮・膨張・排気の 4 つの行程をくり返す。理想化したものが<b>オットーサイクル</b>。<span class="todo">スタートを押して、ピストンの動きと p-V 図の点を見比べよう。</span><br>注目点：圧縮の曲線と膨張の曲線で囲まれた面積が、1 サイクルで気体がした仕事。',
    right:function(){ return '<div class="qcard"><p class="qt">4 つの行程とオットーサイクル</p><table class="nstab">'+
      '<tr><td>① 吸気</td><td>吸気弁が開き、ピストンが下がって混合気を吸いこむ</td></tr>'+
      '<tr><td>② 圧縮</td><td>弁を閉じてピストンが上がり、気体を急に圧縮する（断熱圧縮）</td></tr>'+
      '<tr><td>点火</td><td>点火プラグで燃やすと、体積がほぼ一定のまま圧力と温度が上がる（定積で '+tex("Q_\\mathrm{in}")+' を受け取る）</td></tr>'+
      '<tr><td>③ 膨張</td><td>高温・高圧の気体がピストンを押し下げて仕事をする（断熱膨張）</td></tr>'+
      '<tr><td>排気弁を開く</td><td>体積がほぼ一定のまま圧力が下がる（定積で '+tex("Q_\\mathrm{out}")+' を放出する）</td></tr>'+
      '<tr><td>④ 排気</td><td>ピストンが上がって、燃えたあとの気体を押し出す</td></tr></table>'+
      '<p>吸気と排気は、ほぼ大気圧のまま行き来するだけなので、p-V 図では同じ線の上を往復し、仕事には効かない。</p></div>'+
      '<div class="qcard"><p class="qt">熱効率</p><p>1 サイクルで、点火のとき高温の気体から '+tex("Q_\\mathrm{in}")+' を受け取り、排気弁を開くとき大気へ '+tex("Q_\\mathrm{out}")+' を捨てる。外にした仕事は</p>'+
      '<div class="qeq">'+tex("W=Q_\\mathrm{in}-Q_\\mathrm{out}",true)+'</div><p>（p-V 図で囲まれた面積）。熱効率は</p>'+
      '<div class="qeq">'+tex("e=\\dfrac{W}{Q_\\mathrm{in}}=1-\\left(\\dfrac{V_\\mathrm{min}}{V_\\mathrm{max}}\\right)^{\\gamma-1}",true)+'</div><p>圧縮比 '+tex("\\dfrac{V_\\mathrm{max}}{V_\\mathrm{min}}")+' が大きいほど、熱効率は高い。</p></div>'; }},

  s61:{num:3, mode:5, title:"カルノーサイクル", short:"カルノーサイクル", sim:S61, mid:H_timebar(),
    desc:'カルノーサイクルは、2 つの等温変化と 2 つの断熱変化からなる。<span class="todo">高温の温度 '+tex("T_\\mathrm{H}")+' と低温の温度 '+tex("T_\\mathrm{L}")+' を変えて、スタートを押そう。</span><br>注目点：熱効率は '+tex("e=1-\\dfrac{T_\\mathrm{L}}{T_\\mathrm{H}}")+' になり、温度の差が大きいほど大きい。',
    sliders: '<div class="pair2">'+H_slider("TH","高温の物体の温度 $T_\\mathrm{H}$",400,900,50,600)+H_slider("TL","低温の物体の温度 $T_\\mathrm{L}$",200,350,10,300)+'</div>',
    right:function(){ return '<div class="qcard"><p class="qt">カルノーサイクルの熱効率</p>'+
      '<p>A→B（温度 '+tex("T_\\mathrm{H}")+' で等温膨張）で受け取る熱、C→D（温度 '+tex("T_\\mathrm{L}")+' で等温圧縮）で放出する熱は</p>'+
      '<div class="qeq">'+tex("Q_\\mathrm{in}=nRT_\\mathrm{H}\\log_e\\dfrac{V_\\mathrm{B}}{V_\\mathrm{A}},\\quad Q_\\mathrm{out}=nRT_\\mathrm{L}\\log_e\\dfrac{V_\\mathrm{C}}{V_\\mathrm{D}}",true)+'</div>'+
      '<p>断熱変化の式 '+tex("TV^{\\gamma-1}=\\text{一定}")+' から '+tex("\\dfrac{V_\\mathrm{B}}{V_\\mathrm{A}}=\\dfrac{V_\\mathrm{C}}{V_\\mathrm{D}}")+' となるので</p>'+
      '<div class="qeq">'+tex("e=1-\\dfrac{Q_\\mathrm{out}}{Q_\\mathrm{in}}=1-\\dfrac{T_\\mathrm{L}}{T_\\mathrm{H}}",true)+'</div>'+
      '<p>（等温変化で気体がする仕事を求めるには積分を使う。）</p></div>'+
      '<div class="qcard"><p class="qt">熱力学第二法則とのつながり</p><p>同じ 2 つの温度の間ではたらく熱機関で、カルノーサイクルより熱効率の大きいものは作れない。'+tex("T_\\mathrm{L}>0")+' なので、'+tex("e=1")+'（熱を全て仕事に変える熱機関）にはならない。</p>'+
      '<p>→ <a href="thermal-energy.html#3-3">熱とエネルギー ③-3 熱力学第二法則</a></p></div>'; }}
};
var CIRC = "①②③④⑤⑥⑦⑧⑨";
var GLOBAL = {hideEq:false};

function secAddr(sid){ var d=DEFS[sid]; return (d.mode+1)+"-"+d.num; }
function secHTML(sid, first){
  var d=DEFS[sid], num=CIRC[d.mode]+"-"+d.num;
  var head='<div class="sechead"><span class="secnum">'+num+'</span><h2>'+d.title+'</h2>'+(d.headBtn||'')+'</div><div class="secdesc">'+d.desc+'</div>';
  return '<article class="sec'+(d.full? ' full' : '')+'" id="'+sid+'"><div class="sL">'+head+
    '<div class="ctrls">'+(d.opts? '<div class="row1 row1b">'+d.opts+'</div>' : '')+(d.sliders? '<div class="row2 sliders">'+d.sliders+'</div>' : '')+
    (d.playOnly? '<div class="row1 playrow"><button class="b play" type="button">▶ スタート</button>'+H_reset()+'</div>' : d.noplay? '<div class="rsrow">'+H_reset()+'</div>' : H_play(first, d.mid, H_reset()))+'</div>'+
    (d.above? d.above : '')+
    '<div class="cvwrap"><canvas class="main"></canvas></div><div class="msgbox"></div>'+(d.leftBelow? d.leftBelow() : '')+'</div>'+
    (d.right()? '<div class="sR">'+d.right()+'</div>' : '')+'</article>';
}

function buildPage(){
  var EN = "Thermodynamics";
  var atom='<svg class="atom" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#3ea0e0" stroke-width="2"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#7b5bd6" stroke-width="2" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#e07b18" stroke-width="2" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="3.6" fill="#5aa7ff"/></svg>';
  document.getElementById("hero").innerHTML =
    '<div class="hero-in"><div class="hero-top"><nav class="crumbs" aria-label="現在地"><a class="crumb-home" href="'+SITE_HOME+'" title="楽楽（らくらく）高校物理のトップページへ">'+atom+'<span>楽楽（らくらく）高校物理</span></a><span class="cs" aria-hidden="true">/</span><span class="crumb now" aria-current="page">熱力学</span><span class="kdot"></span><span class="en">'+EN+'</span></nav>'+
    '<div class="topbtns" role="group" aria-label="ページ全体の表示"><button id="btnEq" type="button"></button></div></div>'+
    '<h1 class="hero-title"><span class="t1"><span class="nb">熱力学</span></span><span class="t2">〜 気体分子運動論と熱機関 〜</span></h1>'+
    '<div class="introrow"><p class="lead2">気体の圧力や温度は、目に見えない無数の分子の運動から生まれる。分子の運動から出発し、熱を仕事に変える熱機関のしくみまでをたどる。物理基礎の熱の範囲が怪しければ<a href="thermal-energy.html">こちら（熱とエネルギー）</a>を見よう。</p>'+
    '<button id="bToc" class="tocbtn" type="button" aria-haspopup="true" aria-expanded="false"><span class="ti" aria-hidden="true"></span>コンテンツ一覧</button></div>'+
    '<div id="tocpanel" class="tocpanel" hidden></div>'+
    '<figure class="stage" aria-label="エンジンのピストンの動きと、p-V 図の上を回る状態の点"><canvas id="heroCv"></canvas>'+
    '<figcaption class="stagecap"><span class="live" aria-hidden="true"></span><span class="sct">気体は、熱を受け取って膨張し、仕事をする。1 周で気体がした仕事 '+tex(WS)+' は、p-V 図で囲まれた面積になる。</span>'+
    '<span class="stagectl" role="group" aria-label="アニメの操作"><button type="button" class="slow" aria-pressed="false" title="ゆっくり再生">🐢 スロー</button><button type="button" class="pp" aria-label="一時停止"><i></i></button></span></figcaption></figure>'+
    '<ol class="ideas">'+
    '<li><a href="#1-5"><span class="in" aria-label="①"><b>1</b></span><span class="ie">'+tex("pV=nRT")+'</span><span class="ij">気体の状態は p・V・T・n で決まる</span><span class="ia" aria-hidden="true">→</span></a></li>'+
    '<li><a href="#2-2"><span class="in" aria-label="②"><b>2</b></span><span class="ie">'+tex("\\frac{1}{2}m"+V2B+"=\\frac{3}{2}kT")+'</span><span class="ij">温度は分子の平均の運動エネルギー</span><span class="ia" aria-hidden="true">→</span></a></li>'+
    '<li><a href="#3-1"><span class="in" aria-label="③"><b>3</b></span><span class="ie ietxt">'+tex(WS)+' ＝ <i>p</i>-<i>V</i> 図の面積</span><span class="ij">気体がした仕事は面積で表せる</span><span class="ia" aria-hidden="true">→</span></a></li></ol></div>';

  document.getElementById("tabs").innerHTML='<div class="tabs-in"><div class="navsite"><a class="navhome" href="'+SITE_HOME+'" aria-label="ホーム（楽楽高校物理のトップページ）" title="ホーム（楽楽高校物理のトップページ）"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.8 12 4l8.5 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></a><button class="navpages" id="bPages" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="siteDrawer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor"/></svg><span>ページ一覧</span></button></div>'+
    MODES.map(function(m,i){ return '<button class="tab" type="button" data-mode="'+m.id+'"><span class="tn">'+CIRC[i]+'</span><span class="tl">'+m.name+'</span></button>'; }).join("")+'</div><span class="tprog" aria-hidden="true"></span>';

  var h="", first=true;
  MODES.forEach(function(m,i){
    h+='<section class="mode" id="'+m.id+'"><header class="modehead"><div class="mh-num" aria-hidden="true"><span>'+(i+1)+'</span></div><div class="mh-body"><p class="mh-en">Chapter '+String(i+1).padStart(2,"0")+' — '+m.en+'</p><h2><span class="mh-c">'+CIRC[i]+'</span>'+m.name+'</h2><p class="mh-lead">'+m.lead+'</p></div></header>'+
       (m.secs.length>1? '<div class="seclinks">'+m.secs.map(function(s){ return '<a href="#'+secAddr(s)+'" data-toc="'+s+'">'+CIRC[i]+'-'+DEFS[s].num+'　'+DEFS[s].short+'</a>'; }).join("")+'</div>' : '');
    m.secs.forEach(function(s){ h+=secHTML(s, first); first=false; });
    h+='</section>';
  });
  h+='<div class="card purpose"><p class="lead">このページの目的</p><ol>'+
     '<li>ボイル・シャルルの法則と理想気体の状態方程式 '+tex("pV=nRT")+' を、ピストンと分子の動きで納得する。</li>'+
     '<li>気体分子の運動に基づき、圧力と分子の衝突、温度と分子の平均の運動エネルギーの関係を理解する（'+tex("\\frac{1}{2}m"+V2B+"=\\frac{3}{2}kT")+'）。分子の運動に注目し、内部エネルギー '+tex("U=\\frac{3}{2}nRT")+' のイメージを掴む。</li>'+
     '<li>定積・定圧・等温・断熱の 4 つの変化を、p-V 図と '+tex("Q")+'・'+tex(WD)+'・'+tex("\\Delta U")+' の棒グラフで比べる（'+tex(WS)+'＝p-V 図の面積）。</li>'+
     '<li>p-V 図上での“1 サイクル”を自分で作れるようになり、1 サイクルの動き方の違いから、熱機関（エンジン）とヒートポンプの違いを理解する。</li></ol></div>';
  h+='<footer></footer>';
  document.getElementById("wrap").innerHTML=h;

  /* 目次 */
  var tp=document.getElementById("tocpanel");
  tp.innerHTML='<div class="tochead"><b>コンテンツ一覧</b><button type="button" class="tocx" aria-label="閉じる">×</button></div>'+
    MODES.map(function(m,i){ return '<div class="tocmode">'+CIRC[i]+' '+m.name+'</div><ul>'+m.secs.map(function(s){ return '<li><a href="#'+secAddr(s)+'" data-toc="'+s+'">'+CIRC[i]+'-'+DEFS[s].num+' '+DEFS[s].title+'</a></li>'; }).join("")+'</ul>'; }).join("");
  var bT=document.getElementById("bToc");
  var closeToc=function(){ tp.hidden=true; bT.setAttribute("aria-expanded","false"); };
  bT.addEventListener("click", function(ev){ ev.stopPropagation(); tp.hidden=!tp.hidden; bT.setAttribute("aria-expanded", tp.hidden?"false":"true"); });
  tp.querySelector(".tocx").addEventListener("click", closeToc);
  document.addEventListener("click", function(ev){ if(!tp.hidden && !tp.contains(ev.target) && ev.target!==bT) closeToc(); });
  document.addEventListener("keydown", function(ev){ if(ev.key==="Escape") closeToc(); });
  document.querySelectorAll("a[data-toc]").forEach(function(a){ a.addEventListener("click", function(ev){ ev.preventDefault(); closeToc(); gotoSec(a.dataset.toc); }); });
  /* 本文の中の「#1-2」のリンク */
  document.getElementById("wrap").addEventListener("click", function(ev){ var a=ev.target.closest && ev.target.closest('a[href^="#"]'); if(!a || a.dataset.toc || a.dataset.mode) return;
    var hs=a.getAttribute("href").slice(1); if(/^\d-\d(-\d)?$/.test(hs)){ ev.preventDefault(); history.replaceState(null,"","#"+hs); gotoHash(); } });

  /* タブ */
  document.querySelectorAll("#tabs .tab").forEach(function(b){
    b.addEventListener("click", function(){ activateMode(b.dataset.mode); history.replaceState(null,"","#"+b.dataset.mode);
      window.scrollTo({top:Math.min(window.pageYOffset, contentTop()), behavior:"auto"}); });
  });
  window.addEventListener("hashchange", function(){ gotoHash(); });

  /* 式・考え方エリアを閉じる */
  var bE=document.getElementById("btnEq");
  var sync=function(){ var on=GLOBAL.hideEq; bE.innerHTML='<span class="sw" aria-hidden="true"><i></i></span><span class="swl">式・考え方エリアを閉じる</span><span class="swv">'+(on?"ON":"OFF")+'</span>';
    bE.setAttribute("aria-pressed",on?"true":"false"); bE.classList.toggle("off",!on); document.body.classList.toggle("hideeq",on); };
  bE.addEventListener("click", function(){ GLOBAL.hideEq=!GLOBAL.hideEq; sync(); setTimeout(redrawAll,30); });
  sync();
}
var BUILT = {};
function activateMode(id){
  document.querySelectorAll(".mode").forEach(function(s){ s.classList.toggle("on", s.id===id); });
  document.querySelectorAll("#tabs .tab").forEach(function(b){ b.classList.toggle("on", b.dataset.mode===id); });
  var m=MODES.filter(function(x){ return x.id===id; })[0];
  if(m && !BUILT[id]){ BUILT[id]=true; m.secs.forEach(function(s){ DEFS[s].sim.init(document.getElementById(s)); }); }
  else if(m) setTimeout(function(){ m.secs.forEach(function(s){ DEFS[s].sim.draw(); }); }, 0);
}
function redrawAll(){ MODES.forEach(function(m){ if(BUILT[m.id]) m.secs.forEach(function(s){ DEFS[s].sim.draw(); }); }); }
function contentTop(){ var h=document.getElementById("hero"); return h? h.offsetTop+h.offsetHeight : 0; }
/* 第36回：タブ列の高さ。古い式は position が sticky のときだけ数えていたので、固定（.pin＝fixed）に切りかわったあとは 0 になり、
   節の見出しが帯の裏に約 30px もぐっていた。決め打ちせず、いまの帯の実際の高さを使う */
function tabbarH(){ var tb=document.getElementById("tabs"); if(!tb) return 0; var p=getComputedStyle(tb).position; return (p==="sticky" || p==="-webkit-sticky" || p==="fixed")? tb.getBoundingClientRect().height : 0; }
/* 節へ飛ぶ：見出し（番号のピル＋題）の上端を「帯の下端＋24px」に。KaTeX・図・canvas の描画で上の節の高さがあとから変わってもずれないよう、
   落ち着くまで何回か合わせ直す。生徒が自分でスクロールし始めたら（ホイール・タッチ・キー・マウス）合わせ直さない */
var GOTO={id:0, user:false};
["wheel","touchstart","keydown","mousedown","pointerdown","click"].forEach(function(ev){ window.addEventListener(ev, function(){ GOTO.user=true; }, {passive:true, capture:true}); });
function secHeadTop(sid){ var el=document.getElementById(sid); if(!el) return null; var h=el.querySelector(".sechead") || el; return h.getBoundingClientRect().top; }
function gotoSec(sid){
  var d=DEFS[sid]; if(!d) return;
  activateMode(MODES[d.mode].id); history.replaceState(null,"","#"+secAddr(sid));
  var my=++GOTO.id; GOTO.user=false;
  var go=function(){ if(my!==GOTO.id || GOTO.user) return; var t=secHeadTop(sid); if(t===null) return;
    var dy=t-(tabbarH()+24); if(Math.abs(dy)>=1) window.scrollTo({top: window.pageYOffset+dy, behavior:"auto"});
    /* はじめは帯がまだ流れの中（固定される前）のことがあるので、動かしたあとに帯の高さを測り直してもう一度 */
    var t2=secHeadTop(sid), dy2=t2-(tabbarH()+24); if(Math.abs(dy2)>=1) window.scrollTo({top: window.pageYOffset+dy2, behavior:"auto"}); };
  go(); requestAnimationFrame(function(){ requestAnimationFrame(go); });
  [120, 300, 600, 1000, 1600, 2400, 3500].forEach(function(ms){ setTimeout(go, ms); });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ requestAnimationFrame(go); });
}
function gotoHash(){
  var hs=(location.hash||"").slice(1);
  /* 第5回：②-1-1 のような 3 段の番号も（アドレスは #2-1-1） */
  if(/^\d-\d(-\d)?$/.test(hs)){ var sid=null; Object.keys(DEFS).forEach(function(k){ if(secAddr(k)===hs) sid=k; }); if(sid){ gotoSec(sid); return true; } }
  if(MODES.some(function(m){ return m.id===hs; })){ activateMode(hs); return true; }
  return false;
}
/* 節の共通：「すべて最初の設定に戻す」とスローのボタンを戻す */
function resetSlow(sec, run){ if(run) run.rate=1; var sb=sec.querySelector(".slowb"); if(sb) sb.classList.remove("on"); }
/* 節が画面に見えているか（見えていないときは止めておく） */
function secVisible(sec){ if(sec.offsetParent===null) return false; var r=sec.getBoundingClientRect(); return r.bottom>0 && r.top<innerHeight; }
if("scrollRestoration" in history && /^#\d-\d/.test(location.hash||"")) history.scrollRestoration="manual";   /* 第36回：アドレスの節で開くとき、前の位置にもどされないように */
document.addEventListener("DOMContentLoaded", function(){
  buildPage();
  if(!gotoHash()) activateMode("mode1");
  watchTicks(document);
  if(document.fonts){ document.fonts.load('italic 14px "KaTeX_Math"').then(function(){ redrawAll(); }); document.fonts.ready.then(function(){ redrawAll(); }); }
});

/* ===== 第11回：押すと図が動くボタンは、押した瞬間に少し浮かせる ===== */
var LIFT_SEL="#s11 .play, #s11 .valve, .sec .hbtn, .sec .mbtn, .sec .hstop, .sec .wbtn, #s12 .seg, .sec .dg, .sec .undo3, .sec .nud, .sec .back, .sec button.b.play, .sec .rst";
document.addEventListener("pointerdown", function(ev){ var b=ev.target && ev.target.closest && ev.target.closest("button"); if(!b || !b.matches(LIFT_SEL) || b.disabled) return;
  b.classList.remove("lift"); void b.offsetWidth; b.classList.add("lift"); clearTimeout(b.__lt); b.__lt=setTimeout(function(){ b.classList.remove("lift"); }, 420); }, true);
