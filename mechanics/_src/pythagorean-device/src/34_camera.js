/* =========================================================================
   34_camera.js：小球を追うカメラの置き場所（ページと Blender で同じ。Node でも動く）
   ・出発してから宙返りを出るまで（帰りも）は、小球を追わず、ゆっくり一定の速さで流すだけにする。
     追いかけていたカメラが宙返りの手前で止まると、本当は速さがほとんど変わらないのに、画面の中では急に速くなって見えるため（千葉さん 2026-12-24）。
   ・そのほかの所では小球を追う。急に加速しないように、「小球が画面に入っている」範囲で、
     加速の変わり方（加加速度）がいちばん小さくなる道すじを計算して使う。
   plan(D, sample, two, narrow（スマホなど）) → {at(t)＝見る点 {x,y,z,hold（1＝ゆっくり流している）}, vis＝たてに見える長さ [m], need＝よこに入れたい長さ [m], holds}
   ========================================================================= */
var CAMPLAN = (function(){
  function sm(u){ u=u<0? 0 : u>1? 1 : u; return u*u*u*(u*(6*u-15)+10); }
  /* Σ(3 階の差)² ＋ Σ w(c−f)² を、lo≦c≦hi の範囲で最小にする（ADMM。帯行列なので速い） */
  function smooth(f, w, lo, hi, iter){ var n=f.length, A=[], i, j, k, d=[-1,3,-3,1], rho=new Float64Array(n), z=new Float64Array(n), u=new Float64Array(n), c=new Float64Array(n);
    for(i=0;i<n;i++) A.push([0,0,0,0]);                                /* A[i][k]＝(i,i−k) の成分 */
    for(i=0;i+3<n;i++) for(j=0;j<4;j++) for(k=0;k<=j;k++) A[i+j][j-k]+=d[j]*d[k];
    for(i=0;i<n;i++){ rho[i]=hi[i]-lo[i]<1e-6? 3 : 2e-5; A[i][0]+=w[i]+rho[i]; z[i]=Math.min(hi[i],Math.max(lo[i],f[i])); }
    var L=A, D=new Float64Array(n);                                    /* LDLᵀ 分解 */
    for(i=0;i<n;i++){ for(k=Math.min(3,i);k>=1;k--){ j=i-k; var s=L[i][k]; for(var m=k+1;m<=3&&i-m>=0;m++) s-=L[i][m]*D[i-m]*L[j][m-k]; L[i][k]=s/D[j]; } var q=L[i][0]; for(k=1;k<=3&&k<=i;k++) q-=L[i][k]*L[i][k]*D[i-k]; D[i]=q; }
    for(var it=0;it<iter;it++){
      for(i=0;i<n;i++){ var b=w[i]*f[i]+rho[i]*(z[i]-u[i]); for(k=1;k<=3&&k<=i;k++) b-=L[i][k]*c[i-k]; c[i]=b; }
      for(i=0;i<n;i++) c[i]/=D[i];
      for(i=n-1;i>=0;i--) for(k=1;k<=3&&i+k<n;k++) c[i]-=L[i+k][k]*c[i+k];
      for(i=0;i<n;i++){ var r=1.7*c[i]-0.7*z[i]; z[i]=Math.min(hi[i],Math.max(lo[i],r+u[i])); u[i]+=r-z[i]; } }
    return c; }
  function plan(D, sample, two, narrow){
    var C=D.C, L=C.loops, T=two? D.T : D.T1, xs=[], dt=0.02, n=Math.ceil(D.tEnd/dt)+1, i, k, S=[];
    T.segs.forEach(function(q,i){ if(q.tag.indexOf("loop")===0) xs.push(T.at(T.st[i]).x); });
    /* モード 1 は「急な丘」を、モード 2 の宙返りと同じに扱う：xL＝流し終わりの目安の所 */
    var N=L.length-1, xL=two? xs[N] : D.hill.x1-1.2, a=two? xs[0]-L[0] : D.hill.x0, b=two? xL+L[N] : D.hill.x1, W=narrow? 2.3 : 4.3;   /* W＝見る点から、小球がいてよい所までのよこの長さ */
    /* 流す道すじ：出発点が左に入る位置 c0 から、大きい輪の少し左 c1 まで */
    var A0=two? D.xb-C.Lp*Math.sin(D.v.phi*Math.PI/180)-0.25 : -0.4, c1=xL+(narrow? (two? -0.3 : 0.3) : two? -0.9 : -0.3), c0=Math.min(c1,A0+W-(two? 0 : 0.3)), y0=two? 1.70 : Math.max(1.3,T.at(0).y-2.55), y1=two? 1.35 : 1.4;
    var P0={x:c0,y:y0,z:0.2}, P1={x:c1,y:y1,z:0.45}, xIn=Math.min(two? xL+1.2 : D.lip1.x, c1+W-0.9);
    for(i=0;i<n;i++) S.push(sample(D,Math.min(D.tEnd,i*dt)));
    /* 主役が遠くの物体に替わる前後は、小球が画面にいなくてもよい（その 1.2 秒で次の物体へ動く） */
    var free=new Uint8Array(n); for(i=1;i<n;i++) if(Math.abs(S[i].x-S[i-1].x)>1.5) for(k=Math.max(0,i-30);k<Math.min(n,i+30);k++) free[k]=1;
    /* 流す区間：出発〜大きい輪を出るまで。帰りは、輪に入る少し前（xIn）から */
    var H=[], onT=function(q,i){ var g=q.tag; if(g==="pend") return true; if(free[i]) return false; var back=i>0 && S[i].x<S[i-1].x; return q.x<(back? xIn : xL+0.3) && (g.indexOf("loop")===0||g==="slope"||g==="flat"||g==="stand"||g==="hill"||(g==="air"&&two)); };
    for(i=0;i<n;i++) if(onT(S[i],i)){ var j=i; while(j+1<n && onT(S[j+1],j+1)) j++; if(H.length && i-H[H.length-1].b<30) H[H.length-1].b=j; else H.push({a:i,b:j,k:1}); i=j; }
    H=H.filter(function(q){ return q.b-q.a>10; });
    var fit=function(P,x){ var c=Math.max(x-W+0.2,Math.min(x+W-0.2,P.x)); return c===P.x? P : {x:c,y:P.y,z:P.z}; };   /* 小球が画面から出るときだけ、出ない所までずらす */
    /* モード 1 の、着地したあとの平面・小さい宙返り・ばね：小球が空中にいる間に先回りして、ここでは止めておく（止まりながら追うと、小球が加速して見えるため） */
    if(!two){ var on2=function(q){ return q.tag==="flat2"||q.tag==="rough"||q.tag==="loop1"||q.tag==="spring"; }, ia=-1, ib=-1; for(i=0;i<n;i++) if(on2(S[i])){ if(ia<0) ia=i; if(S[i].tag==="loop1"||S[i].tag==="spring"||!S[i].back) ib=i; }
      if(ia>0 && ib-ia>10){ var xm=(S[ia].x+D.xSpring+0.65)/2-(narrow? 0 : 0.9), Q={x:xm,y:1.0,z:0.25}; H.push({a:ia,b:ib,k:1,F:Q}); H.sort(function(u,v){ return u.a-v.a; }); } }
    H.forEach(function(q){ if(q.F){ q.f=q.g=q.F; q.m=null; return; } var e=S[q.b].x; q.f=q.a===0? P0 : fit(P1,S[q.a].x); q.g= q.b<n-1? P1 : fit(Math.abs(e-c0)<W+0.3? P0 : P1, e);
      /* 途中で折り返して出発点の側に戻るとき：一番右に行ったところで、画面に入るだけ右へ寄っておく */
      q.m=null; if(q.a===0 && q.b===n-1){ var im=0; for(var i=0;i<n;i++) if(S[i].x>S[im].x) im=i; var c=S[im].x-W+0.2; if(c>c0+0.05 && im>10 && im<n-10){ q.m=im; q.c=c; for(q.m2=n-1;S[q.m2].x<=c0+W-0.3;) q.m2--; } } });
    var at=function(q,i,g){ if(q.m!==null){ if(g!=="x") return q.f[g]; var u=i<q.m? i/q.m : i<q.m2||n-q.m2<35? 1 : (n-1-i)/(n-1-q.m2); return q.f.x+(q.c-q.f.x)*(0.5-0.5*Math.cos(Math.PI*u)); } return q.f[g]+(q.g[g]-q.f[g])*(i-q.a)/(q.b-q.a); };
    /* 一定の速さで流すと小球が画面から出てしまうとき（狭い画面など）は、画面に入る範囲で、できるだけ一定に近い動きにする */
    H.forEach(function(q){ q.soft=false; if(q.m!==null && !narrow) return; for(var i=q.a;i<=q.b;i++) if(!free[i] && Math.abs(S[i].x-at(q,i,"x"))>W+0.1){ q.soft=true; break; } });
    var P={}, mx=narrow? 2.6 : 4.1;
    [["x",mx,function(q){ return q.x; }],["y",1.5,function(q){ return q.y*0.8+0.35; }],["z",9,function(q){ return q.z; }]].forEach(function(K){ var f=[], w=[], lo=[], hi=[], g=K[0];
      S.forEach(function(q,i){ var v=K[2](q); f.push(v); w.push(1e-7); lo.push(free[i]? -99 : v-K[1]); hi.push(free[i]? 99 : v+K[1]); });
      H.forEach(function(q){ for(var i=q.a;i<=q.b;i++){ f[i]=at(q,i,g); if(q.soft && g==="x"){ w[i]=2e-7; lo[i]=S[i].x-W; hi[i]=S[i].x+W; if(free[i]){ lo[i]=-99; hi[i]=99; } } else { w[i]=0; lo[i]=hi[i]=f[i]; } } });
      P[g]=smooth(f,w,lo,hi,800); H.forEach(function(q){ if(q.soft && g==="x") return; for(var i=q.a;i<=q.b;i++) P[g][i]=at(q,i,g); }); });
    var hold=new Uint8Array(n); H.forEach(function(q){ for(var i=q.a;i<=q.b;i++) hold[i]=1; });
    /* 3 次の補間（コマの間もなめらかに） */
    function ip(p,u){ var i=Math.floor(u), f=u-i, A=p[Math.max(0,i-1)], B=p[i], Q=p[Math.min(n-1,i+1)], E=p[Math.min(n-1,i+2)]; return B+0.5*f*(Q-A+f*(2*A-5*B+4*Q-E+f*(3*(B-Q)+E-A))); }
    return { at:function(t){ var u=Math.max(0,Math.min(n-1.001,t/dt)); return {x:ip(P.x,u),y:ip(P.y,u),z:ip(P.z,u),hold:hold[Math.floor(u)]}; },
      vis:two? 5.0 : 5.6, need:2*W+0.5, holds:H.map(function(q){ return {a:q.a*dt,b:q.b*dt,k:1,soft:q.soft}; }), loopX:[a,b] };
  }
  return {plan:plan};
})();
if(typeof module!=="undefined") module.exports=CAMPLAN;
