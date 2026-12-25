/* =========================================================================
   32_physics2.js：モード 2 の装置と運動（描画は混ぜない。Node でも動く）
   振り子 → 小球 1 → 宙返り 2 つ → 小球 2 → 急な斜面 → 飛び出し →（最高点でちょうど高い台へ）→ 棒 → 小球 3 → 下る斜面とその上のばね → 逆向きに戻る（千葉さん 2026-12-24）。
   ・飛び出し：最高点では速度が水平なので、台の面にぶつからずに乗り移り、力学的エネルギーは減らない。帰りは同じ道すじを逆にたどる。
     斜面の角と台までの間は、はじめの設定（φ＝80°・e＝1）の小球 2 の速さで決めて、固定する（その速さのときは道すじ「jump」の上を進め、違うときは放物運動で飛ばし、台・斜面・床に当てる）。
   ・すべての物体を同時に、4 次のルンゲ＝クッタ法（刻み 1/1000 s）で解く。
   ・衝突・レールから離れる・レールに着地・台から落ちる・ばねや粗い面の境目は、起きた瞬間を二分法で求めて処理する。
   ・衝突は、動ける向きが決まっている物体どうしの式（法線方向の反発係数 e）。小球は水平にしか動けない台の上で、傾いた棒を押す。
   ・レールに着地するとき（宙返りの失敗）と、棒が台のふちに当たるときは、面に垂直な速度が失われるとする。
   ・宙返りは、左から半径の小さい順（千葉さん 2026-12-23）。一番小さい輪の半径 0.60 m と台の高さ 0.25 m は、振り子が 30° 以下なら、小球 1 が輪の途中（中心より下）で折り返して、振り子が最初の高さにちょうど戻る大きさ。
   ・エネルギーの基準：小球 1・2 は最下点、小球 3 は台の上、棒ははじめの傾き、振り子は一番下を 0 とする
     （どれもはじめに静止しているときの分を除いてあり、和は衝突でつながる）。台から落ちた小球の分は「失われた分」に入れる。
   ========================================================================= */
var PHY2 = (function(){
  "use strict";
  var P1 = (typeof PHY!=="undefined")? PHY : require("./30_physics.js"), pt=P1.parts, g=P1.g, DEG=P1.DEG;
  var C = { m:1.0, r:0.15, Lp:2.5, h1:0.25, loops:[0.60,0.902], shift:0.40, gap:0.30, H:1.60, HR:0.80, hL:0.60, Ra:0.80, V1:7.2,
            al:20*DEG, w:0.04, Lr:1.25, rough:0.50, L0:1.20, flat4:0.60, flat5:0.40, ga:25*DEG, flat6:0.25, FL:-0.36 };   /* H：台の高さ／HR：台の面から棒の軸のレールの面まで／hL：飛び出す高さ／ga：下る斜面の角／FL：床 */
  (function(){ /* 棒：ぴったり止まる条件 I＝m(d/cosα)² から質量を決める */
    var s=Math.sin(C.al), c=Math.cos(C.al), Y=C.HR+C.r;           /* Y：軸から見た小球の中心の高さ（軸は台の面から HR だけ下） */
    C.py=C.H-C.HR-C.r; C.pit=C.py-C.FL; C.X=(Y*s+C.r+C.w)/c; C.Xe=(C.HR*s+C.w)/c; C.d=C.X*s+Y*c; C.I=C.m*(C.d/c)*(C.d/c); C.M=3*C.I/(C.Lr*C.Lr); })();
  var R2=2*C.r;

  function build(v){
    var A=[], p={x:-1.2,y:C.h1,z:0};
    function add(L,q){ L.push(q); var e=q.at(q.len); p={x:e.x,y:e.y,z:e.z}; }
    /* 前半は小球が離れない曲がり方（速さ V で水平に投げたときの道すじ）で下り、後半は円弧で水平に */
    function down(h,V,tag){ var dx=V*Math.sqrt(h/g), a=Math.atan(g*dx/(V*V)); add(A, pt.para(p,0,V,dx,tag)); add(A, pt.arc(p,-a,0,h/2/(1-Math.cos(a)),tag)); }
    add(A, pt.line(p,0,1.5,"stand")); var s1=1.2;                                  /* 小球 1 は x＝0 */
    down(C.h1,C.V1,"slope"); p.y=0; add(A, pt.line(p,0,1.7,"flat"));
    C.loops.forEach(function(R,i){ add(A, pt.loop(p,R,C.shift,"loop"+(i+1))); p.y=0; add(A, pt.line(p,0,i<C.loops.length-1? R+C.loops[i+1]+C.gap : 1.5,"flat")); });
    var T0=pt.track(A), s2=T0.len-0.55;
    /* 急な斜面と飛び出し：最下点を基準にした小球 2 のエネルギー mg·h2 から、最高点がちょうど台の高さになる角を決める */
    var kx=C.Lp*(1-Math.cos(80*DEG))+C.h1-C.H;   /* 形は、はじめの設定（φ＝80°・e＝1）の速さで決め、φ や e を変えても動かさない（千葉さん 2026-12-25）。遅いと台に届かず、速いと台を高くこえて上から落ちる */
    var ky=C.H-C.hL, aj=Math.atan(Math.sqrt(ky/kx)), V=Math.sqrt(2*g*kx), dxj=2*Math.sqrt(kx*ky), hc=C.Ra*(1-Math.cos(aj));
    add(A, pt.arc(p,0,aj,C.Ra,"climb")); add(A, pt.line(p,aj,(C.hL-hc)/Math.sin(aj),"climb")); p.y=C.hL; var iJ=A.length, lip={x:p.x,y:p.y,z:p.z};
    add(A, pt.para(p,aj,V,dxj,"jump"));
    p.y=C.H; var flat=1.3; add(A, pt.line(p,0,flat,"plat"));
    var T=pt.track(A), xe=p.x, xp=xe+C.Xe, z=p.z, B=[]; p={x:xp+C.Xe,y:C.H,z:z};
    add(B, pt.line(p,0,C.flat4,"plat2")); add(B, pt.line(p,0,C.rough,"rough")); add(B, pt.line(p,0,C.flat5,"plat2"));
    /* 下る斜面：はじめは、いちばん速い小球でも離れない曲がり方（水平に投げたときの道すじ）。そのあとまっすぐな斜面で、その上にばね */
    (function(){ var V2=Math.sqrt(2*g*(C.Lp+C.h1-C.H)*1.1), dx=V2*V2*Math.tan(C.ga)/g; add(B, pt.para(p,0,V2,dx,"down")); add(B, pt.line(p,-C.ga,C.flat6,"down")); add(B, pt.line(p,-C.ga,C.L0,"spring")); })();
    var U=pt.track(B);
    return { v:v, C:C, mode2:true, T:T, U:U, s0:[s1,s2,C.X-C.Xe], xp:xp, xe:xe, z:z, xb:-R2, yp:C.h1+C.Lp, sr0:U.st[1], sr1:U.st[2], ssp:U.st[5], sJ:[T.st[iJ],T.st[iJ+1]], sPl:T.st[iJ+1], lip:lip, aj:aj, vj:[2*g*(kx+ky),2*g*kx], xP:lip.x+dxj, dxj:dxj, ky:ky, sFl:T.st[iJ-3], sD:U.st[3], pS:U.at(U.st[5]), xWall:U.at(U.len).x, xSpring:U.at(U.st[5]).x,
             E0:C.m*g*(C.h1+C.Lp*(1-Math.cos(v.phi*DEG))) };
  }

  function solve(v){
    var D=build(v), m=C.m, r=C.r, L=C.Lp, k=v.k, mu=v.mu||0, e=v.e, T=D.T, U=D.U, al=C.al, DT=1/1000;
    /* y＝[θ,ω, 小球 3 つに 4 つずつ（レールの上：s,v ／ 空中：x,y,vx,vy）, ψ,ψ'] */
    var y=new Float64Array(16), md=["T","T","U"], reg=0, rodRest=true, i;
    y[0]=-v.phi*DEG; for(i=0;i<3;i++) y[2+4*i]=D.s0[i]; y[14]=-al;
    var t=0, F=[], ev=[], loss={coll:0,rail:0,fall:0}, wr=0, main=0, last=0, home=false, hitBack=false, air=[null,null,null], lp=[null,null,null], airlog=[[],[],[]], pitN=[0,0], stuck=false, tLeave=0;
    function regOf(s,d){ var q=s+d*1e-9; return q>D.ssp? 2 : (q>D.sr0&&q<D.sr1)? 1 : 0; }
    function der(a,o){
      o[0]=a[1]; o[1]=-g/L*Math.sin(a[0]);
      for(var i=0;i<3;i++){ var b=2+4*i, M=md[i]; o[b]=o[b+1]=o[b+2]=o[b+3]=0;
        if(M==="T"){ o[b]=a[b+1]; o[b+1]=-g*T.at(Math.max(0,Math.min(T.len,a[b]))).ty; }
        else if(M==="U"){ if(stuck) continue; o[b]=a[b+1]; o[b+1]= -g*U.at(Math.max(0,Math.min(U.len,a[b]))).ty+(reg===2? -k/m*(a[b]-D.ssp) : reg===1? -mu*g*Math.sign(a[b+1]) : 0); }
        else if(M==="A"||M==="F"||M==="J"){ o[b]=a[b+2]; o[b+1]=a[b+3]; o[b+3]=-g; } }
      o[14]=rodRest? 0 : a[15]; o[15]=rodRest? 0 : C.M*g*C.Lr/2*Math.sin(a[14])/C.I; }
    var k1=new Float64Array(16),k2=new Float64Array(16),k3=new Float64Array(16),k4=new Float64Array(16),tm=new Float64Array(16);
    function rk(a,h,o){ var i; der(a,k1); for(i=0;i<16;i++) tm[i]=a[i]+h/2*k1[i]; der(tm,k2); for(i=0;i<16;i++) tm[i]=a[i]+h/2*k2[i]; der(tm,k3); for(i=0;i<16;i++) tm[i]=a[i]+h*k3[i]; der(tm,k4);
      for(i=0;i<16;i++) o[i]=a[i]+h/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]); return o; }
    /* 接触の一覧：{gap, ap（近づく速さ）, hit()} */
    function contacts(a){
      var c=[], on=[0,1].filter(function(i){ return md[i]==="T"; }), j;
      for(j=0;j+1<on.length;j++) (function(p,q){ var A=2+4*p,B=2+4*q; c.push({kind:"ball", a:p, b:q, gap:a[B]-a[A]-R2, ap:a[A+1]-a[B+1], hit:function(){ var J=(1+e)/2*(a[A+1]-a[B+1]); a[A+1]-=J; a[B+1]+=J; }}); })(on[j],on[j+1]);
      if(on.length){ var b=2+4*on[0], q=T.at(Math.max(0,a[b])); if(a[b]<1.5+0.3){ var th=a[0], bx=D.xb+L*Math.sin(th), by=D.yp-L*Math.cos(th), nx=q.x-bx, ny=q.y-by, d=Math.hypot(nx,ny); nx/=d; ny/=d;
        var tb=Math.cos(th)*nx+Math.sin(th)*ny, tq=q.tx*nx+q.ty*ny; if(nx>0) c.push({kind:"pend", a:-1, b:on[0], gap:d-R2, ap:L*a[1]*tb-a[b+1]*tq, hit:function(){ var vb=a[b+1], J=(1+e)*(L*a[1]*tb-vb*tq)/(tb*tb+tq*tq); a[1]-=J*tb/L; a[b+1]+=J*tq; if(vb<0 && a[1]<0) hitBack=true; }}); }
        /* 台のはしの小球と棒 */
        var h=2+4*on[on.length-1]; if(a[h]>T.len-1.2) c.push(rod(a,h,D.xe-(T.len-a[h]),1,on[on.length-1])); }
      [0,1].forEach(function(i){ var b=2+4*i; if(md[i]==="J" && a[b]>D.xP) c.push(rodAir(a,b,i)); });
      if(md[2]==="U" && a[10]<0.9) c.push(rod(a,10,D.xp+C.Xe+a[10],-1,2));
      return c; }
    function rod(a,b,x,sd,id){ var ps=a[14], cs=Math.cos(ps), sn=Math.sin(ps), dx=x-D.xp, dy=C.H-C.py, l=dx*sn+dy*cs, off=dx*cs-dy*sn;
      return {kind:"rod", a:id, b:3, gap:-sd*off-(r+C.w), ap:sd*(a[b+1]*cs-a[15]*l), hit:function(){ var J=(1+e)*(a[b+1]*cs-a[15]*l)/(cs*cs/m+l*l/C.I); a[b+1]-=J*cs/m; a[15]+=J*l/C.I; rodRest=false; }}; }
    /* 高く飛びすぎた小球が、空中で棒に当たるとき（棒の面に垂直な向きの力だけを受ける） */
    function rodAir(a,b,id){ var ps=a[14], cs=Math.cos(ps), sn=Math.sin(ps), dx=a[b]-D.xp, dy=a[b+1]-C.py, l=dx*sn+dy*cs, off=dx*cs-dy*sn;
      if(l>C.Lr) return {kind:"rod", gap:1, ap:0};
      return {kind:"rod", a:id, b:3, gap:-off-(r+C.w), ap:a[b+2]*cs-a[b+3]*sn-a[15]*l, hit:function(){ var J=(1+e)*(a[b+2]*cs-a[b+3]*sn-a[15]*l)/(1/m+l*l/C.I); a[b+2]-=J*cs/m; a[b+3]+=J*sn/m; a[15]+=J*l/C.I; rodRest=false; }}; }
    function loopN(a,i){ var b=2+4*i, s=a[b], j=T.idx(Math.max(0,Math.min(T.len-1e-9,s))), q=T.segs[j]; if(q.R===undefined) return null; var z=q.at(s-T.st[j]); return {N:a[b+1]*a[b+1]*(1-z.tz*z.tz)/q.R+g*z.ny, q:q, z:z, j:j}; }
    function bad(a,y0){
      var c=contacts(a), i; for(i=0;i<c.length;i++) if(c[i].gap<-1e-10 && c[i].ap>1e-9) return "hit";
      if(!rodRest && ((a[14]>al && a[15]>0) || (a[14]<-al && a[15]<0))) return "corner";
      for(i=0;i<2;i++){ var b=2+4*i;
        if(md[i]==="T"){ if(a[b]>T.len) return "edge"; if((y0[b]<=D.sJ[0] && a[b]>D.sJ[0])||(y0[b]>=D.sJ[1] && a[b]<D.sJ[1])) return "lip"; if(a[b+1]!==0){ var n=loopN(a,i); if(n && n.N<-1e-9) return "leave"; } }
        if(md[i]==="A" && t-airlog[i][airlog[i].length-1].t0>0.03){ var q=lp[i], dx=a[b]-q.cx, dy=a[b+1]-q.cy; if(dx*dx+dy*dy>q.R*q.R+1e-10 && dx*a[b+2]+dy*a[b+3]>0) return "land"; } }
      for(i=0;i<2;i++) if(md[i]==="J"){ var w1=touch(a,2+4*i); if(w1) return w1; }
      if(md[2]==="U"){ if(a[10]<0 && a[11]<0) return "edge"; if(!stuck && a[11]!==0){ var d=Math.sign(a[11]); if(reg===1 && mu>0 && (y0[11]*a[11]<0 || Math.abs(a[11])<0.5*mu*g*DT)) return "stick"; if(regOf(a[10],d)!==reg && Math.abs(a[10]-y0[10])>1e-12) return "reg"; } }
      for(i=0;i<3;i++) if(md[i]==="F"){ var b2=2+4*i, lim=C.Xe-r; if(a[b2+2]>0 && a[b2]-D.xp>(i<2? -lim : lim)) return "wall"; if(a[b2+2]<0 && i===2 && a[b2]-D.xp<lim) return "wall"; if(a[b2+1]<pitY(i)) return "pit"; }
      return ""; }
    /* 放物運動の小球が、何に当たったか。side：台の横の面・飛び出し口の先、corner2：台の角、top：台の上、slope：斜面と平面のレール、floor：床 */
    function touch(a,b){ var x=a[b], h=a[b+1], vx=a[b+2], vy=a[b+3], K=C.H-r;
      if(x<D.xP){ if(h<K && vx>0 && x>D.xP-r) return "side"; if(h>=K){ var dx=x-D.xP, dy=h-K; if(dx*dx+dy*dy<r*r-1e-10 && vx*dx+vy*dy<0) return "corner2"; } }
      else if(h<C.H && vy<0){ if(x<=D.xe) return "top"; return "over"; }
      if(vx<0 && x<D.lip.x+r+0.05 && x>=D.lip.x){ var u=(D.xP-x)/D.dxj; if(h<C.H-D.ky*u*u-1e-6) return "side"; }
      if(x<D.lip.x && h<T.at(sAt(x)).y) return "slope";
      return h<C.FL+r? "floor" : ""; }
    function sAt(x){ var lo=D.sFl, hi=D.sJ[0], k; for(k=0;k<44;k++){ var c=(lo+hi)/2; if(T.at(c).x<x) lo=c; else hi=c; } return (lo+hi)/2; }
    function pitY(i){ return C.py-C.pit+r+0.9*R2*pitN[i<2?0:1]; }
    function eBall(i,a){ var b=2+4*i; if(md[i]==="F"||md[i]==="D") return {K:0,U:0,S:0}; if(md[i]==="A"||md[i]==="J") return {K:m/2*(a[b+2]*a[b+2]+a[b+3]*a[b+3]),U:m*g*a[b+1],S:0};
      if(md[i]==="T"){ var h=T.at(Math.max(0,Math.min(T.len,a[b]))).y; return {K:m/2*a[b+1]*a[b+1],U:m*g*h,S:0}; } var x=Math.max(0,a[b]-D.ssp); return {K:m/2*a[b+1]*a[b+1],U:m*g*(U.at(Math.max(0,Math.min(U.len,a[b]))).y-C.H),S:k/2*x*x}; }
    function energy(a){ var o={K:m/2*L*L*a[1]*a[1],U:m*g*L*(1-Math.cos(a[0])),S:0,Kr:C.I/2*a[15]*a[15]}; o.U+=C.M*g*C.Lr/2*(Math.cos(a[14])-Math.cos(al)); for(var i=0;i<3;i++){ var q=eBall(i,a); o.K+=q.K; o.U+=q.U; o.S+=q.S; } return o; }
    function kin(a){ var o=energy(a); return o.K+o.Kr; }
    function pick(){ var a=y, best=-1, b=main, w=[m/2*L*L*a[1]*a[1]+m*g*L*(1-Math.cos(a[0]))]; for(var i=0;i<3;i++){ var q=eBall(i,a); w.push(q.K+q.S); } w.push(C.I/2*a[15]*a[15]); w.forEach(function(x,i){ if(x>best){ best=x; b=i; } }); if(best>0.02) main=b; }   /* 0：振り子 1〜3：小球 4：棒 */
    function rec(){ F.push({t:t, y:Float64Array.from(y), md:md.slice(), main:main, loss:loss.coll+loss.rail+loss.fall, w:wr, reg:reg}); }
    function note(kind,o){ o=o||{}; o.kind=kind; o.t=t; ev.push(o); last=t; }
    function resolve(){ for(var n=0;n<400;n++){ var c=contacts(y).filter(function(q){ return q.gap<1e-7 && q.ap>1e-9; }); if(!c.length) return; var q=c[0], K0=kin(y); q.hit(); loss.coll+=Math.max(0,K0-kin(y));
        for(var i=0;i<3;i++) if((md[i]==="T"||md[i]==="U") && Math.abs(y[3+4*i])<1e-9) y[3+4*i]=0; if(Math.abs(y[1])<1e-9){ y[1]=0; if(Math.abs(y[0])<1e-6) y[0]=0; } if(Math.abs(y[15])<1e-9) y[15]=0; if(md[2]==="U"){ stuck=false; reg=regOf(y[10],Math.sign(y[11])||1); } pick(); note(q.kind,{a:q.a,b:q.b}); rec(); } }
    rec(); var z=new Float64Array(16), n=0, why="time";
    while(n++<60000){
      rk(y,DT,z); var w=bad(z,y), h=DT;
      if(w){ var lo=0, hi=DT, q=new Float64Array(16); for(i=0;i<50;i++){ var c=(lo+hi)/2; rk(y,c,q); if(bad(q,y)) hi=c; else lo=c; } h=hi; rk(y,h,z); w=bad(z,y); }
      if(md[2]==="U" && reg===1 && !stuck) wr+=Math.abs(z[10]-y[10]);
      var th0=y[1], v0=[y[3],y[7]]; y.set(z); t+=h;
      for(i=0;i<2;i++) if(md[i]==="T" && v0[i]*y[3+4*i]<0 && !w && main===i+1){ note("turn",{a:i}); if(y[2+4*i]<T.st[3] && y[3+4*i]>0){ why="turn"; rec(); break; } }   /* 主役の小球が折り返した。はじめの坂の途中なら、そこで終わり */
      if(why==="turn") break;
      if(!w){ if(t-F[F.length-1].t>=DT*0.99) rec(); }
      else { rec();
        if(w==="hit"){ resolve(); }
        else if(w==="corner"){ resolve(); if(!rodRest){ var s=y[14]>0? 1 : -1; if(y[15]*s>=0){ var KK=C.I/2*y[15]*y[15]; loss.coll+=KK; y[14]=s*al; y[15]=0; rodRest=true; if(KK>1e-6){ pick(); note("corner",{}); } rec(); } } }
        else if(w==="edge"){ for(i=0;i<3;i++){ var b=2+4*i, out=(i<2 && md[i]==="T" && y[b]>=T.len-1e-9 && y[b+1]>0) || (i===2 && md[2]==="U" && y[b]<=1e-9 && y[b+1]<0);
            if(out){ var E1=eBall(i,y); loss.fall+=E1.K+E1.U+E1.S; var vv=y[b+1]; md[i]="F"; y[b]= i<2? D.xe : D.xp+C.Xe; y[b+1]=C.H; y[b+2]=vv; y[b+3]=0; pick(); note("fall",{a:i}); rec(); } } }
        else if(w==="lip"){ for(i=0;i<2;i++) if(md[i]==="T"){ var bl=2+4*i, sl=y[bl], vl=y[bl+1], go=vl>0 && Math.abs(sl-D.sJ[0])<1e-6, bk=vl<0 && Math.abs(sl-D.sJ[1])<1e-6; if(!go && !bk) continue;
            var ok=Math.abs(vl*vl-D.vj[go?0:1])/(2*g)<2e-3, ql=T.at(sl); if(!ok){ md[i]="J"; y[bl]=ql.x; y[bl+1]=ql.y; y[bl+2]=vl*ql.tx; y[bl+3]=vl*ql.ty; } note(ok? "jump" : vl*vl<D.vj[go?0:1]? "short" : "over",{a:i,back:bk}); rec(); } }
        else if(w==="side"||w==="corner2"||w==="top"||w==="slope"||w==="over"){ for(i=0;i<2;i++) if(md[i]==="J"){ var bs=2+4*i; if(touch(y,bs)!==w) continue; var vx=y[bs+2], vy=y[bs+3], K2=m/2*(vx*vx+vy*vy);
            if(w==="side"){ loss.fall+=m/2*vx*vx; y[bs+2]=0; }
            else if(w==="corner2"){ var nx=y[bs]-D.xP, ny=y[bs+1]-(C.H-r), nl=Math.hypot(nx,ny); nx/=nl; ny/=nl; var vn=vx*nx+vy*ny; y[bs+2]-=1.3*vn*nx; y[bs+3]-=1.3*vn*ny; loss.fall+=K2-m/2*(y[bs+2]*y[bs+2]+y[bs+3]*y[bs+3]); }
            else if(w==="over"){ var E3=eBall(i,y); loss.fall+=E3.K+E3.U; md[i]="F"; note("fall",{a:i}); }
            else { var sL=w==="top"? D.sPl+(y[bs]-D.xP) : sAt(y[bs]), aL=T.at(sL), vL=vx*aL.tx+vy*aL.ty; loss.rail+=K2-m/2*vL*vL+m*g*(y[bs+1]-aL.y); md[i]="T"; y[bs]=sL; y[bs+1]=vL; y[bs+2]=y[bs+3]=0; note("land",{a:i,on:w}); }
            pick(); rec(); } }
        else if(w==="floor"){ for(i=0;i<2;i++) if(md[i]==="J" && y[3+4*i]<=C.FL+r+1e-9){ var E2=eBall(i,y); loss.fall+=E2.K+E2.U; y[3+4*i]=C.FL+r; md[i]="D"; note("pit",{a:i}); rec(); } }
        else if(w==="leave"){ for(i=0;i<2;i++) if(md[i]==="T" && y[3+4*i]!==0){ var N=loopN(y,i); if(N && N.N<1e-7){ var b1=2+4*i, sp=y[b1+1], pl=Math.hypot(N.z.tx,N.z.ty); lp[i]=N; lp[i].cx=N.q.cx; lp[i].cy=N.q.cy; lp[i].R=N.q.R; md[i]="A"; y[b1]=N.z.x; y[b1+1]=N.z.y; y[b1+2]=sp*N.z.tx/pl; y[b1+3]=sp*N.z.ty/pl; airlog[i].push({t0:t,z0:N.z.z}); if(!tLeave) tLeave=t; note("leave",{a:i,h:N.z.y,loop:N.q.tag}); rec(); } } }
        else if(w==="land"){ for(i=0;i<2;i++) if(md[i]==="A"){ var b3=2+4*i, Q=lp[i], ax=y[b3]-Q.cx, ay=y[b3+1]-Q.cy; if(ax*ax+ay*ay>Q.R*Q.R-1e-9 && ax*y[b3+2]+ay*y[b3+3]>0){ var K1=kin(y), U1=y[b3+1], u=Math.atan2(ax,-ay); if(u<0) u+=2*Math.PI; var ss=T.st[Q.j]+Q.q.sOf(u), at=T.at(ss), vt=y[b3+2]*at.tx+y[b3+3]*at.ty; md[i]="T"; y[b3]=ss; y[b3+1]=vt; y[b3+2]=y[b3+3]=0; loss.rail+=K1-kin(y)+m*g*(U1-at.y); var A1=airlog[i][airlog[i].length-1]; A1.t1=t; A1.z1=at.z; pick(); note("land",{a:i}); rec(); } } }
        else if(w==="stick"){ y[11]=0; stuck=true; note("stick",{}); rec(); }
        else if(w==="reg"){ var d1=Math.sign(y[11]), nr=regOf(y[10],d1), B=[D.sr0,D.sr1,D.ssp], bb=B.reduce(function(p,c){ return Math.abs(c-y[10])<Math.abs(p-y[10])? c : p; }); y[10]=bb; reg=regOf(bb,d1); if(reg===2&&d1>0) note("spring",{}); rec(); }
        else if(w==="wall"){ for(i=0;i<3;i++) if(md[i]==="F") { var b4=2+4*i, li=C.Xe-r, X=D.xp+(i<2? -li : li); if((i<2 && y[b4+2]>0 && y[b4]>=X-1e-9)||(i===2 && y[b4+2]<0 && y[b4]<=X+1e-9)){ y[b4]=X; y[b4+2]=0; } } rec(); }
        else if(w==="pit"){ for(i=0;i<3;i++) if(md[i]==="F" && y[3+4*i]<=pitY(i)+1e-9){ y[3+4*i]=pitY(i); md[i]="D"; pitN[i<2?0:1]++; note("pit",{a:i}); rec(); } }
      }
      if(hitBack && th0<0 && y[1]>=0 && y[0]<0){ why="home"; home=true; rec(); break; }
      if(t-last>4.5 || t>40 || (tLeave && t>tLeave+6)) break;                        /* レールから離れて落ちたあとは、6 秒で終わりにする（谷でいつまでも揺れるため） */
    }
    var tEnd= home||why==="turn"? t : Math.min(t,last+2.2);
    D.F=F; D.ev=ev; D.tEnd=tEnd; D.home=home; D.loss=loss; D.airlog=airlog; D.w=wr;
    var A=sample(D,tEnd); D.phiEnd=home? -y[0]/DEG : 0; D.why=why;
    D.exact=home && Math.abs(D.phiEnd-v.phi)<1e-3; D.reach4=ev.some(function(q){ return q.kind==="spring"; }); D.left=ev.filter(function(q){ return q.kind==="leave"; })[0]||null; D.fell=ev.some(function(q){ return q.kind==="fall"; }); D.short=ev.filter(function(q){ return q.kind==="short" && !(!q.back && ev.some(function(z){ return z.kind==="land" && z.on==="top" && z.a===q.a && z.t>q.t; })); })[0]||null; D.over=ev.filter(function(q){ return q.kind==="over"&&!q.back; })[0]||null;
    var last1=F.filter(function(f){ return f.t<=tEnd+1e-9; }); D.F=last1;
    return D;
  }

  /* ---- 時刻 t のようす ---- */
  function sample(D,t){
    var F=D.F, a=0, b=F.length-1, m=C.m; t=Math.max(0,Math.min(D.tEnd,t)); while(b-a>1){ var c=(a+b)>>1; if(F[c].t<=t) a=c; else b=c; } if(F[b].t<=t) a=b;
    var f=F[a], h=F[Math.min(a+1,F.length-1)], same=h.t>f.t && f.md.join()===h.md.join() && f.loss===h.loss, u=same? (t-f.t)/(h.t-f.t) : 0;
    var Y=function(i){ return f.y[i]+(h.y[i]-f.y[i])*u; }, th=Y(0), om=Y(1), L=C.Lp, o={t:t, main:f.main, w:f.w+(h.w-f.w)*u, lossX:f.loss};
    o.P={th:th, x:D.xb+L*Math.sin(th), y:D.yp-L*Math.cos(th), z:0, vx:L*om*Math.cos(th), vy:L*om*Math.sin(th), vz:0, speed:Math.abs(L*om), nx:-Math.sin(th), ny:Math.cos(th), tag:"pend", h:L*(1-Math.cos(th))};
    o.rod={psi:Y(14), om:Y(15)}; o.K=m/2*L*L*om*om; o.Ug=m*P1.g*L*(1-Math.cos(th))+C.M*P1.g*C.Lr/2*(Math.cos(o.rod.psi)-Math.cos(C.al)); o.Kr=C.I/2*o.rod.om*o.rod.om; o.Us=0; o.xs=0;
    o.b=f.md.map(function(M,i){ var j=2+4*i, q;
      if(M==="T"||M==="U"){ var Tr=M==="T"? D.T : D.U, s=Y(j), vel=Y(j+1), z=Tr.at(Math.max(0,Math.min(Tr.len,s))); q={x:z.x,y:z.y,z:z.z,nx:z.nx,ny:z.ny,vx:z.tx*vel,vy:z.ty*vel,vz:z.tz*vel,v:vel,speed:Math.abs(vel),s:s,tag:Tr.tag(Math.max(0,Math.min(Tr.len,s))),xs:0,h:z.y};
        if(M==="U"){ q.xs=Math.max(0,s-D.ssp); o.xs=q.xs; o.Us=D.v.k*q.xs*q.xs/2; } o.K+=m*vel*vel/2; q.air=q.tag==="jump"; o.Ug+=m*P1.g*(M==="T"? z.y : z.y-C.H); }
      else { q={x:Y(j),y:Y(j+1),z:D.z,vx:Y(j+2),vy:Y(j+3),vz:0,air:M!=="D",xs:0,tag:M==="A"? "air" : M==="J"? (D.ev.filter(function(e){ return e.a===i && e.t<=t+1e-9 && (e.kind==="short"||e.kind==="over"); }).pop()||{kind:"short"}).kind : "pit",h:Y(j+1)}; q.speed=M==="D"? 0 : Math.hypot(q.vx,q.vy); var sg=q.vx>=0? 1 : -1; q.nx=q.speed? -sg*q.vy/q.speed : 0; q.ny=q.speed? sg*q.vx/q.speed : 1;
        if(M==="J"){ o.K+=m*q.speed*q.speed/2; o.Ug+=m*P1.g*q.y; }
        if(M==="A"){ var A=D.airlog[i].filter(function(l){ return l.t0<=t+1e-9; }).pop(); q.z=A? A.z0+((A.z1===undefined? A.z0 : A.z1)-A.z0)*Math.min(1,(t-A.t0)/(((A.t1||t+1)-A.t0)||1)) : 0; o.K+=m*q.speed*q.speed/2; o.Ug+=m*P1.g*q.y; } }
      return q; });
    var tip={x:D.xp+C.d*Math.sin(o.rod.psi), y:C.py+C.d*Math.cos(o.rod.psi), z:D.z, vx:C.d*o.rod.om*Math.cos(o.rod.psi), vy:-C.d*o.rod.om*Math.sin(o.rod.psi), vz:0, speed:Math.abs(C.d*o.rod.om), nx:Math.sin(o.rod.psi), ny:Math.cos(o.rod.psi), tag:"rod", h:0};
    var q=f.main===0? o.P : f.main===4? tip : o.b[f.main-1]; ["x","y","z","vx","vy","vz","speed","nx","ny","tag","air","h"].forEach(function(n){ o[n]=q[n]; }); o.mainV=q.v;
    o.E0=D.E0; o.Wf=-(D.v.mu||0)*m*P1.g*o.w; o.E=o.K+o.Kr+o.Ug+o.Us; o.back=(f.main===0? o.P.vx : o.vx)<0;
    return o;
  }
  return {C:C, build:build, solve:solve, sample:sample};
})();
if(typeof module!=="undefined") module.exports=PHY2;
