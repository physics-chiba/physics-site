/* =========================================================================
   モード② 気体分子運動論（2-1〜2-4）
   ========================================================================= */
/* 壁で弾性衝突をくり返す 1 方向の動き：展開した座標 u → 0〜1 の位置（三角波） */
function tri(u){ u=((u%2)+2)%2; return u<1? u : 2-u; }

/* ---------------- ②-1 分子 1 個が壁に与える力積（第2回で作り直し：教科書の動画を参考に） ----------------
   ① 0〜3 s：立方体の容器の中を、たくさんの分子が飛び回る（斜め上から）。
   ② 3〜11 s：左「気体分子の速度の変化」…壁 S に当たると、速度の x 成分だけ向きが変わる（y・z 成分はそのまま）。
              右「x 方向の運動量の変化と力積」…mvₓ → −mvₓ。分子が受ける力積 −2mvₓ、壁 S が受ける力積 2mvₓ。
   ③ 11〜24 s：横から見た図。x 方向は一定の速さ vₓ で往復し、2L/vₓ ごとに壁 S に衝突する。下に力の時間変化 */
var S21 = {
  DUR:24, TA:3, PRE:2, TB:11,   /* 第14回：PRE…はじめのたくさんの分子を 2 秒長く見せる */ TC1:7, vx:0.70, vy:0.31, vz:0.22, x0:0.22, y0:0.35, z0:0.30,
  STEPS:[
    ['1 回の衝突で、分子の運動量の '+'$x$'+' 成分は $mv_x$ から $-mv_x$ に変わる（$y$・$z$ 成分は変わらない）。分子が壁 S から受ける力積は','$-mv_x-mv_x=-2mv_x$','作用・反作用の法則より、壁 S が分子から受ける力積は、大きさ $2mv_x$、$x$ 軸の正の向き。'],
    ['$x$ 方向だけを見ると、分子は距離 $2L$ を速さ $v_x$ で進むと、再び壁 S に衝突する。衝突の周期は','$\\dfrac{2L}{v_x}$',''],
    ['時間 $t$ の間に壁 S に衝突する回数は','$t\\div\\dfrac{2L}{v_x}=\\dfrac{v_xt}{2L}$',''],
    ['時間 $t$ の間に、壁 S が 1 個の分子から受ける力積の合計は','$2mv_x\\times\\dfrac{v_xt}{2L}=\\dfrac{m{v_x}^2}{L}t$',''],
    ['この力積を、一定の力 $\\overline{f}$ が時間 $t$ の間はたらいたものと考えると $\\overline{f}t=\\dfrac{m{v_x}^2}{L}t$ より','$\\overline{f}=\\dfrac{m{v_x}^2}{L}$','これが、壁 S が 1 個の分子から受ける平均の力。下のグラフでは、時間 $t$ の間の山の面積の合計（力積の合計）と、黄緑の長方形の面積 $\\overline{f}t$ が等しい。']],
  /* 第5回：アニメを上下に 2 つ並べて、最初から両方を表示する。それぞれにスタート・スロー・時間バー。
     上＝式① 1 回の衝突の力積（0〜3 s：たくさんの分子、3 s〜：衝突の前後。後半は 1.5 倍の速さ）、
     下＝式②〜⑤ 複数衝突の力積（横から見た図と f-t グラフ）。再生中は右の式が自動で開いて光る */
  DUR1:5+8/1.5, DUR2:13, SP:1.5,
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.step=0; var R=rng(211); this.many=[]; for(var i=0;i<10;i++) this.many.push({p:[R(),R(),R()], v:[(R()-0.5)*0.5,(R()-0.5)*0.5,(R()-0.5)*0.5]});
    /* 下のアニメ（式②〜⑤）の枠を、上のメッセージの下に作る */
    this.msg.insertAdjacentHTML("afterend", '<div class="parts21 p2"><div class="pt21" data-p="2"><span class="ptl">式②〜⑤</span><button class="b play" type="button">▶ スタート</button><button class="b slowb" type="button">🐢 スロー</button>'+H_timebar()+'</div></div>'+
      '<div class="cvwrap cv21b"><canvas class="c2"></canvas></div><div class="msgbox m2"></div>');
    this.cv2=sec.querySelector("canvas.c2"); this.msg2=sec.querySelector(".msgbox.m2");
    var g1=sec.querySelector('.pt21[data-p="1"]'), g2=sec.querySelector('.pt21[data-p="2"]');
    this.run=new Runner({ step:function(){ self.tb1.sync(); self.syncStep(1); return self.run.t>=self.DUR1; }, draw:function(){ self.draw1(); }, reset:function(){} });
    this.run.bind(g1); this.tb1=wireTimeBar(g1, this.run, function(){ return self.DUR1; }, function(){ self.syncStep(1); });
    this.run2=new Runner({ step:function(){ self.tb2.sync(); self.syncStep(2); return self.run2.t>=self.DUR2; }, draw:function(){ self.draw2(); }, reset:function(){} });
    this.run2.bind(g2); this.tb2=wireTimeBar(g2, this.run2, function(){ return self.DUR2; }, function(){ self.syncStep(2); });
    var rs=sec.querySelector(".rsrow"); if(rs){ g1.parentElement.appendChild(rs.querySelector(".resetall")); rs.remove(); }
    sec.querySelector(".resetall").addEventListener("click", function(){ self.run.reset(); self.run2.reset(); resetSlow(g1,self.run); resetSlow(g2,self.run2); self.tb1.sync(); self.tb2.sync(); self.step=0; self.steps(); self.draw(); });
    /* 第8回：式①のアニメと式②〜⑤のアニメを、それぞれ色のついた区画に入れて分ける */
    var mk=function(cls, tag, nodes){ var d=document.createElement("div"); d.className="blk21 "+cls; d.innerHTML='<span class="btag">'+tag+'</span>'; nodes[0].parentNode.insertBefore(d, nodes[0]); nodes.forEach(function(n){ d.appendChild(n); }); };
    mk("k1", "1 回の衝突", [g1.parentElement, this.cv.parentElement, this.msg]);
    mk("k2", "複数回の衝突の平均", [g2.parentElement, this.cv2.parentElement, this.msg2]);
    onResize(this.cv.parentElement, function(){ self.draw(); });
    this.steps(); this.draw();
  },
  /* 式の段：上のアニメ → 式①、下のアニメ → 時刻に合わせて ②・③・④、最後まで見たら ⑤ */
  syncStep:function(which){ var st=(which===1)? (this.run.t>=this.TA+this.PRE? 1 : 0) : (this.run2.t>=this.DUR2-1e-6? 5 : this.run2.t<4? 2 : this.run2.t<8? 3 : 4);
    if(which===1 && st<1) return; if(st!==this.step){ this.step=st; this.steps(); } },
  /* 第6回：①のカードと②〜⑤のカードの間をあける。②〜⑤は、全部出たとき⑤の下が左のエリアの下とそろう位置に置く
     （まだ出ていない式も場所だけとっておき、①と②の間のすき間を伸び縮みさせる） */
  steps:function(){ var h="", self=this;
    if(this.step===0) h='<p class="st21none">スタートを押すと、アニメに合わせてここに式が出てくる。</p>';
    this.STEPS.forEach(function(s,i){ if(i===1) h+='<div class="sp21"></div><div class="g21">';
      h+='<div class="st21'+(i===self.step-1? ' now' : '')+(i>=self.step? ' hid' : '')+'"><span class="sn">'+(i+1)+'</span><p>'+TX(s[0])+'</p><div class="qeq">'+TX("$$"+s[1].slice(1,-1)+"$$")+'</div>'+(s[2]? '<p>'+TX(s[2])+'</p>' : '')+'</div>'; });
    h+='</div>';
    this.sec.querySelector(".steps21").innerHTML=h; },
  /* 壁が光る：u＝p＋v t が奇数を通る＝ x＝1 の壁（S）、偶数を通る＝ x＝0 の壁。最後に当たってからの時間 */
  age:function(p, v, t, odd){ if(Math.abs(v)<1e-9) return 99; var u=p+v*t, k;
    if(v>0){ k=Math.floor(u); if((((k%2)+2)%2===1)!==odd) k-=1; } else { k=Math.ceil(u); if((((k%2)+2)%2===1)!==odd) k+=1; }
    var th=(k-p)/v; return (th<0 || th>t+1e-9)? 99 : t-th; },
  glowA:function(age){ return age<0.3? 1-age/0.3 : 0; },
  /* 第7回：リップル。分子が当たった点から、オレンジの輪が 2 重に広がって消える（age＝当たってからの時間〔s〕。sx＜1 で横につぶす） */
  ripple:function(c, x, y, age, sx){ var D=0.6; if(!(age>=0) || age>D+0.15) return; sx=sx||1;
    c.save(); c.strokeStyle="#e07b18";
    [0,0.15].forEach(function(d){ var u=(age-d)/D; if(u<0 || u>1) return; var r=4+24*u;
      c.globalAlpha=0.95*(1-u); c.lineWidth=3.4*(1-u)+0.8; c.beginPath(); c.ellipse(x, y, r*sx, r, 0, 0, Math.PI*2); c.stroke(); });
    c.restore(); },
  /* 斜め上から見る投影（x：右、y：奥、z：上）。s …1 の長さの画面上の大きさ */
  proj:function(cx,cy,s,yaw,pitch){ return function(x,y,z){ var X=x-0.5, Y=y-0.5, Z=z-0.5;
      var x1=X*Math.cos(yaw)+Y*Math.sin(yaw), y1=-X*Math.sin(yaw)+Y*Math.cos(yaw);
      return [cx+x1*s, cy-(Z*Math.cos(pitch)+y1*Math.sin(pitch))*s]; }; },
  cube:function(c, P, faceS, gS, g0){
    var V8=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]].map(function(q){ return P(q[0],q[1],q[2]); });
    var glowF=function(ids, a){ if(!(a>0)) return; c.save(); c.fillStyle="rgba(255,170,40,"+(0.55*a)+")"; c.shadowColor="rgba(255,150,20,"+a+")"; c.shadowBlur=18*a; c.beginPath(); ids.forEach(function(i,k){ var q=V8[i]; if(k) c.lineTo(q[0],q[1]); else c.moveTo(q[0],q[1]); }); c.closePath(); c.fill(); c.restore(); };
    glowF([0,3,7,4], g0);
    if(faceS){ c.save(); c.fillStyle="rgba(150,160,175,.32)"; c.beginPath(); [1,2,6,5].forEach(function(i,k){ var q=V8[i]; if(k) c.lineTo(q[0],q[1]); else c.moveTo(q[0],q[1]); }); c.closePath(); c.fill(); c.restore(); }
    glowF([1,2,6,5], gS);
    c.save(); c.fillStyle="rgba(190,225,250,.25)"; c.beginPath(); [0,1,5,4].forEach(function(i,k){ var q=V8[i]; if(k) c.lineTo(q[0],q[1]); else c.moveTo(q[0],q[1]); }); c.closePath(); c.fill(); c.restore();
    c.save(); c.strokeStyle="#5b636e"; c.lineWidth=1.4; [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(function(e){ var a=V8[e[0]], b=V8[e[1]]; c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]); c.stroke(); }); c.restore();
    var O=P(0,0,0), ax=P(1.22,0,0), az=P(0,0,1.2), ay=P(0,1.25,0);
    T(c,"O",O[0]-6,O[1]+10,{size:12,it:true,col:COL.sub,align:"right"});
    arrow(c,O[0],O[1],ax[0],ax[1],"#3a414c",1.3,8); SYM(c,"x",null,ax[0]+5,ax[1]+2,{size:14,col:"#3a414c"});
    arrow(c,O[0],O[1],az[0],az[1],"#3a414c",1.3,8); SYM(c,"z",null,az[0]+5,az[1],{size:14,col:"#3a414c"});
    arrow(c,O[0],O[1],ay[0],ay[1],"#3a414c",1.3,8); SYM(c,"y",null,ay[0]+5,ay[1],{size:14,col:"#3a414c"});
    var sS=P(1,0.5,0.85); T(c,"S",sS[0]+10,sS[1],{size:15,bold:true,serif:true,col:"#3a414c",halo:true});
    var lb=P(0.5,0,0); T(c,"L",lb[0],lb[1]+14,{size:13,it:true,col:COL.sub,align:"center"});
  },
  pos:function(t){ return [tri(this.x0+this.vx*t), tri(this.y0+this.vy*t), tri(this.z0+this.vz*t)]; },
  hits:function(t){ var a=[]; for(var k=0;k<60;k++){ var th=(2*k+1-this.x0)/this.vx; if(th>t) break; a.push(th); } return a; },
  /* ② 左：気体分子の速度の変化（壁 S の近く、斜め上から） */
  velPanel:function(c, x0, y0, w, h, t){
    T(c, "気体分子の速度の変化", x0+12, y0+16, {size:13.5, bold:true, col:"#1f6fb2"});
    var s=Math.min(w*0.62, h*0.72), P=this.proj(x0+w*0.46, y0+h*0.56, s, -0.62, 0.40);
    /* 壁 S（x＝1 の面） */
    var a=P(1,0,0), b=P(1,1,0), cc=P(1,1,1), d=P(1,0,1);
    var gl=(t>=this.TC1)? this.glowA((t-this.TC1)*0.8) : 0;   /* 第6回：当たってから光る */
    c.save(); c.fillStyle=gl>0? "rgba(255,170,40,"+(0.35+0.5*gl)+")" : "rgba(150,160,175,.38)"; if(gl>0){ c.shadowColor="rgba(255,150,20,.9)"; c.shadowBlur=18*gl; } c.strokeStyle="#7a828c"; c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]); c.lineTo(cc[0],cc[1]); c.lineTo(d[0],d[1]); c.closePath(); c.fill(); c.stroke(); c.restore();
    T(c,"S",d[0]+8,d[1]+16,{size:15,bold:true,serif:true,col:"#3a414c"});
    var tc=this.TC1, v=[0.13,0.06,0.07], hit=[1,0.45,0.42], after=(t>=tc), dt=t-tc;
    var vv=after? [-v[0],v[1],v[2]] : v, pp=after? [hit[0]-v[0]*dt, hit[1]+v[1]*dt, hit[2]+v[2]*dt] : [hit[0]+v[0]*dt, hit[1]+v[1]*dt, hit[2]+v[2]*dt];
    /* 通り道 */
    c.save(); c.setLineDash([4,4]); c.strokeStyle="rgba(90,99,110,.6)"; c.lineWidth=1.2; c.beginPath(); var p0=P(hit[0]-v[0]*4,hit[1]-v[1]*4,hit[2]-v[2]*4), ph=P(hit[0],hit[1],hit[2]);
    c.moveTo(p0[0],p0[1]); c.lineTo(ph[0],ph[1]); if(after){ var pa=P(pp[0],pp[1],pp[2]); c.lineTo(pa[0],pa[1]); } c.stroke(); c.restore();
    var M=P(pp[0],pp[1],pp[2]);
    if(after) this.ripple(c, ph[0], ph[1], dt/0.8, 0.55);   /* 第7回：当たった点からリップル（パネルの時間は 0.8 倍で光るのと同じ速さ） */
    ball(c, M[0], M[1], 9, 0, "#f0b429");
    /* 速度と成分（分子の少し上から。成分の箱は点線） */
    var k=3.6, o=[pp[0],pp[1],pp[2]+0.10], Q=function(dx,dy,dz){ return P(o[0]+dx*k,o[1]+dy*k,o[2]+dz*k); };
    var O0=Q(0,0,0), X=Q(vv[0],0,0), Yp=Q(0,vv[1],0), Zp=Q(0,0,vv[2]), XY=Q(vv[0],vv[1],0), VV=Q(vv[0],vv[1],vv[2]);
    c.save(); c.strokeStyle="rgba(31,111,178,.45)"; c.setLineDash([3,3]); c.lineWidth=1; c.fillStyle="rgba(255,236,150,.35)";
    c.beginPath(); c.moveTo(O0[0],O0[1]); c.lineTo(X[0],X[1]); c.lineTo(XY[0],XY[1]); c.lineTo(Yp[0],Yp[1]); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(XY[0],XY[1]); c.lineTo(VV[0],VV[1]); c.stroke(); c.restore();
    arrow(c, O0[0],O0[1], X[0],X[1], "#c0392b", 2.2, 8); SYM(c, (after? "−v" : "v"), "x", X[0]+(after? -6 : 4), X[1]+14, {size:12.5, bold:true, col:"#c0392b", halo:true, align:after? "right" : "left"});
    arrow(c, O0[0],O0[1], Yp[0],Yp[1], "#3a7bd5", 2, 8); SYM(c, "v", "y", Yp[0]+4, Yp[1]-4, {size:12.5, bold:true, col:"#3a7bd5", halo:true});
    arrow(c, O0[0],O0[1], Zp[0],Zp[1], "#3a7bd5", 2, 8); SYM(c, "v", "z", Zp[0]-4, Zp[1]-4, {size:12.5, bold:true, col:"#3a7bd5", halo:true, align:"right"});
    /* 第17回：分解する前の速度 v は黒 */
    arrow(c, O0[0],O0[1], VV[0],VV[1], "#14171c", 2.8, 10); SYM(c, "v", null, VV[0]+6, VV[1]-4, {size:14, bold:true, col:"#14171c", halo:true});
    c.save(); c.strokeStyle="#14171c"; c.lineWidth=1.2; c.beginPath(); c.moveTo(VV[0]+6,VV[1]-15); c.lineTo(VV[0]+13,VV[1]-15); c.stroke(); c.restore();
    if(after) bubbleNote(c, x0+w*0.04, y0+h-58, "壁 S に垂直な成分（x 成分）だけ\n向きが変わる。速さは変わらない", "#9c4e06");
    else T(c, "分子と壁の衝突は弾性衝突（衝突の前後で速さは変わらない）", x0+12, y0+h-14, {size:10.5, col:COL.sub});
  },
  /* ② 右：x 方向の運動量の変化と力積 */
  momPanel:function(c, x0, y0, w, h, t){
    T(c, "x 方向の運動量の変化と力積", x0+14, y0+16, {size:13.5, bold:true, col:"#1f6fb2"});
    var ya=y0+48, wx=x0+w*0.62, yl=y0+h*0.56, u=w*0.10, tc=this.TC1, dt=t-tc;
    arrow(c, x0+14, ya, x0+w-14, ya, "#3a414c", 1.3, 9); SYM(c,"x",null,x0+w-14,ya-8,{size:14,col:"#3a414c",align:"right"});
    var gm=(dt>=0)? this.glowA(dt*0.8) : 0;   /* 第6回：当たってから光る（前は少し早かった） */
    c.save(); c.fillStyle=gm>0? "rgb(255,"+Math.round(206-60*gm)+","+Math.round(214-170*gm)+")" : "#c9ced6"; if(gm>0){ c.shadowColor="rgba(255,150,20,.9)"; c.shadowBlur=16*gm; } c.strokeStyle="#5b636e"; c.fillRect(wx, ya+16, 9, h-90); c.strokeRect(wx, ya+16, 9, h-90); c.restore();
    T(c,"S",wx+4.5,ya+8,{size:14,bold:true,serif:true,col:"#3a414c",align:"center"});
    /* 第6回：参考の動画のように、y 方向の動きもかく（左下から来て壁 S に当たり、左上へはね返る。y 方向の速さは変わらない） */
    var r=9, vyp=Math.min(u*0.42, (yl-ya-60)/4), xm=(dt<0)? wx-r+dt*u : wx-r-dt*u, ym0=yl-dt*vyp, dt0=(this.TA-tc), xs=wx-r+dt0*u, ys=yl-dt0*vyp;
    c.save(); c.setLineDash([4,4]); c.strokeStyle="rgba(90,99,110,.55)"; c.lineWidth=1.2; c.beginPath(); c.moveTo(xs, ys); c.lineTo(dt<0? xm : wx-r, dt<0? ym0 : yl);
    if(dt>=0) c.lineTo(xm, ym0); c.stroke(); c.restore();
    if(dt>=0) this.ripple(c, wx, yl, dt/0.8);   /* 第7回 */
    ball(c, xm, ym0, r, 0, "#f0b429");
    var L=w*0.16;
    /* 運動量の x 成分（分子の少し上から） */
    if(dt<0 || dt>1.6){ var sg=(dt<0)? 1 : -1, ym=ym0-22;
      fArrow(c, xm, ym, xm+sg*L, ym, "#7b3fd4", 3, 10);
      var lab=(dt<0)? "mvₓ" : "−mvₓ"; T(c, (dt<0? "衝突前の運動量の x 成分 " : "衝突後の運動量の x 成分 ")+lab, xm+(sg>0? 0 : -L-4), ym-16, {size:11, bold:true, col:"#7b3fd4", align:(sg>0? "left" : "left"), halo:true}); }
    /* 衝突の瞬間：力積（作用・反作用。接点から逆向き） */
    if(dt>=0){ var a=1, cxp=wx, I=2*L;   /* 第6回：当たったあとは、2 つの力積をずっと表示 */
      c.save(); c.globalAlpha=a;
      fArrow(c, cxp, yl, cxp+I, yl, COLG.imp, 3.4, 11); fArrow(c, cxp, yl, cxp-I, yl, "#1c8f4a", 3.4, 11);
      T(c, "壁 S が分子から受ける力積", cxp+I*0.55, yl-34, {size:10.5, bold:true, col:COLG.imp, align:"center", halo:true}); T(c, "2mvₓ", cxp+I*0.55, yl-18, {size:12, bold:true, col:COLG.imp, align:"center", halo:true});
      T(c, "分子が壁 S から受ける力積", cxp-I*0.55, yl+22, {size:10.5, bold:true, col:"#1c8f4a", align:"center", halo:true}); T(c, "−2mvₓ", cxp-I*0.55, yl+38, {size:12, bold:true, col:"#1c8f4a", align:"center", halo:true});
      c.restore(); }
    if(dt>=0) T(c, "1 回の衝突で、壁 S は分子から大きさ 2mvₓ の力積を受ける", x0+14, y0+h-14, {size:11, bold:true, col:"#c0157a"});
    /* 第12回：式は左右いっぱいの大きさで、ほかのものの上にはっきり書く */
    if(dt>1.6){ var fs=clamp(w/22, 13, 24), ty=y0+h-34, tx=x0+w/2; c.save(); c.font="800 "+fs+"px "+FONT; var tw=c.measureText("分子の運動量の変化：−mvₓ − mvₓ ＝ −2mvₓ").width;
      if(tw>w-16){ fs*=(w-16)/tw; tw=w-16; } c.fillStyle="rgba(255,255,255,.94)"; c.shadowColor="rgba(20,23,28,.25)"; c.shadowBlur=8; rrect(c, tx-tw/2-10, ty-fs*0.8, tw+20, fs*1.6, 10); c.fill(); c.restore();
      T(c, "分子の運動量の変化：−mvₓ − mvₓ ＝ −2mvₓ", tx, ty, {size:fs, bold:true, col:"#14171c", align:"center"}); }
  },
  draw:function(){ this.draw1(); this.draw2(); },
  /* 上：式① 1 回の衝突の力積 */
  draw1:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return W<640? clamp(W*1.5, 520, 640) : clamp(W*0.40, 290, 350); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<640, t=this.run.t;
    if(t<this.TA+this.PRE){
      var s=Math.min(W*0.40, H*0.56), P=this.proj(W*0.44, H*0.54, s, -0.62, 0.40), gS=0, g0=0;
      this.many.forEach(function(m){ gS=Math.max(gS, self.glowA(self.age(m.p[0], m.v[0], t, true))); g0=Math.max(g0, self.glowA(self.age(m.p[0], m.v[0], t, false))); });
      this.cube(c, P, true, gS, 0);   /* 第6回：光るのは x＝L の壁（S）だけ */
      this.many.forEach(function(m){ var a=self.age(m.p[0], m.v[0], t, true); if(t>0 && a<0.8){ var th=t-a, R=P(1, tri(m.p[1]+m.v[1]*th), tri(m.p[2]+m.v[2]*th)); self.ripple(c, R[0], R[1], a, 0.55); } });
      this.many.forEach(function(m){ var q=[tri(m.p[0]+m.v[0]*t), tri(m.p[1]+m.v[1]*t), tri(m.p[2]+m.v[2]*t)], M=P(q[0],q[1],q[2]); ball(c, M[0], M[1], 7, 0, "#f0b429"); });
      if(narrow) bubbleNote(c, 10, 8, "気体分子は熱運動によって\n壁に衝突し、壁に圧力を及ぼす", "#9c4e06");
      else bubbleNote(c, W*0.44+s*0.62, H*0.26, "気体分子は熱運動によって\n壁に衝突し、壁に圧力を及ぼす", "#9c4e06");
    } else {
      var tp=this.TA+(t-this.TA-this.PRE)*this.SP;      /* 第5回：後半は 1.5 倍の速さ */
      if(narrow){ this.velPanel(c, 0, 0, W, H*0.5, tp); this.momPanel(c, 0, H*0.5, W, H*0.5, tp);
        c.save(); c.strokeStyle="#1f6fb2"; c.beginPath(); c.moveTo(12,H*0.5); c.lineTo(W-12,H*0.5); c.stroke(); c.restore(); }
      else { this.velPanel(c, 0, 0, W*0.5, H, tp); this.momPanel(c, W*0.5, 0, W*0.5, H, tp);
        c.save(); c.strokeStyle="#1f6fb2"; c.lineWidth=1.5; c.beginPath(); c.moveTo(W*0.5,14); c.lineTo(W*0.5,H-14); c.stroke(); c.restore(); }
    }
    notebook(c,W,H);
    var mh=(this.run.state==="idle")? 'スタートを押そう。' : t<this.TA+this.PRE? '一辺 '+tex("L")+' の立方体の容器の中を、たくさんの分子が飛び回っている。その中の 1 個に注目する。' : '';   /* 第6回：衝突のあとの文は消す */
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; this.msg.style.display=mh? "" : "none"; }
  },
  /* 下：式②〜⑤ 複数衝突の力積（横から見た図と f-t グラフ） */
  draw2:function(){
    var self=this, f=fitCanvas(this.cv2, function(W){ return W<640? clamp(W*1.45, 540, 640) : clamp(W*0.58, 370, 440); }), c=f.c, W=f.W, H=f.H;   /* 第8回：グラフを大きく */
    c.clearRect(0,0,W,H);
    var narrow=W<640, t3=this.run2.t, done2=(t3>=this.DUR2-1e-6), ux=this.x0, uy=this.y0;
    var bh=narrow? Math.min(W*0.50, H*0.30) : Math.min(H-128, W*0.30), bw=bh, bx=narrow? (W-bw)/2 : 44, by=30;
    var X=function(v){ return bx+v*bw; }, Y=function(v){ return by+bh-v*bh; };
    var aS=this.age(ux, this.vx, t3, true), a0=this.age(ux, this.vx, t3, false), gS=(t3>0? this.glowA(aS) : 0), g0=(t3>0? this.glowA(a0) : 0);
    var wallC=function(g){ return g>0? "rgb(255,"+Math.round(206-60*g)+","+Math.round(214-170*g)+")" : "#c9ced6"; };
    c.save(); c.fillStyle="rgba(190,225,250,.22)"; c.fillRect(bx,by,bw,bh); c.strokeStyle="#5b636e"; c.lineWidth=1.6; c.strokeRect(bx,by,bw,bh);
    if(gS>0){ c.shadowColor="rgba(255,150,20,.9)"; c.shadowBlur=16*gS; } c.fillStyle=wallC(gS); c.fillRect(bx+bw,by,8,bh); c.shadowBlur=0;
    c.restore();   /* 第17回：x＝0 の壁はかかない（壁 S だけ） */
    T(c,"S",bx+bw+14,by+12,{size:15,bold:true,serif:true,col:"#3a414c"}); arrow(c,bx,by+bh,bx+bw+40,by+bh,"#3a414c",1.2,8); SYM(c,"x",null,bx+bw+42,by+bh-8,{size:14});
    arrow(c,bx,by+bh,bx,by-20,"#3a414c",1.2,8); SYM(c,"y",null,bx-20,by-14,{size:14}); T(c,"O",bx-10,by+bh+10,{size:12,it:true,col:COL.sub,align:"right"});
    T(c,"L",bx+bw/2,by+bh+14,{size:13,it:true,col:COL.sub,align:"center"});
    T(c, "衝突の前後で、速度の大きさは変わらない", bx+16, by-16, {size:11.5, bold:true, col:"#9c4e06"});
    /* 通り道（壁に当たるごとに色を変える） */
    var COLS=["#e2462f","#2f5fd6","#5fc3e8","#7a828c","#3aa564"], seg=0, prev=null;
    c.save(); c.lineWidth=2.4; c.lineJoin="round";
    for(var k=0;k<=Math.round(t3*40);k++){ var tk=k/40, q=[tri(ux+this.vx*tk), tri(uy+this.vy*tk)];
      if(prev){ var sx=Math.sign(q[0]-prev[0]), sy2=Math.sign(q[1]-prev[1]); if(prev.sx!==undefined && (sx!==prev.sx || sy2!==prev.sy)) seg++; c.strokeStyle=COLS[seg%5]; c.beginPath(); c.moveTo(X(prev[0]),Y(prev[1])); c.lineTo(X(q[0]),Y(q[1])); c.stroke(); q.sx=sx; q.sy=sy2; }
      prev=q; }
    c.restore();
    var qn=[tri(ux+this.vx*t3), tri(uy+this.vy*t3)];
    if(t3>0 && aS<0.8) this.ripple(c, X(1), Y(tri(uy+this.vy*(t3-aS))), aS);   /* 第7回 */
    ball(c, X(qn[0]), Y(qn[1]), 8, 0, "#f0b429");
    /* 第5回：壁 S に当たるたびに、壁が受ける力積を表示 */
    if(t3>0 && aS<0.7){ var al=1-aS/0.7, yi=Y(tri(uy+this.vy*(t3-aS)));
      c.save(); c.globalAlpha=al; fArrow(c, bx+bw+8, yi, bx+bw+48, yi, COLG.imp, 3, 10); c.restore();
      var lxi=narrow? W-6 : bx+bw+12, ali=narrow? "right" : "left";
      c.save(); c.globalAlpha=al; T(c, "壁が受ける力積", lxi, yi-26, {size:11, bold:true, col:COLG.imp, halo:true, align:ali}); T(c, "2mvₓ", lxi, yi-12, {size:12, bold:true, col:COLG.imp, halo:true, align:ali}); c.restore(); }
    var sgx=(((ux+this.vx*t3)%2)<1)? 1 : -1;
    /* x 方向だけの動き */
    var sy0=by+bh+58;
    c.save(); c.strokeStyle="#3a414c"; c.lineWidth=1.3; c.beginPath(); c.moveTo(X(0),sy0); c.lineTo(X(1),sy0); c.stroke(); c.fillStyle=wallC(gS); c.fillRect(X(1),sy0-14,6,28); c.fillStyle=wallC(0); c.fillRect(X(0)-6,sy0-14,6,28); c.restore();
    T(c, "x 方向だけを見た動き", X(0), sy0-30, {size:11.5, bold:true});
    ball(c, X(qn[0]), sy0, 7, 0, "#f0b429");
    arrow(c, X(qn[0]), sy0-16, X(qn[0])+sgx*36, sy0-16, COLG.vel, 2.4, 9); SYM(c,"v","x",X(qn[0])+sgx*36+(sgx>0? 5 : -5), sy0-20, {size:13, bold:true, col:COLG.vel, halo:true, align:sgx>0? "left" : "right"});
    if(narrow){ T(c, "一定の速さ vₓ で往復し、", X(0), sy0+19, {size:11, bold:true, col:"#c0157a"}); T(c, "2L/vₓ ごとに壁 S に衝突する", X(0), sy0+32, {size:11, bold:true, col:"#c0157a"}); }
    else T(c, "一定の速さ vₓ で往復し、2L/vₓ ごとに壁 S に衝突する", X(0)-20, sy0+24, {size:11.5, bold:true, col:"#c0157a"});
    /* 力の時間変化：縦の長さは左の箱と同じ。横軸は残りの幅の 90% */
    var gx0=narrow? 96 : bx+bw+176,   /* 第35回：軸の左に「山 1 つの面積」の札を置くので右へ */ gx1=narrow? W-14 : W-14, gy1=narrow? sy0+64 : 40, gy0=narrow? H-62 : H-64;
    graphTitle(c, "壁 S が分子から受ける力 f の時間変化", narrow? 14 : gx0-30, gy1-14);
    /* 第8回：教科書の図（壁 S が受ける力積と平均の力）に近づける。山は釣鐘の形、山の下はうすい緑、
       最後まで見たら 0〜t の長方形（面積 f̄t）、上に「時間 t の間の衝突回数」の中かっこ、下に「衝突の周期」。
       右のあいたところに「山 1 つの面積 2mvₓ」「面積 f̄t」の札 */
    var TX=this.DUR2*1.12,   /* 第35回：右の札をなくしたぶん右につめる（もとは 1.36） */ P2=plotFrame(c, gx0, gy0, gx1, gy1+16, [0,TX], [0,narrow? 2.15 : 1.62], {noYt:true, noXt:true, xl:"時間", yl:"力の大きさ"});
    var per=2/this.vx, sg=per*0.10, hp=1.0, fb=hp*sg*Math.sqrt(Math.PI)/per, hs=this.hits(t3), tE=this.DUR2;
    var fk=function(t){ var v=0; hs.forEach(function(h0){ var d=(t-h0)/sg; if(d>-5 && d<5) v+=hp*Math.exp(-d*d); }); return v; };
    /* 長方形（面積 f̄t） */
    if(done2){ c.save(); c.fillStyle="rgba(196,222,60,.62)"; c.fillRect(P2.X(0),P2.Y(fb),P2.X(tE)-P2.X(0),P2.Y(0)-P2.Y(fb)); c.restore();
      c.save(); c.setLineDash([5,4]); c.strokeStyle="#a03028"; c.lineWidth=1.4; c.beginPath(); c.moveTo(P2.X(0),P2.Y(fb)); c.lineTo(P2.X(tE),P2.Y(fb)); c.stroke(); c.restore();
      /* f 軸の左に「平均の／力 f̄」（第6回） */
      var lx=P2.X(0)-8, ly=P2.Y(fb); T(c, "平均の", lx, ly-8, {size:11, bold:true, col:"#1c6b3a", align:"right", halo:true});
      T(c, "力", lx-12, ly+8, {size:11, bold:true, col:"#1c6b3a", align:"right", halo:true}); SYM(c,"f",null,lx-9,ly+8,{size:13,bold:true,col:"#1c6b3a"});
      c.save(); c.strokeStyle="#1c6b3a"; c.lineWidth=1.2; c.beginPath(); c.moveTo(lx-9,ly-1); c.lineTo(lx-2,ly-1); c.stroke(); c.restore();
      c.save(); c.setLineDash([3,3]); c.strokeStyle="#5b636e"; c.beginPath(); c.moveTo(P2.X(tE),P2.Y(fb)); c.lineTo(P2.X(tE),P2.Y(0)+4); c.stroke(); c.restore();
      SYM(c,"t",null,P2.X(tE),P2.Y(0)+15,{size:14,col:"#14171c",align:"center"}); }
    /* 山（釣鐘の形）：下をうすい緑でぬり、線は茶色 */
    if(hs.length){ var tt1=Math.min(t3+5*sg, tE+5*sg);
      c.save(); c.beginPath(); c.moveTo(P2.X(0),P2.Y(0)); for(var q=0;q<=600;q++){ var tq=tt1*q/600; c.lineTo(P2.X(tq),P2.Y(fk(tq))); } c.lineTo(P2.X(tt1),P2.Y(0)); c.closePath();
      c.fillStyle="rgba(92,170,110,.42)"; c.fill(); c.restore();
      c.save(); c.strokeStyle="#7a2c18"; c.lineWidth=2.2; c.lineJoin="round"; c.beginPath(); for(var q2=0;q2<=600;q2++){ var tq2=tt1*q2/600; if(q2) c.lineTo(P2.X(tq2),P2.Y(fk(tq2))); else c.moveTo(P2.X(tq2),P2.Y(fk(tq2))); } c.stroke(); c.restore(); }
    var lab=function(x,y,lines,col,bg){ c.save(); c.font="700 11px "+FONT; var w=0; lines.forEach(function(l){ w=Math.max(w, c.measureText(l.replace(/[ₓ]/g,"x")).width); }); c.restore();
      var bw2=w+14, bh2=lines.length*15+8; c.save(); c.fillStyle=bg; c.strokeStyle="#9a5a40"; c.lineWidth=1; c.shadowColor="rgba(20,23,28,.18)"; c.shadowBlur=6; c.shadowOffsetY=2; rrect(c,x,y,bw2,bh2,6); c.fill(); c.shadowColor="transparent"; c.stroke(); c.restore();
      lines.forEach(function(l,i){ T(c, l, x+7, y+11+i*15, {size:11, bold:true, col:col}); }); return [bw2,bh2]; };
    /* 札「山 1 つの面積 2mvₓ」：第35回…力の大きさの軸の左に置き、最初の山へ線を引く */
    if(hs.length){ var hl=hs[0], ty=Math.min(P2.Y(hp*0.62), P2.Y(fb)-48);   /* 「平均の力」の札と重ならないように */ c.save(); c.font="700 11px "+FONT; var wl=Math.max(c.measureText("山 1 つの").width, c.measureText("面積 2mvx").width)+14; c.restore();
      var rx=P2.X(0)-10-wl, sz=lab(rx, ty-14, ["山 1 つの","面積 2mvₓ"], "#5a1d0e", "#f3d9cc");
      c.save(); c.strokeStyle="#9a5a40"; c.lineWidth=1; c.beginPath(); c.moveTo(rx+sz[0], ty); c.lineTo(P2.X(hl-sg*0.7), P2.Y(hp*0.55)); c.stroke(); c.restore(); }
    /* 上の中かっこ「時間 t の間の衝突回数 vₓt/2L」（最後まで見たら） */
    if(done2 && hs.length){ var x1b=P2.X(0)+4, x2b=P2.X(tE), yb0=P2.Y(hp)-10, hb=8, xm2=(x1b+x2b)/2;
      c.save(); c.strokeStyle="#3a414c"; c.lineWidth=1.3; c.beginPath(); c.moveTo(x1b, yb0); c.quadraticCurveTo(x1b, yb0-hb/2, x1b+hb, yb0-hb/2); c.lineTo(xm2-hb, yb0-hb/2); c.quadraticCurveTo(xm2, yb0-hb/2, xm2, yb0-hb);
      c.quadraticCurveTo(xm2, yb0-hb/2, xm2+hb, yb0-hb/2); c.lineTo(x2b-hb, yb0-hb/2); c.quadraticCurveTo(x2b, yb0-hb/2, x2b, yb0); c.stroke(); c.restore();
      c.save(); c.font="700 11.5px "+FONT; var wt=c.measureText("時間 t の間の衝突回数 ").width; c.restore(); var xs0=xm2-(wt+28)/2, ytx=yb0-hb-12-34;   /* 第34回：下に「面積 f̄t」の札を入れるので上へ */
      T(c, "時間 t の間の衝突回数 ", xs0, ytx, {size:11.5, bold:true, col:"#14171c", halo:true});
      var fx=xs0+wt+14; T(c, "vₓt", fx, ytx-7, {size:11.5, bold:true, it:true, serif:true, col:"#14171c", align:"center", halo:true});
      c.save(); c.strokeStyle="#14171c"; c.lineWidth=1; c.beginPath(); c.moveTo(fx-11, ytx); c.lineTo(fx+11, ytx); c.stroke(); c.restore();
      T(c, "2L", fx, ytx+8, {size:11.5, bold:true, it:true, serif:true, col:"#14171c", align:"center", halo:true});
      /* 第34回：札「面積 f̄t」を「衝突回数」の文字の下に。色は黄緑の長方形と同じ。矢印は山と山のあいだの黄緑の部分へ */
      var bwf=62, bhf=24, tyf=ytx+12, txf=xm2-bwf/2, gi=0, gd=1e9;
      for(var k=0;k+1<hs.length;k++){ var gm=P2.X((hs[k]+hs[k+1])/2); if(Math.abs(gm-xm2)<gd){ gd=Math.abs(gm-xm2); gi=k; } }
      var gx=hs.length>1? P2.X((hs[gi]+hs[gi+1])/2) : xm2, gy=P2.Y(fb*0.45); txf=gx-bwf/2;   /* 札は山と山のあいだの真上に置き、矢印をまっすぐ下へ */
      c.save(); c.strokeStyle="#6f7d1e"; c.lineWidth=1.6; c.beginPath(); c.moveTo(gx, tyf+bhf); c.lineTo(gx, gy-7); c.stroke();
      var an=Math.PI/2; c.fillStyle="#6f7d1e"; c.beginPath(); c.moveTo(gx,gy); c.lineTo(gx-9*Math.cos(an-0.42), gy-9*Math.sin(an-0.42)); c.lineTo(gx-9*Math.cos(an+0.42), gy-9*Math.sin(an+0.42)); c.closePath(); c.fill(); c.restore();
      c.save(); c.fillStyle="#dbea86"; c.strokeStyle="#8a9a2a"; c.lineWidth=1; c.shadowColor="rgba(20,23,28,.18)"; c.shadowBlur=6; c.shadowOffsetY=2; rrect(c,txf,tyf,bwf,bhf,6); c.fill(); c.shadowColor="transparent"; c.stroke(); c.restore();
      var xq=txf+7; xq+=T(c, "面積 ", xq, tyf+12, {size:11, bold:true, col:"#3d4a0c"}); var wq=SYM(c,"f",null,xq,tyf+13,{size:13,bold:true,col:"#3d4a0c"});
      c.save(); c.strokeStyle="#3d4a0c"; c.lineWidth=1.1; c.beginPath(); c.moveTo(xq+1, tyf+4); c.lineTo(xq+wq+1, tyf+4); c.stroke(); c.restore(); SYM(c,"t",null,xq+wq+1,tyf+13,{size:13,bold:true,col:"#3d4a0c"}); }
    /* 下の「衝突の周期 2L/vₓ」：2 つめと 3 つめの山から点線をおろす */
    if(hs.length>=2){ var a1=P2.X(hs[0]), a2=P2.X(hs[1]), yd=P2.Y(0)+24;   /* 第35回：最初の 2 つの山 */
      c.save(); c.setLineDash([3,3]); c.strokeStyle="#3a414c"; c.lineWidth=1; [a1,a2].forEach(function(x){ c.beginPath(); c.moveTo(x, P2.Y(hp*0.9)); c.lineTo(x, yd+8); c.stroke(); }); c.restore();
      dimArrow(c, a1, yd, a2, yd, "#3a414c");
      var xl=a2+10; c.save(); c.strokeStyle="#3a414c"; c.beginPath(); c.moveTo((a1+a2)/2, yd); c.lineTo((a1+a2)/2+6, yd+20); c.lineTo(xl+8, yd+20); c.stroke(); c.restore();
      T(c, "衝突の周期 ", xl+10, yd+20, {size:11.5, bold:true, col:"#14171c", halo:true}); c.save(); c.font="700 11.5px "+FONT; var wp=c.measureText("衝突の周期 ").width; c.restore();
      var fx2=xl+10+wp+12; T(c, "2L", fx2, yd+13, {size:11.5, bold:true, it:true, serif:true, col:"#14171c", align:"center", halo:true});
      c.save(); c.strokeStyle="#14171c"; c.lineWidth=1; c.beginPath(); c.moveTo(fx2-10, yd+20); c.lineTo(fx2+10, yd+20); c.stroke(); c.restore();
      T(c, "vₓ", fx2, yd+28, {size:11.5, bold:true, it:true, serif:true, col:"#14171c", align:"center", halo:true}); }
    notebook(c,W,H);
    var mh=done2? '力を時間で平均すると、一定の力 '+tex("\\overline{f}=\\dfrac{m{v_x}^2}{L}")+'（黄緑の長方形の高さ）。' :
      (this.run2.state==="idle"? 'スタートを押そう。' : '壁 S に当たった回数：<span class="num">'+hs.length+'</span> 回。');
    if(this._mh2!==mh){ this.msg2.innerHTML=mh; this._mh2=mh; }
  }
};
/* 角丸の吹き出し（しっぽなし）。文字は \n で改行 */
function bubbleNote(c, x, y, text, col){
  var L=String(text).split("\n"); c.save(); c.font='700 12px '+FONT; var w=0; L.forEach(function(l){ w=Math.max(w,c.measureText(l).width); }); c.restore();
  var W=w+20, H=L.length*17+12; c.save(); c.fillStyle="rgba(250,228,200,.95)"; c.shadowColor="rgba(20,23,28,.16)"; c.shadowBlur=10; c.shadowOffsetY=3; rrect(c,x,y,W,H,10); c.fill(); c.restore();
  L.forEach(function(l,i){ T(c, l, x+10, y+6+17*i+8, {size:12, bold:true, col:col||"#9c4e06"}); });
}

/* ---------------- ②-2 N 個の分子と圧力 ----------------
   横から見た箱（x：右、z：上）。壁 S は右。分子どうしは当たらない（位置は三角波で決まる）。
   壁 S が受ける力：0.05 s ごとの力積の合計（ぎざぎざ）と、時間平均（だんだん一定に近づく） */
var S22 = {
  DUR:12, BIN:0.2,
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.N=20; this.T=300; this.make();
    this.run=new Runner({ step:function(dt){ self.tb.sync(); return self.run.t>=self.DUR; }, draw:function(){ self.draw(); }, reset:function(){} });
    this.run.bind(sec);
    this.tb=wireTimeBar(sec, this.run, function(){ return self.DUR; }, function(){});
    this.sN=wireSeg(sec,"N",function(v){ self.N=parseInt(v,10); self.run.reset(); self.tb.sync(); });
    this.sT=wireSlider(sec,"T",function(v){ return v.toFixed(0)+" K"; },function(v){ self.T=v; self.run.reset(); self.tb.sync(); });
    sec.querySelector(".resetall").addEventListener("click", function(){ self.N=20; self.T=300; self.sN.set("20"); self.sT.set(300); self.make(); resetSlow(sec,self.run); self.run.reset(); self.tb.sync(); });
    /* 第12回：気体の箱は、はじめは ②-1-1 と同じ斜め上から見た図（３次元）。右上のボタンで２次元（横から見た図）に */
    this.d3=true; this.dt=dimToggle(this.cv.parentElement, 3, function(d){ self.d3=(d===3); self.draw(); });
    sec.querySelector(".resetall").addEventListener("click", function(){ self.d3=true; self.dt.set(3); self.draw(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    this.draw();
  },
  make:function(){ var R=rng(22), a=[]; for(var i=0;i<100;i++){ a.push({x0:R(), z0:R(), vx:gauss(R), vy:gauss(R), vz:gauss(R)}); }
    var Ry=rng(77); a.forEach(function(q){ q.y0=Ry(); });
    /* 第28回：20 個では x・y・z の 2 乗の平均がわざとそろわないように（1.18 : 0.80 : 1.02）、100 個ではそろう（1 : 1 : 1）ように速さを調整する */
    var tg=[1.18, 0.80, 1.02], t100=[1.00, 1.02, 0.97], ks=["vx","vy","vz"];   /* 第29回：100 個でも完全な 1:1:1 にはしない */
    ks.forEach(function(k2, d){ var s20=0, s80=0; a.forEach(function(q,i){ if(i<20) s20+=q[k2]*q[k2]; else s80+=q[k2]*q[k2]; });
      var f20=Math.sqrt(tg[d]*20/s20), f80=Math.sqrt((100*t100[d]-20*tg[d])/s80); a.forEach(function(q,i){ q[k2]*=(i<20? f20 : f80); }); });
    this.all=a; },
  /* 第12回：1 個のときは、少し速い分子（|vₓ| が 1.5 に近いもの）を選ぶ */
  mols:function(){ if(this.N===1){ var b=this.all[0], bd=9; this.all.slice(0,40).forEach(function(q){ var d=Math.abs(Math.abs(q.vx)-1.5); if(d<bd){ bd=d; b=q; } }); return [b]; } return this.all.slice(0,this.N); },
  sp:function(){ return 0.16*Math.sqrt(this.T/300); },          /* 箱の幅 1 あたりの速さ（1 方向の 2 乗平均の平方根） */
  /* 壁 S に当たる時刻の一覧（展開した座標で） */
  hitTimes:function(q, t){ var v=Math.abs(q.vx)*this.sp(); if(v<1e-6) return []; var u0=(q.vx>=0)? q.x0 : 2-q.x0, a=[];
    for(var k=0;k<400;k++){ var th=(2*k+1-u0)/v; if(th>t) break; if(th>=0) a.push(th); } return a; },
  draw:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return W<640? clamp(W*1.3, 500, 600) : clamp(W*0.68, 450, 530); }), c=f.c, W=f.W, H=f.H;   /* 第8回：下の棒グラフを大きく */
    c.clearRect(0,0,W,H);
    var t=this.run.t, narrow=W<640, M=this.mols(), sp=this.sp();
    var bw=narrow? W-130 : W*0.32, bh=narrow? H*0.30 : H*0.44, bx=narrow? 46 : 44, by=58;
    var tg=this.cv.parentElement.querySelector(".dimtg"); if(tg){ tg.style.right=Math.round(Math.max(8, W-(bx+bw+(narrow? 60 : 70))))+"px"; tg.style.top="6px"; }
    if(this.d3) return this.draw3(c, W, H, t, narrow, M, sp, bx, by, bw, bh);
    /* 箱（横から見た図）。第5回：x・y・z の軸、壁に当たるたびに壁が光り、F の矢印 */
    var gS=0, g0=0, A21=S21, rec=[], rip=[];
    M.forEach(function(q){ var u0=(q.vx>=0)? q.x0 : 2-q.x0, v=Math.abs(q.vx)*sp, aS=A21.age(u0, v, t, true), a0=A21.age(u0, v, t, false);
      if(t>0){ gS=Math.max(gS, A21.glowA(aS)); g0=Math.max(g0, A21.glowA(a0)); } if(t>0 && aS<0.3) rec.push([tri(q.z0+q.vz*sp*(t-aS)), 1-aS/0.3, Math.abs(q.vx)]); if(t>0 && aS<0.8) rip.push([tri(q.z0+q.vz*sp*(t-aS)), aS]); });
    var wallC=function(g){ return g>0? "rgb(255,"+Math.round(206-60*g)+","+Math.round(214-170*g)+")" : "#c9ced6"; };
    c.save(); c.fillStyle="rgba(190,225,250,.22)"; c.fillRect(bx,by,bw,bh); c.strokeStyle="#5b636e"; c.lineWidth=1.6; c.strokeRect(bx,by,bw,bh);
    if(gS>0){ c.shadowColor="rgba(255,150,20,.9)"; c.shadowBlur=14*gS; } c.fillStyle=wallC(gS); c.fillRect(bx+bw, by, 8, bh); c.shadowBlur=0;
    c.restore();   /* 第6回：壁は x＝L の壁 S だけ（反対側の壁の帯はかかない） */
    T(c,"S",bx+bw+14,by+bh-14,{size:15,bold:true,serif:true,col:"#3a414c"});
    var oX=bx-8, oY=by+bh+8; arrow(c, oX, oY, bx+bw+44, oY, "#3a414c", 1.2, 8); SYM(c,"x",null,bx+bw+46,oY-8,{size:14,col:"#3a414c"});
    arrow(c, oX, oY, oX, by-22, "#3a414c", 1.2, 8); SYM(c,"z",null,oX-14,by-18,{size:14,col:"#3a414c"});
    arrow(c, oX, oY, oX+26, oY-22, "#3a414c", 1.2, 8); SYM(c,"y",null,oX+28,oY-30,{size:14,col:"#3a414c"}); T(c,"O",oX-6,oY+10,{size:12,it:true,col:COL.sub,align:"right"});
    M.forEach(function(q){ var x=tri(((q.vx>=0)? q.x0 : 2-q.x0)+Math.abs(q.vx)*sp*t), z=tri(q.z0+q.vz*sp*t);
      ball(c, bx+5+(bw-10)*x, by+bh-5-(bh-10)*z, M.length>50? 3.6 : 4.5, 0, "#f0b429"); });
    rip.forEach(function(r){ A21.ripple(c, bx+bw, by+bh-5-(bh-10)*r[0], r[1]); });   /* 第7回 */
    rec.forEach(function(r){ var yy=by+bh-5-(bh-10)*r[0]; c.save(); c.globalAlpha=r[1]; fArrow(c, bx+bw+8, yy, bx+bw+8+14+12*r[2], yy, COLG.imp, 2.4, 8); c.restore(); });
    if(rec.length){ c.save(); c.globalAlpha=Math.max.apply(null, rec.map(function(r){ return r[1]; })); SYM(c,"F",null,bx+bw+30,by+10,{size:14,bold:true,col:COLG.imp,halo:true}); c.restore(); }
    /* 温度計：箱の上から中へさしこむ */
    var thX=bx+bw*0.22; thermometer(c, thX, by+bh*0.30, by-44, this.T-273, -100, 500, {noVal:true, noNum:true, ticks:0, tw:7, br:6});
    T(c, Math.round(this.T)+" K", thX+12, by-38, {size:11.5, bold:true, col:"#a03028", halo:true});
    this.rest(c, W, H, t, narrow, M, sp, bx, by, bw, bh); },
  /* 第12回：３次元の箱（②-1-1 の最初の図と同じ見え方）。壁 S が光り、当たった所から F の矢印 */
  draw3:function(c, W, H, t, narrow, M, sp, bx, by, bw, bh){ var A21=S21, gS=0, rec=[], rip=[];
    var s=Math.min(bw/1.6, bh/1.25), P=A21.proj(bx+bw*0.52, by+bh*0.56, s, -0.62, 0.40);
    M.forEach(function(q){ var u0=(q.vx>=0)? q.x0 : 2-q.x0, v=Math.abs(q.vx)*sp, aS=A21.age(u0, v, t, true);
      if(t>0) gS=Math.max(gS, A21.glowA(aS)); var y=tri(q.y0+q.vy*sp*(t-aS)), z=tri(q.z0+q.vz*sp*(t-aS)); if(t>0 && aS<0.3) rec.push([y, z, 1-aS/0.3, Math.abs(q.vx)]); if(t>0 && aS<0.8) rip.push([y, z, aS]); });
    /* 第14回：温度計は左はしに寄せ、箱のわくより先に（奥に）描く */
    var tb=P(0.06,0.5,0.45), tt=P(0.06,0.5,1); thermometer(c, tb[0], tb[1], tt[1]-46, this.T-273, -100, 500, {noVal:true, noNum:true, ticks:0, tw:7, br:6});
    T(c, Math.round(this.T)+" K", tb[0]-12, tt[1]-40, {size:11.5, bold:true, col:"#a03028", align:"right", halo:true});
    A21.cube(c, P, true, gS, 0);
    rip.forEach(function(r){ var R=P(1, r[0], r[1]); A21.ripple(c, R[0], R[1], r[2], 0.55); });
    M.forEach(function(q){ var x=tri(((q.vx>=0)? q.x0 : 2-q.x0)+Math.abs(q.vx)*sp*t), y=tri(q.y0+q.vy*sp*t), z=tri(q.z0+q.vz*sp*t), Q=P(x,y,z); ball(c, Q[0], Q[1], M.length>50? 3.8 : 5, 0, "#f0b429"); });
    rec.forEach(function(r){ var a=P(1, r[0], r[1]), b=P(1.12+0.08*r[3], r[0], r[1]); c.save(); c.globalAlpha=r[2]; fArrow(c, a[0], a[1], b[0], b[1], COLG.imp, 2.4, 8); c.restore(); });
    if(rec.length){ var fp=P(1.25,0.1,1); c.save(); c.globalAlpha=Math.max.apply(null, rec.map(function(r){ return r[2]; })); SYM(c,"F",null,fp[0],fp[1],{size:14,bold:true,col:COLG.imp,halo:true}); c.restore(); }
    this.rest(c, W, H, t, narrow, M, sp, bx, by, bw, bh); },
  rest:function(c, W, H, t, narrow, M, sp, bx, by, bw, bh){ var self=this;
    /* 力のグラフ：ビンごとの力積 */
    /* 横軸は残りの幅の 90%、箱との間をあける。上に題 */
    var gx0=narrow? 92 : bx+bw+120, gy0=narrow? H-34 : by+bh, gx1=narrow? 46+(W-60)*0.9 : gx0+(W-14-gx0)*0.90, gy1=narrow? by+bh+96 : by-12;
    graphTitle(c, "壁 S が受ける力 F の時間変化", gx0-30, gy1-24);
    var nb=Math.round(this.DUR/this.BIN), bins=new Array(nb).fill(0), tot=0, self2=this;
    M.forEach(function(q){ self2.hitTimes(q, t).forEach(function(th){ var b=Math.min(nb-1, Math.floor(th/self2.BIN)); bins[b]+=2*Math.abs(q.vx)*sp; tot+=2*Math.abs(q.vx)*sp; }); });
    var Fth=0; M.forEach(function(q){ Fth+=q.vx*q.vx*sp*sp; });           /* Σ m vₓ²/L（m＝1、L＝1） */
    /* 第5回：縦軸は温度で変えない（最高の温度 900 K のときに合わせて固定）。分子の数でだけ決める */
    var Fmax=Fth*900/this.T, ymax=Math.max(Fmax*1.5, 0.0256*3*10*3);
    var P=plotFrame(c, gx0, gy0, gx1, gy1, [0,this.DUR], [0,ymax], {noYt:true, xl:"t〔s〕", yl:"F（力）", xstep:2});
    c.save(); c.beginPath(); c.rect(P.x0,P.y1-14,P.x1-P.x0+14,P.y0-P.y1+14); c.clip();
    c.fillStyle="rgba(192,21,138,.5)"; var nn=Math.floor(t/this.BIN);
    for(var i=0;i<nn && i<nb;i++){ var F=bins[i]/this.BIN; if(F>0) c.fillRect(P.X(i*this.BIN), P.Y(Math.min(F,ymax*1.2)), Math.max(1,P.X(this.BIN)-P.X(0)-0.5), P.Y(0)-P.Y(Math.min(F,ymax*1.2))); }
    /* 時間平均 */
    c.strokeStyle="#c0392b"; c.lineWidth=2.4; c.beginPath(); var cum=0, st=false;
    for(var j=0;j<nn && j<nb;j++){ cum+=bins[j]; var tt=(j+1)*this.BIN; if(tt<0.4) continue; var av=cum/tt; if(!st){ c.moveTo(P.X(tt),P.Y(av)); st=true; } else c.lineTo(P.X(tt),P.Y(av)); }
    c.stroke();
    c.setLineDash([6,4]); c.strokeStyle="#1c8f4a"; c.lineWidth=1.6; c.beginPath(); c.moveTo(P.X(0),P.Y(Fth)); c.lineTo(P.X(this.DUR),P.Y(Fth)); c.stroke(); c.restore();
    /* 第28回：「時間で平均／した力（赤）」は緑の点線のすぐ上の右はし（赤い線が最後にたどり着くあたり） */
    T(c,"時間で平均", P.X(this.DUR)-4, P.Y(Fth)-24, {size:11, bold:true, col:"#c0392b", align:"right", halo:true}); T(c,"した力（赤）", P.X(this.DUR)-4, P.Y(Fth)-11, {size:11, bold:true, col:"#c0392b", align:"right", halo:true});
    /* 第6回：Nm v̄ₓ²/L は F 軸の左に（右をそろえる。幅は見えない canvas で測る） */
    (function(){ var gc="#1c8f4a", y=P.Y(Fth), m=document.createElement("canvas").getContext("2d"), w=0;
      w+=SYM(m,"Nm",null,0,0,{size:13,bold:true}); w+=vbar2(m,"x",0,0,{size:13})+3; w+=SYM(m,"/L",null,0,0,{size:13,bold:true});
      var x=P.x0-8-w; x+=SYM(c,"Nm",null,x,y,{size:13,bold:true,col:gc,halo:true}); x+=vbar2(c,"x",x+1,y,{size:13,col:gc})+2;
      SYM(c,"/L",null,x,y,{size:13,bold:true,col:gc,halo:true}); }).call(this);
    /* v̄ₓ²・v̄ᵧ²・v̄z² の棒（箱の下） */
    var sx=0, sy=0, sz=0; M.forEach(function(q){ sx+=q.vx*q.vx; sy+=q.vy*q.vy; sz+=q.vz*q.vz; }); var n=Math.max(1,M.length); sx/=n; sy/=n; sz/=n;
    var b0=by+bh+(narrow? 16 : 40), bwid=narrow? (bw)/3.2 : bw/3.4;
    /* 第5回：縦軸は温度で変えない（温度に比例して棒が伸びる。900 K で 3 倍） */
    var kT=this.T/300; sx*=kT; sy*=kT; sz*=kT;
    if(!narrow){ var base=H-30, top=b0+18, sc=(base-top)/3.6;
      graphTitle(c, "速度成分の 2 乗の平均（N 個の分子）", bx, b0+4);
      /* 第8回：0 の位置に横線（棒が下から伸びていることが分かるように） */
      c.save(); c.strokeStyle="#3a414c"; c.lineWidth=1.5; c.beginPath(); c.moveTo(bx+4, base); c.lineTo(bx+14+3*bwid*1.1+2, base); c.stroke(); c.restore();
      T(c, "0", bx-2, base, {size:11, col:COL.sub, align:"right"});
      [[sx,"x","#c0392b"],[sy,"y","#1f6fb2"],[sz,"z","#1c8f4a"]].forEach(function(o,i){ var x=bx+14+i*bwid*1.1, h=Math.min(o[0],3.6)*sc;
        c.save(); c.fillStyle=o[2]; c.globalAlpha=0.8; c.fillRect(x, base-h, bwid*0.7, h); c.restore();
        vbar2(c, o[1], x+bwid*0.35, base+16, {size:13, col:o[2], align:"center"}); });
      var av=(sx+sy+sz)/3; c.save(); c.setLineDash([4,3]); c.strokeStyle="#69717d"; c.beginPath(); c.moveTo(bx+6, base-av*sc); c.lineTo(bx+14+3*bwid*1.1, base-av*sc); c.stroke(); c.restore();
      var xw=bx+18+3*bwid*1.1; xw+=vbar2(c, null, xw, base-av*sc+2, {size:12.5, col:"#3a414c"}); T(c, " の 1/3", xw, base-av*sc, {size:11, bold:true, col:"#3a414c"}); }
    notebook(c,W,H);
    var av2=tot/Math.max(t,0.4), mh='分子の数 '+tex("N")+' = <span class="num">'+M.length+'</span>　時間で平均した力は、点線の値に近づいていく'+(t>3? '（いま <span class="num">'+(av2/Fth*100).toFixed(0)+'</span> %）' : '')+'。<br>'+
      '分子の数が多いほど、ぎざぎざは細かくなり、力はほぼ一定とみなせる。速度成分の 2 乗の平均：'+tex(VX2B)+' : '+tex("\\overline{{v_y}^2}")+' : '+tex("\\overline{{v_z}^2}")+' = '+sx.toFixed(2)+' : '+sy.toFixed(2)+' : '+sz.toFixed(2);
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ②-3 温度と分子の運動エネルギー ----------------
   左：ヘリウム、右：選んだ気体。分子の速さは √(RT/M)（1 方向）に比例させて描く。下に速さの分布（参考） */
var GASES = { He:{name:"ヘリウム He", M:4.0e-3, r:3.6, col:"#f0b429"}, N2:{name:"窒素 N₂", M:28e-3, r:5.6, col:"#4f8fd6"}, O2:{name:"酸素 O₂", M:32e-3, r:5.9, col:"#d9534f"}, CO2:{name:"二酸化炭素 CO₂", M:44e-3, r:6.6, col:"#6b7f3a"}, Ne:{name:"ネオン Ne", M:20.2e-3, r:4.6, col:"#d0408a"} };
/* 第5回：ヘリウム・窒素・二酸化炭素の 3 つを最初から並べる。温度計のアニメはなし。数値は下の表にまとめる。
   窒素は 2 原子、二酸化炭素は 3 原子（直線形）の分子として描き、回転させる */
/* 第14回：左から 窒素（クリックで二酸化炭素と入れかえ）・ネオン・ヘリウム */
var S23 = {
  KEYS:["N2","Ne","He"],
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.T=300; this.G={He:new Gas(14, 31), N2:new Gas(14, 32), CO2:new Gas(14, 33), Ne:new Gas(14, 34)}; this.clk=0;
    this.sT=wireSlider(sec,"T",function(v){ return v.toFixed(0)+" K"; },function(v){ self.T=v; self.table(); self.draw(); });   /* 第6回：50 K きざみ */
    /* 温度のバーと「すべて最初の設定に戻す」を同じ行に */
    var rs=sec.querySelector(".rsrow"), sl=sec.querySelector(".row2.sliders"); if(rs && sl){ sl.appendChild(rs.querySelector(".resetall")); rs.remove(); sl.classList.add("withrs"); }
    sec.querySelector(".resetall").addEventListener("click", function(){ self.T=300; self.sT.set(300); self.KEYS[0]="N2"; self.sel=null; self.table(); self.draw(); });
    this.msg.insertAdjacentHTML("afterend", '<div class="tab23"></div>');
    /* 第12回：分子のエリア・速さの分布のグラフ・下の表は、どれかを押すと同じ気体が光る（もう一度押すと消える） */
    this.sel=null;
    this.cv.addEventListener("click", function(ev){ var r=self.cv.getBoundingClientRect(), x=ev.clientX-r.left, y=ev.clientY-r.top, hit=null;
      var h0=self.rects && self.rects[0]; if(h0 && x>=h0[1] && x<=h0[1]+h0[3] && y>=2 && y<h0[2]){ var was=self.KEYS[0]; self.KEYS[0]=(was==="N2")? "CO2" : "N2"; if(self.sel===was) self.sel=self.KEYS[0]; self.table(); self.draw(); return; }
      (self.rects||[]).forEach(function(q){ if(x>=q[1] && x<=q[1]+q[3] && y>=q[2] && y<=q[2]+q[4]) hit=q[0]; });
      if(!hit && self.GP){ var P=self.GP; if(x>=P.x0-4 && x<=P.x1+10 && y>=P.y1-14 && y<=P.y0+4){ var v=(x-P.x0)/(P.X(1000)-P.X(0))*1000, bd=1e9;
        self.KEYS.forEach(function(k){ var d=Math.abs(P.Y(self.fv(k,v)/self.fmx*0.92)-y); if(d<bd){ bd=d; hit=k; } }); if(bd>40) hit=null; } }
      if(hit) self.pick(hit); });
    this.cv.addEventListener("mousemove", function(ev){ var r=self.cv.getBoundingClientRect(), x=ev.clientX-r.left, y=ev.clientY-r.top, on=false;
      (self.rects||[]).forEach(function(q,i){ if(x>=q[1] && x<=q[1]+q[3] && y>=(i? q[2] : 2) && y<=q[2]+q[4]) on=true; }); if(self.GP && x>=self.GP.x0 && x<=self.GP.x1 && y>=self.GP.y1 && y<=self.GP.y0) on=true; self.cv.style.cursor=on? "pointer" : ""; });
    this.sec.querySelector(".tab23").addEventListener("click", function(ev){ var tr=ev.target.closest && ev.target.closest("tr[data-k]"); if(tr) self.pick(tr.dataset.k); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ self.clk+=dt; var b=self.bx; if(b) self.KEYS.forEach(function(k){ self.G[k].step(dt, b.w, b.h, self.vpx(k), GASES[k].r+3); }); self.draw(); });
    this.table(); this.draw();
  },
  vrms:function(k){ return Math.sqrt(3*RGAS*this.T/GASES[k].M); },
  vpx:function(k){ return this.vrms(k)/Math.sqrt(3)*0.055; },
  fv:function(k,v){ var a=GASES[k].M/(2*RGAS*this.T); return v*v*Math.exp(-a*v*v)*Math.pow(a,1.5); },
  pick:function(k){ this.sel=(this.sel===k)? null : k; var s=this.sel; this.sec.querySelectorAll(".tab23 tr[data-k]").forEach(function(tr){ tr.classList.toggle("hl", tr.dataset.k===s); }); this.draw(); },
  /* 表：モル質量・分子 1 個の平均の運動エネルギー・2 乗平均速度と、それぞれのヘリウムとの比 */
  table:function(){ var self=this, KE=1.5*KB*this.T, vHe=this.vrms("He");
    var h='<table class="nstab tab23t"><tr><th>気体</th><th>分子量</th><th>分子 1 個の平均の<br>運動エネルギー〔×10⁻²¹ J〕</th><th>二乗平均速度<br>'+tex("\\sqrt{"+V2B+"}")+'〔m/s〕</th><th>速さの比<br>（ヘリウムを 1）</th></tr>';
    this.KEYS.forEach(function(k){ var g=GASES[k], v=self.vrms(k);
      h+='<tr data-k="'+k+'"'+(self.sel===k? ' class="hl"' : '')+'><td><b style="color:'+(k==="He"? "#9c6b00" : g.col)+'">'+g.name+'</b></td><td>'+Math.round(g.M*1000)+'</td><td>'+(KE*1e21).toPrecision(2)+'（同じ）</td><td>'+Math.round(v)+'</td><td>'+(v/vHe).toFixed(2)+' ＝ '+tex("\\sqrt{4/"+Math.round(g.M*1000)+"}")+'</td></tr>'; });
    h+='</table><p class="mini">平均の運動エネルギーは気体の種類によらず '+tex("\\dfrac{3}{2}kT")+'。速さは分子量の平方根に反比例する。</p>';
    this.sec.querySelector(".tab23").innerHTML=h; },
  draw:function(){
    /* 第24回：速さの分布のグラフを縦に 1.3 倍（上の分子の箱の大きさはそのまま） */
    var H0f=function(W){ return W<600? clamp(W*1.45, 520, 640) : clamp(W*0.62, 400, 480); }, bhf=function(W,h0){ return (W<600? 0.30 : 0.38)*h0; };
    var self=this, f=fitCanvas(this.cv, function(W){ var h0=H0f(W); return h0+0.3*(h0-34-(50+bhf(W,h0)+80)); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<600, gap=14, n=3, bw=(W-(n+1)*gap)/n, bh=bhf(W,H0f(W)), by=50;
    this.bx={w:bw, h:bh};
    this.rects=[]; var sel=this.sel, ccol=function(k){ return (k==="He")? "#c7930a" : GASES[k].col; };
    this.KEYS.forEach(function(k,i){ var g=GASES[k], x0=gap+i*(bw+gap), r=g.r*(narrow? 0.8 : 1), mol=self.G[k]; self.rects.push([k,x0,by,bw,bh]);
      c.save(); c.fillStyle="rgba(190,225,250,.20)"; c.fillRect(x0,by,bw,bh); c.strokeStyle="#5b636e"; c.lineWidth=1.4; c.strokeRect(x0,by,bw,bh);
      if(sel===k){ var pl=0.6+0.4*Math.sin(performance.now()/260); c.shadowColor=ccol(k); c.shadowBlur=14+8*pl; c.strokeStyle=ccol(k); c.lineWidth=4; c.strokeRect(x0-2,by-2,bw+4,bh+4); c.fillStyle="rgba(255,240,200,.18)"; c.fillRect(x0,by,bw,bh); }
      c.restore();
      mol.m.forEach(function(q,j){ var x=x0+r+4+(bw-2*r-8)*q.x, y=by+r+4+(bh-2*r-8)*q.y, a=q.ph+self.clk*(2.2+1.2*Math.abs(q.vz))*Math.sqrt(self.T/300)*(k==="He"? 0 : 1);
        if(k==="He" || k==="Ne") ball(c, x, y, r*0.75, 0, g.col);
        else if(k==="N2"){ var dx=Math.cos(a)*r*0.6, dy=Math.sin(a)*r*0.6; c.save(); c.strokeStyle="#33414f"; c.lineWidth=1.5; c.beginPath(); c.moveTo(x-dx,y-dy); c.lineTo(x+dx,y+dy); c.stroke(); c.restore(); ball(c,x-dx,y-dy,r*0.55,0,g.col); ball(c,x+dx,y+dy,r*0.55,0,g.col); }
        else { var ex=Math.cos(a)*r*0.95, ey=Math.sin(a)*r*0.95; c.save(); c.strokeStyle="#33414f"; c.lineWidth=1.5; c.beginPath(); c.moveTo(x-ex,y-ey); c.lineTo(x+ex,y+ey); c.stroke(); c.restore();
          ball(c,x-ex,y-ey,r*0.48,0,"#d9534f"); ball(c,x+ex,y+ey,r*0.48,0,"#d9534f"); ball(c,x,y,r*0.52,0,"#4a4f57"); } });
      if(i===0){ T(c, g.name, x0+bw/2, by-34, {size:narrow? 11.5 : 12.5, bold:true, align:"center", col:"#1f5f99"}); T(c, k==="N2"? (narrow? "（クリックで CO₂ に変更）" : "（クリックして二酸化炭素に変更）") : (narrow? "（クリックで N₂ に変更）" : "（クリックして窒素に変更）"), x0+bw/2, by-20, {size:narrow? 8.5 : 9.5, bold:true, col:"#9c4e06", align:"center"}); }
      else T(c, g.name, x0+bw/2, by-20, {size:narrow? 11.5 : 12.5, bold:true, align:"center"});
      T(c, "分子量 "+Math.round(g.M*1000), x0+bw/2, by-6, {size:10.5, col:COL.sub, align:"center"});
    });
    /* 第14回：温度とあわせて、分子 1 個の平均の運動エネルギー */
    var ke=(1.5*KB*this.T*1e21).toFixed(1)+"×10⁻²¹ J（3 つとも同じ）", ko={size:narrow? 10.5 : 12, bold:true, col:"#a03028", align:"center", halo:true};
    if(narrow){ T(c, "温度 "+Math.round(this.T)+" K・分子 1 個の平均の運動エネルギー", W/2, by+bh+14, ko); T(c, ke, W/2, by+bh+29, ko); }   /* 第17回：せまい画面は 2 行 */
    else T(c, "温度 "+Math.round(this.T)+" K・分子 1 個の平均の運動エネルギー "+ke, W/2, by+bh+16, ko);
    /* 速さの分布（参考） */
    var gx0=52, gy0=H-34, gx1=W-14, gy1=by+bh+80;
    graphTitle(c, "速さの分布", 20, gy1-30);
    var P=plotFrame(c, gx0, gy0, gx1, gy1, [0,4000], [0,1], {noYt:true, xl:"v〔m/s〕", yl:"分子の数の割合", xstep:1000});
    var fv=function(k,v){ return self.fv(k,v); };
    var mx=0; ["N2","CO2","Ne","He"].forEach(function(k){ for(var v=0; v<=4000; v+=20) mx=Math.max(mx, fv(k,v)); }); this.GP=P; this.fmx=mx;   /* 縦の目盛りは入れかえても変えない */
    this.KEYS.forEach(function(k){ var col=(k==="He")? "#c7930a" : GASES[k].col;
      c.save(); c.strokeStyle=col; c.lineWidth=(sel===k)? 4.4 : 2.4; if(sel && sel!==k) c.globalAlpha=0.35; if(sel===k){ c.shadowColor=col; c.shadowBlur=12; } c.beginPath(); for(var v=0; v<=3990; v+=20){ var y=fv(k,v)/mx*0.92; if(v) c.lineTo(P.X(v),P.Y(y)); else c.moveTo(P.X(v),P.Y(y)); } c.stroke();
      var vr=self.vrms(k); if(vr<3990){ c.setLineDash([4,3]); c.lineWidth=1.2; c.beginPath(); c.moveTo(P.X(vr),P.Y(0)); c.lineTo(P.X(vr),P.Y(fv(k,vr)/mx*0.92)); c.stroke(); } c.restore();
      var vp=Math.sqrt(2*RGAS*self.T/GASES[k].M); if(vp<3800) T(c, GASES[k].name.split(" ")[1], P.X(vp)+6, P.Y(fv(k,vp)/mx*0.92)-8, {size:11, bold:true, col:col, halo:true}); });
    T(c, W<480? "点線＝二乗平均速度" : "点線の位置が二乗平均速度 √(v²の平均)", P.x1, P.y1-(W<480? 14 : -4), {size:W<480? 10 : 11, col:COL.sub, align:"right", halo:true});
    /* 第12回：点線の下、v 軸の上に「平均 ○○」（それぞれの色）。近いときは段をずらす */
    var used=[]; this.KEYS.map(function(k){ return [k, self.vrms(k)]; }).sort(function(a,b){ return a[1]-b[1]; }).forEach(function(o){ if(o[1]>=3990) return; var x=P.X(o[1]), row=0;
      while(used.some(function(u){ return u[1]===row && Math.abs(u[0]-x)<74; })) row++; used.push([x,row]);
      T(c, "平均 "+Math.round(o[1]), x, P.Y(0)-9-row*15, {size:11.5, bold:true, col:ccol(o[0]), align:"center", halo:true}); });
    notebook(c,W,H);
    var mh='温度 '+tex("T")+' = <span class="num">'+this.T+'</span> K。分子 1 個の平均の運動エネルギー '+tex("\\frac{1}{2}m"+V2B+"=\\frac{3}{2}kT")+' は、3 つとも同じ。分子量が大きいほど、ゆっくり動く。';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ②-4 内部エネルギー ----------------
   分子 1 個ずつの運動エネルギーの棒と、その和 U＝3/2 nRT。体積を変えても U は同じ。
   第3回：目盛りは固定（温度・物質量を変えると棒の長さが変わるのが見える）。③-2 にあった「U と 2 乗平均速度」「速さの分布」をここへ */
var S24 = {
  TMAX:600, init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.T=300; this.n=1.0; this.V=3.0; this.gas=new Gas(20, 41);   /* 第15回：体積は 1.0 きざみ */ this.gasB=new Gas(20, 42);   /* 第12回：基準（300 K・1.0 mol）のシリンダー */
    this.sT=wireSlider(sec,"T",function(v){ return v.toFixed(0)+" K"; },function(v){ self.T=v; self.draw(); });
    this.sn=wireSlider(sec,"n",function(v){ return v.toFixed(1)+" mol"; },function(v){ self.n=v; self.gas.setN(Math.round(v*20)); self.draw(); });
    this.sV=wireSlider(sec,"V",function(v){ return v.toFixed(1)+" ×10⁻² m³"; },function(v){ self.V=v; self.draw(); });
    var rs3=sec.querySelector(".rsrow"), p3=sec.querySelector(".pair3"); if(rs3 && p3){ p3.appendChild(rs3.querySelector(".resetall")); rs3.remove(); p3.classList.add("withrs3"); }   /* 第6回 */
    sec.querySelector(".resetall").addEventListener("click", function(){ self.T=300; self.n=1.0; self.V=3.0; self.sT.set(300); self.sn.set(1); self.sV.set(3.0); self.gas.setN(20); self.draw(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.bx) self.gas.step(dt, self.bx.w, self.bx.h, 55*Math.sqrt(self.T/300), 4.2); if(self.bxB) self.gasB.step(dt, self.bxB.w, self.bxB.h, 55, 4.2); self.draw(); });
    this.draw();
  },
  vr:function(T){ return Math.sqrt(3*RGAS*T/4.0e-3); },     /* ヘリウムの 2 乗平均速度 */
  draw:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return W<600? clamp(W*2.5, 900, 1040) : clamp(W*0.60, 440, 520); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<600;
    var R1=narrow? [0,0,W,H*0.22] : [0,0,W*0.46,H*0.50], R2=narrow? [0,H*0.22,W,H*0.48] : [W*0.46,0,W,H*0.50],
        R3=narrow? [0,H*0.48,W,H*0.72] : [0,H*0.50,W*0.46,H], R4=narrow? [0,H*0.72,W,H] : [W*0.46,H*0.50,W,H];
    /* 第12回：左上＝基準（300 K・1.0 mol）、左下＝現在の状態。どちらにも U の値。左の列と右の列、上と下を線で区切る */
    var CB="#69717d", CN="#e0457b", self2=this;
    var cylAt=function(R, Tk, V, gas, lab, col, U, nm){ var aw=R[2]-R[0], h=Math.min(narrow? 70 : 88, (R[3]-R[1])*0.40), Lm=aw-110, L=Lm*V/5.0, ox=R[0]+40, cy=R[1]+(R[3]-R[1])*(narrow? 0.64 : 0.58);
      drawCylinder(c, new CylFrame(ox, cy, "right"), {L:L, Lmax:Lm, h:h, T:Tk, gas:gas, r:4.2, pt:12, rod:24, lock:true, thermo:true, thLen:24, p0:false});
      T(c, lab, R[0]+14, R[1]+18, {size:13.5, bold:true, col:col});
      c.save(); c.font="800 15px "+FONT; var tw=c.measureText("U = "+Math.round(U)+" J").width; c.restore();
      var ux=R[2]-14-tw, uy=R[1]+18; SYM(c,"U",null,ux,uy,{size:15,bold:true,col:col}); T(c, " = "+Math.round(U)+" J", ux+12, uy, {size:15, bold:true, col:col});
      T(c, nm.toFixed(1)+" mol", R[2]-14, uy+19, {size:12.5, bold:true, col:col, align:"right"});   /* 第17回：U の下に物質量 */
      return {w:L, h:h}; };
    var U=1.5*this.n*RGAS*this.T, U0=1.5*1.0*RGAS*300;
    this.bxB=cylAt(R1, 300, 3.0, this.gasB, "＜基準 300 K のとき＞", CB, U0, 1.0);
    this.bx=cylAt(R3, this.T, this.V, this.gas, "＜現在の状態＞", CN, U, this.n);
    c.save(); c.strokeStyle="#9aa1ab"; c.lineWidth=1.4; c.beginPath();
    /* 第14回：基準（左上）だけを区切る。縦の線は上半分だけ、横の線は左の列だけ */
    if(narrow){ c.moveTo(10,R1[3]); c.lineTo(W-10,R1[3]); }
    else { c.moveTo(R1[2],10); c.lineTo(R1[2],R1[3]); c.moveTo(10,R1[3]); c.lineTo(R1[2],R1[3]); }
    c.stroke(); c.restore();
    /* 1 個ずつの運動エネルギー（目盛りは固定） */
    var m=this.gas.m, v2=this.gas.v2()||3, e1=1.5*KB*this.T, emax=1.5*KB*this.TMAX*2.4;
    /* 第14回：右の 2 つは「＜現在の状態＞」（ピンク）をつける */
    var gtx=R2[0]+20; gtx+=T(c, "＜現在の状態＞", gtx, R2[1]+18, {size:13, bold:true, col:CN, halo:true})+4; graphTitle(c, "分子 1 個ずつの運動エネルギー", gtx, R2[1]+18);
    var P=plotFrame(c, R2[0]+56, R2[3]-30, R2[2]-90, R2[1]+44, [0,1], [0,emax*1e21], {noXt:true, xl:"", yl:"½mv²〔×10⁻²¹ J〕", ystep:5});
    var nb=m.length, bw=(P.x1-P.x0-8)/40;
    m.forEach(function(q,i){ var e=(q.vx*q.vx+q.vy*q.vy+q.vz*q.vz)/v2*e1; c.save(); c.fillStyle=heatCol(clamp(e/emax*1.6,0,1)); c.fillRect(P.x0+4+i*bw, P.Y(Math.min(e,emax)*1e21), Math.max(1,bw-1.5), P.Y(0)-P.Y(Math.min(e,emax)*1e21)); c.restore(); });
    c.save(); c.setLineDash([5,4]); c.strokeStyle="#7b3fd4"; c.lineWidth=1.5; c.beginPath(); c.moveTo(P.x0,P.Y(e1*1e21)); c.lineTo(P.x1,P.Y(e1*1e21)); c.stroke(); c.restore();
    T(c, "平均 3/2 kT", P.x1+6, P.Y(e1*1e21), {size:11, bold:true, col:"#7b3fd4"});
    T(c, "分子 1 個ずつ（描いている分子の分だけの値）", P.x0+4, P.y0+13, {size:11, col:COL.sub});
    var vrN=this.vr(this.T), vr0=this.vr(300);
    /* 速さの分布（ヘリウム）。目盛りは固定。点線は 300 K */
    var gtx2=R4[0]+(narrow? 20 : 30); gtx2+=T(c, "＜現在の状態＞", gtx2, R4[1]+20, {size:13, bold:true, col:CN, halo:true})+4; graphTitle(c, "速さの分布", gtx2, R4[1]+20);
    var D=plotFrame(c, R4[0]+(narrow? 40 : 52), R4[3]-34, R4[2]-14, R4[1]+42, [0,3500], [0,1], {noYt:true, xl:"v〔m/s〕", yl:"分子の数の割合", xstep:1000});
    var fv=function(Tt,v){ var a=4e-3/(2*RGAS*Tt); return v*v*Math.exp(-a*v*v)*Math.pow(a,1.5); }, mx=0;
    for(var v=0; v<=3500; v+=25) mx=Math.max(mx, fv(100,v));
    [[300,CB,[5,4]],[this.T,CN,null]].forEach(function(o){ c.save(); c.strokeStyle=o[1]; c.lineWidth=2.2; if(o[2]) c.setLineDash(o[2]); c.beginPath();
      for(var v=0; v<=3490; v+=25){ var y=fv(o[0],v)/mx*0.95; if(v) c.lineTo(D.X(v),D.Y(y)); else c.moveTo(D.X(v),D.Y(y)); } c.stroke(); c.restore(); });
    T(c, "点線＝基準 300 K、実線＝現在の温度", D.x1, D.y1+4, {size:11, col:COL.sub, align:"right", halo:true});
    /* 第12回：二乗平均速度の縦の点線と、v 軸の上に「平均 ○○」（基準・現在の色） */
    var lab2=[[vr0,CB],[vrN,CN]], same=Math.abs(D.X(vrN)-D.X(vr0))<74;
    lab2.forEach(function(o,i){ if(o[0]>3490) return; var x=D.X(o[0]); c.save(); c.setLineDash([3,3]); c.strokeStyle=o[1]; c.lineWidth=1.3; c.beginPath(); c.moveTo(x, D.Y(0)); c.lineTo(x, D.Y(fv(i? self2.T : 300, o[0])/mx*0.95)); c.stroke(); c.restore();
      T(c, "平均 "+Math.round(o[0]), x, D.Y(0)-9-(same && i? 15 : 0), {size:11.5, bold:true, col:o[1], align:"center", halo:true}); });
    notebook(c,W,H);
    var mh='内部エネルギー '+tex("U=\\dfrac{3}{2}nRT")+' = 3/2 × '+this.n.toFixed(1)+' × 8.31 × '+this.T+' = <span class="num">'+Math.round(U)+'</span> J'+
      '<br>体積 '+tex("V")+' = '+this.V.toFixed(1)+' ×10⁻² m³（体積を変えても、分子の速さは変わらないので '+tex("U")+' は同じ）';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};
