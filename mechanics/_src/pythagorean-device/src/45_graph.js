/* =========================================================================
   45_graph.js：「K・U・E を重ねた図」。mechanical-energy の plot・niceStep・niceRange・attachGraphDrag と同じ色・線・操作
   （E を先に、次に U、最後に K を描く。枠の中＝移動、目盛りの上＝拡大縮小、ダブルクリック＝戻す。ホイールは使わない）
   ========================================================================= */
function niceStep(range,target){ var raw=range/Math.max(1,target), p=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)), c=[1,2,2.5,5,10]; for(var i=0;i<c.length;i++) if(raw<=c[i]*p*1.0001) return c[i]*p; return 10*p; }
function EGraph(cv, redraw){ this.cv=cv; this.view=null; var s=this, drag=null;
  var loc=function(e){ var r=cv.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; };
  cv.addEventListener("pointerdown",function(e){ if(!s.map) return; var p=loc(e), m=s.map; drag={p:p,v:{x0:m.x0,x1:m.x1,y0:m.y0,y1:m.y1},mode:p.x<m.l? "sy" : p.y>m.t+m.gh? "sx" : "pan"}; cv.setPointerCapture(e.pointerId); e.preventDefault(); });
  cv.addEventListener("pointermove",function(e){ if(!drag) return; var p=loc(e), m=s.map, dx=p.x-drag.p.x, dy=p.y-drag.p.y, v=drag.v, c, h;
    if(drag.mode==="pan"){ var kx=(v.x1-v.x0)/m.gw, ky=(v.y1-v.y0)/m.gh; s.view={x0:v.x0-dx*kx,x1:v.x1-dx*kx,y0:v.y0+dy*ky,y1:v.y1+dy*ky}; }
    else if(drag.mode==="sx"){ c=(v.x0+v.x1)/2; h=(v.x1-v.x0)/2*Math.exp(-dx/110); s.view={x0:c-h,x1:c+h,y0:v.y0,y1:v.y1}; }
    else { c=(v.y0+v.y1)/2; h=(v.y1-v.y0)/2*Math.exp(dy/110); s.view={x0:v.x0,x1:v.x1,y0:c-h,y1:c+h}; }
    redraw(); e.preventDefault(); });
  var up=function(){ drag=null; }; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up); cv.addEventListener("dblclick",function(){ s.view=null; redraw(); }); }
/* d＝{t:[…],K:[…],U:[…],E:[…],E0,T,now:{t,K,U,E}} */
EGraph.prototype.draw=function(d,W,H){
  var cv=this.cv, r=Math.min(2,window.devicePixelRatio||1); if(cv._w!==W||cv._h!==H||cv._r!==r){ cv.width=W*r; cv.height=H*r; cv.style.width=W+"px"; cv.style.height=H+"px"; cv._w=W; cv._h=H; cv._r=r; }
  var c=cv.getContext("2d"); c.setTransform(r,0,0,r,0,0); c.fillStyle="#fff"; c.fillRect(0,0,W,H);
  var st=niceStep(d.E0,4), v=this.view||{x0:0,x1:d.T,y0:0,y1:Math.ceil(d.E0*1.06/st)*st+(Math.ceil(d.E0*1.06/st)*st-d.E0<st*0.3? st*0.5 : 0)}, l=40, t=24, gw=W-l-24, gh=H-t-30; this.map={x0:v.x0,x1:v.x1,y0:v.y0,y1:v.y1,l:l,t:t,gw:gw,gh:gh};
  var X=function(x){ return l+gw*(x-v.x0)/(v.x1-v.x0); }, Y=function(y){ return t+gh*(v.y1-y)/(v.y1-v.y0); }, sx=niceStep(v.x1-v.x0,5), sy=niceStep(v.y1-v.y0,4), i, dec=function(s){ for(var k=0;k<3;k++){ var z=s*Math.pow(10,k); if(Math.abs(z-Math.round(z))<1e-6) return k; } return 3; };
  c.strokeStyle="#e2e6ea"; c.lineWidth=1; c.fillStyle="#5b6672"; c.font="10px "+FONT;
  c.textAlign="center"; c.textBaseline="top"; for(i=Math.ceil(v.x0/sx)*sx;i<=v.x1+1e-9;i+=sx){ c.beginPath(); c.moveTo(X(i),t); c.lineTo(X(i),t+gh); c.stroke(); if(Math.abs(i)>1e-9) c.fillText(i.toFixed(dec(sx)),X(i),t+gh+5); }
  c.textAlign="right"; c.textBaseline="middle"; for(i=Math.ceil(v.y0/sy)*sy;i<=v.y1+1e-9;i+=sy){ c.beginPath(); c.moveTo(l,Y(i)); c.lineTo(l+gw,Y(i)); c.stroke(); if(Math.abs(i)>1e-9) c.fillText(i.toFixed(dec(sy)),l-6,Y(i)); }
  /* 軸（矢印つき）。0 が見えていれば 0 の所、なければ左下 */
  var ax=clamp(Y(0),t,t+gh), ay=clamp(X(0),l,l+gw), hd=function(x,y,ux,uy){ c.beginPath(); c.moveTo(x,y); c.lineTo(x-ux*10-uy*4.2,y-uy*10+ux*4.2); c.lineTo(x-ux*10+uy*4.2,y-uy*10-ux*4.2); c.closePath(); c.fill(); };
  c.strokeStyle=c.fillStyle="#5b6672"; c.lineWidth=1.4; c.beginPath(); c.moveTo(l,ax); c.lineTo(l+gw+8,ax); c.moveTo(ay,t+gh); c.lineTo(ay,t-8); c.stroke(); hd(l+gw+16,ax,1,0); hd(ay,t-15,0,-1);
  c.font="11px "+FONT; c.textAlign="left"; c.textBaseline="middle"; c.fillText("エネルギー〔J〕",ay+8,9); c.textAlign="right"; c.textBaseline="top"; c.fillText(d.xl||"t〔s〕",W-3,t+gh+15); c.textBaseline="middle"; c.fillText("O",ay-6,ax+9);
  c.save(); c.beginPath(); c.rect(l-1,t-1,gw+2,gh+2); c.clip();
  c.strokeStyle=fade(COL.areaNeg,0.75); c.lineWidth=1; c.setLineDash([3,3]); c.beginPath(); c.moveTo(X(0),Y(d.E0)); c.lineTo(X(d.T),Y(d.E0)); c.stroke(); c.setLineDash([]);
  [["E",COL.eE,3.2,[]],["U",COL.eU,2,[7,4]],["K",COL.eK,2,[]]].forEach(function(q){ c.strokeStyle=q[1]; c.lineWidth=q[2]; c.setLineDash(q[3]); c.lineJoin="round"; c.beginPath(); d.t.forEach(function(x,k){ var y=Y(d[q[0]][k]); if(k) c.lineTo(X(x),y); else c.moveTo(X(x),y); }); c.stroke(); }); c.setLineDash([]);
  c.strokeStyle="rgba(20,23,28,.6)"; c.lineWidth=1.8; c.beginPath(); c.moveTo(X(d.now.t),t); c.lineTo(X(d.now.t),t+gh); c.stroke();
  [["E",COL.eE],["U",COL.eU],["K",COL.eK]].forEach(function(q){ c.fillStyle=q[1]; c.strokeStyle="#fff"; c.lineWidth=1.5; c.beginPath(); c.arc(X(d.now.t),Y(d.now[q[0]]),4.5,0,7); c.fill(); c.stroke(); });
  c.restore();
};
