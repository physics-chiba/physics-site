/* ---------------- ①-2 温度とは何か（id s16・第20回で新設、第21回で作り直し） ----------------
   水の粒子（水分子）。0 ℃ 以下は氷（固体）で、つりあいの位置の周りで震える。1 ℃ 以上は液体で、触れ合いながら動き回る。
   温度は −273 ℃（0 K）〜 200 ℃（473 K）。第24回：100 ℃ より上は気体（水蒸気）。「絶対零度にする」ボタン。
   第21回：横のスライダーはなくし、図の中の縦の温度の目盛り（左 ℃・右 K）を上下にドラッグして温度を変える。
   ボタン「温度を上げる（ΔT ＝ ＋50 ℃（K））」「温度を下げる（ΔT ＝ −50 ℃（K））」：50 ずつ変える。
   どちらの目盛りでも同じ長さの矢印が出て、温度の差はどちらの単位でも同じだとわかる。
   第25回：震えの大きさ・動く速さは (T/473)^1.5 に比例（本当は √T。違いが見えるよう大げさに。図の下に注意書き）。絶対零度で止まる（高校の考え。本当は ③-1）。 */
var S16 = {
  TMIN:-273, TMAX:200, KM:473,   /* 第24回：200 ℃ まで。100 ℃ より上は気体（水蒸気） */
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main");
    this.cv.parentElement.insertAdjacentHTML("afterend", '<p class="exnote">※ 温度による違いが分かりやすいように、粒子の動きの速さと震えの大きさは、実際より大げさに描いています。</p>');   /* 第25回：千葉さんの指示で注意書き */ this.msg=sec.querySelector(".msgbox");
    this.t=0; this.tShow=0; this.prev=null; this.clk=0; this.anim=null; this.lq={}; this.drag=false;
    sec.querySelectorAll("button.dtb").forEach(function(b){ b.addEventListener("click", function(){ sec.querySelectorAll("button.dtb").forEach(function(x){ x.classList.remove("pglow"); }); self.setT(self.t+parseFloat(b.dataset.d), true); }); });
    sec.querySelector("button.dtz").addEventListener("click", function(){ sec.querySelectorAll("button.dtb").forEach(function(x){ x.classList.remove("pglow"); }); self.setT(self.TMIN, true); });   /* 第24回：絶対零度にする */
    sec.querySelector(".resetall").addEventListener("click", function(){ self.setT(0,false); });
    /* 縦の目盛りをドラッグ（目盛りの近くを押したときだけ） */
    var cv=this.cv, toT=function(ev){ var r=cv.getBoundingClientRect(), y=(ev.clientY-r.top)/r.height*cv._ch; var k=(self.sy0-y)/(self.sy0-self.sy1)*self.KM; return Math.round(k-273); };
    var near=function(ev){ var r=cv.getBoundingClientRect(), x=(ev.clientX-r.left)/r.width*cv._cw, y=(ev.clientY-r.top)/r.height*cv._ch; return self.sx0!==undefined && x>self.sx0-60 && x<self.sx1+70 && y>self.sy1-14 && y<self.sy0+14; };
    cv.addEventListener("pointerdown", function(ev){ if(!near(ev)) return; self.drag=true; cv.setPointerCapture(ev.pointerId); self.setT(toT(ev),false); ev.preventDefault(); });
    cv.addEventListener("pointermove", function(ev){ if(self.drag){ self.setT(toT(ev),false); ev.preventDefault(); } else cv.style.cursor=near(ev)? "ns-resize" : ""; });
    var end=function(){ self.drag=false; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    var loop=function(){ if(self.sec.offsetParent!==null){ self.clk+=0.016;
        if(self.anim){ var a=self.anim, u=clamp((performance.now()-a.t0)/600,0,1), e=1-Math.pow(1-u,3); self.tShow=a.from+(a.to-a.from)*e; if(u>=1) self.anim=null; }
        self.draw(); }
      requestAnimationFrame(loop); };
    onResize(this.cv.parentElement, function(){ self.draw(); });
    this.setT(0,false); requestAnimationFrame(loop);
  },
  /* 温度を変える。byBtn＝ボタンから（前の温度を残して、0.6 s かけて動かす）。ドラッグは前の温度を残さない */
  setT:function(v, byBtn){
    v=clamp(Math.round(v),this.TMIN,this.TMAX);
    if(byBtn){ if(v===this.t) return; this.prev=this.t; this.anim={from:this.tShow, to:v, t0:performance.now()}; }
    else { this.prev=null; this.anim=null; this.tShow=v; }
    this.t=v; var self=this;
    this.sec.querySelectorAll("button.dtb").forEach(function(b){ var d=parseFloat(b.dataset.d); b.disabled=(v+d>self.TMAX || v+d<self.TMIN); });
    this.sec.querySelector("button.dtz").disabled=(v===this.TMIN);
    this.draw();
  },
  /* 第24回：気体（水蒸気）の粒子。数が少なく、まっすぐ速く飛び、壁や粒子どうしではね返る */
  gasParticles:function(c, x, y, w, h, lv, r, col){
    var n=9, g=this.gs;
    if(!g || g.w!==w || g.h!==h){ g=this.gs={w:w, h:h, t:this.clk, p:[]};
      for(var i=0;i<n;i++){ var q=PH[(i*5+2)%PH.length], a=q[0]*6.283+i*2.4;
        g.p.push({x:r+(w-2*r)*((i%3)+0.2+0.6*((q[1]*7)%1))/3, y:r+(h-2*r)*(Math.floor(i/3)+0.2+0.6*((q[2]*5)%1))/3, ux:Math.cos(a), uy:Math.sin(a)}); } }
    var dt=this.clk-g.t; g.t=this.clk; if(!(dt>0)) dt=0; dt=Math.min(dt,0.05);
    var sp=300*lv, m=Math.max(1,Math.ceil(dt*sp/(r*0.6))), hh=dt/m, L=g.p;
    for(var k=0;k<m;k++){
      L.forEach(function(q){ q.x+=q.ux*sp*hh; q.y+=q.uy*sp*hh;
        if(q.x<r){ q.x=r; q.ux=Math.abs(q.ux); } if(q.x>w-r){ q.x=w-r; q.ux=-Math.abs(q.ux); }
        if(q.y<r){ q.y=r; q.uy=Math.abs(q.uy); } if(q.y>h-r){ q.y=h-r; q.uy=-Math.abs(q.uy); } });
      for(var i=0;i<L.length;i++) for(var j=i+1;j<L.length;j++){ var A=L[i], B=L[j], dx=B.x-A.x, dy=B.y-A.y, d=Math.hypot(dx,dy)||1;
        if(d<2*r){ var ex=dx/d, ey=dy/d, ov=(2*r-d)/2, rv=(B.ux-A.ux)*ex+(B.uy-A.uy)*ey; A.x-=ex*ov; A.y-=ey*ov; B.x+=ex*ov; B.y+=ey*ov;
          if(rv<0){ A.ux+=rv*ex; A.uy+=rv*ey; B.ux-=rv*ex; B.uy-=rv*ey; } } }
      L.forEach(function(q){ var v=Math.hypot(q.ux,q.uy)||1; q.ux/=v; q.uy/=v; });   /* 速さはそろえておく（温度で決まる） */
    }
    c.save(); L.forEach(function(q){ ball(c, x+q.x, y+q.y, r, lv, col); }); c.restore();
  },
  draw:function(){
    var self=this, wide=(this.cv.parentElement.clientWidth>=640);
    var f=fitCanvas(this.cv, function(W){ return wide? clamp(W*0.42, 320, 400) : clamp(W*1.45, 520, 640); }), c=f.c, W=f.W, H=f.H;
    this.cv._cw=W; this.cv._ch=H;
    c.clearRect(0,0,W,H);
    var KM=this.KM, tS=this.tShow, K=tS+273, lv=Math.pow(Math.max(0,K)/KM,1.5), cl=Math.pow(Math.max(0,K)/KM,2), gas=(tS>100.5), liq=(!gas && tS>=0.5);   /* cl：粒子の色（0 K で青 → 200 ℃ で赤） */
    /* 水の粒子：0 ℃ 以下は氷（固体）、1〜100 ℃ は液体、101 ℃ 以上は気体（水蒸気） */
    var bx, by, bw, bh;
    if(wide){ bw=Math.min(W*0.44, 330); bh=Math.min(H-70, bw*0.82); bx=W*0.05; by=(H-bh)/2+8; }
    else { bw=Math.min(W*0.8, 300); bh=bw*0.62; bx=(W-bw)/2; by=34; }
    c.save(); c.fillStyle=gas? "#f6fafd" : liq? "#d6eaf8" : "#e3f1fb"; c.strokeStyle=gas? "#8fb3cf" : liq? "#4f8fc0" : "#7fb0d6"; c.lineWidth=2; rrect(c,bx,by,bw,bh,6); c.fill(); c.stroke(); c.restore();
    var nx=6, ny=Math.max(3,Math.round(nx*bh/bw)), r=Math.min(10,(bw-16)/nx*0.26);
    if(gas){ this.lq={}; this.gasParticles(c, bx+4, by+4, bw-8, bh-8, lv, r, heatCol(cl)); }
    else if(liq){ this.gs=null; liquidParticles(c, this.lq, bx+4, by+4, bw-8, bh-8, lv, this.clk, {n:nx*ny, r:r, col:heatCol(cl), sp:130*lv}); }   /* 第22回：温度が高いほど赤っぽく */
    else { this.lq={}; this.gs=null; latticeParticles(c, bx+8, by+8, bw-16, bh-16, lv, this.clk, {nx:nx, ny:ny, r:r, a0:0, a1:18, col:heatCol(cl)}); }
    T(c, gas? "水蒸気（気体）" : liq? "水（液体）" : "氷（固体）", bx, by-10, {size:12.5, bold:true, col:"#2f6f9f"});
    if(!liq && !gas) T(c,"＋：つりあいの位置", bx+bw, by+bh+16, {size:10.5, col:COL.sub, align:"right"});
    if(K<=0.5) T(c,"絶対零度：熱運動が止まる", bx+bw/2, by+bh/2, {size:14, bold:true, col:"#1f4e79", align:"center", halo:5});
    /* 縦の 2 つの目盛り（左：セルシウス温度、右：絶対温度）。同じ高さに同じ温度。上下にドラッグできる */
    var sx0, sy0, sy1;
    if(wide){ sx0=bx+bw+Math.max(78,(W-bx-bw)*0.24); sy0=H-30; sy1=40; } else { sx0=W*0.24; sy0=H-26; sy1=by+bh+58; }
    var gap=Math.min(150, wide? (W-sx0)*0.5 : W*0.38), sx1=sx0+gap, Y=function(k){ return sy0-(sy0-sy1)*k/KM; };
    this.sx0=sx0; this.sx1=sx1; this.sy0=sy0; this.sy1=sy1;
    c.save(); c.fillStyle="rgba(224,123,24,.07)"; rrect(c, sx0-48, sy1-12, gap+110, sy0-sy1+24, 10); c.fill(); c.restore();   /* ドラッグできる範囲 */
    var lyN=(Y(K)-14<sy1+4)? Y(K)+17 : Y(K)-14;   /* 今の温度の文字の高さ（そこの目盛りの数字は出さない） */
    var scale=function(x, name, unit, off, col){
      c.save(); c.strokeStyle="#3a414c"; c.lineWidth=2; c.beginPath(); c.moveTo(x,sy0); c.lineTo(x,sy1-8); c.stroke(); c.restore();
      for(var k=0;k<=KM;k++){ var v=k+off; if(v%10!==0) continue; var big=(v%50===0); c.save(); c.strokeStyle="#69717d"; c.lineWidth=1; c.beginPath(); c.moveTo(x-(big?8:4),Y(k)); c.lineTo(x,Y(k)); c.stroke(); c.restore();
        if(big && k>14 && k<KM-14 && Math.abs(Y(k)-Y(K))>9 && Math.abs(Y(k)-lyN)>11) T(c,(v<0? "−" : "")+Math.abs(v), x-11, Y(k), {size:9.5, col:"#8b949d", align:"right"}); }
      [0,KM].forEach(function(k){ if(Math.abs(k-K)<14) return; c.save(); c.strokeStyle="#3a414c"; c.lineWidth=1.6; c.beginPath(); c.moveTo(x-10,Y(k)); c.lineTo(x,Y(k)); c.stroke(); c.restore();
        T(c,(k+off<0? "−" : "")+Math.abs(k+off)+" "+unit, x-13, Y(k), {size:11, col:"#3a414c", align:"right"}); });
      T(c,name, x, sy1-24, {size:12, bold:true, col:col, align:"center"}); };
    scale(sx0, "セルシウス温度", "℃", -273, "#c0392b"); scale(sx1, "絶対温度", "K", 0, "#1f6fb2");
    /* 0 ℃（273 K）の線：水がこおる温度 */
    c.save(); c.setLineDash([2,3]); c.strokeStyle="rgba(47,111,159,.55)"; c.beginPath(); c.moveTo(sx0,Y(273)); c.lineTo(sx1,Y(273)); c.stroke(); c.restore();
    /* 第24回：100 ℃（373 K）の線：水が沸騰する温度 */
    c.save(); c.setLineDash([2,3]); c.strokeStyle="rgba(192,57,43,.5)"; c.beginPath(); c.moveTo(sx0,Y(373)); c.lineTo(sx1,Y(373)); c.stroke(); c.restore();
    /* 前の温度（ボタンを押したとき）と、変化の矢印（どちらの目盛りでも同じ長さ） */
    if(this.prev!==null){ var kp=this.prev+273;
      c.save(); c.setLineDash([4,3]); c.strokeStyle="#9aa1ab"; c.lineWidth=1.4; c.beginPath(); c.moveTo(sx0-2,Y(kp)); c.lineTo(sx1+2,Y(kp)); c.stroke(); c.restore();
      var d=this.t-this.prev, lab=(d>0? "＋" : "−")+Math.abs(d);
      [[sx0,"℃"],[sx1,"K"]].forEach(function(q){ var x=q[0]+14; if(Math.abs(Y(K)-Y(kp))>6) arrow(c, x, Y(kp), x, Y(K), "#e07b18", 2.6, 8);
        var top=(Y(K)-14<sy1+4);   /* 上のはしでは今の温度の文字が線の下に来るので、ΔT の文字は前の温度の線の下へ */
        var ty=top? Math.max(Y(kp),Y(K))+16 : (Y(kp)+Y(K))/2;
        if(!top && Math.abs(ty-lyN)<15) { ty=Y(kp)+(Y(kp)>Y(K)? 14 : -14); if(ty<sy1+8) ty=Math.max(Y(kp),Y(K))+16; }   /* 間がせまいときは、今の温度の文字と重ならないよう前の温度の線の外へ */
        T(c,"ΔT ＝ "+lab+" "+q[1], x+6, ty, {size:12, bold:true, col:"#c9670c", halo:true}); }); }
    /* 今の温度の線（つまみ） */
    c.save(); c.strokeStyle="#14171c"; c.lineWidth=2.4; c.beginPath(); c.moveTo(sx0-2,Y(K)); c.lineTo(sx1+2,Y(K)); c.stroke(); c.restore();
    c.save(); [sx0,sx1].forEach(function(x){ c.fillStyle="#fff"; c.strokeStyle="#14171c"; c.lineWidth=2.4; c.beginPath(); c.arc(x,Y(K),7,0,7); c.fill(); c.stroke(); }); c.restore();
    var ly=(Y(K)-14<sy1+4)? Y(K)+17 : Y(K)-14;   /* 上のはしでは、目盛りの名前と重ならないよう線の下に */
    T(c,(tS<0? "−" : "")+Math.abs(tS).toFixed(0)+" ℃", sx0-16, ly, {size:13, bold:true, col:"#c0392b", align:"right", halo:true});
    T(c,K.toFixed(0)+" K", sx1-16, ly, {size:13, bold:true, col:"#1f6fb2", align:"right", halo:true});
    if(!this.drag && this.prev===null && this.t===0) dragHint(c,"上下にドラッグ", sx1+10, Y(K)+26);
    notebook(c,W,H);
    var dd=(this.prev!==null)? this.t-this.prev : 0;
    var mh='セルシウス温度 '+tex("t")+' ＝ <span class="num">'+(this.t<0? "−" : "")+Math.abs(this.t)+'</span> ℃　絶対温度 '+tex("T")+' ＝ <span class="num">'+(this.t+273)+'</span> K（'+tex("T=t+273")+'）'+
      (this.prev!==null? '<br>温度の変化：<span class="num">'+(dd>0? "＋" : "−")+Math.abs(dd)+'</span> ℃ ＝ <span class="num">'+(dd>0? "＋" : "−")+Math.abs(dd)+'</span> K（温度の差は、どちらの単位でも同じ値）' : '');
    if(this._mh!==mh){ this._mh=mh; this.msg.innerHTML=mh; }
  }
};
