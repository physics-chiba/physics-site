/* =========================================================================
   52_modes.js：3 つのシミュレーションの中身（値の範囲・式の行・結果の文・吹き出し）
   ========================================================================= */
var NOTBACK="最初の高さには戻らない";
var ARIA1="斜面・急な丘・ジャンプ・小さい宙返り・ばねがつながった装置を、小球が滑っていくようす", ARIA2="振り子・小球・大小二つの宙返り・ジャンプ・棒・ばねがつながった装置が、順に動いていくようす";
function phase1(s,q){
  var K="\\tfrac{1}{2}mv^2", U="mgh", fr=s.o.friction && s.v.mu>0 && q.w>1e-6, R=fr? "mgh_0-\\mu' mgs" : "mgh_0", b=q.back, D=s.D;
  if(q.tag==="rest") return ["マットの上","E=0"];
  if(s.turn() && D && D.ev.reached) return [fr? "ここまで戻った" : "最初の高さに戻った", (fr? "mgh'=mgh_0-\\mu' mgs" : "mgh=mgh_0")];
  if(q.tag==="slope") return [b? "斜面を上る" : q.t>0? "斜面を下りる" : "出発点", q.t>0? K+"+"+U+"="+R : "E=mgh_0"];
  if(q.tag==="hill"){ var up=q.vx*(D? D.hill.xc-q.x : 1)>0; return [Math.abs(q.y-s.G.hill.h)<0.03? "丘の頂上" : up? "急な丘を上る" : "急な丘を下りる", K+"+"+U+"="+R]; }
  if(q.tag==="loop1") return ["宙返り", K+"+"+U+"="+R];
  if(q.tag==="air") return [b? "帰りのジャンプ" : "ジャンプ", K+"+"+U+"="+R];
  if(q.tag==="bridge") return ["つないだレール", K+"+"+U+"="+R];
  if(q.tag==="ramp") return [b? "着地" : "踏み切り台", K+"+"+U+"="+R];
  if(q.tag==="land") return [b? "踏み切り台" : "着地", K+"+"+U+"="+R];
  if(q.tag==="rough" && fr) return ["粗い面", K+"=mgh_0-\\mu' mgs"];
  if(q.tag==="spring" && q.xs>0) return [b? "ばねに押される" : "ばねを押す", K+"+\\tfrac{1}{2}kx^2="+R];
  return [q.tag==="flat"? "谷底" : "水平なレール", K+"="+R];
}
function end1(s,q){ var e=s.D.ev, lost=s.o.friction && s.v.mu>0; return {bub:lost? NOTBACK : "", h:e.reached? (lost? "h'=" : "h=")+fx(q.y,1)+"\\,\\mathrm{m}" : ""}; }
var S11 = new PdSim("s11", { engine:PHY, oneway:true, aria:ARIA1, def:{h0:4,th:45,k:200,mu:0,bridge:false}, sliders:["h0","th","k"], phase:phase1, end:end1,
  live:function(s){ var v=s.v, r=s.root, H=s.G.hill.h; r.querySelector(".lk").innerHTML=tex("v=\\sqrt{2\\times 9.8\\times("+fx(v.h0,1)+"-"+fx(H,2)+")}="+fx(Math.sqrt(2*9.8*(v.h0-H)),2)+"\\,\\mathrm{m/s}"); r.querySelector(".lv").innerHTML=tex("v=\\sqrt{2\\times 9.8\\times "+fx(v.h0,1)+"}="+fx(Math.sqrt(2*9.8*v.h0),2)+"\\,\\mathrm{m/s}"); r.querySelector(".lx").innerHTML=tex("x=\\sqrt{\\dfrac{2\\times 1.0\\times 9.8\\times "+fx(v.h0,1)+"}{"+v.k+"}}="+fx(Math.sqrt(2*9.8*v.h0/v.k),2)+"\\,\\mathrm{m}"); },
  msg:function(s,q){
    if(s.rod) return springMsg(s); if(s.state==="done") return '最初の高さ <span class="num">'+fx(s.v.h0,1)+' m</span> に、<b>ちょうど戻ってきた</b>。途中で形や速さがどれだけ変わっても、力学的エネルギーは <span class="num">'+fx(s.G.E0,1)+' J</span> のままだった。';
    return ''; },
  cond:'小球の質量は 1.0 kg、レールに摩擦はない状況',
  next:function(s){ return s.state==="done"? '次は、斜面の角やばね定数を変えてみよう。' : ''; } });
var S12 = new PdSim("s12", { engine:PHY, aria:ARIA1, friction:true, bridge:true, def:{h0:4,th:45,k:200,mu:0.5,bridge:false}, sliders:["mu","h0","k"], phase:phase1, end:end1,
  live:function(s){ var v=s.v; s.root.querySelector(".lh").innerHTML=tex("h'="+fx(v.h0,1)+"-2\\times "+fx(v.mu,1)+"\\times 1.0="+fx(v.h0-2*v.mu,1)+"\\,\\mathrm{m}"); },
  msg:function(s,q){ var v=s.v, W=2*v.mu*9.8; if(s.rod) return springMsg(s);
    if(s.state==="done"){ var e=s.D.ev;
      if(v.mu===0) return '摩擦がないので、最初の高さ <span class="num">'+fx(v.h0,1)+' m</span> にちょうど戻ってきた。';
      if(v.bridge) return '<span class="num">'+fx(e.hEnd,1)+' m</span> までしか戻れない。粗い面を往復で 2.0 m 滑ったので、動摩擦力が <span class="num">−'+fx(W,1)+' J</span> の仕事をし、その分だけ力学的エネルギーが減った。';
      return '<b>帰りのジャンプが届かない。</b>粗い面を往復して '+tex("E")+' が <span class="num">'+fx(W,1)+' J</span> 減り、踏み切る速さが小さくなった（飛べる距離は <span class="num">'+fx(e.backRange,2)+' m</span>、必要な距離は <span class="num">'+fx(s.D.X,2)+' m</span>）。残っていた '+fx(s.G.E0-W,1)+' J は、小球が受け止められて止まるときに失われた。'; }
    return ''; },
  cond:'小球の質量は 1.0 kg、粗い面（赤茶色の所）の長さは 1.0 m の状況',
  next:function(s){ return s.state!=="done"? '' : s.v.mu===0? '次は、動摩擦係数を大きくしてみよう。' : s.v.bridge? '次は、動摩擦係数を変えて、戻る高さを比べてみよう。' : '次は、「ジャンプの間をレールでつなぐ」を ON にしてみよう。'; } });

/* ---- モード 2 ---- */
var BN=["振り子","小球 1","小球 2","小球 3","棒"];
function phase2(s,q){
  var D=s.D, K="\\tfrac{1}{2}mv^2", n=BN[q.main], E="E", w=0.09*(s.rod? 0.35 : 1), hit=D.ev.filter(function(e){ return (e.kind==="ball"||e.kind==="pend"||e.kind==="rod") && s.lt()>=e.t && s.lt()-e.t<w; }).pop();
  if(s.t<=s.a+1e-9) return ["出発点","E=mgh_1+mgL(1-\\cos\\varphi)"];
  if(s.turn()) return [D.exact? "最初の高さに戻った" : "ここまで", D.exact? "\\varphi'=\\varphi" : "E<E_0"];
  if(hit){ var a=hit.a<0? "振り子" : BN[hit.a+1], b=hit.kind==="rod"? "棒" : BN[hit.b+1]; return [a+"と"+b+"が衝突", hit.kind==="rod"? "e="+fx(s.v.e,1) : "mv_1+mv_2=mv_1'+mv_2',\\quad v_1'-v_2'=-"+(s.v.e===1? "" : fx(s.v.e,1))+"(v_1-v_2)"]; }
  if(q.main===0) return ["振り子が振れる", K+"+mgL(1-\\cos\\theta)=\\text{一定}"];
  if(q.main===4) return ["棒が倒れる", "\\tfrac{1}{2}I\\omega^2+Mg\\tfrac{\\ell}{2}\\cos\\alpha=\\text{一定}"];
  if(q.tag==="air") return [n+"：レールから離れた", K+"+mgh=\\text{一定}"];
  if(q.tag==="jump") return [n+"："+(q.back? "帰りのジャンプ" : "ジャンプ"), K+"+mgh=\\text{一定}"];
  if(q.tag==="over") return [n+"："+(q.back? "帰りのジャンプ" : "高く飛びすぎた"), K+"+mgh=\\text{一定}"];
  if(q.tag==="short") return [n+(D.short? "：ジャンプが届かない" : "：台の角をこする"), q.speed>0? K+"+mgh=\\text{一定}" : "E<E_0"];
  if(q.tag==="pit") return [n+"：すき間に落ちた","E<E_0"];
  if(q.tag.indexOf("loop")===0) return [n+"：宙返り（"+["小","大"][+q.tag[4]-1]+"）", K+"+mgh=\\text{一定}"];
  if(q.tag==="rough" && s.v.mu>0) return [n+"：粗い面", "\\Delta E=-\\mu' mgs"];
  if(q.xs>0) return [n+"："+(q.back? "ばねに押される" : "ばねを押す"), K+"+mgh+\\tfrac{1}{2}kx^2=\\text{一定}"];
  return [n+"："+({stand:"台の上",slope:q.back? "坂を上る" : "坂を下りる",climb:q.back? "急な斜面を下りる" : "急な斜面を上る",down:q.back? "坂を上る" : "坂を下りる",spring:"ばねの手前",flat:"最下点のレール"}[q.tag]||"高い台の上"), K+"+mgh=\\text{一定}"];
}
function end2(s,q){ return {bub:s.D.exact? "" : NOTBACK, h:""}; }
/* ばねのスローが終わったとき（モード 1・2 共通） */
function springMsg(s){ var w=s.rod; if(!w || !w.end) return ''; return 'ばねは最大 <span class="num">'+fx(w.xm,2)+' m</span> 縮んだ。触れていた時間は <span class="num">'+fx(w.dt,2)+' 秒</span>で、離れるときの速さは、触れたときと同じ <span class="num">'+fx(w.v,2)+' m/s</span>。'; }
function msg2(s,q){ var v=s.v, D=s.D, L=D.loss;
  if(s.rod && s.rod.kind==="spring") return springMsg(s);
  if(s.rod){ var w=s.rod; if(!w.end) return '';
    var v2=PHY2.sample(D,w.h3.t-0.01).b[1].speed, v4=w.h4? PHY2.sample(D,w.h4.t+0.002).b[2].speed : 0, v3=w.fl? PHY2.sample(D,w.fl.t-0.002).b[1].speed : 0;
    return '小球 2 がぶつかる速さは <span class="num">'+fx(v2,2)+' m/s</span>、小球 3 が飛び出す速さは <span class="num">'+fx(v4,2)+' m/s</span>。'+(v.e===1? '小球 2 も棒も、<b>ぴったり止まった</b>。' : '小球 2 は止まりきらず、<span class="num">'+fx(v3,2)+' m/s</span> で進み続けて、すき間に落ちる。'); }
  if(s.state==="done"){
    var loop=D.left && D.left.t<D.ev.filter(function(e){ return e.kind==="ball"; }).concat([{t:1e9}])[0].t;
    if(D.exact && !D.reach4) return '小球 1 は、はじめの小さい輪の途中（中心と同じ高さより下）で止まり、レールに沿って戻ってきた。<b>宙返りはできなくても、力学的エネルギーは保存される</b>ので、振り子は最初の高さ（<span class="num">'+fx(v.phi,0)+'°</span>）に戻る。';
    if(D.exact) return '衝突のたびに速度がそっくり受け渡され、ばねで折り返したあと、すべての衝突が逆の順に起こった。振り子は<b>最初の高さ（<span class="num">'+fx(v.phi,0)+'°</span>）にちょうど戻った</b>。';
    var a=[]; if(L.coll>0.05) a.push('衝突で <span class="num">'+fx(L.coll,1)+' J</span>'); if(L.rail>0.05) a.push('レールに落ちてぶつかったときに <span class="num">'+fx(L.rail,1)+' J</span>'); if(D.w*v.mu>0.005) a.push('粗い面の摩擦で <span class="num">'+fx(D.w*v.mu*9.8,1)+' J</span>'); if(L.fall>0.05) a.push('小球が落ちて <span class="num">'+fx(L.fall,1)+' J</span>');
    var h= loop? '小球 1 は宙返りの途中で<b>レールから離れて落ちた</b>（速さが足りず、レールが小球を押す力が 0 になった）。' : D.short && D.short.back? '<b>帰りのジャンプが届かなかった。</b>台から飛び出す速さが行きより小さくなり、手前に落ちた。' : D.short? '小球 2 の速さが足りず、<b>ジャンプが台まで届かなかった</b>。' : D.home? '振り子は <span class="num">'+fx(D.phiEnd,0)+'°</span> までしか戻らなかった。' : D.fell? '衝突のあと、ぶつけた小球が止まりきらずに進み、<b>台のすき間に落ちた</b>。そのため、逆の順の受け渡しができなくなった。' : '途中で止まり、振り子まで戻れなかった。';
    if(!loop && D.over) h='小球 2 が速すぎて、<b>台よりも高く飛び、上から落ちてぶつかった</b>。'+h;
    return h+'失われた力学的エネルギー：'+(a.join('、')||'ほとんどなし')+'。'; }
  return ''; }
function next2(s){ var v=s.v, D=s.D; if(s.state!=="done") return '';
  if(D.exact) return D.reach4? '次は、反発係数を 1 より小さくしてみよう。' : '次は、振り子の最初の角を大きくしてみよう。';
  return v.e<1? '次は、反発係数を 1 に戻して比べてみよう。' : v.mu>0? '次は、動摩擦係数を 0 に戻して比べてみよう。' : D.over? '次は、振り子の最初の角を 80° に戻して比べてみよう。' : '次は、振り子の最初の角を変えてみよう。'; }
var G2=PHY2.C;
var S21 = new PdSim("s21", { engine:PHY2, two:true, aria:ARIA2, friction:true, def:{phi:80,e:1,mu:0,k:200}, sliders:["phi","e","mu","k"], phase:phase2, end:end2, msg:msg2, next:next2, cond:'振り子の糸は 2.5 m、振り子と小球の質量はどれも 1.0 kg の状況',
  live:function(s){ var v=s.v, H=G2.h1+G2.Lp*(1-Math.cos(v.phi*Math.PI/180))*Math.pow((1+v.e)/2,2), L=G2.loops, r=L[L.length-1], k=L.findIndex(function(x){ return H<2.5*x; }); s.root.querySelector(".lj").innerHTML=tex("\\theta="+fx(s.G.aj*180/Math.PI,0)+"^\\circ")+"、"+tex("h="+fx(G2.H-G2.hL,1)+"\\,\\mathrm{m}")+"、台までのすき間 "+tex(fx(s.G.xP-s.G.lip.x,2)+"\\,\\mathrm{m}"); s.root.querySelector(".lc").innerHTML=tex("H="+fx(H,2)+"\\,\\mathrm{m}")+"、一番大きい輪は "+tex("\\tfrac{5}{2}r="+fx(2.5*r,2)+"\\,\\mathrm{m}")+' → '+(k<0? '<b>二つとも回りきれる</b>' : H<L[0]? '<b>小さい輪の途中で折り返して戻る</b>（'+tex("H<r")+'）' : '<b>'+["小さい","大きい"][k]+'輪の途中でレールから離れる</b>'); } });
