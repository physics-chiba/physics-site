/* =========================================================================
   30_physics.js：装置の形と、小球の運動の計算（描画は混ぜない。Node でも動く）
   単位は m・s・kg・J。x：右、y：上、z：手前。h は最下点（谷底）を 0 とした、小球の中心の高さ。
   ・レールの上：s''＝−g・dy/ds −μ′g（粗い面だけ）−(k/m)x（ばねに触れている間だけ）を
     4 次のルンゲ＝クッタ法で解く。区間の境目・ばねに触れる瞬間・止まる瞬間は、刻みを割って合わせる。
   ・空中：放物運動の式そのもの。
   ========================================================================= */
var PHY = (function(){
  "use strict";
  var g = 9.8, DEG = Math.PI/180;
  /* 装置の寸法（値を変えても変わらないもの） */
  var C = { m:1.0, r:0.15, Rv:1.5, loops:[], hill:{gap:0.35, al:60*DEG, R:1.2, mg:1.2},   /* 谷の丸み／急な丘：頂上は出発点より gap だけ低い・両側の斜面の角 al・ふもとの丸み R */
            flat0:0.7, flat1:0.7, hj:0.60, beta:30*DEG,        /* 踏み切り台の高さと角 */
            flat2:0.4, rough:1.0, flat3:0.8, loop2:0.62, shift:0.40, flat4:0.9, L0:1.30 };                  /* 着地のあとの小さい宙返りの半径と、1 周で手前へずれる幅。 粗い面の長さ／ばねの自然の長さ */

  /* ---- レールの部品。at(s) は {x,y,z, tx,ty,tz（進む向き）, nx,ny（レールから小球への向き）} ---- */
  function line(p,a,len,tag){ var c=Math.cos(a), s1=Math.sin(a);
    return {len:len, tag:tag, a1:a, at:function(s){ return {x:p.x+c*s, y:p.y+s1*s, z:p.z, tx:c, ty:s1, tz:0, nx:-s1, ny:c}; }}; }
  function arc(p,a0,a1,R,tag){
    return {len:R*(a1-a0), tag:tag, a1:a1, at:function(s){ var a=a0+s/R, c=Math.cos(a), q=Math.sin(a);
      return {x:p.x+R*(q-Math.sin(a0)), y:p.y+R*(Math.cos(a0)-c), z:p.z, tx:c, ty:q, tz:0, nx:-q, ny:c}; }}; }
  /* 変数 u（0〜U）で書いた曲線を、長さ s で引けるようにする（表＋ニュートン法） */
  function byLength(U,dsdu,f,tag,a1){
    var N=400, tab=[0], h=U/N;
    for(var i=0;i<N;i++){ var a=i*h; tab.push(tab[i]+h/6*(dsdu(a)+4*dsdu(a+h/2)+dsdu(a+h))); }
    var len=tab[N];
    function sOf(u){ var i=Math.max(0,Math.min(N-1,Math.floor(u/h))), a=i*h, d=u-a; return tab[i]+d/6*(dsdu(a)+4*dsdu(a+d/2)+dsdu(a+d)); }
    return {len:len, tag:tag, a1:a1, sOf:sOf, at:function(s){
      var lo=0,hi=N; while(hi-lo>1){ var m=(lo+hi)>>1; if(tab[m]<=s) lo=m; else hi=m; }
      var u=lo*h+(s-tab[lo])/dsdu(lo*h); for(var k=0;k<4;k++) u-=(sOf(u)-s)/dsdu(u);
      return f(u); }};
  }
  function loop(p,R,sh,tag){                                  /* 1 周しながら、なめらかに手前へ sh だけずれる */
    var T=2*Math.PI, dz=function(u){ var q=u/T; return sh*6*q*(1-q)/T; }, z=function(u){ var q=u/T; return sh*q*q*(3-2*q); };
    var ds=function(u){ return Math.hypot(R,dz(u)); };
    var o=byLength(T,ds,function(u){ var c=Math.cos(u), q=Math.sin(u), w=ds(u);
      return {x:p.x+R*q, y:p.y+R*(1-c), z:p.z+z(u), tx:R*c/w, ty:R*q/w, tz:dz(u)/w, nx:-q, ny:c}; }, tag, 0); o.R=R; o.cx=p.x; o.cy=p.y+R; return o;
  }
  function para(p,b,vx,X,tag){                                /* 小球が飛ぶ道すじと同じ形のレール */
    var t0=Math.tan(b), dy=function(x){ return t0-g*x/(vx*vx); }, ds=function(x){ return Math.hypot(1,dy(x)); };
    return byLength(X,ds,function(x){ var w=ds(x), d=dy(x); return {x:p.x+x, y:p.y+t0*x-g*x*x/(2*vx*vx), z:p.z, tx:1/w, ty:d/w, tz:0, nx:-d/w, ny:1/w}; }, tag, -b);
  }
  function track(segs){ var L=0, st=segs.map(function(q){ var a=L; L+=q.len; return a; });
    var idx=function(s){ var i=0; while(i<segs.length-1 && s>=st[i+1]) i++; return i; };
    return {segs:segs, st:st, len:L, idx:idx, at:function(s){ var i=idx(s); return segs[i].at(s-st[i]); }, tag:function(s){ return segs[idx(s)].tag; }}; }

  /* ---- 装置を組み立てる。v＝{h0, th（度）, k, mu, bridge} ---- */
  function build(v){
    var th=v.th*DEG, A=[], p={x:0,y:v.h0,z:0}, a;
    function add(L,q){ L.push(q); var e=q.at(q.len); p={x:e.x,y:e.y,z:e.z}; }
    var yb=C.Rv*(1-Math.cos(th));
    add(A, line(p,-th,(v.h0-yb)/Math.sin(th),"slope"));
    add(A, arc(p,-th,0,C.Rv,"slope")); p.y=0;
    add(A, line(p,0,C.flat0,"flat"));
    /* 急な丘：頂上の丸みは、そこを通る速さの 1.1 倍で水平に投げたときの道すじと同じ形（小球がレールから離れない範囲で、いちばん急）。
       頂上の高さを出発点に合わせて変えるのは、頂上での速さを変えないため（出発点を高くしても、小球が浮かない） */
    var q=C.hill, hH=v.h0-q.gap, V=Math.sqrt(2*g*q.gap*q.mg), dx=V*V*Math.tan(q.al)/g, dc=dx*Math.tan(q.al)/2, da=q.R*(1-Math.cos(q.al)), ls=(hH-dc-da)/Math.sin(q.al), x0=p.x;
    add(A, arc(p,0,q.al,q.R,"hill")); add(A, line(p,q.al,ls,"hill"));
    add(A, para(p,q.al,V,2*dx,"hill"));
    add(A, line(p,-q.al,ls,"hill")); add(A, arc(p,-q.al,0,q.R,"hill")); p.y=0;
    var hill={x0:x0, x1:p.x, xc:(x0+p.x)/2, h:hH};
    add(A, line(p,0,C.flat1,"flat"));
    var Rj=C.hj/(1-Math.cos(C.beta));
    add(A, arc(p,0,C.beta,Rj,"ramp"));
    var lip1={x:p.x,y:C.hj,z:p.z}, vj=Math.sqrt(2*g*(v.h0-C.hj)), vx=vj*Math.cos(C.beta), X=2*vx*vj*Math.sin(C.beta)/g;
    var B=[], lip2={x:lip1.x+X,y:C.hj,z:lip1.z};
    p={x:lip2.x,y:lip2.y,z:lip2.z};
    add(B, arc(p,-C.beta,0,Rj,"land")); p.y=0;
    add(B, line(p,0,C.flat2,"flat2"));
    add(B, line(p,0,C.rough,"rough"));
    add(B, line(p,0,C.flat3,"flat2"));
    add(B, loop(p,C.loop2,C.shift,"loop1")); p.y=0;
    add(B, line(p,0,C.flat4,"flat2"));
    add(B, line(p,0,C.L0,"spring"));
    var T1=track(A), T2=track(B), br=para(lip1,C.beta,vx,X,"bridge"), T=v.bridge? track(A.concat([br],B)) : null;
    var off=v.bridge? T1.len+br.len : 0;
    var o={v:v, C:C, hill:hill, T1:T1, T2:T2, T:T, bridgeSeg:br, lip1:lip1, lip2:lip2, vj:vj, X:X, off:off,
           sr0:T2.st[2]+off, sr1:T2.st[3]+off, ssp:T2.st[6]+off, E0:C.m*g*v.h0};
    o.xWall=T2.at(T2.len).x; o.z=p.z; o.xSpring=T2.at(T2.st[6]).x;
    return o;
  }

  /* ---- 運動を最後まで計算する ---- */
  function solve(v){
    var D=build(v), m=C.m, mu=v.mu||0, k=v.k, DT=1/1000, pieces=[], t=0, ev={};
    /* レールの上。state {s,v,w}（w＝粗い面を滑った長さ） */
    function runTrack(T, s, vel, w, name, stop){          /* stop(s,v) が true を返すまで */
      var bp=[]; if(T!==D.T1) bp=[D.sr0,D.sr1,D.ssp]; bp=bp.concat(T.st,[T.len]);   /* レールの部品の継ぎ目でも刻みを合わせる（曲がり方が急に変わるため） */
      var P={kind:"track", T:T, name:name, t:[t], s:[s], v:[vel], w:[w]}, back=vel<0, n=0;
      function acc(x,dir,reg){ var q=T.at(Math.max(-1,Math.min(T.len,x))); var a=-g*q.ty;
        if(reg==="rough") a-=mu*g*dir; if(reg==="spring") a-=k/m*(x-D.ssp); return a; }
      function region(x,dir){ if(T===D.T1) return ""; var q=x+dir*1e-9; return q>D.ssp? "spring" : (q>D.sr0 && q<D.sr1)? "rough" : ""; }
      function rk(x,u,h,dir,reg){ var a1=acc(x,dir,reg), a2=acc(x+h/2*u,dir,reg), a3=acc(x+h/2*u+h*h/4*a1,dir,reg), a4=acc(x+h*u+h*h/2*a2,dir,reg);
        return [x+h*u+h*h/6*(a1+a2+a3), u+h/6*(a1+2*a2+2*a3+a4)]; }
      function cut(x,u,dir,reg,f){ var lo=0,hi=DT; for(var i=0;i<60;i++){ var c=(lo+hi)/2; if(f(rk(x,u,c,dir,reg))) hi=c; else lo=c; } return hi; }
      while(n++<60000){
        var dir=vel!==0? Math.sign(vel) : (acc(s,0,region(s,1))>=0? 1 : -1), reg=region(s,dir), h=DT, q=rk(s,vel,h,dir,reg), hit=null, turn=false;
        for(var i=0;i<bp.length;i++){ var b=bp[i]; if((s-b)*dir<-1e-12 && (q[0]-b)*dir>0){ if(hit===null || (b-hit)*dir<0) hit=b; } }
        if(hit!==null){ var hb=hit; h=cut(s,vel,dir,reg,function(z){ return (z[0]-hb)*dir>=0; }); q=rk(s,vel,h,dir,reg); q[0]=hb; }
        else if(vel!==0 && q[1]*vel<0){ h=cut(s,vel,dir,reg,function(z){ return z[1]*dir<=0; }); q=rk(s,vel,h,dir,reg); q[1]=0; turn=true; }
        if(reg==="rough") w+=Math.abs(q[0]-s);
        s=q[0]; vel=q[1]; t+=h; P.t.push(t); P.s.push(s); P.v.push(vel); P.w.push(w);
        if(turn){ if(reg==="spring" && !ev.tTurn){ ev.tTurn=t; ev.xMax=s-D.ssp; ev.turnPiece=pieces.length; } else break; }
        if(hit===D.ssp && dir>0) ev.tSpring=t;
        if(hit===T.len && dir>0) break;
        if(hit===0 && dir<0) break;
      }
      pieces.push(P); return {s:s,v:vel,w:w};
    }
    var q, wEnd=0;
    if(v.bridge){ q=runTrack(D.T,0,0,0,"all"); wEnd=q.w; ev.hEnd=D.T.at(q.s).y; ev.reached=true; }
    else {
      q=runTrack(D.T1,0,0,0,"go");
      var vx=q.v*Math.cos(C.beta), vy=q.v*Math.sin(C.beta), Tf=(D.lip2.x-D.lip1.x)/vx;
      ev.vLip=q.v; pieces.push({kind:"air", t0:t, t1:t+Tf, x0:D.lip1.x, y0:C.hj, z:D.lip1.z, vx:vx, vy:vy, w:0, back:false}); t+=Tf;
      ev.landY=C.hj+vy*Tf-g*Tf*Tf/2; ev.landAngle=Math.atan2(vy-g*Tf,vx)/DEG;
      q=runTrack(D.T2,0,Math.hypot(vx,vy-g*Tf),0,"land"); wEnd=q.w;
      /* 帰りのジャンプ */
      var u=-q.v; vx=-u*Math.cos(C.beta); vy=u*Math.sin(C.beta);
      Tf=(D.lip1.x-D.lip2.x)/vx; var yA=C.hj+vy*Tf-g*Tf*Tf/2;
      var air={kind:"air", t0:t, x0:D.lip2.x, y0:C.hj, z:D.lip1.z, vx:vx, vy:vy, w:wEnd, back:true};
      ev.reached=Math.abs(yA-C.hj)<1e-3; ev.backRange=2*u*u*Math.sin(C.beta)*Math.cos(C.beta)/g;
      if(ev.reached){ air.t1=t+Tf; pieces.push(air); t+=Tf; q=runTrack(D.T1,D.T1.len,-Math.hypot(vx,vy-g*Tf),wEnd,"home"); ev.hEnd=D.T1.at(q.s).y; }
      else {                                                    /* 届かない：マットか、踏み切り台の前のクッションに当たる */
        var xPad=D.lip1.x+C.r+0.05, tp=(xPad-D.lip2.x)/vx, tm=(vy+Math.sqrt(vy*vy+2*g*C.hj))/g;
        if(tm<=tp){ air.t1=t+tm; pieces.push(air); t+=tm; ev.hEnd=0; ev.xEnd=air.x0+vx*tm; }
        else { air.t1=t+tp; pieces.push(air); t+=tp; ev.pad=true; ev.tPad=t; ev.yPad=C.hj+vy*tp-g*tp*tp/2; var v2=vy-g*tp;
          var t2=(v2+Math.sqrt(v2*v2+2*g*ev.yPad))/g; pieces.push({kind:"air", t0:t, t1:t+t2, x0:xPad, y0:ev.yPad, z:D.lip1.z, vx:0, vy:v2, w:wEnd, back:true}); t+=t2; ev.hEnd=0; ev.xEnd=xPad; }
        ev.tMat=t; pieces.push({kind:"rest", t0:t, t1:t+0.5, x:ev.xEnd, y:0, z:D.lip1.z, w:wEnd}); t+=0.5; }
    }
    ev.w=wEnd; ev.tEnd=t; D.pieces=pieces; D.ev=ev; D.tEnd=t; return D;
  }

  /* ---- 時刻 t のようす ---- */
  function sample(D,t){
    t=Math.max(0,Math.min(D.tEnd,t)); var P=D.pieces, i=0, m=C.m, k=D.v.k, o={};
    var end=function(p){ return p.kind==="track"? p.t[p.t.length-1] : p.t1; };
    while(i<P.length-1 && t>end(P[i])) i++;
    var p=P[i];
    if(p.kind==="track"){
      var a=0,b=p.t.length-1; while(b-a>1){ var c=(a+b)>>1; if(p.t[c]<=t) a=c; else b=c; }
      var h=p.t[b]-p.t[a], u=h>0? (t-p.t[a])/h : 0, s0=p.s[a],s1=p.s[b],v0=p.v[a],v1=p.v[b];
      var s=s0*(1+2*u)*(1-u)*(1-u)+h*v0*u*(1-u)*(1-u)+s1*u*u*(3-2*u)+h*v1*u*u*(u-1);
      var vel=h>1e-5? ((s0-s1)*6*u*(u-1))/h+v0*(1-u)*(1-3*u)+v1*u*(3*u-2) : v0+(v1-v0)*u, q=p.T.at(Math.max(0,Math.min(p.T.len,s)));
      o={x:q.x,y:q.y,z:q.z,nx:q.nx,ny:q.ny,vx:q.tx*vel,vy:q.ty*vel,vz:q.tz*vel,speed:Math.abs(vel),s:s,w:p.w[a]+(p.w[b]-p.w[a])*u,tag:p.T.tag(s),air:false};
      o.xs=(p.T!==D.T1 && s>D.ssp)? s-D.ssp : 0;
      o.back = D.ev.tTurn!==undefined && t>D.ev.tTurn;
    } else if(p.kind==="air"){
      var d=t-p.t0, vy=p.vy-g*d, sp=Math.hypot(p.vx,vy), sg=p.back? -1 : 1;
      o={x:p.x0+p.vx*d,y:p.y0+p.vy*d-g*d*d/2,z:p.z,vx:p.vx,vy:vy,vz:0,speed:sp,w:p.w,tag:"air",air:true,xs:0,back:p.back};
      if(p.vx===0){ o.nx=1; o.ny=0; } else { o.nx=-sg*vy/(sp||1); o.ny=sg*p.vx/(sp||1); }
    } else o={x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,nx:0,ny:1,speed:0,w:p.w,tag:"rest",air:false,xs:0,back:true};
    o.t=t; o.K=m*o.speed*o.speed/2; o.Ug=m*g*o.y; o.Us=k*o.xs*o.xs/2; o.E=o.K+o.Ug+o.Us;
    o.Wf=-(D.v.mu||0)*m*g*o.w; o.E0=D.E0;
    return o;
  }
  return {parts:{line:line, arc:arc, loop:loop, para:para, track:track, byLength:byLength}, g:g, DEG:DEG, C:C, build:build, solve:solve, sample:sample};
})();
if(typeof module!=="undefined") module.exports=PHY;
