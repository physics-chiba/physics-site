/* =========================================================================
   42_vec.js：3D の図に重ねる矢印（力・速度）と記号。色・形は「力のベクトルの描き方ルール」のとおり
   ・力：作用点に「・」。重力＝中心から、垂直抗力・摩擦力・弾性力・張力＝触れている所から。種類ごとに色を分ける
   ・速度：青の白抜き。小球とも力の矢印とも重ねない
   ・長すぎる力（3mg をこえるもの）は、途中を省いた印をつけ、mg の何倍かを書く
   ========================================================================= */
var VCOL={ mg:"#d1352b", N:"#7b3fd4", fr:"#0f8a8a", k:"#c2367f", S:"#c2367f", v:"#1663b5" };
function vecSym(c,parts,x,y,col,size,al){ /* parts＝[[文字, 斜体か, 下つきか], …] */
  c.save(); c.textBaseline="middle"; c.textAlign="left"; var f=function(p){ c.font=(p[1]? "italic " : "")+Math.round(size*(p[2]? 0.7 : 1))+"px "+(p[1]? MATHF : p[1]===null? FONT : SERIF); }, w=0; parts.forEach(function(p){ f(p); w+=c.measureText(p[0]).width; });
  var X=al==="center"? x-w/2 : al==="right"? x-w : x; X=clamp(X,3,c.canvas._w-w-3); y=clamp(y,9,c.canvas._h-9); c.lineJoin="round";
  [0,1].forEach(function(pass){ var q=X; parts.forEach(function(p){ f(p); var yy=y+(p[2]? size*0.25 : 0); if(pass){ c.fillStyle=col; c.fillText(p[0],q,yy); } else { c.strokeStyle="rgba(255,255,255,.92)"; c.lineWidth=4; c.strokeText(p[0],q,yy); } q+=c.measureText(p[0]).width; }); }); c.restore(); return [X,y-size/2,X+w,y+size/2]; }
function forceArrow(c,x1,y1,x2,y2,col,brk,tick){ var L=Math.hypot(x2-x1,y2-y1); if(L<3) return; var ux=(x2-x1)/L, uy=(y2-y1)/L, h=Math.min(12,L*0.7), w=h*0.5;
  c.save(); c.lineCap="butt"; [["rgba(255,255,255,.85)",6.6],[col,3.4]].forEach(function(p){ c.strokeStyle=p[0]; c.lineWidth=p[1]; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2-ux*h*0.8,y2-uy*h*0.8); c.stroke(); });
  c.fillStyle=col; c.beginPath(); c.moveTo(x2,y2); c.lineTo(x2-ux*h-uy*w,y2-uy*h+ux*w); c.lineTo(x2-ux*h+uy*w,y2-uy*h-ux*w); c.closePath(); c.fill();
  c.beginPath(); c.arc(x1,y1,3.6,0,7); c.fill(); c.strokeStyle="#fff"; c.lineWidth=1; c.stroke();
  if(brk){ var mx=x1+ux*L*0.6, my=y1+uy*L*0.6; c.strokeStyle="#fff"; c.lineWidth=5; c.beginPath(); c.moveTo(mx-uy*7-ux*3,my+ux*7-uy*3); c.lineTo(mx+uy*7+ux*3,my-ux*7+uy*3); c.stroke(); c.strokeStyle=col; c.lineWidth=1.6; [-3.6,3.6].forEach(function(o){ c.beginPath(); c.moveTo(mx+ux*o-uy*7-ux*3,my+uy*o+ux*7-uy*3); c.lineTo(mx+ux*o+uy*7+ux*3,my+uy*o-ux*7+uy*3); c.stroke(); }); }
  if(tick){ var tx=x1+ux*L*0.42, ty=y1+uy*L*0.42; c.strokeStyle=col; c.lineWidth=2.1; c.beginPath(); c.moveTo(tx-uy*6,ty+ux*6); c.lineTo(tx+uy*6,ty-ux*6); c.stroke(); }
  c.restore(); }
function velArrow(c,x1,y1,x2,y2){ var L=Math.hypot(x2-x1,y2-y1); if(L<8) return; var ux=(x2-x1)/L, uy=(y2-y1)/L, h=Math.min(15,L*0.55), a=3.4, b=8, P=function(d,o){ return [x1+ux*d-uy*o,y1+uy*d+ux*o]; };
  c.save(); c.beginPath(); [P(0,-a),P(L-h,-a),P(L-h,-b),P(L,0),P(L-h,b),P(L-h,a),P(0,a)].forEach(function(p,i){ if(i) c.lineTo(p[0],p[1]); else c.moveTo(p[0],p[1]); }); c.closePath(); c.lineJoin="round"; c.fillStyle="#fff"; c.fill(); c.strokeStyle=VCOL.v; c.lineWidth=2.2; c.stroke(); c.restore(); }
/* q＝主役の物体のようす、F＝[{k,parts,p:[x,y],d:[ux,uy],mag（mg の何倍か）}]。proj(x,y,z) は画面の座標 */
function drawVectors(c,q,F,showV,proj,R){
  var U=0.36, MAX=3, vert=function(d){ return Math.abs(d[0])<0.3; };
  if(F) F.forEach(function(f){ if(f.mag<0.05) return; var L=U*Math.min(MAX,f.mag), brk=f.mag>MAX, a=proj(f.p[0],f.p[1],q.z), b=proj(f.p[0]+f.d[0]*L,f.p[1]+f.d[1]*L,q.z), par=F.some(function(g){ return g!==f && g.mag>=0.05 && Math.abs(g.d[0]*f.d[1]-g.d[1]*f.d[0])<0.25; }), dx=par&&vert(f.d)? (f.k==="mg"? -6 : 6) : 0, dy=par&&!vert(f.d)? (f.k==="fr"? 6 : -5) : 0;
    var same=!brk && F.some(function(g){ return g!==f && Math.abs(g.mag-f.mag)<0.005; });
    forceArrow(c,a.x+dx,a.y+dy,b.x+dx,b.y+dy,VCOL[f.k],brk,same); var l=Math.hypot(b.x-a.x,b.y-a.y)||1, ex=(b.x-a.x)/l, ey=(b.y-a.y)/l, tx=b.x+dx+ex*12+(vert(f.d)? 5*Math.sign(dx||1) : 0), al= ex<-0.4? "right" : ex>0.4? "left" : dx<0? "right" : "left";
    vecSym(c, brk? f.parts.concat([[" ＝ "+f.mag.toFixed(1),false],["mg",true]]) : f.parts, tx,b.y+dy+ey*12,VCOL[f.k],16,al); });
  var L=0.115*q.speed;   /* 上るときに短くなるのがはっきり分かる長さ（千葉さん 2026-12-24） */
  if(showV && L>0.10){ var ux=q.vx/q.speed, uy=q.vy/q.speed, uz=q.vz/q.speed, off=F && q.ny<-0.2? -(R+0.27) : R+0.21, k0=F? 0.24 : -L/2, x=q.x+q.nx*off, y=q.y+q.ny*off, p1=proj(x+ux*k0,y+uy*k0,q.z+uz*k0), p2=proj(x+ux*(k0+L),y+uy*(k0+L),q.z+uz*(k0+L)); velArrow(c,p1.x,p1.y,p2.x,p2.y); var m=Math.hypot(p2.x-p1.x,p2.y-p1.y)||1; vecSym(c,[["v",true]],p2.x+(p2.x-p1.x)/m*13,p2.y+(p2.y-p1.y)/m*13,VCOL.v,18,"center"); }
}
