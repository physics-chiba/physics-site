/* ================================================================
   第21回（2026-12-01）・第22回で作り直し
   ②-4 断熱自由膨張 〜内部エネルギーが保存するケース〜
   ②-5 熱力学第一法則（復習）（物理基礎「熱とエネルギー」②-1 を、横置きのピストンと ① 準備・② 操作 で）
   ================================================================ */

/* 棒グラフで式を表す（例：ΔU ＝ Q ＋ W_された）。it …[{v, b, sub, col}] 3 つ、ops …["＝","＋"] */
function barsEq(c, x0, y0, x1, y1, it, ops, vmax, title){
  var tl=(title||"").split("\n"); tl.forEach(function(s2,i){ T(c, s2, (x0+x1)/2, y0+6+i*16, {size:i? 12 : 13, bold:true, align:"center"}); });
  y0+=(tl.length-1)*16;
  var base=(y0+y1)/2+22, sc=(y1-y0-62)/2/vmax, bw=(x1-x0)/5.4;
  c.save(); c.strokeStyle="#3a414c"; c.lineWidth=1.2; c.beginPath(); c.moveTo(x0,base); c.lineTo(x1,base); c.stroke(); c.restore();
  it.forEach(function(v,i){ var x=x0+bw*(0.4+i*1.75), hgt=clamp(v.v,-vmax,vmax)*sc;
    c.save(); c.fillStyle=v.col; c.globalAlpha=0.88; c.fillRect(x, base-Math.max(hgt,0), bw, Math.abs(hgt)); c.restore();
    if(v.b==="ΔU") T(c, "ΔU", x+bw/2, y0+26, {size:14, bold:true, col:v.col, align:"center"}); else SYM(c, v.b, v.sub, x+bw/2, y0+26, {size:14, bold:true, col:v.col, align:"center"});
    T(c, sgn(v.v)+" J", x+bw/2, y0+46, {size:12, bold:true, col:v.col, align:"center", halo:true});
    T(c, (v.v>=0.5? "+" : v.v<=-0.5? "−" : "")+Math.abs(Math.round(v.v)), x+bw/2, (hgt>=0? base-hgt-9 : base-hgt+10), {size:11, bold:true, col:v.col, align:"center", halo:true}); });
  T(c, ops[0], x0+bw*1.8, y0+26, {size:15, bold:true, align:"center"}); T(c, ops[1], x0+bw*3.55, y0+26, {size:15, bold:true, align:"center"});
}

/* ---------------- ②-4 断熱自由膨張 ----------------
   容器 A（0.20 m³、物質量 nA・温度 TA）と容器 B（0.40 m³、物質量 nB・温度 TB）をコックのついた細管でつなぐ。
   コックを開くと 2 つの気体が混ざる。断熱（Q＝0）で、容器の体積は変わらない（W＝0）ので、U＝UA＋UB は一定。
   単原子分子：U＝3/2 nRT → 混ざったあとの温度 T＝(nA TA＋nB TB)/(nA＋nB)、圧力 p＝(nA＋nB)RT/(VA＋VB)。
   分子の絵：1 mol を 4 個で表す（第23回：細管はコックより細く、物質量は 2 mol きざみ・20 mol まで）。分子ごとに温度を持ち、同じ容器の中の平均の温度に少しずつ近づく（ぶつかり合ってエネルギーをやりとりする）。
   ★再生は決まった刻みで計算するので、時間のバーで戻しても同じ動きになる。
   ★第22回：操作は thermal-energy ①-3 と同じく、容器ごとの箱（物質量・温度のスライダー）から図の容器へ点線（objGrid） */
var S25 = {
  VA:0.20, VB:0.40, RG:8.31, PPM:4, DUR:12, DT:1/120, G:0.10, BAND:0.06, V0:2.0, KREL:0.45,
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.nA=6; this.TA=320; this.nB=0; this.TB=320; this.clk=0; this.p0=null;
    this.run=new Runner({ again:true, startText:function(){ return "▶ スタート（コックを開く）"; },
      begin:function(){ if(self.run.t<=0){ self.p0=self.copy(self.P); self.simT=0; requestAnimationFrame(function(){ requestAnimationFrame(function(){ self.showAll(); }); }); } },
      step:function(dt){ self.clk+=dt; self.simTo(self.run.t); self.tb.sync(); return self.run.t>=self.DUR; },
      draw:function(){ self.draw(); }, reset:function(){ if(self.p0){ self.P=self.copy(self.p0); } self.p0=null; self.simT=0; } });
    this.run.bind(sec);
    this.tb=wireTimeBar(sec, this.run, function(){ return self.DUR; }, function(){ if(!self.p0) self.p0=self.copy(self.P); self.simTo(self.run.t); self.draw(); });
    this.og=objGrid(sec);
    /* 時間バーは「リセット」の右、「すべて最初の設定に戻す」は時間バーの右 */
    var btns=sec.querySelector(".playbar .btns"), tbar=sec.querySelector(".playbar .tbar"), ra=sec.querySelector(".resetall");
    if(btns && tbar) btns.appendChild(tbar); if(btns && ra){ btns.appendChild(ra); ra.classList.add("rsend"); var rs=sec.querySelector(".rsrow"); if(rs && !rs.children.length) rs.remove(); }
    var pbar=sec.querySelector(".playbar"), ogEl=sec.querySelector(".og"); if(pbar && ogEl){ ogEl.parentNode.insertBefore(pbar, ogEl.nextSibling); pbar.classList.add("pb25"); }   /* 第24回：スライダーの下（図の上） */
    var chg=function(){ self.run.reset(); self.tb.sync(); self.make(); self.draw(); };
    this.sNA=wireSlider(sec,"nA",function(v){ return v.toFixed(0)+" mol"; },function(v){ self.nA=v; chg(); });
    this.sA=wireSlider(sec,"TA",function(v){ return v.toFixed(0)+" K"; },function(v){ self.TA=v; chg(); });
    this.sN=wireSlider(sec,"nB",function(v){ return v.toFixed(0)+" mol"; },function(v){ self.nB=v; self.lockTB(); chg(); });
    this.sB=wireSlider(sec,"TB",function(v){ return v.toFixed(0)+" K"; },function(v){ self.TB=v; chg(); });
    sec.querySelector(".resetall").addEventListener("click", function(){ self.nA=6; self.TA=320; self.nB=0; self.TB=320; self.sNA.set(6); self.sA.set(320); self.sN.set(0); self.sB.set(320); self.lockTB(); resetSlow(sec,self.run); chg(); });
    this.lockTB(); this.make();
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.clk+=dt; self.draw(); }   /* 第24回：スタート前は分子を止めておく（変化後の絵と同じ並び） */ });
    this.draw();
  },
  /* 第25回：スタートしたら、図のいちばん下（変化後の内部エネルギーの合計の行）が画面の下に来るまでスライドする（変化の前後を 1 画面に） */
  showAll:function(){ if(!this._yEnd) return; var r=this.cv.getBoundingClientRect(), vh=window.innerHeight, bot=r.top+this._yEnd+14;
    if(bot<=vh && r.top>=0) return; var tabs=document.getElementById("tabs"), th=tabs? tabs.getBoundingClientRect().height : 0;
    var dy=bot-vh; if(r.top-dy<th) dy=Math.max(dy, 0);   /* 図が画面より高いときも、下をそろえる */
    window.scrollTo({top:window.scrollY+dy, behavior:"smooth"}); },
  /* B が真空（0 mol）のときは、B の温度のスライダーは使えない */
  lockTB:function(){ var row=this.sec.querySelector('.vrow[data-k="TB"]'); if(!row) return; var off=(this.nB<=0);
    row.classList.toggle("off", off); row.querySelectorAll("input, button").forEach(function(e){ e.disabled=off; if(off) e.dataset.why="容器 B が真空（0 mol）のときは、B の温度は決められない。先に B の物質量を増やそう。"; else delete e.dataset.why; }); },
  geo:function(){ var g=this.G, f=this.VA/(this.VA+this.VB), a=f*(1-g), b=(1-f)*(1-g); return {a:a, x1:a+g, x2:a+g+b}; },
  make:function(){ var R=rng(Math.round(this.TA*7+this.TB*3+this.nB*11+this.nA*5)), q=this.geo(), P=[], self=this;
    var add=function(n, x0, x1, Tk, src){ for(var i=0;i<n;i++){ var th=R()*6.283, s=self.V0*Math.sqrt(Tk/320)*(0.6+0.8*R());
      P.push({x:x0+(x1-x0)*(0.03+0.94*R()), y:0.04+0.92*R(), vx:s*Math.cos(th)*0.6, vy:s*Math.sin(th), T:Tk, src:src}); } };
    add(Math.round(this.nA*this.PPM), 0, q.a, this.TA, 0); add(Math.round(this.nB*this.PPM), q.x1, q.x2, this.TB, 1);
    this.P=P; this.p0=null; this.simT=0; },
  copy:function(P){ return P.map(function(m){ return {x:m.x, y:m.y, vx:m.vx, vy:m.vy, T:m.T, src:m.src}; }); },
  open:function(){ return this.run.t>0 || this.run.state==="run"; },
  simTo:function(t){ if(!this.p0) return; if(t<this.simT-1e-9){ this.P=this.copy(this.p0); this.simT=0; }
    while(this.simT+this.DT<=t+1e-9){ this.stepAll(this.DT, true); this.simT+=this.DT; } },
  side:function(m, q){ return m.x<(q.a+q.x1)/2? 0 : 1; },
  stepAll:function(dt, open){ var q=this.geo(), B=this.BAND, P=this.P, n=Math.max(1, Math.round(dt/this.DT)), h=dt/n, self=this;
    for(var s=0;s<n;s++){
      P.forEach(function(m){ var x0=m.x; m.x+=m.vx*h; m.y+=m.vy*h;
        if(m.y<0){ m.y=-m.y; m.vy=-m.vy; } if(m.y>1){ m.y=2-m.y; m.vy=-m.vy; }
        if(m.x<0){ m.x=-m.x; m.vx=-m.vx; } if(m.x>q.x2){ m.x=2*q.x2-m.x; m.vx=-m.vx; }
        var inb=Math.abs(m.y-0.5)<B;
        if(m.x>q.a && m.x<q.x1){
          if(!open || (!inb && (x0<=q.a || x0>=q.x1))){ if(x0<=q.a){ m.x=2*q.a-m.x; m.vx=-m.vx; } else if(x0>=q.x1){ m.x=2*q.x1-m.x; m.vx=-m.vx; } }
          else if(!inb){ m.vy=-m.vy; m.y=clamp(m.y, 0.5-B, 0.5+B); } }
      });
      var sm=[0,0], cn=[0,0]; P.forEach(function(m){ var k=self.side(m,q); sm[k]+=m.T; cn[k]++; });
      var f=1-Math.exp(-self.KREL*h);
      P.forEach(function(m){ var k=self.side(m,q), mean=sm[k]/cn[k], T2=m.T+(mean-m.T)*f, r=Math.sqrt(T2/m.T); m.vx*=r; m.vy*=r; m.T=T2; });
    } },
  regions:function(P){ var q=this.geo(), ppm=this.PPM, o=[{n:0,T:0},{n:0,T:0}], self=this;
    P.forEach(function(m){ var k=self.side(m,q); o[k].n+=1/ppm; o[k].T+=m.T/ppm; });
    o.forEach(function(r){ r.T=r.n>0? r.T/r.n : 0; }); return o; },
  st:function(n, Tk, V){ var p=n>0? n*this.RG*Tk/V : 0, U=1.5*n*this.RG*Tk; return {n:n, T:Tk, V:V, p:p, U:U}; },
  fin:function(){ var n=this.nA+this.nB, Tf=(this.nA*this.TA+this.nB*this.TB)/n; return this.st(n, Tf, this.VA+this.VB); },
  /* 5 つの値のパネル（n・p・V・T・U）。cols＝1（縦に 5 段）／2 */
  panel:function(c, x, y, w, s, o){ o=o||{}; var cols=o.cols||1, hc=o.hc||30, gap=4, cw=(w-(cols-1)*gap)/cols, vac=(s.n<=0.001), big=(hc>=30), bl=!!o.blank;
    var rows=[["物質量 n", vac? "0" : (Math.abs(s.n-Math.round(s.n))<0.05? String(Math.round(s.n)) : s.n.toFixed(1)), "mol", "#7ee0b0"], ["圧力 p", vac? "0" : (s.p/1e4).toFixed(2), "×10⁴ Pa", "#ff7aa8"],
      ["体積 V", s.V.toFixed(2), "m³", "#6cb8ff"], ["温度 T", vac? "—" : String(Math.round(s.T)), "K", "#ffc23a"],
      [cols>1? "内部エネルギー" : "内部エネルギー U", vac? "0" : (s.U/1e4).toFixed(2), "×10⁴ J", "#5b2a9e", "#ece3fb", "#6b4a9a", "#8a72ad"]];
    if(bl) rows.forEach(function(r,i){ if(i!==2) r[1]="?"; });   /* 変化後：スタートを押すまで値は出さない（体積だけは決まっている） */
    if(o.lab) T(c, o.lab, x+w/2, y-10, {size:13, bold:true, col:o.labCol||"#14171c", align:"center", halo:true});
    rows.forEach(function(r,i){ var xx=x+(i%cols)*(cw+gap), yy=y+Math.floor(i/cols)*(hc+gap);
      c.save(); c.fillStyle=r[4]||"#1b2230"; rrect(c, xx, yy, cw, hc, 8); c.fill(); c.restore();
      T(c, r[0], xx+8, yy+(big? 9 : 8), {size:big? 9 : 8.5, bold:true, col:r[5]||"#c9d3e0"});
      var vs=big? 15 : 13; c.save(); c.font="800 "+vs+"px "+FONT; var vw=c.measureText(r[1]).width; c.restore();
      T(c, r[1], xx+8, yy+hc-(big? 10 : 8), {size:vs, bold:true, col:r[3]}); T(c, r[2], xx+12+vw, yy+hc-(big? 9 : 7), {size:8.5, col:r[6]||"#9fb0c4"}); });
    return Math.ceil(5/cols)*(hc+gap)-gap; },
  tcol:function(Tk){ var u=clamp((Tk-200)/300,0,1); return "rgb("+Math.round(70+185*u)+","+Math.round(140-60*u)+","+Math.round(225-170*u)+")"; },
  /* 2 つの容器・細管・コック・温度計・分子 */
  vessels:function(c, x0, y0, w, h, P, open, rs){ var q=this.geo(), X=function(u){ return x0+w*u/q.x2; }, Y=function(v){ return y0+h*v; }, self=this;
    var ax1=X(q.a), bx0=X(q.x1), tb=h*this.BAND;
    c.save(); c.fillStyle="rgba(240,244,248,.75)"; c.strokeStyle="#5b636e"; c.lineWidth=2.2;
    rrect(c, x0, y0, ax1-x0, h, 8); c.fill(); c.stroke(); rrect(c, bx0, y0, X(q.x2)-bx0, h, 8); c.fill(); c.stroke();
    c.fillStyle="rgba(240,244,248,.95)"; c.fillRect(ax1-1.2, Y(0.5)-tb, bx0-ax1+2.4, 2*tb); c.beginPath(); c.moveTo(ax1, Y(0.5)-tb); c.lineTo(bx0, Y(0.5)-tb); c.moveTo(ax1, Y(0.5)+tb); c.lineTo(bx0, Y(0.5)+tb); c.stroke(); c.restore();
    c.save(); c.beginPath(); c.rect(x0+2, y0+2, ax1-x0-4, h-4); c.rect(bx0+2, y0+2, X(q.x2)-bx0-4, h-4); c.rect(ax1-3, Y(0.5)-tb, bx0-ax1+6, 2*tb); c.clip();
    P.forEach(function(m){ ball(c, X(m.x), Y(m.y), 3.2, 0, self.tcol(m.T)); }); c.restore();
    /* コック（第22回：前の半分の大きさ。閉じているときは細管をふさぐ向き） */
    var cx=(ax1+bx0)/2, cy=Y(0.5), r=Math.max(8, tb*1.45);   /* 第23回：細管（太さ 2tb）はコックより細い */
    c.save(); c.fillStyle=open? "#e8f5ec" : "#fdecea"; c.strokeStyle="#3a414c"; c.lineWidth=1.4; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
    c.lineWidth=2.2; c.beginPath(); if(open){ c.moveTo(cx-r*0.8, cy); c.lineTo(cx+r*0.8, cy); } else { c.moveTo(cx, cy-r*0.8); c.lineTo(cx, cy+r*0.8); } c.stroke();
    c.lineWidth=2.6; c.beginPath(); c.moveTo(cx, cy-r); c.lineTo(cx, cy-r-7); c.stroke(); c.fillStyle="#3a414c"; rrect(c, cx-5, cy-r-11, 10, 4.5, 2); c.fill(); c.restore();
    T(c, open? "コック 開" : "コック 閉", cx, cy-r-20, {size:10.5, bold:true, col:open? "#1c6b3a" : "#a03028", align:"center", halo:true});
    [[x0+(ax1-x0)*0.24, rs[0]], [bx0+(X(q.x2)-bx0)*0.86, rs[1]]].forEach(function(o){ if(o[1].n<=0.001 || o[1].blank) return;
      thermometer(c, o[0], y0+h*0.55, y0-26, clamp(o[1].T,100,700), 100, 700, {noVal:true, noNum:true, tw:7, br:6}); });
    T(c, "A", x0+8, y0+h-12, {size:14, bold:true, serif:true, halo:true}); T(c, "B", X(q.x2)-18, y0+h-12, {size:14, bold:true, serif:true, halo:true});
    if(rs[1].n<=0.001 && !rs[1].blank) T(c, "（真空）", (bx0+X(q.x2))/2, y0+h/2, {size:12, bold:true, col:"#69717d", align:"center", halo:true});
    return {ax:(x0+ax1)/2, bx:(bx0+X(q.x2))/2, mid:cx, top:y0}; },
  totLine:function(c, x, y, Ut, tail, nar){ var o={size:nar? 10.5 : 11.5, bold:true, col:"#5b2a9e", halo:true}, s={size:nar? 11.5 : 12.5, bold:true, col:"#5b2a9e", halo:true};
    x+=T(c, nar? "合計 " : "内部エネルギーの合計 ", x, y, o); x+=SYM(c, "U", null, x, y, s); x+=T(c, " ＝ ", x, y, o); x+=SYM(c, "U", "A", x, y, s); x+=T(c, " ＋ ", x, y, o); x+=SYM(c, "U", "B", x, y, s);
    T(c, " ＝ "+(Ut/1e4).toFixed(2)+"×10⁴ J"+(tail||""), x, y, o); },
  draw:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return W<560? clamp(W*2.1, 720, 800) : clamp(W*0.90, 540, 600); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<560, t=this.run.t, done=t>=this.DUR-1e-6, open=this.open();
    var P0=this.p0 || this.P, r0=this.regions(P0), rN=this.regions(this.P), A0=this.st(r0[0].n, r0[0].T, this.VA), B0=this.st(r0[1].n, r0[1].T, this.VB);
    var A1=this.st(rN[0].n, rN[0].T, this.VA), B1=this.st(rN[1].n, rN[1].T, this.VB);
    if(done){ var F=this.fin(), fa=this.VA/(this.VA+this.VB); A1=this.st(F.n*fa, F.T, this.VA); B1=this.st(F.n*(1-fa), F.T, this.VB); }
    /* 第22回：容器は前の 8 割の幅、そのぶんパネルを大きく */
    var pw=narrow? (W-24)/2 : Math.min(150, W*0.235), hc=narrow? 30 : 34, ph=narrow? 3*(hc+4)-4 : 5*(hc+4)-4;
    var reg0=narrow? 14 : pw+26, reg1=narrow? W-14 : W-pw-26, vw=(reg1-reg0)*(narrow? 1 : 0.8), vx0=(reg0+reg1)/2-vw/2, vh=narrow? 92 : 110;
    var anc=null;
    var blk=function(y, lab, labCol, P, a, b, op, first){
      T(c, lab, 14, y, {size:14, bold:true, col:labCol}); var vy=y+(narrow? 40 : 30);
      if(narrow){ var gv=self.vessels(c, vx0, vy, vw, vh, P, op, [a,b]); if(first){ anc=gv; T(c, "まわりは真空（熱の出入りなし）", W-14, y, {size:10.5, bold:true, col:"#1f6fb2", align:"right", halo:true}); }
        self.panel(c, 12, vy+vh+30, pw, a, {cols:2, hc:hc, lab:"容器 A", blank:a.blank}); self.panel(c, W/2, vy+vh+30, pw, b, {cols:2, hc:hc, lab:"容器 B", blank:b.blank}); return vy+vh+30+ph+12; }
      var vyy=vy+(ph-vh)/2, gv2=self.vessels(c, vx0, vyy, vw, vh, P, op, [a,b]); if(first) anc=gv2;
      if(first){ var tx=(gv2.ax+gv2.bx)/2+4; T(c, "まわりは真空", tx, vyy-30, {size:11.5, bold:true, col:"#1f6fb2", align:"center", halo:true}); T(c, "（熱の出入りなし）", tx, vyy-15, {size:11.5, bold:true, col:"#1f6fb2", align:"center", halo:true}); }   /* 点線の間に置く */
      self.panel(c, 10, vy, pw, a, {hc:hc, lab:"容器 A", blank:a.blank}); self.panel(c, W-10-pw, vy, pw, b, {hc:hc, lab:"容器 B", blank:b.blank}); return vy+ph+14; };
    var yb=blk(18, "変化前", "#14171c", P0, A0, B0, false, true);
    this.totLine(c, narrow? 14 : vx0, yb+6, A0.U+B0.U, "", narrow);
    var ax=W/2, a0=yb+18, a1=a0+(narrow? 40 : 40); blockArrow(c, ax, a0, ax, a1, 14, "#9aa1ab");
    if(narrow){ T(c, "コックを開く", ax+20, (a0+a1)/2-8, {size:10.5, bold:true, col:"#3a414c", halo:true}); T(c, "（Q ＝ 0、W ＝ 0）", ax+20, (a0+a1)/2+8, {size:10.5, bold:true, col:"#3a414c", halo:true}); }
    else T(c, "コックを開く（断熱：Q ＝ 0、体積は変わらない：W ＝ 0）", ax+20, (a0+a1)/2, {size:11.5, bold:true, col:"#3a414c", halo:true});
    /* 第23回：変化後の分子と値は、スタートを押してから出す（物質量などを変えたら、また消える） */
    if(!open){ A1=this.st(0,0,this.VA); A1.blank=true; B1=this.st(0,0,this.VB); B1.blank=true; }
    var yb2=blk(a1+20, done? "変化後（全体が一様になった）" : open? "変化の途中" : "変化後", "#c0392b", this.P, A1, B1, open, false);   /* 第24回：スタート前も止まった分子は描く */
    this._yEnd=yb2+6;
    if(open) this.totLine(c, narrow? 14 : vx0, yb2+6, A1.U+B1.U, "（一定）", narrow);
    else T(c, narrow? "スタートを押すと、分子が動きだして混ざる" : "「スタート（コックを開く）」を押すと、分子が動きだして混ざり合う", W/2, yb2+6, {size:narrow? 10.5 : 11.5, bold:true, col:"#69717d", align:"center", halo:true});
    notebook(c,W,H);
    /* 箱（物質量・温度のスライダー）から、変化前の図の容器へ点線 */
    if(this.og && anc){ var wide=!narrow; this.og.set(this.cv, [anc.mid, W], wide); this.og.links(this.cv, [{x:anc.ax, y:anc.top, col:"#b5651d"}, {x:anc.bx, y:anc.top, col:"#1f6fb2"}], wide); }
    var F2=this.fin(), mh=!open? 'それぞれの容器の物質量と温度を決めて、「スタート（コックを開く）」を押そう。混ざったあとの温度と圧力は、予想してから確かめよう。' : '混ざったあと：温度 '+tex("T")+' ＝ <span class="num">'+Math.round(F2.T)+'</span> K、圧力 '+tex("p")+' ＝ <span class="num">'+(F2.p/1e4).toFixed(2)+'</span>×10⁴ Pa（全体 '+(this.nA+this.nB)+' mol・'+(this.VA+this.VB).toFixed(2)+' m³）'+
      '<br>'+tex("Q=0")+'、'+tex(WD+"=0")+' なので '+tex("\\Delta U=0")+'：内部エネルギーの合計 '+tex("U")+' ＝ '+(F2.U/1e4).toFixed(2)+'×10⁴ J は、コックを開く前と同じ。';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ②-5 熱力学第一法則（復習） ----------------
   物理基礎「熱とエネルギー」②-1 と同じく、熱 Q でも仕事でも内部エネルギーは変わる（ΔU＝Q＋W_された）ことを確かめる。
   ③-2 と同じく、変化前と変化後のシリンダー（左に p・V・T・U のパネル）。① 準備は自由に選べ、② 操作を押すと 1 回変化する（単原子分子 1 mol）。
   上の図＝＜外力の仕事に注目した場合＞ΔU＝Q＋W_された（外力の矢印）、下の図（たためる）＝＜気体の仕事に注目した場合＞Q＝ΔU＋W_した（気体が押す力）。
   第22回：はじめは「自由・断熱材」。恒温槽を選んだら、ピストンは「手で動かす」に変わる。 */
var S26 = {
  SD:1.6, g:5/3, NM:{V:"定積変化", P:"定圧変化", T:"等温変化", A:"断熱変化"},
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.pis="free"; this.cont="ins"; this.gas=new Gas(28, 26); this.gas0=new Gas(28, 27); this.gas2=new Gas(28, 26); this.clk=0; this.run={state:"idle"}; this.note="";
    this.reset0();
    var ctr=sec.querySelector(".ctrls"); if(!ctr.querySelector(".row1b")) ctr.insertAdjacentHTML("afterbegin", '<div class="row1 row1b"></div>');
    ctr.querySelector(".row1b").insertAdjacentHTML("afterend", H_prep(true,true)); ctr.querySelector(".prepbox").classList.add("one");
    sec.querySelectorAll('.seg2 .pb').forEach(function(b){ b.addEventListener("click", function(){ if(self.cur) return; var g2=b.parentElement.dataset.g; if(g2==="pis"){ self.pis=b.dataset.v; self._pisB=null; } else self.cont=b.dataset.v;
      self.note=(g2==="cont")? (self.cont==="bath"? "恒温槽に入れた。気体の温度は恒温槽の温度に保たれる。" : "断熱材で囲んだ。外との熱の出入りはない。")
        : ({lock:"ピストンを固定した。体積は変わらない。", free:"ピストンを自由にした。気体の圧力は外の圧力とつり合ったまま。", hand:"ピストンを手で動かす。"})[self.pis];
      if(g2==="cont" && self.cont==="ins" && self._pisB && self.pis==="hand"){ self.pis=self._pisB; self.note="断熱材で囲んだ。外との熱の出入りはない。ピストンは前の「"+({lock:"固定", free:"自由"})[self.pis]+"」に戻した。"; }   /* 第23回 */
      if(g2==="cont" && self.cont==="ins") self._pisB=null;
      if(g2==="cont" && self.cont==="bath" && self.pis!=="hand"){ self._pisB=self.pis; self.pis="hand"; self.note="恒温槽に入れた。気体の温度は恒温槽の温度に保たれる。ピストンは手で動かす（押す・引くで等温変化）。"; }   /* 第22回 */
      self.sync(); self.draw(); }); });
    sec.querySelectorAll(".prepbox .hbtn").forEach(function(b){ b.addEventListener("click", function(){ self.go("h", parseFloat(b.dataset.h)); }); });
    sec.querySelectorAll(".prepbox .mbtn").forEach(function(b){ b.addEventListener("click", function(){ self.go("m", parseFloat(b.dataset.m)); }); });
    /* 「すべて最初の設定に戻す」は「引く」の右 */
    var ra=sec.querySelector(".resetall"), mb=sec.querySelector('.prepbox .mbtn[data-m="1"]'); if(ra && mb){ mb.insertAdjacentElement("afterend", ra); ra.classList.add("inprep"); var rs=sec.querySelector(".rsrow"); if(rs && !rs.children.length) rs.remove(); }
    var r1=ctr.querySelector(".row1b"); if(r1 && !r1.children.length) r1.remove();
    /* 第23回：準備の上に 4 つのボタン。押すと ① 準備・② 操作が自動で選ばれ、変化が始まる */
    var QK=[["h",1,"lock","ins","気体に熱を与える<small>（ピストン固定）</small>"],["h",-1,"lock","ins","気体の熱を奪う<small>（ピストン固定）</small>"],
      ["m",-1,"hand","ins","気体に正の仕事をする<small>（断熱容器で）</small>"],["m",1,"hand","ins","気体に負の仕事をする<small>（断熱容器で）</small>"]];
    ctr.querySelector(".prepbox").insertAdjacentHTML("beforebegin", '<div class="qk26"><span class="qkl">すぐ試す</span>'+QK.map(function(q,i){ return '<button type="button" class="b qk" data-i="'+i+'">'+q[4]+'</button>'; }).join("")+'</div>');
    sec.querySelectorAll(".qk26 .qk").forEach(function(b){ b.addEventListener("click", function(){ if(self.cur) return; var q=QK[+b.dataset.i]; self.pis=q[2]; self.cont=q[3]; self._pisB=null; self.sync();
      self.flash(q[0]==="h"? '.prepbox .hbtn[data-h="'+q[1]+'"]' : '.prepbox .mbtn[data-m="'+q[1]+'"]'); self.go(q[0], q[1]); self.draw(); }); });
    sec.querySelector(".resetall").addEventListener("click", function(){ self.pis="free"; self.cont="ins"; self._pisB=null; self.reset0(); self.sync(); self.draw(); });
    /* 下の図：＜気体の仕事に注目した場合＞（元のページと同じく、たたんでおき、押すと開く） */
    this.cv.parentElement.insertAdjacentHTML("afterend", '<details class="di34 di26"><summary>＜気体の仕事に注目した場合＞ '+tex("Q=\\Delta U+"+WS)+'<span class="foldhint">（クリックで開く）</span></summary><div class="cvwrap cv2w"><canvas class="c2"></canvas></div></details>');
    this.cv2=sec.querySelector("canvas.c2"); this.fold=sec.querySelector("details.di26");
    this.fold.addEventListener("toggle", function(){ var h2=self.fold.querySelector(".foldhint"); if(h2) h2.textContent=self.fold.open? "（クリックで閉じる）" : "（クリックで開く）"; self.draw(); });
    this.sync();
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ self.clk+=dt; self.tick(dt); self.draw(); });
    this.draw();
  },
  /* 自動で選んだボタンを少し光らせる */
  flash:function(sel){ var sec=this.sec; [sel, '.seg2[data-g="pis"] .pb.on', '.seg2[data-g="cont"] .pb.on'].forEach(function(s){ var e=sec.querySelector(s); if(!e) return; e.classList.remove("qkf"); void e.offsetWidth; e.classList.add("qkf"); setTimeout(function(){ e.classList.remove("qkf"); }, 1300); }); },
  reset0:function(){ this.V=PV3.VA; this.p=PV3.pA; this.cur=null; this.last=null; this.note=""; },
  kind:function(op){ if(op==="h"){ if(this.pis==="hand") return null; if(this.cont==="bath") return "esc"; return this.pis==="lock"? "V" : "P"; }
    if(this.pis!=="hand") return null; return this.cont==="bath"? "T" : "A"; },
  sync:function(){ var sec=this.sec, self=this; syncPrep(sec, this.pis, this.cont);
    sec.querySelectorAll(".prepbox .hbtn").forEach(function(b){ b.disabled=(self.pis==="hand"); if(b.disabled) b.dataset.why="手で動かすときは、② 操作の「押す」「引く」を使おう（加熱・冷却は、ピストンを固定か自由にしてから）。"; else delete b.dataset.why; });
    sec.querySelectorAll(".prepbox .mbtn").forEach(function(b){ b.disabled=(self.pis!=="hand"); if(b.disabled) b.dataset.why="押す・引くは、① 準備でピストンを「手で動かす」にしてから。"; else delete b.dataset.why; }); },
  T:function(V,p){ return p*V*1e3/NR3; },
  target:function(k, d){ var V=this.V, p=this.p, Tk=this.T(V,p);
    if(k==="V") return [V, p*(Tk+60*d)/Tk]; if(k==="P") return [V*(Tk+60*d)/Tk, p];
    var V2=V+0.5*d; if(k==="T") return [V2, p*V/V2]; return [V2, p*Math.pow(V/V2, this.g)]; },
  at:function(sg, u){ var a=sg.a, b=sg.b, k=sg.k; if(k==="V"||k==="esc") return [a[0], a[1]+(b[1]-a[1])*u];
    var V=a[0]+(b[0]-a[0])*u; if(k==="P") return [V, a[1]]; if(k==="T") return [V, a[0]*a[1]/V]; return [V, a[1]*Math.pow(a[0]/V, this.g)]; },
  /* 1 回の変化の Q・W_された・ΔU［J］ */
  en:function(sg, u){ if(sg.k==="esc") return [0,0,0]; var q=this.at(sg,u), a=sg.a, k=sg.k, Ws;
    if(k==="V") Ws=0; else if(k==="P") Ws=a[1]*(q[0]-a[0]); else if(k==="T") Ws=a[0]*a[1]*Math.log(q[0]/a[0]); else Ws=(a[0]*a[1]-q[0]*q[1])/(this.g-1);
    var dU=1.5*(q[0]*q[1]-a[0]*a[1]); return [(dU+Ws)*1e3, -Ws*1e3, dU*1e3]; },
  go:function(op, d){ if(this.cur) return; var k=this.kind(op);
    if(k===null) return;
    if(k==="esc"){ this.cur={k:"esc", d:d, a:[this.V,this.p], b:[this.V,this.p], u:0}; this.note="ヒーターの熱は恒温槽に逃げ、温度は変わらない（気体の状態は変わらない）。"; return; }
    var b=this.target(k,d), a=[this.V,this.p], self=this, ok=function(q){ return q[0]>=0.5-1e-9 && q[0]<=5.8+1e-9 && q[1]>=0.15-1e-9 && q[1]<=3.4+1e-9; };
    if(!ok(b)){ var tmp={k:k, a:a, b:b}, lo=0, hi=1; for(var i=0;i<30;i++){ var m=(lo+hi)/2; if(ok(self.at(tmp,m))) lo=m; else hi=m; }
      if(lo<0.02){ toast(this.sec, "これ以上は"+(op==="h"? (d>0? "加熱" : "冷却") : (d>0? "膨張" : "圧縮"))+"できない。反対の操作をするか、「すべて最初の設定に戻す」を押そう。"); return; } b=self.at(tmp,lo); }
    this.cur={k:k, d:d, a:a, b:b, u:0}; this.note=""; },
  tick:function(dt){ var cu=this.cur; if(cu){ cu.u=Math.min(1, cu.u+dt/this.SD); if(cu.k!=="esc"){ var q=this.at(cu, cu.u); this.V=q[0]; this.p=q[1]; }
      if(cu.u>=1){ this.last=cu; this.cur=null; } }
    var Tk=this.T(this.V,this.p);
    if(this.g2){ this.gas.step(dt, this.g2.L, this.g2.h, 55*Math.sqrt(Tk/300), 4); if(this.fold && this.fold.open) this.gas2.step(dt, this.g2.L, this.g2.h, 55*Math.sqrt(Tk/300), 4); }
    var sh=this.cur||this.last, a=sh? sh.a : [this.V,this.p]; if(this.g0) this.gas0.step(dt, this.g0.L, this.g0.h, 55*Math.sqrt(this.T(a[0],a[1])/300), 4); },
  draw:function(){ this.drawOne(this.cv, "ext"); if(this.cv2 && this.fold && this.fold.open) this.drawOne(this.cv2, "gas");
    var cu=this.cur, sh=cu||this.last, E=(sh && sh.k!=="esc")? this.en(sh, cu? cu.u : 1) : null;
    var nm=(this.cont==="bath"? "恒温槽" : "断熱材")+"・ピストン"+({lock:"固定", free:"自由", hand:"手で動かす"})[this.pis];
    var nx={V:"加熱・冷却すると定積変化（"+tex(WD+"=0")+" なので "+tex("\\Delta U=Q")+"）", P:"加熱・冷却すると定圧変化", T:"押す・引くと等温変化（"+tex("\\Delta U=0")+"）", A:"押す・引くと断熱変化（"+tex("Q=0")+" なので "+tex("\\Delta U="+WD)+"）", esc:"加熱しても、熱は恒温槽に逃げる"};
    var kn=this.pis==="hand"? (this.cont==="bath"? "T" : "A") : (this.cont==="bath"? "esc" : (this.pis==="lock"? "V" : "P"));
    var mh='いまの準備：<b>'+nm+'</b> → '+nx[kn]+(this.note? '<br>'+this.note : '')+
      (E? '<br>直近の操作：'+tex("\\Delta U")+' = <span class="num">'+sgn(E[2])+'</span> J、'+tex("Q")+' = <span class="num">'+sgn(E[0])+'</span> J、'+tex(WD)+' = <span class="num">'+sgn(E[1])+'</span> J（'+tex("\\Delta U=Q+"+WD)+'）' : '');
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; if(window.renderMathInElement) try{ renderMathInElement(this.msg); }catch(er){} } },
  /* mode … "ext"＝外力の仕事に注目（ΔU＝Q＋W_された）、"gas"＝気体の仕事に注目（Q＝ΔU＋W_した） */
  drawOne:function(cv, mode){
    /* 第23回：縦をつめた（前の 7〜8 割）。変化の矢印は前の 3 分の 1 */
    var topH=(mode==="ext"? 26 : 6)+352;
    var self=this, f=fitCanvas(cv, function(W){ return W<700? topH+230 : topH; }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<700, V=this.V, p=this.p, Tk=this.T(V,p), cu=this.cur, sh=cu||this.last, act=!!cu, a=sh? sh.a : [V,p];
    var top=[0,0,narrow? W : W*0.52,topH], br=narrow? [10,topH+6,W-10,H-10] : [W*0.56,30,W-14,H-16];
    if(mode==="ext") T(c, "＜外力の仕事に注目した場合＞", 14, 14, {size:13.5, bold:true, col:"#7b3fd4"});   /* 下の図の題は、たたむ見出しに書いてある */
    var pw=narrow? 84 : 100, hc=29, y0=topH-352, ox=top[0]+pw+(narrow? 30 : 40), h=52, Lmax=top[2]-ox-(narrow? 34 : 70), Lof=function(VV){ return Lmax*VV/6.2; };
    var pTop0=y0+20, cy0=pTop0+66, aT=pTop0+136, aB=aT+36, pTop1=aB+20, cy1=pTop1+66;
    /* 変化前（直近の操作の前の状態。手・ヒーターなどは描かない） */
    var L0=Lof(a[0]); this.g0={L:L0, h:h};
    drawCylinder(c, new CylFrame(ox, cy0, "right"), {L:L0, Lmax:Lmax, h:h, T:this.T(a[0],a[1]), gas:this.gas0, r:3.2, pt:12, rod:26, lock:(this.pis==="lock"), hand:false, cont:this.cont, bathT:this.T(a[0],a[1]), heater:true, heat:0, clk:this.clk, thermo:true, thLen:(narrow? 12 : 18), noInsLab:true, p0:false});
    cvPanel(c, top[0]+10, pTop0, pw, a[1], a[0], this.T(a[0],a[1]), {hc:hc, lab:"変化前", U:true});
    var ax=ox+Lmax*0.30; blockArrow(c, ax, aT, ax, aB, 12, "#9aa1ab");
    var kn=sh? sh.k : null; T(c, kn? (kn==="esc"? "加熱（熱は恒温槽へ逃げる）" : this.NM[kn]+(act? "（変化中）" : "")) : "② 操作のボタンを押そう", ax+24, (aT+aB)/2, {size:12, bold:true, col:kn && kn!=="esc"? KCOL[kn] : "#3a414c", halo:true});
    /* 変化後（いまの状態） */
    var L=Lof(V), F=new CylFrame(ox, cy1, "right"); this.g2={L:L, h:h};
    var heatOn=cu && (cu.k==="V"||cu.k==="P"||cu.k==="esc")? cu.d : 0;
    drawCylinder(c, F, {L:L, Lmax:Lmax, h:h, T:Tk, gas:(mode==="ext"? this.gas : this.gas2), r:3.2, pt:12, rod:26, hand:(this.pis==="hand"), lock:(this.pis==="lock"), cont:this.cont, noInsLab:true, bathT:Tk,
      heater:true, heat:heatOn, bathFlow:(cu && cu.k==="T")? cu.d : 0, bathEsc:(cu && cu.k==="esc")? cu.d : 0, clk:this.clk, thermo:true, thLen:(narrow? 12 : 18), p0:false});
    cvPanel(c, top[0]+10, pTop1, pw, p, V, Tk, {hc:hc, lab:"変化後", labCol:"#c0392b", U:true});
    if(this.pis!=="lock") pistonForce(c, F, L, 12, h, p, mode==="ext"? "ext" : "gas");
    /* ピストンを動かした方向（③-1 と同じく下に「動いた方向」） */
    if(sh && sh.k!=="esc"){ var dv=sh.b[0]-sh.a[0]; moveDir(c, ox+Lmax*0.10, cy1+h/2+24, dv); }   /* 第24回：ピストンの上の矢印はやめた（下の「動いた方向」だけ） */
    /* 右：直近の操作の棒 */
    var E=(sh && sh.k!=="esc")? this.en(sh, cu? cu.u : 1) : [0,0,0];
    if(mode==="ext") barsEq(c, br[0], br[1], br[2], br[3], [{v:E[2], b:"ΔU", col:COL.dU}, {v:E[0], b:"Q", col:COL.heat}, {v:E[1], b:"W", sub:"された", col:COL.work}], ["＝","＋"], 1800, "直近の操作の 熱力学第一法則\n（単原子分子の理想気体 1 mol）");
    else barsEq(c, br[0], br[1], br[2], br[3], [{v:E[0], b:"Q", col:COL.heat}, {v:E[2], b:"ΔU", col:COL.dU}, {v:-E[1], b:"W", sub:"した", col:COL.work}], ["＝","＋"], 1800, "直近の操作の 熱力学第一法則（気体がした仕事で）\n（単原子分子の理想気体 1 mol）");
    notebook(c,W,H);
  }
};
