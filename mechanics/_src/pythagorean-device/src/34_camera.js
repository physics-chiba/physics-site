/* =========================================================================
   34_camera.js：カメラの置き場所（ページと Blender で同じ。Node でも動く）
   カメラは「場面」ごとに止めておく。振り子・宙返り・ばねのあいだは動かさず、
   小球が場面と場面の間（gap）を通るときだけ、横にまっすぐ動く（向き・高さ・距離は変えない）。
   plan(D, sample, two, narrow) → {box, at(t)}   box＝1 場面に入れる範囲（中心 x は at(t)）
   ========================================================================= */
var CAMPLAN = (function(){
  function shots(D, two, narrow){ var C=D.C, L=C.loops, T=two? D.T : D.T1, xs=[], x;
    T.segs.forEach(function(q,i){ if(q.tag.indexOf("loop")===0) xs.push(T.at(T.st[i]).x); });
    var a=xs[0]-L[0]-0.35, b=xs[2]+L[2]+0.35, end=D.xWall+0.45, e=xs[2]+1.15;                       /* 宙返りの左はし・右はし、装置の右はし */
    if(two) return narrow? {s:[[-C.Lp-0.4,3],[a,b+0.4],[D.xp-3,end]], g:[[1.1,xs[0]-0.4],[e,D.xp]]} : {s:[[-C.Lp-0.5,b+0.8],[D.xe-3.6,end]], g:[[e,D.xp]]};
    var l1=T.at(T.len).x, l2=D.lip2.x, m=(l1+l2)/2;
    return narrow? {s:[[-0.5,a+0.6],[a,b],[l1-1,l2+0.6],[l2-0.6,end]], g:[[a*0.25,xs[0]-0.7],[e+0.3,m-0.6],[m+0.6,l2+2.6]]} : {s:[[-0.5,b+1.2],[l1-1.6,end]], g:[[e+0.3,l2+3]]}; }
  function plan(D, sample, two, narrow){ var S=shots(D,two,narrow), C=D.C, w=0, dt=0.01, n=Math.ceil(D.tEnd/dt)+1, P=[], i, k;
    S.s.forEach(function(q){ w=Math.max(w,q[1]-q[0]); });
    w*=narrow? 1.12 : 1.08;
    /* はしの場面は装置のはしにそろえる（外側の何もない所を写さない） */
    var c=S.s.map(function(q,i){ return i===0? q[0]+w*0.47 : i===S.s.length-1? q[1]-w*0.47 : (q[0]+q[1])/2; }), sm=function(u){ u=u<0? 0 : u>1? 1 : u; return u*u*u*(u*(6*u-15)+10); };
    for(i=0;i<n;i++){ var x=sample(D,Math.min(D.tEnd,i*dt)).x, p=c[0]; S.g.forEach(function(g,j){ p+=(c[j+1]-c[j])*sm((x-g[0])/(g[1]-g[0])); }); P.push(p); }
    /* 主役が遠くの物体に替わるとき（小球が落ちたあと、振り子に戻るなど）は、1 秒かけて動く */
    var J=[]; for(i=1;i<n;i++) if(Math.abs(P[i]-P[i-1])>0.5) J.push([i,P[i]-P[i-1]]);
    J.forEach(function(j){ for(i=j[0];i<Math.min(n,j[0]+100);i++) P[i]-=j[1]*(1-sm((i-j[0])/100)); });
    /* 衝突で主役が替わるときの段差をならす（前後 0.08 s の平均を 2 回） */
    for(k=0;k<2;k++){ var Q=[0], h=8; for(i=0;i<n;i++) Q.push(Q[i]+P[i]); P=P.map(function(_,i){ var m=Math.min(h,i,n-1-i); return (Q[i+m+1]-Q[i-m])/(2*m+1); }); }
    var yT=two? D.yp+0.2 : D.T1.at(0).y+0.35;
    return { box:{x0:-w/2,x1:w/2,y0:two? -0.75 : -0.36,y1:yT,z0:-0.4,z1:(two? D.z : D.lip2.z)+0.3}, at:function(t){ var u=Math.max(0,Math.min(n-1.001,t/dt)), i=Math.floor(u); return P[i]+(P[i+1]-P[i])*(u-i); }, c:c, w:w }; }
  return {plan:plan};
})();
if(typeof module!=="undefined") module.exports=CAMPLAN;
