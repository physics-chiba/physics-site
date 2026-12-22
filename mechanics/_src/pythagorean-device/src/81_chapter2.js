/* =========================================================================
   81_chapter2.js：② 章「物理の範囲」の文章と、章のはじめの動画
   （80_page.js の MODES・DEFS に足す。DOMContentLoaded より前に読まれる）
   ========================================================================= */
MODES.push({id:"mode2", name:"物理の範囲", en:"Pendulum, Collisions and a Falling Rod",
  lead:"振り子がぶつけた小球の運動が、宙返り、弾性衝突、倒れる棒、ばねへと次々に受け渡される。すべてが逆の順に起これば、振り子は最初の高さに戻るはずである。それは、どんなときに起こるのだろうか。",
  secs:["s21"], stage:function(){ var P='data:image/jpeg;base64,/*__POSTER2__*/', alt='振り子、3 段の宙返り、2 つの台と棒、ばねがつながった装置';
    return '<figure class="mstage">'+(VIDEO.ready2? '<video controls playsinline preload="none" poster="'+P+'" src="'+VIDEO.src2+'" aria-label="'+alt+'"></video>' : '<img src="'+P+'" alt="'+alt+'">')+'<figcaption>'+(VIDEO.ready2? '振り子の運動が最後のばねまで伝わり、逆の順に戻ってくる。' : '動画は制作中。下の <a href="#2-1" data-toc="s21">②-1</a> で、この装置を自分で動かせる。')+'</figcaption></figure>'; }});
DEFS.s21 = {num:1, mode:1, title:"振り子は、最初の高さに戻れるか", short:"装置の全体", sim:S21,
  desc:'振り子が小球 1 にぶつかると、運動が小球 2・小球 3・棒・小球 4・ばねへ受け渡され、折り返して戻ってくる。<span class="todo">スタートを押したあと、振り子の角と反発係数を変えてみよう。</span><br>注目点：振り子の角が小さいと宙返りできない。それでも、最初の高さに戻ることがある。',
  opts:'',
  sliders:H_slider("phi","振り子の最初の角 $\\varphi$",20,90,5,80)+H_slider("e","反発係数 $e$",0.5,1,0.1,1)+H_slider("mu","動摩擦係数 $\\mu'$",0,0.5,0.1,0)+H_slider("k","ばね定数 $k$",100,400,50,200),
  right:function(){ var C=PHY2.C; return '<div class="qcard"><p class="qt">宙返りできる条件</p><p>頂上で、重力と垂直抗力 '+tex("N")+' の和が向心力になる。離れないためには '+tex("N\\geqq 0")+'。</p><div class="qeq">'+tex("m\\dfrac{v^2}{r}=mg+N\\ \\Rightarrow\\ v^2\\geqq gr",true)+'</div><p>最下点を基準にした小球 1 の力学的エネルギーを '+tex("mgH")+' と書くと、'+tex("\\tfrac{1}{2}mv^2+mg\\cdot 2r=mgH")+' より</p><div class="qeq">'+tex("H\\geqq\\dfrac{5}{2}r",true)+'</div><p class="live lc"></p></div>'+
    '<div class="qcard"><p class="qt">質量が等しい弾性衝突</p><p>静止している同じ質量の小球に '+tex("e=1")+' でぶつかると、運動量保存則と反発係数の式から</p><div class="qeq">'+tex("v_1'=0,\\quad v_2'=v_1",true)+'</div><p>ぶつけた方がぴったり止まり、速度がそっくり受け渡される。だから、折り返したあとも同じことが逆の順に起こる。</p></div>'+
    '<div class="qcard"><p class="qt">'+tex("e<1")+' のとき</p><div class="qeq">'+tex("v_1'=\\dfrac{1-e}{2}v_1,\\quad v_2'=\\dfrac{1+e}{2}v_1",true)+'</div><p>ぶつけた方が止まりきらず、力学的エネルギーも '+tex("\\dfrac{1-e^2}{4}mv_1^2")+' だけ失われる。運動量は保存されても、力学的エネルギーは保存されない。</p></div>'+
    '<div class="qrow"><div class="qcard"><p class="qt">棒は、小球の運動をそのまま伝える</p><p>棒は左右対称に倒れるので、重力がする仕事は合計 0。摩擦もなく '+tex("e=1")+' なので、小球 3 の運動エネルギーが、棒を通って小球 4 に全部伝わる。だから、小球 4 は小球 3 と同じ速さで飛び出す。</p><div class="qeq">'+tex("\\tfrac{1}{2}mv_3^2=\\tfrac{1}{2}I\\omega^2=\\tfrac{1}{2}mv_4^2",true)+'</div></div>'+
    '<div class="qcard hatten"><p class="qt">＜発展＞ 小球がぴったり止まる棒の条件</p><p>回転のしにくさを表す量（慣性モーメント '+tex("I")+'）は、大学で学ぶ。鉛直からの傾きを '+tex("\\alpha")+'、下端から当たる点までの長さを '+tex("d")+' とすると、条件は次の式になる。</p><div class="qeq">'+tex("I=m\\left(\\dfrac{d}{\\cos\\alpha}\\right)^2",true)+'</div><p>この装置では '+tex("\\alpha=20^\\circ")+'、'+tex("d="+C.d.toFixed(2)+"\\,\\mathrm{m}")+'、棒の長さ 1.25 m、質量 '+C.M.toFixed(2)+' kg にして、この条件に合わせてある。</p></div></div>'; }};
