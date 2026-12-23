/* =========================================================================
   34_camera.js：小球を追うカメラの置き場所（ページと Blender で同じ。Node でも動く）
   ・宙返りのあいだと、振り子が振れているあいだは、全体が見える位置で止める（酔わないように。千葉さん 2026-12-23）。
     宙返りは 3 つとも入る位置で 1 回だけ止め、輪から輪へ移るときにも動かさない。
   ・そのほかの所では小球を追う。急に加速しないように、「小球が画面に入っている」範囲で、
     加速の変わり方（加加速度）がいちばん小さくなる道すじを計算して使う（斜面→宙返りの急な動きをなくすため）。
   plan(D, sample, two, narrow（スマホなど）) → {at(t)＝見る点 {x,y,z,hold（1＝止まっている）}, vis＝たてに見える長さ [m], need＝よこに入れたい長さ [m], holds}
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
    /* 広い画面では、止める位置を少し寄せて、間で動く長さを短くする */
    /* HP・HS：はじめは、物体を放す手が入るように少し左上を見る。帰りの振り子は HP2 */
    var a=xs[0]-L[0], b=xs[2]+L[2], RM=Math.max(L[0],L[1],L[2]), HL={x:(a+b)/2+(narrow? 0 : two? -1.2 : -0.1), y:RM*0.95, z:0.45}, HP={x:narrow? -0.8 : -0.15, y:1.75, z:0.2}, HP2={x:narrow? -0.25 : 0.95, y:1.5, z:0.2}, h1=two? 0 : T.at(0).y, HS={x:narrow? 0.6 : 1.1, y:h1*0.9, z:0.1};
    for(i=0;i<n;i++) S.push(sample(D,Math.min(D.tEnd,i*dt)));
    /* 主役が遠くの物体に替わる前後は、小球が画面にいなくてもよい（その 1.2 秒で次の物体へ動く） */
    var free=new Uint8Array(n); for(i=1;i<n;i++) if(Math.abs(S[i].x-S[i-1].x)>1.5) for(k=Math.max(0,i-30);k<Math.min(n,i+30);k++) free[k]=1;
    /* 止める区間（1 宙返り、2 振り子、3 出発点） */
    var H=[], kind=S.map(function(q,i){ var g=q.tag; if(free[i]) return 0; if(two && g==="pend") return 2; return (g.indexOf("loop")===0 || (g==="air" && two && q.x>a-0.5 && q.x<b+0.8) || (g==="flat" && q.x>xs[0]-0.02 && q.x<xs[2]+0.02))? 1 : 0; });
    for(i=0;i<n;i++) if(kind[i]){ var j=i; while(j+1<n && kind[j+1]===kind[i]) j++; if(H.length && H[H.length-1].k===kind[i] && i-H[H.length-1].b<30) H[H.length-1].b=j; else H.push({a:i,b:j,k:kind[i]}); i=j; }
    if(!two){ H.unshift({a:0,b:2,k:3}); if(Math.hypot(S[n-1].x-S[0].x,S[n-1].y-S[0].y)<0.05) H.push({a:n-3,b:n-1,k:3}); }
    H=H.filter(function(q){ return q.b>q.a; });
    H.forEach(function(q){ if(q.k<3){ q.a=Math.max(0,q.a-1); q.b=Math.min(n-1,q.b+1); } });   /* 計算の刻みの分、前後に 1 つ広げる */
    var P={}, mx=narrow? 3.05 : two? 4 : 3.6;
    [["x",mx,function(q){ return q.x; }],["y",1.5,function(q){ return q.y*0.8+0.35; }],["z",9,function(q){ return q.z; }]].forEach(function(K){ var f=[], w=[], lo=[], hi=[], g=K[0];
      S.forEach(function(q,i){ var v=K[2](q); f.push(v); w.push(1e-7); lo.push(free[i]? -99 : v-K[1]); hi.push(free[i]? 99 : v+K[1]); });
      H.forEach(function(q){ var h=(q.k===1? HL : q.k===2? (q.a<5? HP : HP2) : HS)[g]; for(var i=q.a;i<=q.b;i++){ f[i]=h; w[i]=0; lo[i]=hi[i]=h; } });
      P[g]=smooth(f,w,lo,hi,400); H.forEach(function(q){ var h=(q.k===1? HL : q.k===2? (q.a<5? HP : HP2) : HS)[g]; for(var i=q.a;i<=q.b;i++) P[g][i]=h; }); });
    var hold=new Uint8Array(n); H.forEach(function(q){ for(var i=q.a;i<=q.b;i++) hold[i]=1; });
    /* 3 次の補間（コマの間もなめらかに） */
    function ip(p,u){ var i=Math.floor(u), f=u-i, A=p[Math.max(0,i-1)], B=p[i], Q=p[Math.min(n-1,i+1)], E=p[Math.min(n-1,i+2)]; if(hold[i] && hold[Math.min(n-1,i+1)]) return B; return B+0.5*f*(Q-A+f*(2*A-5*B+4*Q-E+f*(3*(B-Q)+E-A))); }
    return { at:function(t){ var u=Math.max(0,Math.min(n-1.001,t/dt)); return {x:ip(P.x,u),y:ip(P.y,u),z:ip(P.z,u),hold:hold[Math.floor(u)]}; },
      vis:two? 4.3*1.1 : 3.9*1.1, need:b-a+(narrow? 1.3 : 0.7), holds:H.filter(function(q){ return q.k<3; }).map(function(q){ return {a:q.a*dt,b:q.b*dt,k:q.k}; }), loopX:[a,b] };
  }
  return {plan:plan};
})();
if(typeof module!=="undefined") module.exports=CAMPLAN;
