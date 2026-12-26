/* 難関大受験編 ④：重心の運動の解説・ミニ実験室・参考サイト（文は直す前のページのまま）。動きは 52_probs2.js のうしろ */
const ADV_HTML=`
  <div class="card advbox" id="advbox">
    <h3 class="advtitle">★ 上級者向けの解説　― 重心の運動から見ると、すべては 2 つの法則に行きつく ―</h3>
    <p>ここまでの 10 問を、<b>系の重心（質量中心）の運動</b>という 1 本の軸で見直してみよう。
    ばらばらに見えた問題が、実は 2 つの型に分かれていることが分かる。
    （空欄をクリックすると答えが出ます。）</p>

    <div class="advcase g1">
      <div class="advhd">［型 1］外力の力積がない場合</div>
      <div class="advq"><a class="vlink" href="#q1">問 1</a> ・<a class="vlink" href="#q3">問 3</a>（水平方向）・<a class="vlink" href="#q5">問 5</a> ・<a class="vlink" href="#q6">問 6</a> ・<a class="vlink" href="#q8">問 8</a>（水平方向）・<a class="vlink" href="#q9">問 9</a> ・<a class="vlink" href="#q10">問 10</a></div>
      <div class="advflow">外力の力積がない　→　運動量の総和 $m_1v_1+m_2v_2$ が<b>保存する</b>
      　＝　重心の速度 $v_G=\\dfrac{m_1v_1+m_2v_2}{m_1+m_2}$ は<b>変わらない</b></div>
      <p>根拠は<b>重心の運動方程式</b>にある。2 物体それぞれの運動方程式 $m_1a_1=F_1$、$m_2a_2=F_2$ をたし合わせると、
      内力は作用・反作用でかならず打ち消し合うので、右辺には外力の合力 $F_{\\text{外}}$ だけが残る。
      そこで重心の加速度を $a_G=\\dfrac{m_1a_1+m_2a_2}{m_1+m_2}$ と書けば、
      $$(m_1+m_2)\\,a_G=F_{\\text{外}}$$
      という、<b>系全体を 1 個の質点とみなした運動方程式</b>が得られる。
      この型では $F_{\\text{外}}=0$ だから $a_G=0$、したがって $v_G$ は一定である。
      内部でどれだけ激しく衝突しようが、ばねが伸び縮みしようが、原子核が崩壊しようが、重心だけは何ごともなかったように動き続ける。</p>
      <div class="advlaw">これはニュートンの運動の<b>第 <span class="blk" data-a="1">？</span> 法則</b>、すなわち<b>慣性の法則</b>そのものである。</div>
    </div>

    <div class="advcase g2">
      <div class="advhd">［型 2］外力の力積がある場合</div>
      <div class="advq"><a class="vlink" href="#q2">問 2</a> ・<a class="vlink" href="#q3">問 3</a>（鉛直方向）・<a class="vlink" href="#q4">問 4</a> ・<a class="vlink" href="#q7">問 7</a> ・<a class="vlink" href="#q8">問 8</a>（鉛直方向）</div>
      <div class="advflow">外力の力積がある　→　運動量の総和 $m_1v_1+m_2v_2$ は<b>保存しない</b>
      　＝　重心の速度 $v_G$ が<b>変化する（加速する）</b></div>
      <p>使う式は型 1 とまったく同じ $(m_1+m_2)\\,a_G=F_{\\text{外}}$ である。ちがうのは右辺だけで、
      壁や床、ストッパー、太陽の万有引力、重力といった<b>系の外から</b>はたらく力があるため $F_{\\text{外}}\\neq 0$ となり、
      $$a_G=\\dfrac{F_{\\text{外}}}{m_1+m_2}\\neq 0$$
      すなわち重心は<b>外力の合力の向きに加速する</b>。
      たとえば<a class="vlink" href="#q8">問 8</a> では、水平方向は $F_{\\text{外}}=0$ なので $v_G$ が一定、
      鉛直方向は $F_{\\text{外}}=(m_1+m_2)g$ なので $a_G=g$ となる。
      つまり<b>重心だけを見れば、ただの放物運動</b>になっている。</p>
      <div class="advlaw">これはニュートンの運動の<b>第 <span class="blk" data-a="2">？</span> 法則</b>、すなわち<b>運動の法則</b>そのものである。</div>
    </div>

    <p>ということで、重心の運動は<b>慣性の法則と運動の法則にほかならない</b>。
    系の中身がどんなに複雑でも、重心に注目したとたん、話は「1 個の質点の運動」に戻ってしまう。
    実は本質的にはとても簡単なのだ。</p>

    <p>そして、<b>系の重心に注目して考えることは、とても重要</b>である。
    ロボットの歩行や姿勢の制御、人工衛星や探査機の姿勢制御、自動車や建築物の設計 ── 重心がどう動くかを押さえることは、
    ロボット工学をはじめとする工学分野の出発点になっている。</p>

    <p>だからこそ、<b>系の重心に着目させ、そこから見た相対運動を問う問題は、難関大入試の頻出事項</b>である。
    重心系に乗りかえたとたん、複雑だった 2 物体の運動が「重心のまわりの単純な運動」に見えてくる問題は多い。
    このページの「重心系の観測者から見た運動」ボタンを、ぜひくり返し使ってみてほしい。
    まず重心を見る ── これが、上級者への第一歩です。</p>
  </div>
  <div class="card advbox" id="cmlab">
      <h3>◎ 重心ミニ実験室　― 3 つの場面を見くらべよう ―</h3>
      <div class="cmtabs" id="cmlabctrl">
        <button type="button" class="b play" id="cmlabplay">▶ スタート</button>
        <button type="button" class="b" id="cmlabslow">🐢 スロー</button>
        <span class="cmsel"><button type="button" class="cmtab on" data-m="A">① 投げたトンカチ</button><button type="button" class="cmtab" data-m="B">② 背面跳び</button><button type="button" class="cmtab" data-m="C">③ 宇宙機の姿勢制御</button></span>
      </div>
      <div class="cmwrap"><canvas id="cmlabcv"></canvas></div>
      <div class="cmnote" id="cmlabnote"></div>
  </div>
  <div class="card advbox" id="advlinks">
      <h3>◎ もっと知りたい人へ ― 重心のおもしろさが分かるサイト</h3>

      <div class="lnk">
        <div class="lnkt"><span class="tag">宇宙・機械工学</span>宇宙機の姿勢制御（金沢大学 宇宙機動力学研究室）</div>
        <p>「高校の物理で『運動量保存則』を習ったことを覚えているでしょうか？」という一文から始まる、
        高校生がそのまま読める解説。外から力を受けられない宇宙で、人工衛星や探査機がどうやって向きを変えるのかを、
        角運動量保存則で説明している。上の③のはずみ車（リアクションホイール）や CMG の実物写真も見られる。</p>
        <a href="https://spd.w3.kanazawa-u.ac.jp/wp/theme_constructing/t-control/" target="_blank" rel="noopener">spd.w3.kanazawa-u.ac.jp/wp/theme_constructing/t-control/</a>
      </div>

      <div class="lnk">
        <div class="lnkt"><span class="tag">人体・介護・ロボット</span>転倒防止ロボット歩行車を開発（産業技術総合研究所）</div>
        <p>人が転ぶのは「重心を床に下ろした点が、足で支えている範囲（支持基底面）からはみ出すとき」だという、
        重心そのものを土台にした研究。開発した歩行車と、ふつうの歩行車との<b>重心移動の軌跡の比較図</b>が載っている。
        重心の物理が、そのまま介護の現場の技術になっている例。</p>
        <a href="https://www.aist.go.jp/aist_j/press_release/pr2019/pr20191209/pr20191209.html" target="_blank" rel="noopener">aist.go.jp/aist_j/press_release/pr2019/pr20191209/pr20191209.html</a>
      </div>

      <div class="lnk">
        <div class="lnkt"><span class="tag">スポーツ</span>背面跳びの物理学（立正大学 データサイエンス学部）</div>
        <p>走り高跳びの背面跳びを、助走・踏み切り・空中動作・着地に分けて物理で読みとく記事。
        「空中でどんなに身体を動かしても、身体の重心は必ず放物線を描く」── 上の②そのものが、
        競技の技術を決めていることが分かる。</p>
        <a href="https://note.com/rissho_ds/n/n10fca7a0abb5" target="_blank" rel="noopener">note.com/rissho_ds/n/n10fca7a0abb5</a>
      </div>

      <div class="lnk">
        <div class="lnkt"><span class="tag">自分で動かす</span>衝突実験 Collision Lab（コロラド大学ボルダー校 PhET）</div>
        <p>質量・速度・はね返り係数を自由に変えて衝突させられる無料シミュレーション（日本語）。
        <b>重心（質量中心）を表示するチェックボックス</b>があり、どんな衝突をさせても重心が一定の速度で
        まっすぐ進み続けることを、自分の手で確かめられる。このページの問題を試すのにも使える。</p>
        <a href="https://phet.colorado.edu/ja/simulations/collision-lab" target="_blank" rel="noopener">phet.colorado.edu/ja/simulations/collision-lab</a>
      </div>

      <p class="mini">※ 上の「重心ミニ実験室」の図は、このページ用にすべて自作したものです。
      リンク先のサイトには著作権がありますので画像は引用せず、リンクのみにしてあります。本物の写真や図は、ぜひリンク先で見てください。</p>
  </div>`;
/* 空欄（第 ？ 法則）は、押すと答えが出る。もう一度押すと隠れる */
document.addEventListener("click",(ev)=>{ const el=ev.target.closest&&ev.target.closest(".advbox .blk"); if(el) el.textContent=(el.textContent.trim()==="？")?el.dataset.a:"？"; });
