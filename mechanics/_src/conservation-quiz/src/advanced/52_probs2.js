
/* =========================================================================
   難関大受験編 Part 5 : 問1〜問10 のデータ
   ========================================================================= */

PROBS.push(

/* ------------------------------- 問1 ------------------------------- */
{
  n:1, scene:SC11, eNote:true,
  stmt:`
    <p>なめらかで水平な床の上に、質量 $M$ の台車が置かれている。台車は<b>上が開いた箱</b>の形をしていて、
    その内側の左右の壁と、内側の床の上に置かれた質量 $m$ の小球とが、2 本の軽いばねでつながれている。</p>
    <p><b>2 本のばねのばね定数は等しくなく</b>、左のばねを $k_1$、右のばねを $k_2$（$k_1\\ne k_2$）とする。
    台車の内側も床もなめらかである。</p>
    <p>はじめ、台車を手で押さえたまま小球をつり合いの位置から右へずらして静止させ、
    <b>その状態から台車と小球を同時に静かに放す</b>。</p>`,
  ab:"<span>(a) 手を放した直後</span><span>(b) 小球が反対側にいちばん寄ったとき</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"yes", e:"yes"},
  opts:{p:["yes","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>小球と台車がおよぼし合うのは<b>ばねの弾性力（内力）</b>だけである。
    弾性力は全部で 4 つ（左のばねの両端に 2 つ、右のばねの両端に 2 つ）。
    <b>同じばねの両端にはたらく 2 力は大きさが等しく向きが逆</b>だが、$k_1\\ne k_2$ なので
    左のばねの力と右のばねの力は大きさがちがう。それでも 4 つすべてが内力なので、和をとれば $0$ になる。
    鉛直方向では重力と床からの垂直抗力がつり合い、床はなめらかなので水平方向の外力はない。
    したがって<b>外力の力積が 0</b> で、運動量の総和は保存される。はじめが静止なので</p>
    <div class="eq">$$m v + M V = 0 \\qquad\\Longrightarrow\\qquad |V| = \\frac{m}{M}\\,|v|$$</div>
    <p>つまり小球が右へ動けば台車は必ず左へ動く。$m:M=1:3$ なら速さの比は $3:1$ である。</p>
    <div class="kv"><b>重心で考える</b>：運動量の総和が $0$ ということは、系の<b>重心が静止したまま</b>ということ。
    小球が右へ $x$ 動けば台車は左へ $\\dfrac{m}{M}x$ 動く。難関大では「重心は動かない」を出発点にすると一気に見通しがよくなる。</div>

    <h3>② 力学的エネルギーの総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>ばねの弾性力は<b>保存力</b>で、床も台車の内側もなめらかだから非保存力の仕事はない。</p>
    <div class="eq">$$\\tfrac12 m v^{2}+\\tfrac12 M V^{2}+\\tfrac12 (k_1+k_2) x^{2}=\\text{一定}$$</div>
    <p>ここで $x$ は小球の台車に対するずれ。2 本のばねは同じだけ伸び縮みするので、
    合わせて<b>ばね定数 $k_1+k_2$ の 1 本のばね</b>とみなせる。$V=-\\dfrac{m}{M}v$ を代入すると、
    見かけ上「質量 $\\mu=\\dfrac{mM}{m+M}$（換算質量）の 1 物体がばね定数 $k_1+k_2$ で単振動する」式になる。
    周期は $T=2\\pi\\sqrt{\\dfrac{\\mu}{k}}$ で、$M$ が有限だと単独のばね振り子より<b>短くなる</b>。</p>
    <div class="concl">結論：① 保存される　② 保存される。<br>
    適用範囲の図では、<b>2 つの円が重なる部分</b>にあたる。</div>
    <div class="warn"><b>ここに注意</b>：「台車が動くからエネルギーが逃げる」わけではない。
    台車が得た運動エネルギーも<b>系の中</b>にある。外に逃がすのは摩擦などの非保存力だけである。</div>`
},

/* ------------------------------- 問2 ------------------------------- */
{
  n:2, scene:SC12, eNote:true,
  stmt:`
    <p>なめらかで水平な床の上で、質量 $m$ の台車 A が、ばね定数 $k$ の軽いばねで<b>壁につながれて</b>静止している
    （ばねははじめ自然長）。そこへ、同じ質量 $m$ の台車 B が速さ $v_0$ で走ってきて A に衝突する。
    衝突は<b>弾性衝突</b>（はねかえり係数 $e=1$）である。</p>`,
  ab:"<span>(a) 衝突直前</span><span>(b) ばねが最も縮んだとき</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"no", e:"yes"},
  opts:{p:["yes","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#c0392b">保存されない</span></h3>
    <p>「衝突だから運動量保存」と即断してはいけない。保存されるのは<b>外力の力積が無視できる区間だけ</b>である。</p>
    <ul style="margin:.3em 0 .6em 1.2em">
      <li><b>衝突の一瞬（接触している間）</b>…… ばねはまだ自然長で力 $0$。はたらくのは A と B が押し合う内力だけ。
      よってこの区間では運動量は保存され、同質量の弾性衝突なので<b>速度が入れかわる</b>（B は静止、A が $v_0$）。</li>
      <li><b>その後 (b) までの間</b>…… A がばねを縮めると、<b>壁</b>がばねを通して系を押し返す。これは<b>外力</b>である。</li>
    </ul>
    <p>したがって (a) から (b) までを通して見ると</p>
    <div class="eq">$$\\text{(a)}\\;\\; m v_0 \\qquad\\longrightarrow\\qquad \\text{(b)}\\;\\; 0$$</div>
    <p>で保存されない。外力（壁）が $-mv_0$ の力積を与えたのである。</p>
    <div class="kv"><b>系の取り方</b>：もし「A・B・ばね・<b>壁（＝地球）</b>」まで含めて系とすれば運動量は保存される。
    地球が受け取る運動量は、その巨大な質量のためにほとんど速度に現れないだけである。</div>

    <h3>② 力学的エネルギーの総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>はたらく力は、弾性衝突の力（運動エネルギーを失わない）とばねの弾性力（<b>保存力</b>）だけ。床もなめらかで摩擦はない。
    しかも壁は動かないので、<b>外力は仕事をしない</b>。</p>
    <div class="eq">$$\\tfrac12 m v_0^{2}\\;=\\;\\tfrac12 k x_{\\max}^{2}
      \\qquad\\Longrightarrow\\qquad x_{\\max}=v_0\\sqrt{\\frac{m}{k}}$$</div>
    <p>実際、この後 A はばねに押し返されてもう一度 B に衝突し、A は静止して B が速さ $v_0$ で逆向きに走り去る。
    運動量は $+mv_0 \\to -mv_0$ と<b>向きが変わった</b>のに、力学的エネルギーは最初から最後までずっと $\\tfrac12 mv_0^2$ のままである。</p>
    <div class="concl">結論：① 保存されない　② 保存される。<br>
    適用範囲の図では、<b>力学的エネルギー保存の円だけに入る部分</b>にあたる。</div>
    <div class="warn"><b>よくある誤り</b>：「外力があるとエネルギーも保存しない」ではない。
    運動量を変えるのは<b>力積</b>、力学的エネルギーを変えるのは<b>仕事</b>。壁は力を出しても動かないので仕事は $0$ である。</div>`
},

/* ------------------------------- 問3 ------------------------------- */
{
  n:3, scene:SC13,
  stmt:`
    <p>なめらかで水平な床の上に、傾角 $\\theta$ のなめらかな斜面をもつ質量 $M$ の斜め台が置かれている。
    <b>斜め台は床の上を自由に動くことができる</b>。はじめ、斜め台も小球も静止している。</p>
    <p>質量 $m$ の小球を、斜面の真上のある高さの点から<b>静かに放す</b>。
    小球は自由落下して斜面に当たり、はね返った。
    斜面に垂直な向きのはねかえり係数は $e=1$（弾性衝突）である。</p>`,
  ab:"<span>(a) 小球が最初の高さにあるとき</span><span>(b) はね返った直後</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"hx", e:"yes"},
  opts:{p:["yes","hx","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#c2700f">水平方向のみ保存される</span></h3>
    <p>(a) から (b) までを、<b>落下中</b>と<b>衝突中</b>に分けて外力を確かめる。</p>
    <ul style="margin:.3em 0 .6em 1.2em">
      <li><b>落下中</b> …… 外力は<b>重力（鉛直）</b>だけ。水平方向には外力がないので、水平成分は $0$ のまま。
      鉛直成分は $0$ から $-mv_0$ へと<b>増えていく</b></li>
      <li><b>衝突中</b> …… 小球と斜め台がおよぼし合う<b>斜面に垂直な抗力</b>は<b>内力</b>。
      いっぽう<b>床が斜め台におよぼす垂直抗力</b>は<b>外力</b>で、衝突の瞬間だけ非常に大きくなる。
      ただしその向きは<b>鉛直</b>である</li>
    </ul>
    <p>つまり (a)→(b) のあいだ、外力はつねに<b>鉛直</b>を向いている。だから</p>
    <div class="eq">$$\\text{水平：}\\quad 0 = m v_x' + M V' \\qquad(\\text{保存される})$$</div>
    <div class="eq">$$\\text{鉛直：}\\quad 0 \\;\\longrightarrow\\; m v_y' \\;(\\ne 0) \\qquad(\\text{保存されない})$$</div>
    <p>数値（$m=1.0$ kg、$M=3.0$ kg、$\\theta=30^\\circ$、$v_0=4.0$ m/s、$e=1$）で計算すると</p>
    <div class="eq">$$\\vec v'=(-3.20,\\;+1.54)\\ \\text{m/s},\\qquad V'=+1.07\\ \\text{m/s}$$</div>
    <div class="eq">$$\\text{水平：}\\;1.0\\times(-3.20)+3.0\\times(+1.07)=0,\\qquad
      \\text{鉛直：}\\;0 \\longrightarrow +1.54\\ \\text{kg·m/s}$$</div>
    <div class="kv"><b>難関大での使い方</b>：斜面がある衝突では、力の向きを「<b>斜面に垂直</b>」と「<b>鉛直</b>」に分けて考える。
    内力は斜面に垂直、床からの外力は鉛直。<b>外力が向いていない方向＝水平方向</b>だけが保存される。
    「重心の水平位置が動かない」と言いかえてもよい。</div>

    <h3>② 力学的エネルギーの総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>はたらく力を仕事の観点で分ける。</p>
    <ul style="margin:.3em 0 .6em 1.2em">
      <li>保存力 …… <b>重力</b>（位置エネルギーとして数える）</li>
      <li>非保存力 …… <b>なし</b>。斜面も床もなめらかで摩擦はなく、はねかえり係数が $e=1$ なので衝突でも失われない。
      床からの垂直抗力は鉛直向きだが、台は水平にしか動かないので<b>仕事は $0$</b></li>
    </ul>
    <div class="eq">$$mgh \\;=\\; \\tfrac12 m v'^{2}+\\tfrac12 M V'^{2}+mgh' \\;=\\; 13.7\\ \\text{J}\\;(\\text{一定})$$</div>
    <div class="concl">結論：① 水平方向のみ保存される　② 保存される。<br>
    適用範囲の図では、<b>2 つの円が重なる部分</b>にあたる（ただし運動量は水平方向に限る）。</div>
    <div class="warn"><b>ここが大事</b>：①と②は<b>まったく別の基準</b>で決まる。
    ①は「外力の<b>力積</b>があるか」、②は「非保存力の<b>仕事</b>があるか」。
    この問題では床が大きな外力を出す（→①はくずれる）のに、その力は仕事をしない（→②は成り立つ）。
    <b>「外力があるからエネルギーも保存しない」は誤り</b>である。</div>`
}

,

/* ------------------------------- 問4 ------------------------------- */
{
  n:4, scene:SC14,
  stmt:`
    <p>問 3 と同じ装置で、斜め台の底面の両側に<b>ストッパー</b>を置き、
    斜め台が床の上を<b>動かないように固定</b>した。</p>
    <p>質量 $m$ の小球を、問 3 とまったく同じ高さから<b>静かに放す</b>。
    小球は自由落下して斜面に当たり、はね返った。
    斜面に垂直な向きのはねかえり係数は $e=1$（弾性衝突）である。</p>`,
  ab:"<span>(a) 小球が最初の高さにあるとき</span><span>(b) はね返った直後</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"no", e:"yes"},
  opts:{p:["yes","hx","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#c0392b">保存されない</span></h3>
    <p>問 3 との違いは<b>ストッパーがあること</b>だけである。しかしこれで結論が変わる。</p>
    <ul style="margin:.3em 0 .6em 1.2em">
      <li>小球と斜め台がおよぼし合う<b>斜面に垂直な抗力</b> …… <b>内力</b></li>
      <li><b>ストッパーと床が台におよぼす力</b> …… <b>外力</b>。台が動かないよう、<b>水平にも鉛直にも</b>支える</li>
      <li>重力 …… 外力（鉛直）</li>
    </ul>
    <p>外力が水平方向にも鉛直方向にもはたらくので、どちらの成分も保存されない。数値で見ると</p>
    <div class="eq">$$\\vec v'=(-3.46,\\;+2.00)\\ \\text{m/s}$$</div>
    <div class="eq">$$\\text{水平：}\\; 0 \\longrightarrow -3.46\\ \\text{kg·m/s},\\qquad
      \\text{鉛直：}\\; 0 \\longrightarrow +2.00\\ \\text{kg·m/s}$$</div>
    <div class="kv"><b>問 3 との対比</b>：台が自由に動けるときは、台が受け取った水平方向の運動量が<b>系の中</b>に残るので水平成分は保存された。
    台を固定すると、その運動量は<b>ストッパーを通して地球へ逃げてしまう</b>。
    「固定されているか、動けるか」で①の答えが変わることを必ず確認しよう。</div>

    <h3>② 力学的エネルギーの総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>斜面はなめらかで、はねかえり係数は $e=1$。しかも<b>ストッパーも床も動かないので、外力は仕事をしない</b>。
    だから非保存力の仕事は $0$ で、力学的エネルギーは保存される。</p>
    <div class="eq">$$mgh=\\tfrac12 m v'^{2}+mgh'=13.7\\ \\text{J}\\;(\\text{一定})$$</div>
    <p>実際、はね返った直後の速さは $\\sqrt{3.46^{2}+2.00^{2}}=4.0$ m/s で、当たる直前と同じである。</p>
    <div class="concl">結論：① 保存されない　② 保存される。<br>
    適用範囲の図では、<b>力学的エネルギー保存の円だけに入る部分</b>にあたる（基本編の問 8・この編の問 2 と同じ位置）。</div>
    <div class="warn"><b>問 3 とならべて覚える</b>：3 と 4 は<b>②はどちらも保存され、①だけが変わる</b>。
    エネルギーを決めるのは「なめらかか」「$e=1$ か」、運動量を決めるのは「外力がどの向きにあるか」。
    2 つの保存則を<b>別々に</b>判断する練習として、この 2 問を必ずセットで見直そう。</div>`
}

,

/* ------------------------------- 問5 ------------------------------- */
{
  n:5, scene:SC15,
  stmt:`
    <p>なめらかで水平な床の上（図は<b>真上から見た図</b>）に、質量 $m$ の小球 A と質量 $M$ の小球 B があり、
    長さ $L$ の軽いひもで結ばれている。</p>
    <p>2 球に適当な初速度を与えたところ、2 球はひもをぴんと張ったまま、
    共通の<b>重心のまわりを角速度 $\\omega$ で等速円運動</b>した。</p>`,
  ab:"<span>(a) はじめの位置</span><span>(b) 半回転したとき</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"yes", e:"yes"},
  opts:{p:["yes","hx","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>2 球がおよぼし合うのは<b>ひもの張力（内力）</b>だけである。作用・反作用の法則より大きさは等しく向きは逆で、和は $0$。
    鉛直方向では重力と垂直抗力がつり合い、床はなめらかなので水平方向の外力もない。</p>
    <div class="eq">$$m\\vec v + M\\vec V = \\vec 0\\qquad(\\text{はじめから終わりまでずっと})$$</div>
    <p>つまり運動量の総和は $\\vec 0$ のままで保存される。これは<b>重心が動かない</b>ことと同じ意味である。</p>
    <div class="kv"><b>半径の比</b>：重心が動かないので $m r_1 = M r_2$、$r_1+r_2=L$。よって
    $r_1=\\dfrac{M}{m+M}L,\\; r_2=\\dfrac{m}{m+M}L$。$m:M=1:3$ なら $r_1:r_2=3:1$ で、
    <b>軽いほうが大きく回る</b>。$m=1.0$ kg、$M=3.0$ kg、$L=2.0$ m なら $r_1=1.5$ m、$r_2=0.5$ m である。</div>

    <h3>② 力学的エネルギーの総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>ひもの張力はつねに<b>速度に垂直</b>（円の中心を向く向心力）なので、<b>仕事をしない</b>。
    床はなめらかで摩擦もない。したがって 2 球の速さはそれぞれ一定に保たれ、</p>
    <div class="eq">$$\\tfrac12 m (r_1\\omega)^{2}+\\tfrac12 M (r_2\\omega)^{2}
      =\\tfrac12(1.0)(3.0)^2+\\tfrac12(3.0)(1.0)^2=6.0\\ \\text{J}\\;=\\;\\text{一定}$$</div>
    <p>張力は「向きを変える」だけで「速さを変えない」――これが等速円運動の本質である。</p>
    <div class="concl">結論：① 保存される　② 保存される。<br>
    適用範囲の図では、<b>2 つの円が重なる部分</b>にあたる。</div>
    <div class="warn"><b>ここに注意</b>：「速度の向きが変わっているのだから運動量は保存されないのでは？」と思いがちだが、
    問われているのは<b>2 物体の運動量の総和</b>である。個々の運動量 $m\\vec v$、$M\\vec V$ は向きを変え続けるが、
    その和はつねに $\\vec 0$ で変わらない。</div>`
},

/* ------------------------------- 問6 ------------------------------- */
{
  n:6, scene:SC16, eNote:"万有引力による位置エネルギーを含む",
  stmt:`
    <p>宇宙空間の、まわりに他の天体がまったくない場所に、質量 $M$ の地球と質量 $m$ の月がある。</p>
    <p>2 天体は互いの<b>万有引力だけ</b>で、共通の重心のまわりを角速度 $\\omega$ で等速円運動している。
    これを<b>共通重心上の観測者</b>から見る。</p>`,
  ab:"<span>(a) はじめの位置</span><span>(b) 半回転したとき</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"yes", e:"yes"},
  opts:{p:["yes","hx","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>地球と月が引き合う<b>万有引力は内力</b>（作用・反作用）である。まわりに他の天体がないので、<b>外力は 0</b>。
    したがって運動量の総和は変わらない。共通重心上の観測者から見れば、その総和はつねに</p>
    <div class="eq">$$m\\vec v + M\\vec V = \\vec 0$$</div>
    <p>である。2 天体の運動量は、大きさが等しく向きが正反対で、いつでも打ち消し合う。</p>
    <div class="kv"><b>この観測者で考えてよい理由</b>：外力が $0$ だから、重心は<b>等速直線運動（または静止）</b>をする。
    等速で動く座標系は<b>慣性系</b>なので、そこでも運動方程式・運動量保存・エネルギー保存がそのまま使える。
    <b>「重心とともに動く観測者に乗る」</b>のは、難関大の 2 体問題でいちばん強力な道具である。</div>
    <div class="kv"><b>軌道半径の比</b>：重心が動かないので $m r_1 = M r_2$、$r_1+r_2=L$。よって
    $r_1=\\dfrac{M}{m+M}L,\\; r_2=\\dfrac{m}{m+M}L$。$m:M=1:3$ なら、
    軽い月のほうが $3$ 倍大きい円をえがき、速さも $3$ 倍である。</div>

    <h3>② 力学的エネルギーの総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>はたらく力は万有引力だけで、これは<b>保存力</b>である。摩擦のような非保存力はない。</p>
    <div class="eq">$$\\tfrac12 m v^{2}+\\tfrac12 M V^{2}
      +\\left(-G\\frac{mM}{L}\\right)=\\text{一定}$$</div>
    <p>軌道は円なので中心間の距離 $L$ は一定に保たれ、万有引力による位置エネルギーも一定。
    それぞれの速さも一定なので、総和はもちろん一定である。</p>
    <div class="concl">結論：① 保存される　② 保存される。<br>
    適用範囲の図では、<b>2 つの円が重なる部分</b>にあたる。</div>
    <div class="warn"><b>ここに注意</b>：力学的エネルギーを数えるときは、<b>万有引力による位置エネルギー
    $U=-G\\dfrac{mM}{r}$ を忘れない</b>こと。運動エネルギーだけを見ていると、
    だ円軌道の場合に「保存していない」と誤解してしまう。</div>`
},

/* ------------------------------- 問7 ------------------------------- */
{
  n:7, scene:SC17, eNote:"万有引力による位置エネルギーを含む",
  stmt:`
    <p>問 6 と同じ地球（質量 $M$）と月（質量 $m$）が、こんどは<b>太陽のまわりを半径 $R$ の円軌道で公転</b>している。
    地球と月は、たがいの万有引力で重心のまわりを回りながら、全体として太陽のまわりを回っている。</p>
    <p><b>地球と月の 2 天体だけ</b>を「系」とみなして考える。太陽は十分質量が大きく、動かないとする。</p>`,
  ab:"<span>(a) はじめの位置</span><span>(b) 半分公転したとき</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"no", e:"yes"},
  opts:{p:["yes","hx","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#c0392b">保存されない</span></h3>
    <p>系を「地球＋月」に限ると、力は次のように分かれる。</p>
    <ul style="margin:.3em 0 .6em 1.2em">
      <li>地球と月がおよぼし合う万有引力 …… <b>内力</b></li>
      <li><b>太陽が地球・月を引く万有引力</b> …… <b>外力</b></li>
    </ul>
    <p>外力があるので運動量は保存されない。実際、系の運動量の総和は</p>
    <div class="eq">$$m\\vec v+M\\vec V=(m+M)\\vec V_G$$</div>
    <p>で、<b>大きさ</b>は $(m+M)R\\Omega$ で一定だが、$\\vec V_G$ は公転にともなって<b>向きが変わり続ける</b>。
    半分公転した (b) では、(a) とちょうど<b>逆向き</b>になっている。運動量は<b>ベクトル</b>なので、これは保存されていない。</p>
    <div class="kv"><b>系の取り方で答えが変わる</b>：問 6（まわりに何もない）では保存され、問 7（太陽がある）では保存されない。
    もし<b>太陽まで含めて</b>系とすれば、太陽の万有引力は内力になり、ふたたび運動量は保存される。
    「どこまでを系とみるか」を最初に宣言する習慣をつけよう。</div>

    <h3>② 力学的エネルギーの総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>太陽の万有引力も、地球–月の万有引力も、どちらも<b>保存力</b>である。非保存力ははたらいていない。</p>
    <div class="eq">$$\\tfrac12 m v^{2}+\\tfrac12 M V^{2}
      -G\\frac{mM}{L}-G\\frac{M_{\\odot}(m+M)}{R}=\\text{一定}$$</div>
    <p>軌道はどちらも円なので $R$ も $L$ も一定で、位置エネルギーは変わらない。
    運動エネルギーの和も一定なので、力学的エネルギーの総和は保存される。</p>
    <div class="concl">結論：① 保存されない　② 保存される。<br>
    適用範囲の図では、<b>力学的エネルギー保存の円だけに入る部分</b>にあたる（問 2 と同じ位置）。</div>
    <div class="warn"><b>ここに注意</b>：外力があっても、その外力が<b>保存力</b>なら、
    位置エネルギーとして数え入れることで力学的エネルギーは保存される。
    <b>①（力積で判断）と②（仕事で判断）はまったく別の基準</b>だと、あらためて確認しよう。</div>`
},

/* ------------------------------- 問8 ------------------------------- */
{
  n:8, scene:SC18, eNote:"重力による位置エネルギーを含む",
  stmt:`
    <p>質量 $m$ の小球 A、B が、長さ $l$ の軽いひもの両端につながれている。
    図のように水平な天井に、小球 A、B を $l$ だけ離して固定した（ひもはぴんと張っている）。
    小球 B を固定した点を O とする。ひもの質量は無視できるものとする。</p>
    <p>まず、<b>小球 B を固定したまま小球 A を静かにはなす</b>。
    小球 A が初めて最下点（$\\theta=\\dfrac{\\pi}{2}$）に達したときに、<b>小球 B を静かにはなした</b>。
    この時刻を $t=0$ とする。</p>`,
  ab:"<span>(a) <i>t</i> = 0 のとき</span><span>(b) 小球 A が共通重心のまわりを半周したとき</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"hx", e:"yes"},
  opts:{p:["yes","hx","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#c2700f">水平方向のみ保存される</span></h3>
    <p>$t=0$ で B を放したあと、2 球にはたらく力は次の 2 種類しかない。</p>
    <ul style="margin:.3em 0 .6em 1.2em">
      <li><b>ひもの張力</b> …… A と B が引き合う力なので<b>内力</b></li>
      <li><b>重力</b> …… <b>外力</b>。ただし向きは<b>鉛直</b>だけ</li>
    </ul>
    <p>天井が B を支える力は、B をはなした瞬間になくなっている。
    したがって<b>水平方向には外力がまったくない</b>ので</p>
    <div class="eq">$$\\text{水平：}\\quad m v_0 = \\text{一定}\\qquad\\left(v_0=\\sqrt{2gl}\\,\\right)$$</div>
    <div class="eq">$$\\text{鉛直：}\\quad 0 \\;\\longrightarrow\\; -2mg\\,t \\qquad(\\text{保存されない})$$</div>
    <p>数値（$m=1.0$ kg、$l=0.50$ m）では $v_0=3.13$ m/s なので、水平成分はずっと $3.13$ kg·m/s。
    半周するまでの時間は $t=\\pi\\sqrt{\\dfrac{l}{2g}}=0.50$ s で、そのとき鉛直成分は $-9.8$ kg·m/s になっている。</p>
    <div class="kv"><b>重心で見るとよくわかる</b>：外力は重力だけなので、系の重心は
    <b>水平方向は等速・鉛直方向は自由落下</b>、つまり<b>放物運動</b>をする。
    2 球は重心のまわりを半径 $\\dfrac{l}{2}$、角速度 $\\omega=\\dfrac{v_0}{l}$ で等速円運動する。
    半周の時間は $\\dfrac{\\pi}{\\omega}=\\dfrac{\\pi l}{v_0}=\\pi\\sqrt{\\dfrac{l}{2g}}$ である。</div>
    <div class="warn"><b>区間の取り方に注意</b>：$t=0$ より<b>前</b>は B が天井に固定されており、
    天井が B におよぼす力（外力）に水平成分があるので、水平方向の運動量も保存されない
    （$0 \\to mv_0$ と増えていく）。アニメのグラフで、$t=0$ より前の区間を見て確かめよう。</div>

    <h3>② 力学的エネルギーの総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>はたらく力 → 保存力：<b>重力</b>。非保存力：<b>なし</b>。</p>
    <p>ひもの張力は内力であり、しかも<b>伸び縮みしないひも</b>なので、A にする仕事と B にする仕事は
    たがいに打ち消し合って和は $0$ になる（重心系で見れば、張力はつねに速度に垂直である）。</p>
    <div class="eq">$$\\tfrac12 m v_{\\rm A}^{2}+\\tfrac12 m v_{\\rm B}^{2}+mgy_{\\rm A}+mgy_{\\rm B}=\\text{一定}$$</div>
    <p>じつは A をはなした瞬間から (b) まで<b>ずっと</b>一定である
    （B を固定していた区間でも、天井は動かない B を支えるだけで仕事をしない）。
    アニメのエネルギーグラフで、黒い太線がまっすぐなことを確かめよう。</p>
    <div class="concl">結論：① 水平方向のみ保存される　② 保存される。<br>
    適用範囲の図では、<b>2 つの円が重なる部分</b>にあたる（ただし運動量は水平方向に限る）。問 3 と同じ位置である。</div>
    <div class="warn"><b>ここが大事</b>：①と②は別の基準で決まる。
    重力は「外力」だから①をこわす（鉛直成分は保存されない）が、
    同時に「保存力」だから②はこわさない（位置エネルギーとして数えられる）。
    <b>同じ 1 つの力が、①では外力・②では保存力としてはたらく</b>——ここを混同しないこと。</div>`
},

/* ------------------------------- 問9 ------------------------------- */
{
  n:9, scene:SC19, eNote:"質量欠損のエネルギーは含めない",
  stmt:`
    <p>宇宙空間で静止している質量 $M$ の原子核が、質量 $m$ の $\\alpha$ 粒子（ヘリウム原子核）を放出して、
    質量 $M-m$ の娘核に変わった（$\\alpha$ 崩壊）。</p>
    <p>まわりに他の物体はなく、重力の影響は無視できるものとする。</p>`,
  ab:"<span>(a) 崩壊前</span><span>(b) 崩壊後</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"yes", e:"no"},
  opts:{p:["yes","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>核が 2 つに分かれるときに押し合う力は、$\\alpha$ 粒子と娘核の間ではたらく<b>内力</b>である。
    まわりに他の物体がないので<b>外力は 0</b>。したがって運動量の総和は、はじめの $0$ のまま保存される。</p>
    <div class="eq">$$0 = m v + (M-m)V \\qquad\\Longrightarrow\\qquad |V|=\\frac{m}{M-m}|v|$$</div>
    <p>つまり $\\alpha$ 粒子と娘核は必ず<b>正反対の向き</b>に飛び出し、速さの比は<b>質量の逆比</b>になる。
    実際の $\\alpha$ 崩壊では娘核が $\\alpha$ 粒子の 50 倍以上重いので、娘核はほとんど動かず、
    <b>放出されるエネルギーのほとんどを $\\alpha$ 粒子が運動エネルギーとして持ち去る</b>。</p>
    <div class="kv"><b>入試での使い方</b>：「静止していたものが 2 つに分かれる」型は、基本編の問 5（ばねによる分裂）とまったく同じ構造である。
    核反応でも運動量保存はそのまま使える。$\\alpha$ 粒子の運動エネルギー $K_\\alpha$ と娘核の $K_M$ の比は、
    $K=\\dfrac{p^2}{2m}$ と $|p|$ が等しいことから $K_\\alpha : K_M = (M-m) : m$ になる。</div>

    <h3>② 力学的エネルギーの総和 … <span style="color:#c0392b">保存されない</span></h3>
    <p>崩壊前は静止していたので運動エネルギーは $0$、位置エネルギーも考えなくてよい。
    ところが崩壊後には 2 つの破片が動いているので、力学的エネルギーは<b>増えている</b>。</p>
    <div class="eq">$$0 \\;\\longrightarrow\\; \\tfrac12 m v^{2}+\\tfrac12 (M-m)V^{2}\\;(\\gt 0)$$</div>
    <p>増えたぶんは、<b>もとの原子核が $\\alpha$ 粒子と娘核に変わるときの「質量欠損」によるエネルギー</b>から来たものである。
    崩壊の前後で質量の和はごくわずかに減っており、その差を $\\Delta m$ とすると、
    アインシュタインの関係 $E=\\Delta m c^{2}$ の分だけエネルギーが生まれ、それが 2 つの破片の運動エネルギーになった。
    <b>力学的エネルギーだけを見れば、保存していない</b>。</p>
    <div class="concl">結論：① 保存される　② 保存されない。<br>
    適用範囲の図では、<b>運動量保存の円だけに入る部分</b>にあたる（非弾性衝突と同じ位置。ただしこちらは<b>増える</b>側）。</div>
    <div class="warn"><b>ここに注意</b>：非弾性衝突では力学的エネルギーは<b>減る</b>が、崩壊や爆発では<b>増える</b>。
    どちらも「力学的エネルギーは保存しない」で同じ仲間である。増えるか減るかではなく、
    <b>力学的エネルギー以外との出入りがあるかどうか</b>で判断すること。</div>`
},

/* ------------------------------- 問10 ------------------------------- */
{
  n:10, scene:SC20, eNote:"X 線のエネルギーを含む",
  stmt:`
    <p>静止している電子（質量 $m$）に<b>波長 $\\lambda$ の X 線</b>を当てたところ、
    X 線は入射方向から角 $\\theta$ だけ曲げられて散乱し（散乱 X 線の波長を $\\lambda^{\\prime}$ とする）、
    電子は角 $\\varphi$ の向きに速さ $v$ ではね飛ばされた（<b>コンプトン効果</b>）。</p>
    <p>X 線（光子）は、エネルギー $\\dfrac{hc}{\\lambda}$ と運動量 $\\dfrac{h}{\\lambda}$ をもつと考えてよい。
    まわりに他の物体はない。<b>X 線と電子の 2 つ</b>を「系」とみなして考える。</p>`,
  ab:"<span>(a) 衝突前</span><span>(b) 衝突後</span><span style='margin-right:0'>を比べたとき、</span>",
  ans:{p:"yes", e:"yes"},
  opts:{p:["yes","hx","no"], e:["yes","no"]},
  exp:`
    <h3>① 運動量の総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>X 線（光子）と電子がおよぼし合う力は<b>内力</b>だけで、外力はまったくない。
    だから運動量は<b>ベクトルとして</b>保存される。$x$ 成分・$y$ 成分に分けて式を立てる。</p>
    <div class="eq">$$x\\ \\text{方向：}\\quad \\frac{h}{\\lambda}
      =\\frac{h}{\\lambda^{\\prime}}\\cos\\theta + mv\\cos\\varphi$$</div>
    <div class="eq">$$y\\ \\text{方向：}\\quad 0
      =\\frac{h}{\\lambda^{\\prime}}\\sin\\theta - mv\\sin\\varphi$$</div>
    <p>数値（$m=4.0$、入射 X 線 $h/\\lambda=3.0$、$\\theta=60^\\circ$、$c=1$ とする相対値）では
    $h/\\lambda^{\\prime}=2.11$、$mv=2.67$、$\\varphi=43^\\circ$ となり</p>
    <div class="eq">$$x：2.11\\cos 60^\\circ+2.67\\cos 43^\\circ=1.06+1.94=3.00,\\qquad
      y：2.11\\sin 60^\\circ-2.67\\sin 43^\\circ=1.83-1.83=0$$</div>
    <div class="kv"><b>光子も運動量をもつ</b>：質量が $0$ でも運動量はもつ、というのが量子論の要点である。
    ふつうの 2 球の斜めの衝突（基本編の問 6）とまったく同じように、
    <b>運動量保存を $x$・$y$ に分けて 2 式、エネルギー保存で 1 式</b>を立てればよい。</div>

    <h3>② エネルギーの総和 … <span style="color:#1c8f4a">保存される</span></h3>
    <p>熱や変形にエネルギーを捨てるしくみがないので、<b>X 線のエネルギーを数え入れれば</b>総和は保存される。</p>
    <div class="eq">$$\\frac{hc}{\\lambda}=\\frac{hc}{\\lambda^{\\prime}}+\\frac12 mv^{2}$$</div>
    <p>上の数値では $3.00 = 2.11 + 0.89$ でぴたりと合う。
    X 線はエネルギーの一部を電子にわたすので、散乱 X 線は<b>振動数が下がり、波長がのびる</b>
    （$\\lambda^{\\prime}/\\lambda = 3.00/2.11 = 1.42$ 倍）。</p>
    <p>この 3 つの式から $\\varphi$ を消去すると、有名な<b>コンプトンの式</b></p>
    <div class="eq">$$\\lambda^{\\prime}-\\lambda=\\frac{h}{mc}\\,(1-\\cos\\theta)$$</div>
    <p>が導かれる。$\\theta=0$（まっすぐ進む）なら波長は変わらず、$\\theta=180^\\circ$（真後ろ）で最大にのびる。</p>
    <div class="concl">結論：① 保存される　② 保存される。<br>
    適用範囲の図では、<b>2 つの円が重なる部分（弾性衝突と同じ位置）</b>にあたる。</div>
    <div class="warn"><b>ここに注意</b>：「力学的エネルギー」はふつう運動エネルギーと位置エネルギーの和を指すが、
    この問題では<b>X 線のエネルギー $hc/\\lambda$</b> も数え入れている。
    <b>「何をエネルギーとして数えるか」を決めてから保存を論じる</b>——これが難関大で問われる姿勢である。
    問 9（$\\alpha$ 崩壊）では質量欠損のエネルギーを数えなかったので「保存しない」、
    この問題では X 線のエネルギーを数えたので「保存する」。基準のとり方で答えが変わることを意識しよう。</div>`
}

);

/* =========================================================================
   短い解説（3 点セット）  難関大受験編 問1〜10
   ========================================================================= */
const BRIEF = {

1:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  台車の中で小球が左右に振動し、台車はいつも小球と逆向きに動く。全体としては行ったり来たりするだけ。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：2 本のばねの弾性力（小球に 2 つ、左右の壁に 1 つずつ、全部で 4 つ。同じばねの両端は大きさが等しいが、$k_1\\ne k_2$ なので左右では大きさがちがう）。
  外力：重力・床からの垂直抗力（つり合う）。
  <b>よって運動量は保存する（$0$ のまま＝重心は動かない）。</b></div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  はたらく力 → 保存力：ばねの弾性力。非保存力：なし（床も台車の内側もなめらか）。
  <b>よって力学的エネルギーは保存する。</b></div>`,

2:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  B が A に弾性衝突して速度が入れかわり、A がばねを縮めてはね返り、もう一度 B に当たって B が逆向きに走り去る。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：衝突のとき A と B が押し合う力。外力：重力・垂直抗力（つり合う）＋<b>壁がばねを通しておよぼす力</b>。
  <b>よって (a)(b) 間では運動量は保存しない（$mv_0 \\to 0$）。</b>
  （ただし衝突している一瞬だけはばねが自然長で力 $0$ なので、その間は保存する。）</div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  はたらく力 → 保存力：ばねの弾性力。非保存力：なし（$e=1$、壁は動かないので仕事をしない）。
  <b>よって力学的エネルギーは保存する。</b></div>`,

3:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  静かに放した小球が落ちて斜面に当たり、斜め上にはね返る。斜め台は反対向きにすべり出す。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：斜面に垂直な抗力。外力：重力・<b>床から台への垂直抗力</b>（どちらも鉛直向き。衝突の瞬間は非常に大きい）。
  <b>よって水平方向のみ運動量は保存する（$0$ のまま）。</b></div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  はたらく力 → 保存力：重力。非保存力：なし（斜面も床もなめらか、$e=1$。床の抗力は鉛直で台は水平にしか動かないので仕事をしない）。
  <b>よって力学的エネルギーは保存する。</b></div>`,

4:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  静かに放した小球が落ちて、固定された斜面に当たり斜め上にはね返る。斜め台はまったく動かない。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：斜面に垂直な抗力。外力：重力・<b>ストッパーと床が台を支える力</b>（水平にも鉛直にもはたらく）。
  <b>よってどの方向も運動量は保存しない。</b></div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  はたらく力 → 保存力：重力。非保存力：なし（斜面はなめらかで $e=1$。ストッパーも床も動かないので仕事をしない）。
  <b>よって力学的エネルギーは保存する。</b></div>`,

5:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  ひもで結ばれた 2 球が、動かない重心のまわりを向かい合ったまま等速円運動する（軽いほうが大きく回る）。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：ひもの張力。外力：重力・垂直抗力（つり合う。床はなめらか）。
  <b>よって運動量は保存する（$\\vec 0$ のまま＝重心は静止）。</b></div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  はたらく力 → 保存力：なし。非保存力：張力（速度に垂直で<b>仕事をしない</b>）。
  <b>よって力学的エネルギーは保存する（速さが変わらない）。</b></div>`,

6:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  共通重心上の観測者から見ると、地球と月が動かない重心をはさんで向かい合ったまま等速円運動する（軽い月のほうが大きく回る）。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：たがいの万有引力。外力：なし（まわりに他の天体がない）。
  <b>よって運動量は保存する（$\\vec 0$ のまま）。</b>外力が $0$ なので重心は等速直線運動をし、その上の観測者は<b>慣性系</b>である。</div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  はたらく力 → 保存力：万有引力。非保存力：なし。
  <b>よって力学的エネルギーは保存する（位置エネルギー $-G\\dfrac{mM}{L}$ を含めて一定）。</b></div>`,
7:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  地球と月がたがいのまわりを回りながら、2 つそろって太陽のまわりを公転していく。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：地球と月の万有引力。外力：<b>太陽からの万有引力</b>。
  総和 $(m+M)\\vec V_G$ は大きさこそ一定だが公転で<b>向きが変わり続ける</b>。
  <b>よってどの方向も運動量は保存しない。</b></div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  はたらく力 → 保存力：万有引力（太陽からのものも含む）。非保存力：なし。
  <b>よって力学的エネルギーは保存する。</b></div>`,

8:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  B を固定したまま A が振り子として振れ下がり、最下点で B をはなすと、2 球はひもで結ばれたまま共通重心のまわりを回りながら、重心は放物運動をする。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：ひもの張力。外力：重力（鉛直向き）だけ（$t=0$ で天井からの力はなくなる）。
  <b>よって水平方向のみ運動量は保存する（$mv_0$ のまま）。</b>（$t=0$ より前は天井からの外力があるので保存しない。）</div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  はたらく力 → 保存力：重力。非保存力：なし（伸び縮みしないひもの張力は 2 球にする仕事の和が $0$）。
  <b>よって力学的エネルギーは保存する。</b></div>`,
9:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  静止していた原子核が 2 つに分かれ、$\\alpha$ 粒子と娘核が正反対の向きに飛び出す（重心は動かない）。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：核どうしが押し合う力。外力：なし。
  <b>よって運動量は保存する（$0$ のまま）。</b></div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  運動エネルギーが $0$ から増える。増えたぶんは、もとの原子核が $\\alpha$ 粒子＋娘核に変わるときの<b>質量欠損</b>によるエネルギー（$E=\\Delta mc^2$）である。
  <b>よって力学的エネルギーは保存しない。</b></div>`,

10:`<div class="bl"><b>＜慣性系から見た運動の様子＞</b>
  波長 $\\lambda$ の X 線が静止した電子に当たり、X 線は角 $\\theta$ に散乱され、電子は反対側の角 $\\varphi$ にはね飛ばされる。</div>
<div class="bl"><b>＜2 物体の運動量が保存するかの判断理由＞</b>
  内力：X 線（光子）と電子の相互作用。外力：なし。
  <b>よって運動量は $x$ 成分も $y$ 成分も保存する（ベクトルとして保存）。</b></div>
<div class="bl"><b>＜2 物体の力学的エネルギーが保存するかの判断理由＞</b>
  熱や変形にエネルギーを捨てるしくみがない（弾性衝突と同じ）。
  <b>よって X 線のエネルギー $hc/\\lambda$ を含めたエネルギーの総和は保存する。</b></div>`
};
PROBS.forEach(p=>{ if(BRIEF[p.n]) p.brief=BRIEF[p.n]; });

/* =========================================================================
   難関大受験編 Part 6 : 上級者向け解説の「重心ミニ実験室」アニメーション
   ------------------------------------------------------------------------
   3 つの場面を切りかえて見せる。すべて自作の図（外部画像は使わない）。
     A 投げたトンカチ … 回転していても重心だけは放物線
     B 背面跳び       … 体はバーの上、重心はバーの下を通る
     C 宇宙機の姿勢制御 … 外力ゼロなら重心は動かないまま、向きだけ変えられる
   ========================================================================= */
(function(){

const LAB = {
  A:{ name:"投げたトンカチ", note:"トンカチを回転させながら投げても、重心（◎）だけはきれいな放物線をえがく。"
      +"柄の先（軽い方・小さい赤）の軌跡はぐにゃぐにゃなのに、重心の軌跡はなめらか。"
      +"重心は、重い頭のすぐ近くにある。" },
  B:{ name:"背面跳び", note:"空中では重心（◎）の放物線を変えられない。だから記録をのばすには、"
      +"体をそらせて「重心を体の外に出す」しかない。背面跳びでは、重心がバーの下を通りながら体だけがバーをこえていく。" },
  C:{ name:"宇宙機の姿勢制御", note:"外力がないので重心（◎）は動かない。"
      +"それでも内部のはずみ車を回せば、機体の向きだけを変えられる。探査機や人工衛星が実際に使う方法。" }
};

function draw(cv, mode, t){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const W=Math.max(200, Math.min(620, (cv.parentElement&&cv.parentElement.clientWidth)||520));
  const H=Math.round(W*0.60);
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){
    cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
    cv.style.width=W+"px"; cv.style.height=H+"px";
  }
  const c=cv.getContext("2d");
  c.setTransform(dpr,0,0,dpr,0,0);
  c.clearRect(0,0,W,H);
  c.fillStyle="#fff"; c.fillRect(0,0,W,H);

  const ink="#1b1f24", red="#c0392b", blue="#1663b5", grey="#b9c2cc", green="#1c8f4a";
  const dot=(x,y,r,f,s,w)=>{ c.beginPath(); c.arc(x,y,r,0,7); if(f){c.fillStyle=f;c.fill();}
    if(s){c.strokeStyle=s;c.lineWidth=w||2;c.stroke();} };
  const seg=(x1,y1,x2,y2,col,w)=>{ c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2);
    c.strokeStyle=col; c.lineWidth=w||2; c.lineCap="round"; c.stroke(); };
  const cmMark=(x,y)=>{                       /* 重心の記号 ◎ */
    c.save(); c.beginPath(); c.arc(x,y,7,0,7); c.fillStyle="#fff"; c.fill();
    c.strokeStyle=green; c.lineWidth=2.2; c.stroke();
    c.beginPath(); c.arc(x,y,2.4,0,7); c.fillStyle=green; c.fill(); c.restore();
  };
  const trace=(pts,col,w,dash)=>{ if(pts.length<2) return; c.save(); c.beginPath();
    pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));
    c.strokeStyle=col; c.lineWidth=w||1.6; if(dash) c.setLineDash(dash); c.stroke(); c.restore(); };
  const FS=Math.min(1, W/520);                 /* せまい画面では文字も小さく */
  const nar=(a,b)=>(W<430? b : a);             /* せまい画面用の短い文言 */
  const label=(x,y,s,col,size,align)=>{ size=Math.max(8.5,(size||12)*FS); c.save(); c.font="600 "+size+"px system-ui,'Hiragino Kaku Gothic ProN','Yu Gothic',sans-serif";
    c.fillStyle=col||ink; c.textAlign=align||"center"; c.textBaseline="middle"; c.fillText(s,x,y); c.restore(); };
  const ground=(y)=>{ seg(24,y,W-24,y,"#8b96a2",1.6);
    c.save(); c.strokeStyle="#c3ccd6"; c.lineWidth=1.1;
    for(let x=24;x<W-24;x+=11){ c.beginPath(); c.moveTo(x,y); c.lineTo(x-7,y+8); c.stroke(); } c.restore(); };

  /* ---------- 共通の放物線（A・B で使う） ---------- */
  const gy=H-42, x0=48, x1=W-48, top=Math.round(H*0.34);
  const px=(u)=>x0+(x1-x0)*u;
  const py=(u)=>gy-4*(gy-top)*u*(1-u);

  if(mode==="A"){
    ground(gy+6);
    const ts=Math.max(0.7, H/372);
    const hax=x0+10, hay=gy-104*ts;            /* 投げる人の手（＝投げ出す点） */
    const apex=Math.round(H*0.18);
    const pxA=(u)=>hax+(x1-hax)*u;
    const pyA=(u)=>hay-(hay-apex)*4*u*(1-u);

    /* --- 投げる人（棒人間） --- */
    const fx=hax-30*ts, hipY=gy-46*ts, shY=gy-76*ts;
    seg(fx,hipY, fx-14*ts,gy, ink,4.2);                 /* あし */
    seg(fx,hipY, fx+15*ts,gy, ink,4.2);
    seg(fx,hipY, fx-2*ts,shY, ink,5);                   /* 胴 */
    dot(fx-1*ts, shY-16*ts, 9*ts, "#fff", ink, 2.8);    /* 頭 */
    seg(fx-2*ts,shY, fx-24*ts, shY+16*ts, ink,3.6);     /* 反対のうで */
    seg(fx-2*ts,shY, fx+12*ts, shY-20*ts, ink,3.8);     /* 投げるうで（上腕） */
    seg(fx+12*ts,shY-20*ts, hax, hay, ink,3.4);         /*   〃    （前腕） */
    label(fx+34*ts, gy-14, "投げる人", "#8b96a2", 11.5, "left");

    const u=t%1, cx=pxA(u), cy=pyA(u);
    const W0=6.4, th=-Math.PI/2+u*W0;          /* はじめは 90°（棒は真上） */
    const L=W*0.22, rr1=W*0.033, rr2=W*0.023;
    /* 重心から見た 2 球（質量 1 : 3 なので、うでの長さは 3 : 1） */
    const rA=L*0.75, rB=L*0.25;
    const ax=cx+rA*Math.cos(th), ay=cy+rA*Math.sin(th);
    const bx=cx-rB*Math.cos(th), by=cy-rB*Math.sin(th);
    /* 軌跡（投げた瞬間から今までをたどる） */
    const tr=[], ta=[];
    for(let k=0;k<=160;k++){
      const uu=u*k/160, thk=-Math.PI/2+uu*W0;
      tr.push([pxA(uu),pyA(uu)]);
      ta.push([pxA(uu)+rA*Math.cos(thk), pyA(uu)+rA*Math.sin(thk)]);
    }
    trace(ta,"#d7dee6",1.6);
    trace(tr,green,2,[6,5]);
    /* --- トンカチのイラスト（柄＝軽い側 a、頭＝重い側 b） --- */
    const ux=(ax-bx), uy=(ay-by), ul=Math.hypot(ux,uy)||1;   /* 頭 → 柄の先 の向き */
    const dx2=ux/ul, dy2=uy/ul, nx=-dy2, ny=dx2;             /* 柄の方向と、それに垂直な向き */
    const hw=L*0.155, hh=L*0.115;                            /* 頭の 長さ(横) と 厚み */
    c.save();
    /* 柄（木の色） */
    c.beginPath();
    c.moveTo(bx+nx*L*0.026, by+ny*L*0.026); c.lineTo(ax+nx*L*0.020, ay+ny*L*0.020);
    c.lineTo(ax-nx*L*0.020, ay-ny*L*0.020); c.lineTo(bx-nx*L*0.026, by-ny*L*0.026);
    c.closePath(); c.fillStyle="#c08a4a"; c.fill();
    c.strokeStyle="#8a5f2c"; c.lineWidth=1.4; c.stroke();
    /* 頭（金属）：柄に垂直な角ばったブロック */
    c.translate(bx,by); c.rotate(Math.atan2(dy2,dx2));
    c.beginPath(); c.rect(-hh*0.55, -hw, hh*1.35, hw*2);
    c.fillStyle="#8d99a6"; c.fill(); c.strokeStyle="#48525d"; c.lineWidth=2; c.stroke();
    c.beginPath(); c.rect(-hh*0.95, -hw*0.78, hh*0.42, hw*1.56);   /* 打つ面 */
    c.fillStyle="#6f7b88"; c.fill(); c.strokeStyle="#48525d"; c.lineWidth=1.8; c.stroke();
    c.restore();

    /* --- 2 球のモデル（うすく重ねる） --- */
    c.save(); c.globalAlpha=0.55;
    dot(bx,by,rr1,"#dbe6f6",blue,2.6);
    dot(ax,ay,rr2,"#fbe3e0",red,2.4);
    c.restore();
    label(bx,by,"3m",blue,12);
    label(ax,ay-rr2-9,"m",red,12);
    cmMark(cx,cy);
  }

  if(mode==="B"){
    ground(gy+6);
    const sc=Math.max(0.75, W/620);
    const u=t%1, cx=px(u), cy=py(u);
    const bxx=px(0.50), yBar=top-16*sc;          /* バーは重心の最高点より少し上 */

    /* --- バーと支柱（走り高跳び） --- */
    const half=Math.min(112*sc, (x1-x0)*0.30);
    seg(bxx-half, gy+6, bxx-half, yBar-16*sc, "#9aa4b0", 4);
    seg(bxx+half, gy+6, bxx+half, yBar-16*sc, "#9aa4b0", 4);
    seg(bxx-half-6, yBar, bxx+half+6, yBar, "#e07b18", 4.5);
    label(bxx+half+10, yBar-12*sc, "バー", "#c2700f", 11.5, "left");
    c.save(); c.setLineDash([5,4]); c.strokeStyle="#8ccdaa"; c.lineWidth=1.4;
    c.beginPath(); c.moveTo(bxx-half-6, top); c.lineTo(bxx+half+6, top); c.stroke(); c.restore();
    label(bxx-half-12, top, nar("重心の最高点","重心"), green, 11, "right");

    const tr=[]; for(let k=0;k<=140;k++){ const uu=u*k/140; tr.push([px(uu),py(uu)]); }
    trace(tr,green,2,[6,5]);

    /* --- 選手のかたちを組み立てる（局所座標） --- */
    const KEY=[[0.00,95,112],[0.30,145,168],[0.50,192,242],[0.64,230,288],[0.80,252,302],[1.00,264,306]];
    const key=(i)=>{ let a=KEY[0], b=KEY[KEY.length-1];
      for(let k=0;k<KEY.length-1;k++){ if(u>=KEY[k][0]&&u<=KEY[k+1][0]){ a=KEY[k]; b=KEY[k+1]; break; } }
      const r=(b[0]===a[0])?0:(u-a[0])/(b[0]-a[0]);
      return (a[i]+(b[i]-a[i])*r)*Math.PI/180; };
    const aTh=key(1), aSh=key(2);                       /* もも・すねの向き（画面基準） */
    const al=0.28+1.70*Math.exp(-Math.pow((u-0.48)/0.20,2));   /* そりの深さ */
    const psi=(-80+98*u)*Math.PI/180;
    const Lb=0.17*W, R=Lb/(2*al);
    const rot=(x,y)=>[x*Math.cos(psi)-y*Math.sin(psi), x*Math.sin(psi)+y*Math.cos(psi)];
    const tor=(phi)=>rot(R*Math.sin(phi), -R*Math.cos(phi));

    const TOR=[]; for(let k=0;k<=24;k++) TOR.push(tor(-al+2*al*k/24));
    const hipE=tor(-al), headE=tor(al), shE=tor(0.55*al), armE=tor(0.80*al);
    const hv=[headE[0]-armE[0], headE[1]-armE[1]], hl=Math.hypot(hv[0],hv[1])||1;
    const head=[headE[0]+hv[0]/hl*11*sc, headE[1]+hv[1]/hl*11*sc];
    const ch=(x,y,a1,a2,l1,l2)=>{ const e=[x+l1*Math.cos(a1), y+l1*Math.sin(a1)];
      return [e, [e[0]+l2*Math.cos(a2), e[1]+l2*Math.sin(a2)]]; };
    const sw=0.30*Math.sin(t*6);
    const armL=ch(shE[0],shE[1], psi+2.15+sw, psi+2.70+sw, 22*sc, 20*sc);
    const armR=ch(shE[0],shE[1], psi+1.15-sw, psi+0.80-sw, 22*sc, 20*sc);
    const legL=ch(hipE[0],hipE[1], aTh+0.12, aSh+0.12, 36*sc, 34*sc);
    const legR=ch(hipE[0],hipE[1], aTh-0.12, aSh-0.12, 36*sc, 34*sc);

    /* 重心（＝各部の質量中心）が放物線の上にくるように、全体をずらす */
    let mx=0,my=0,mm=0;
    const add=(p,w)=>{ mx+=p[0]*w; my+=p[1]*w; mm+=w; };
    TOR.forEach(p=>add(p,0.50/TOR.length));
    add(head,0.08);
    [[shE,armL[0]],[armL[0],armL[1]],[shE,armR[0]],[armR[0],armR[1]]].forEach(q=>
      add([(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2],0.025));
    [[hipE,legL[0]],[legL[0],legL[1]],[hipE,legR[0]],[legR[0],legR[1]]].forEach(q=>
      add([(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2],0.08));
    const dx=cx-mx/mm, dy=cy-my/mm;
    const P2=(p)=>[p[0]+dx, p[1]+dy];

    /* 胴 */
    c.save(); c.beginPath();
    TOR.forEach((p,k)=>{ const q=P2(p); k?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]); });
    c.strokeStyle=ink; c.lineWidth=6.5*sc; c.lineCap="round"; c.stroke(); c.restore();
    const hd=P2(head); dot(hd[0],hd[1],8*sc,"#fff",ink,2.8);
    const drawCh=(base,ln,col,w)=>{ const b=P2(base), e=P2(ln[0]), f=P2(ln[1]);
      seg(b[0],b[1],e[0],e[1],col,w); seg(e[0],e[1],f[0],f[1],col,w*0.88); };
    drawCh(shE,armL,red,3.4); drawCh(shE,armR,red,3.4);
    drawCh(hipE,legL,blue,4.4); drawCh(hipE,legR,blue,4.4);

    cmMark(cx,cy);
    label(px(0.5), 18, nar("体はバーの上を通っても、重心（◎）はバーの下を通る","重心（◎）はバーの下を通る"), "#5b6672", 12.5);
  }

  if(mode==="C"){
    /* 宇宙（外力なし）：重心は静止したまま、本体とはずみ車が逆向きに回る */
    c.save(); c.fillStyle="#f2f5f9"; c.fillRect(0,0,W,H); c.restore();
    for(let k=0;k<26;k++){ const sx=((k*97)%(W-40))+20, sy=((k*151)%(H-40))+20;
      dot(sx,sy,1.2,"#c3ccd6"); }
    const cx=W*0.5, cy=H*0.5;
    const thB=-0.55*Math.sin(t*1.6), thW=t*6.0;
    /* 本体（四角） */
    c.save(); c.translate(cx,cy); c.rotate(thB);
    const a=W*0.115;
    c.beginPath(); c.rect(-a,-a*0.72,2*a,1.44*a);
    c.fillStyle="#e7eef8"; c.fill(); c.strokeStyle=blue; c.lineWidth=2.6; c.stroke();
    seg(-a,-a*0.2,-a-a*0.7,-a*0.2,"#8b96a2",6);   /* 太陽電池パドル */
    seg(a,-a*0.2, a+a*0.7,-a*0.2,"#8b96a2",6);
    seg(0,-a*0.72, 0,-a*1.15, ink, 2.4);          /* アンテナ＝機体の向き */
    dot(0,-a*1.2,4.5,"#fff",ink,2.2);
    c.restore();
    /* はずみ車 */
    c.save(); c.translate(cx,cy); c.rotate(thW);
    dot(0,0,a*0.42,"#fdf0e2","#e07b18",2.6);
    seg(-a*0.42,0,a*0.42,0,"#e07b18",2.2);
    seg(0,-a*0.42,0,a*0.42,"#e07b18",2.2);
    c.restore();
    cmMark(cx,cy);
    label(cx, H-20, nar("重心はまったく動かない（外力ゼロ）","重心は動かない（外力ゼロ）"), green, 12.5);
    label(cx, 18, nar("内部のはずみ車を回すと、機体は逆向きに回る","はずみ車を回すと機体は逆に回る"), "#5b6672", 12.5);
  }

  /* 凡例（◎ ＝ 重心） */
  cmMark(28, H-18);
  label(40, H-18, nar("＝ 重心（質量中心）","＝ 重心"), green, 11.5, "left");
}

function boot(){
  const cv=document.getElementById("cmlabcv");
  if(!cv) return;
  let mode="A", t=0, last=0, playing=false, slow=false;
  const note=document.getElementById("cmlabnote");
  const btns=Array.prototype.slice.call(document.querySelectorAll("#cmlab .cmtab"));
  const pb=document.getElementById("cmlabplay"), ctrl=document.getElementById("cmlabctrl");
  const show=()=>{ if(cv.offsetParent) draw(cv, mode, t); };      /* 止まっているときは、描き続けない */
  const setMode=(m)=>{ mode=m; t=0; if(!playing) pb.textContent="▶ スタート";
    btns.forEach(b=>b.classList.toggle("on", b.dataset.m===m));
    if(note) note.textContent=LAB[m].note; show(); };
  btns.forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.m)));
  pb.addEventListener("click",()=>{ playing=!playing; pb.textContent=playing?"⏸ 一時停止":"▶ 再開";
    if(playing){ last=0; scrollCtrl(ctrl); requestAnimationFrame(loop); } });
  const sb=document.getElementById("cmlabslow");
  if(sb) sb.addEventListener("click",()=>{ slow=!slow;
    sb.classList.toggle("on", slow); });
  setMode("A");
  function loop(ts){
    if(!playing) return;
    if(!cv.offsetParent){ playing=false; pb.textContent="▶ 再開"; return; }      /* ほかの章を開いたら止める */
    if(!last) last=ts;
    const dt=Math.min(0.05,(ts-last)/1000); last=ts;
    t+=dt*(mode==="C"?1:0.42)*(slow?0.25:1);
    draw(cv, mode, t);
    requestAnimationFrame(loop);
  }
  window.LABDRAW=show; show();
}

if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>setTimeout(boot,60));
else setTimeout(boot,60);

})();
