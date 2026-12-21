/* =========================================================================
   モード③ 熱力学第一法則と p-V 図（3-1〜3-3）
   単位：p は ×10⁵ Pa、V は ×10⁻² m³ → pV は ×10³ J
   ========================================================================= */
/* 棒グラフ：Q ＋ W_された ＝ ΔU（物理基礎 ②-1 と同じ形）。vals …[Q, Wされた, ΔU]［J］、vmax …目盛りの最大 */
function barsQWU(c, x0, y0, x1, y1, vals, vmax, title, under){
  /* 第11回：under …式の各文字の真下にも値を書く（題は 2 行まで） */
  var tl=(title||"エネルギーの出入り〔J〕").split("\n"); tl.forEach(function(s2,i){ T(c, s2, (x0+x1)/2, y0+6+i*16, {size:i? 12 : 13, bold:true, align:"center"}); });
  y0+=(tl.length-1)*16;
  var base=(y0+y1)/2+8+(under? 14 : 0), sc=(y1-y0-34-(under? 28 : 0))/2/vmax, bw=(x1-x0)/5.4;
  c.save(); c.strokeStyle="#3a414c"; c.lineWidth=1.2; c.beginPath(); c.moveTo(x0,base); c.lineTo(x1,base); c.stroke(); c.restore();
  var L=[[vals[0],"Q",null,COL.heat],[vals[1],"W","された",COL.work],[vals[2],"ΔU",null,COL.dU]];
  L.forEach(function(v,i){ var x=x0+bw*(0.4+i*1.75), hgt=clamp(v[0],-vmax,vmax)*sc;
    c.save(); c.fillStyle=v[3]; c.globalAlpha=0.88; c.fillRect(x, base-Math.max(hgt,0), bw, Math.abs(hgt)); c.restore();
    SYM(c, v[1], v[2], x+bw/2, y0+26, {size:14, bold:true, col:v[3], align:"center"});
    if(under) T(c, sgn(v[0])+" J", x+bw/2, y0+46, {size:12, bold:true, col:v[3], align:"center", halo:true});
    T(c, (v[0]>=0.5? "+" : v[0]<=-0.5? "−" : "")+Math.abs(Math.round(v[0])), x+bw/2, (hgt>=0? base-hgt-9 : base-hgt+10), {size:11, bold:true, col:v[3], align:"center", halo:true}); });
  T(c, "＋", x0+bw*1.8, y0+26, {size:15, bold:true, align:"center"}); T(c, "＝", x0+bw*3.55, y0+26, {size:15, bold:true, align:"center"});
}
/* 符号つきの整数（マイナスは −） */
function sgn(v){ var r=Math.round(v); return (r>0? "+" : r<0? "−" : "")+Math.abs(r); }
/* 熱の出入りの表し方：Q＞0 はバーナー、Q＜0 は冷たい物体。断熱のときは何も置かない */
function heatUnder(c, x, yb, q, clk, running, wide){
  if(q>0){ burner(c, x, yb+44, running, clk, 0.72); if(running) heatFlow(c, x+(wide||28), yb+34, x+(wide||28), yb+4, 12, (clk*0.9)%1, {k:0.8}); }
  else if(q<0){ c.save(); c.fillStyle="#cfe4f6"; c.strokeStyle="#1f6fb2"; c.lineWidth=1.2; rrect(c, x-34, yb+12, 68, 15, 4); c.fill(); c.stroke(); c.restore();
    T(c,"冷たい物体", x, yb+38, {size:10.5, bold:true, col:"#1f6fb2", align:"center", halo:true});
    if(running) heatFlow(c, x+(wide||44), yb+2, x+(wide||44), yb+32, 12, (clk*0.9)%1, {k:0.8}); }
}

/* 第3回：変化の種類ごとの装置（③-1・③-2 で共通）。使わないボタンは暗くする */
/* 第14回：変化の色（p-V 図の線・「変化」のボタン）。仕事の面積（＋緑・−赤）や仕事の矢印（緑）と重ならない色にした */
var KCOL={V:"#7b3fd4", P:"#1f6fb2", T:"#0e8a8a", A:"#8d5524"}, KCOLNM={T:"青緑", A:"茶色"};
var KINDCFG = { V:{pis:"lock", cont:"ins", heat:true, move:false}, P:{pis:"free", cont:"ins", heat:true, move:false},
                T:{pis:"hand", cont:"bath", heat:false, move:true}, A:{pis:"hand", cont:"ins", heat:false, move:true} };
var KINDNAME={V:"定積変化", P:"定圧変化", T:"等温変化", A:"断熱変化"};
/* 第8回：② 操作で押せるボタンを、押されるまで光らせる（変化の種類を変えたら、押せるボタンをまた光らせる） */
function glowOps(sec){ var bs=[].slice.call(sec.querySelectorAll(".prepbox .hbtn, .prepbox .mbtn"));
  bs.forEach(function(b){ b.classList.toggle("pushme", !b.disabled); });
  if(!sec._glOps){ sec._glOps=1; bs.forEach(function(b){ b.addEventListener("click", function(){ bs.forEach(function(x){ x.classList.remove("pushme"); }); }); }); } }
function kindPrep(sec, kind){ var k=KINDCFG[kind], nm=KINDNAME[kind]; syncPrep(sec, k.pis, k.cont);
  prepLock(sec, {pis:[k.pis], cont:[k.cont], heat:k.heat, move:k.move}, {prep:nm+"の準備は決まっている。ほかの変化は「変化」のボタンで選ぼう。", heat:nm+"では、加熱・冷却は使わない（手でピストンを動かす）。", move:nm+"では、手でピストンを動かさない（加熱・冷却を使う）。"}); glowOps(sec); }
/* 操作のボタン：加熱・引く＝膨張（定積は加熱）、冷却・押す＝圧縮（定積は冷却）。押すとその向きでスタート */
function wireOps(sec, self){
  sec.querySelector(".ctrls .row1b").insertAdjacentHTML("afterend", H_prep(true,true));
  sec.querySelectorAll(".prepbox .hbtn").forEach(function(b){ b.addEventListener("click", function(){ self.ex=(b.dataset.h==="1")? "exp" : "cmp"; self.run.reset(); self.tb.sync(); self.run.toggle(); }); });
  sec.querySelectorAll(".prepbox .mbtn").forEach(function(b){ b.addEventListener("click", function(){ self.ex=(b.dataset.m==="1")? "exp" : "cmp"; self.run.reset(); self.tb.sync(); self.run.toggle(); }); });
}

/* 第5回：③-1・③-2 で共通の p-V 図の範囲（同じ点 A から、起こりうる変化がすべて入る） */
var PV3={V:[0,6], p:[0,3.5], VA:2.5, pA:1.0};
/* 注目対象のボタン（図の左上）：気体の仕事／外力の仕事 */
/* 第10回：ピストンが動いた向きを、図の下に「動いた方向 →」で示す（右向きのシリンダー。dv＞0 で右＝膨張） */
function moveDir(c, x, y, dv, col){ col=col||"#3a414c";
  if(Math.abs(dv)<1e-9){ T(c, "ピストンは動かない（体積一定）", x, y, {size:11.5, bold:true, col:col, halo:true}); return; }
  var w=T(c, "動いた方向", x, y, {size:11.5, bold:true, col:col, halo:true}), ax=x+w+10;
  if(dv>0) blockArrow(c, ax, y, ax+46, y, 8, "#e07b18"); else blockArrow(c, ax+46, y, ax, y, 8, "#e07b18");
  T(c, dv>0? "（膨張）" : "（圧縮）", ax+54, y, {size:11, bold:true, col:"#9c4e06", halo:true}); }
/* 第11回：③-2・③-3 共通。p-V 図の下の T-V 図（初めはたたんでおき、ボタンで開く）。
   ボタンは図の上に重ねた HTML。開いているかは self.tvOpen */
function tvButton(sec, self, x, y){ var w=self.cv.parentElement, b=w.querySelector(":scope > .tvbtn");
  if(!b){ b=document.createElement("button"); b.type="button"; b.className="b tvbtn"; w.appendChild(b); if(getComputedStyle(w).position==="static") w.style.position="relative";
    b.addEventListener("click", function(){ self.tvOpen=!self.tvOpen; self.draw(); }); }
  b.textContent=self.tvOpen? "▼ T-V 図（クリックで閉じる）" : "▶ T-V 図（クリックで開く）"; b.style.left=Math.round(x)+"px"; b.style.top=Math.round(y)+"px"; }
/* T-V 図の枠と 300・600・900 K の横線。戻り値は plotFrame の P */
function tvFrame(c, x0, y0, x1, y1){
  var P=plotFrame(c, x0, y0, x1, y1, PV3.V, [0,1200], {xl:"V〔×10⁻² m³〕", yl:"T〔K〕", xstep:1, ystep:300});
  [300,600,900].forEach(function(Tk){ c.save(); c.setLineDash([3,4]); c.strokeStyle="rgba(90,99,110,.45)"; c.beginPath(); c.moveTo(P.X(0),P.Y(Tk)); c.lineTo(P.X(6),P.Y(Tk)); c.stroke(); c.restore();
    T(c, Tk+" K", P.X(5.95), P.Y(Tk)-6, {size:10, bold:true, col:"#69717d", align:"right", halo:true}); });
  return P; }
/* 第30回：③-3 のアドレスの QR コード（ビルド前に Python の qrcode で作った模様。外部のライブラリは使わない） */
var QR33=["1111111001001001111001011100001111111","1000001000001100001011100011101000001","1011101011001111001101011010101011101","1011101011110101110000100110001011101","1011101010000100010110010100001011101","1000001010001111110000100011101000001","1111111010101010101010101010101111111","0000000010001001011001001010000000000","1011111001110100100010110111001111100","0000110010010111011100010000100000110","0110001011101111101011000101101110111","1010110100001101000011011011101110001","0011101011011111010110101110111110111","1100000010001010100110110000100100000","0011011101010101101011000011110111001","0011100111011000000111010000010110011","0111101011100111001100101111011010111","0101010011000001100101110110110100010","0101101100010110011011100001000101011","0011100011010000100101101000001110001","1011111101111000110000111111011011100","1100010010110000111101010100110001000","0110001010110001110011101001111111011","1101110111101011111111010011001110001","1110111011111000100110111110111010111","1111100010101101011101010100100101100","1001111110101011101010000001100011011","1010100011100101000101000011111000001","1011111001010111010000011111111111110","0000000011010000001110011101100011010","1111111000110111101011100110101010111","1000001010001000000001101000100011011","1011101011100111001100101111111110100","1011101011001101100100010000111010001","1011101011101100011000100101010000011","1000001000100110100011001001100010001","1111111010010100110100101110001010111"];
function drawQR(c, rows, x, y, size){ var n=rows.length, q=4, s=size/(n+2*q); c.save(); c.fillStyle="#fff"; c.fillRect(x, y, size, size); c.fillStyle="#000";
  rows.forEach(function(r,i){ for(var j=0;j<n;j++) if(r.charAt(j)==="1") c.fillRect(x+(j+q)*s, y+(i+q)*s, s+0.4, s+0.4); }); c.restore(); }
/* 第12回：canvas のページを JPEG にして、PDF を作って保存する（外部のライブラリは使わない） */
function makePDF(pages, name, links){ var enc=new TextEncoder(), parts=[], off=0, offs=[], W=595.28, H=841.89; links=links||[];   /* links：[{page, x, y, w, h（ページの px）, url}] */
  var add=function(x){ var b=(typeof x==="string")? enc.encode(x) : x; parts.push(b); off+=b.length; };
  var obj=function(n, body){ offs[n]=off; add(n+" 0 obj\n"); body(); add("\nendobj\n"); };
  add("%PDF-1.4\n%\xE2\xE3\n"); var n=pages.length, kids=[]; for(var i=0;i<n;i++) kids.push((3+i*3)+" 0 R");
  obj(1, function(){ add("<< /Type /Catalog /Pages 2 0 R >>"); });
  obj(2, function(){ add("<< /Type /Pages /Count "+n+" /Kids ["+kids.join(" ")+"] >>"); });
  var an0=3+pages.length*3;
  pages.forEach(function(cv,i){ var pn=3+i*3, im=pn+1, ct=pn+2, myL=[], url=cv.toDataURL("image/jpeg", 0.9), bin=atob(url.split(",")[1]), u8=new Uint8Array(bin.length); for(var k=0;k<bin.length;k++) u8[k]=bin.charCodeAt(k);
    links.forEach(function(L,li){ if(L.page===i) myL.push((an0+li)+" 0 R"); });
    obj(pn, function(){ add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+H+"] /Resources << /XObject << /Im"+i+" "+im+" 0 R >> >> /Contents "+ct+" 0 R"+(myL.length? " /Annots ["+myL.join(" ")+"]" : "")+" >>"); });
    obj(im, function(){ add("<< /Type /XObject /Subtype /Image /Width "+cv.width+" /Height "+cv.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+u8.length+" >>\nstream\n"); add(u8); add("\nendstream"); });
    var cs="q "+W+" 0 0 "+H+" 0 0 cm /Im"+i+" Do Q"; obj(ct, function(){ add("<< /Length "+cs.length+" >>\nstream\n"+cs+"\nendstream"); }); });
  links.forEach(function(L,li){ var sx=W/pages[L.page].width, sy=H/pages[L.page].height, r=[L.x*sx, H-(L.y+L.h)*sy, (L.x+L.w)*sx, H-L.y*sy].map(function(v){ return v.toFixed(2); });
    obj(an0+li, function(){ add("<< /Type /Annot /Subtype /Link /Rect ["+r.join(" ")+"] /Border [0 0 0] /A << /S /URI /URI ("+L.url+") >> >>"); }); });
  var xo=off, cnt=3+n*3+links.length; add("xref\n0 "+cnt+"\n0000000000 65535 f \n"); for(var j=1;j<cnt;j++) add(String(offs[j]).padStart(10,"0")+" 00000 n \n");
  add("trailer\n<< /Size "+cnt+" /Root 1 0 R >>\nstartxref\n"+xo+"\n%%EOF");
  var blob=new Blob(parts, {type:"application/pdf"}), a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 4000); return blob; }
function H_focus(){ return '<div class="focus31"><span>注目</span><button type="button" class="b fbtn on" data-f="gas">気体の仕事</button><button type="button" class="b fbtn" data-f="ext">外力の仕事</button></div>'; }
function wireFocus(sec, self){ var w=sec.querySelector(".cvwrap"); w.insertAdjacentHTML("beforeend", H_focus());
  w.querySelectorAll(".fbtn").forEach(function(b){ b.addEventListener("click", function(){ self.focus=b.dataset.f; w.querySelectorAll(".fbtn").forEach(function(x){ x.classList.toggle("on", x===b); }); self.draw(); }); }); }
/* 第16回：③-2・③-3 の左上「表示 気体の仕事」（はじめ ON。OFF にすると白くなり、小さく「気体の仕事 表示なし」） */
var OYW=48;   /* そのぶん図を下げる */
function wireShowW(sec, self){ var w=self.cv.parentElement; if(getComputedStyle(w).position==="static") w.style.position="relative";
  w.insertAdjacentHTML("beforeend", '<div class="focus31 shw"><span>表示</span><button type="button" class="b fbtn swbtn on" aria-pressed="true">気体の仕事</button></div>');
  var b=w.querySelector(".swbtn"); self.showW=true;
  b.addEventListener("click", function(){ self.showW=!self.showW; b.classList.toggle("on", self.showW); b.setAttribute("aria-pressed", self.showW); b.innerHTML=self.showW? "気体の仕事" : "気体の仕事<br>表示なし"; self.draw(); }); }
/* p-V 図に、変化の道すじの下の面積（気体がした仕事）をぬり、「W_した ＝ 面積 ＞ 0」などと書く。pf(u)→[V,p]、u は 0〜uE */
function workFill(c, P, pf, uE, pmax){ var a=pf(0), b=pf(uE); if(Math.abs(b[0]-a[0])<1e-3) return; var pos=b[0]>a[0];
  c.save(); c.beginPath(); c.moveTo(P.X(a[0]),P.Y(0)); for(var i=0;i<=40;i++){ var q=pf(uE*i/40); c.lineTo(P.X(q[0]),P.Y(Math.min(q[1],pmax))); } c.lineTo(P.X(b[0]),P.Y(0)); c.closePath();
  c.fillStyle=pos? "rgba(92,196,122,.30)" : "rgba(231,76,60,.22)"; c.fill(); c.clip();
  var X0=P.X(Math.min(a[0],b[0])), X1=P.X(Math.max(a[0],b[0])), Yt=P.Y(pmax), Yb=P.Y(0), hg=Yb-Yt; c.strokeStyle=pos? "rgba(28,143,74,.5)" : "rgba(192,57,43,.42)"; c.lineWidth=1;
  for(var kx=X0-hg; kx<X1+9; kx+=9){ c.beginPath(); c.moveTo(kx,Yb); c.lineTo(kx+hg,Yt); c.stroke(); } c.restore();
  /* 第17回：文字を小さくし、幅が 24px を超えたらすぐ出す（せまいときは 2 行） */
  var wd=Math.abs(P.X(b[0])-P.X(a[0])); if(wd>24){ var m=pf(uE*0.5), cxm=(P.X(a[0])+P.X(b[0]))/2, my=(P.Y(0)+P.Y(Math.min(m[1],pmax)))/2+4, lc=pos? "#1c6b3a" : "#a03028", oo={size:10.5, bold:true, col:lc, halo:true}, rest=pos? " ＝ 面積 ＞ 0" : " ＝ −面積 ＜ 0";
    c.save(); c.globalAlpha=0; var w1=symW(c, "した", 0, -99, oo), w2=T(c, rest, 0, -99, oo); c.restore();
    if(wd>w1+w2+6){ var mx=cxm-(w1+w2)/2; mx+=symW(c, "した", mx, my, oo); T(c, rest, mx, my, oo); }
    else { symW(c, "した", cxm-w1/2, my-7, oo); T(c, rest.trim(), cxm, my+8, {size:10.5, bold:true, col:lc, halo:true, align:"center"}); } } }
/* ピストンにはたらく力：気体の力 pS（内側の面から外向き）、外力（外側の面から内向き。ゆっくり動かすので大きさは pS） */
/* 第15回：③-1 で「気体の仕事」に注目しているときは、①-2 と同じく中の気体を緑で囲んで光らせる */
function gasGlow(c, F, L, h){ var pul=0.5+0.5*Math.sin(performance.now()/380), q=[F.to(1,-h/2+1),F.to(L-1,-h/2+1),F.to(L-1,h/2-1),F.to(1,h/2-1)];
  c.save(); c.beginPath(); q.forEach(function(p2,i){ if(i) c.lineTo(p2[0],p2[1]); else c.moveTo(p2[0],p2[1]); }); c.closePath();
  c.fillStyle="rgba(28,143,74,"+(0.06+0.08*pul)+")"; c.fill(); c.shadowColor="rgba(28,143,74,.9)"; c.shadowBlur=10+8*pul; c.strokeStyle="rgba(28,143,74,"+(0.5+0.4*pul)+")"; c.lineWidth=2.5; c.stroke(); c.restore(); }
function pistonForce(c, F, L, pt, h, p, focus){
  var k=34, len=Math.max(14, p*k);
  if(false){ var pul=0.5+0.5*Math.sin(performance.now()/380), q=[F.to(1,-h/2+1),F.to(L-1,-h/2+1),F.to(L-1,h/2-1),F.to(1,h/2-1)];
    c.save(); c.beginPath(); q.forEach(function(p2,i){ if(i) c.lineTo(p2[0],p2[1]); else c.moveTo(p2[0],p2[1]); }); c.closePath();
    c.fillStyle="rgba(28,143,74,"+(0.06+0.08*pul)+")"; c.fill(); c.shadowColor="rgba(28,143,74,.9)"; c.shadowBlur=10+8*pul; c.strokeStyle="rgba(28,143,74,"+(0.5+0.4*pul)+")"; c.lineWidth=2.5; c.stroke(); c.restore(); }
  if(focus==="gas"){ var a=F.to(L, -h*0.22), e=F.to(L+len, -h*0.22); fArrow(c, a[0], a[1], e[0], e[1], COLG.gasF, 3.2, 11); SYM(c,"pS",null,e[0]+6,e[1]-10,{size:14,bold:true,col:COLG.gasF,halo:true}); T(c,"気体が押す力",e[0]+6,e[1]+8,{size:10.5,bold:true,col:COLG.gasF,halo:true}); }
  else { var a2=F.to(L+pt, h*0.22), e2=F.to(L+pt+len, h*0.22); fArrow(c, a2[0], a2[1], a2[0]-(e2[0]-a2[0]), a2[1]-(e2[1]-a2[1]), "#7b3fd4", 3.2, 11);
    T(c,"外力（大きさ pS）",a2[0]+10,a2[1]+16,{size:10.5,bold:true,col:"#7b3fd4",halo:true}); }
}

/* 第26回：ピストンのドラッグ（①-5 と同じ）。o.hit(x,y)→bool、o.start(x,y)→bool、o.move(x,y)、o.end()。座標は canvas の中（CSS px） */
function pistonDrag(cv, o){ var drag=false, pos=function(ev){ var r=cv.getBoundingClientRect(), e=ev.touches? ev.touches[0] : (ev.changedTouches? ev.changedTouches[0] : ev); return [e.clientX-r.left, e.clientY-r.top]; };
  var down=function(ev){ var q=pos(ev); if(!o.hit(q[0],q[1])) return; if(o.start(q[0],q[1])===false) return; drag=true; ev.preventDefault(); };
  var move=function(ev){ var q=pos(ev); if(!drag){ if(!ev.touches) cv.style.cursor=o.hit(q[0],q[1])? o.cursor||"grab" : ""; return; } ev.preventDefault(); o.move(q[0],q[1]); };
  var up=function(){ if(drag){ drag=false; o.end(); } };
  cv.addEventListener("mousedown", down); window.addEventListener("mousemove", function(ev){ if(drag || ev.target===cv) move(ev); }); window.addEventListener("mouseup", up);
  cv.addEventListener("touchstart", down, {passive:false}); window.addEventListener("touchmove", function(ev){ if(drag) move(ev); }, {passive:false}); window.addEventListener("touchend", up); }
/* 第33回：③ 章で操作（加熱・冷却・押す・引く・おもり）をした直後に、画面の上が「変化」の行（定積・定圧…）、
   画面の下が変化後（現在）のシリンダーの左のパネルの下になるようにスクロールする。入りきらなければ下を優先する。sim._pb＝canvas の中のパネルの下 */
function opScroll(sec, sim){ var row=sec.querySelector(".row1b") || sec.querySelector(".ctrls"), cv=sim.cv; if(!row || !cv) return;
  var tabs=document.getElementById("tabs"), th=tabs? tabs.getBoundingClientRect().height : 0, vh=window.innerHeight;
  var top=row.getBoundingClientRect().top-6, cr=cv.getBoundingClientRect(), bot=cr.top+(sim._pb? sim._pb : cr.height)+10;
  var dy=(bot-top<=vh-th)? top-th : bot-vh;   /* 入るなら「変化」の行をタブ列のすぐ下に。入らなければパネルの下を画面の下に */
  if(Math.abs(dy)>4) window.scrollTo({top:window.scrollY+dy, behavior:"smooth"}); }
/* 第33回：横長の画面（幅 700 以上）では、「変化」の行から変化後のパネルの下までが画面に入るように、図の高さの上限を画面の高さから決める。
   画面の高さは、幅が変わったときと向きが変わったときだけ取り直す（スマホでアドレスバーが出入りするたびに図の大きさが変わらないように） */
var M3VH={w:0,h:0}; function m3vh(){ if(M3VH.w!==window.innerWidth){ M3VH.w=window.innerWidth; M3VH.h=window.innerHeight; } return M3VH.h; }
function m3Cap(sim, full){ if(!sim._pr || !sim.sec) return full; var row=sim.sec.querySelector(".row1b") || sim.sec.querySelector(".ctrls"); if(!row || !sim.cv) return full;
  var tabs=document.getElementById("tabs"), th=tabs? tabs.getBoundingClientRect().height : 58, gap=sim.cv.getBoundingClientRect().top-row.getBoundingClientRect().top;
  var cap=(m3vh()-th-gap-16)/sim._pr; return Math.round(Math.max(full*0.82, Math.min(full, cap))); }   /* 小さくするのは 82 % まで */
function wireOpScroll(sec, sim){ sec.querySelectorAll(".prepbox .hbtn, .prepbox .mbtn, .prepbox .wbtn").forEach(function(b){ b.addEventListener("click", function(){ setTimeout(function(){ opScroll(sec, sim); }, 40); }); }); }
/* 等温（T）・断熱（A）で、a＝[V,p] から体積 V に動かしたときの圧力と、グラフの範囲に収まる体積の範囲 */
function handP(k, a, V, g){ return k==="T"? a[0]*a[1]/V : a[1]*Math.pow(a[0]/V, g); }
function handVrange(k, a, g, Vlo, Vhi, plo, phi){ var f=function(pp){ return k==="T"? a[0]*a[1]/pp : a[0]*Math.pow(a[1]/pp, 1/g); };
  return [Math.max(Vlo, f(phi)), Math.min(Vhi, f(plo))]; }

/* ---------------- ③-1 気体がする仕事と p-V 図 ----------------
   1 mol の単原子分子。同じ点 A（p＝1.0、V＝2.5）から始め、ボタンを押すたびに、いまの状態から続けて変化させる。
   定積：加熱・冷却で温度を ±60 K、定圧：加熱・冷却で ±60 K、等温・断熱：引く・押すで体積を ±0.5。
   注目対象（図の左上）：「気体の仕事」なら気体の力と W_した、「外力の仕事」なら外力と W_された */
/* 第40〜42回：③-1・③-2・③-3 の「操作」を、準備の箱から出して図の中（ピストンのすぐ上）に置くパネルにする。
   ・「① 準備」→「準備」。パネルには .prepbox を付けたままにして、ボタンを暗くする仕組み（prepLock・sync）と操作後のスクロールをそのまま使う。
   ・行は「操作」「手の動き」「おもり」の名前（.pl2）ごとに分ける。「⚠ 現在この変化はできません…」（.pnote）と「1 サイクル完了…」（.renote）は、
     前と同じ位置（準備の右）に残す（.pgrp.pmsg）。
   ・hideDis：押せないボタンは初めから出さない（③-3）。ボタンが 1 つも出ない行はかくし、全部かくれたらパネルもかくす */
function makeOpPanel(sec, sim, id, hideDis){ var ctr=sec.querySelector(".ctrls"), pb=ctr.querySelector(".prepbox"), gs=pb.querySelectorAll(".pgrp"), ph=gs[0].querySelector(".ph"); if(ph) ph.textContent="準備";
  var og=gs[1]; if(!og) return null; var msg=document.createElement("div"); msg.className="pgrp pmsg"; pb.appendChild(msg);
  og.querySelectorAll(".renote, .pnote").forEach(function(n){ if(!(hideDis && n.classList.contains("pnote"))) msg.appendChild(n); });   /* 第43回：③-3 の ⚠ の文は「操作」のパネルの中に出す */
  var op=document.createElement("div"); op.className="prepbox opp op"+id+(hideDis? " hidedis" : ""); op.appendChild(og);
  var oh=og.querySelector(".ph"); if(oh) oh.textContent="操作";
  var rows=[], cur=null; [].slice.call(og.childNodes).forEach(function(n){ if(n.classList && n.classList.contains("segbr")){ n.remove(); return; }
    if(!cur || (n.classList && n.classList.contains("pl2"))){ cur=document.createElement("div"); cur.className="oprow"; rows.push(cur); } cur.appendChild(n); });
  var pn=null; if(hideDis) rows.forEach(function(r){ var q=r.querySelector(".pnote"); if(q){ pn=q; q.remove(); } });   /* 行はまだ og の外にあるので、行の中から探す */
  if(hideDis){ var hd=document.createElement("div"); hd.className="ophd"; if(oh) hd.appendChild(oh); var box=document.createElement("div"); box.className="oprows"; rows.forEach(function(r){ box.appendChild(r); }); if(pn) box.appendChild(pn); og.appendChild(hd); og.appendChild(box); }
  else rows.forEach(function(r){ og.appendChild(r); });
  /* 第44回：行の中を「名前（幅をそろえる）」と「ボタンの列（.opbtns）」に分け、ボタンは .opbb にまとめる。
     折り返しても、加熱・冷却や押す・引くの左端がそろう */
  rows.forEach(function(r){ var kids=[].slice.call(r.childNodes), lab=null;
    if(kids[0] && kids[0].classList && (kids[0].classList.contains("ph") || kids[0].classList.contains("pl2"))) lab=kids.shift();
    else { lab=document.createElement("span"); lab.className="pl2 oplsp"; lab.setAttribute("aria-hidden","true"); }
    var bx=document.createElement("div"); bx.className="opbtns"; var bb=null;
    kids.forEach(function(n){ if(n.nodeType===3 && !n.textContent.trim()){ n.remove(); return; }
      if(n.matches && n.matches("button.b")){ if(!bb){ bb=document.createElement("div"); bb.className="opbb"; bx.appendChild(bb); } bb.appendChild(n); }
      else { bb=null; bx.appendChild(n); } });
    r.insertBefore(lab, r.firstChild); r.appendChild(bx); });
  if(!msg.childNodes.length) msg.remove();
  sim.cv.parentElement.appendChild(op);
  if(hideDis){ var upd=function(){ var any=false; op.querySelectorAll(".oprow").forEach(function(r){ var on=[].some.call(r.querySelectorAll("button.b"), function(b){ return !b.disabled; }); if(r.hidden!==!on) r.hidden=!on; if(on) any=true; });
      var p2=op.querySelector(".pnote"); if(p2 && !p2.hidden) any=true; if(op.hidden!==!any) op.hidden=!any; };   /* 同じ値を入れ直すと hidden の変化として見張りにかかり、止まらなくなる。変わるときだけ入れる */
    new MutationObserver(upd).observe(op, {subtree:true, attributes:true, attributeFilter:["disabled","class","hidden"]}); upd(); }
  return op; }
/* パネルを置く：x・y は canvas の CSS px（canvas の左上から）。y はパネルの上端、yBot を渡すと下端をそこにそろえる。高さは sim._oph に覚える（大きいほうを残す。幅が変わったら測り直す） */
function placeOpPanel(sim, x, maxw, y, yBot){ var op=sim.op3, cv=sim.cv; if(!op) return 0; if(sim._opW!==cv.width){ sim._opW=cv.width; sim._ophMax=0; }
  var L=cv.offsetLeft+x, tb=cv.parentElement.querySelector(":scope > .tvbtn");
  if(tb && tb.offsetWidth){ var T0=cv.offsetTop+(yBot!=null? yBot-(op.offsetHeight||0) : y);   /* 第43回：「T-V 図」のボタンと横に重なるときは、パネルの幅をボタンの手前までにする */
    if(tb.offsetTop<T0+(op.offsetHeight||0)+6 && tb.offsetTop+tb.offsetHeight>T0-6 && tb.offsetLeft>L){ var av=tb.offsetLeft-L-10;
      if(yBot==null){ op.style.maxWidth=maxw+"px"; var nw=op.offsetWidth; if(nw>av){ y=tb.offsetTop+tb.offsetHeight+6-cv.offsetTop; op.style.maxWidth="none"; maxw=Math.max(maxw, op.offsetWidth); } else maxw=Math.min(maxw, av); }   /* 第46回：入りきらないときは、ボタンの下にずらす（③-3） */
      else maxw=Math.min(maxw, av); } }
  op.style.left=L+"px"; op.style.maxWidth=maxw+"px"; op.classList.toggle("tight", maxw<330 && !op.classList.contains("hidedis"));   /* 第44回：幅がせまいときはボタンを少し小さく */
  var oh=op.hidden? 0 : op.offsetHeight; if(oh>(sim._ophMax||0)) sim._ophMax=oh;
  op.style.top=(cv.offsetTop+(yBot!=null? yBot-oh : y))+"px"; return oh; }
var S31 = {
  SD:1.6, g:5/3, NM:{V:"定積変化", P:"定圧変化", T:"等温変化", A:"断熱変化"}, CC:KCOL,
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.path="P"; this.focus="gas"; this.gas=new Gas(28, 31); this.clk=0; this.run={state:"idle"};
    this.reset0();
    var ctr=sec.querySelector(".ctrls"); ctr.querySelector(".row1b").insertAdjacentHTML("afterend", H_prep(true,true)); ctr.querySelector(".prepbox").classList.add("one");
    this.op3=makeOpPanel(sec, this, "31", false); this.op31=this.op3;   /* 第40回：「操作」はピストンのすぐ上のパネルに（makeOpPanel） */
    sec.querySelectorAll(".prepbox .hbtn").forEach(function(b){ b.addEventListener("click", function(){ self.go(parseFloat(b.dataset.h)); }); });
    sec.querySelectorAll(".prepbox .mbtn").forEach(function(b){ b.addEventListener("click", function(){ self.go(parseFloat(b.dataset.m)); }); });
    this.s1=wireSeg(sec,"path",function(v){ self.path=v; kindPrep(sec, v); self.draw(); });
    kindPrep(sec, this.path);
    var rs=sec.querySelector(".rsrow"); if(rs){ ctr.querySelector(".row1b").appendChild(rs.querySelector(".resetall")); rs.remove(); }
    sec.querySelector(".resetall").addEventListener("click", function(){ self.path="P"; self.s1.set("P"); kindPrep(sec,"P"); self.reset0(); self.draw(); });
    wireFocus(sec, this);
    /* 第26回：等温・断熱（手で動かす）のときは、ピストンをドラッグして動かせる */
    pistonDrag(this.cv, {cursor:"ew-resize",
      hit:function(x,y){ var g=self.geo; if(!g || !(self.path==="T" || self.path==="A") || (self.cur && !self.cur.drag)) return false; return Math.abs(y-g.cy)<g.h/2+24 && x>g.ox+g.L-16 && x<g.ox+g.L+14+36+44; },
      start:function(x){ self.dx=x-(self.geo.ox+self.geo.L); var k=self.path; self.cur={k:k, d:0, a:[self.V,self.p], b:[self.V,self.p], u:1, drag:true}; self.note=""; self.run.state="run"; },
      move:function(x){ var g=self.geo, cu=self.cur; if(!cu || !cu.drag) return; var V=(x-self.dx-g.ox)/g.Lmax*6.2, r=handVrange(cu.k, cu.a, self.g, 0.5, 5.8, 0.15, 3.4); V=clamp(V, r[0], r[1]);
        cu.b=[V, handP(cu.k, cu.a, V, self.g)]; cu.d=Math.sign(V-cu.a[0]); self.V=cu.b[0]; self.p=cu.b[1]; },
      end:function(){ var cu=self.cur; if(!cu || !cu.drag) return; cu.drag=false; if(Math.abs(cu.b[0]-cu.a[0])>1e-3){ self.segs.push(cu); self.last=cu; } self.cur=null; self.run.state="idle"; } });
    wireOpScroll(sec, this);   /* 第33回：操作の直後に「変化」の行〜変化後のパネルが見えるようにスクロール */
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ self.clk+=dt; self.tick(dt); self.draw(); });
    this.draw();
  },
  reset0:function(){ this.V=PV3.VA; this.p=PV3.pA; this.segs=[]; this.cur=null; this.note=""; },
  /* 第40回：「操作」のパネルを、シリンダーの上（広い画面は温度計の右、せまい画面は「注目」ボタンの下に全幅）に置く。座標は canvas の CSS px */
  placeOp:function(narrow, W, ox, cy, h, aw){ if(!this.op3) return;   /* 広い画面は温度計の右、せまい画面は「注目」ボタンの下に全幅。恒温槽のふち・「↔ ドラッグ」の文字とすき間をあける */
    var oh=narrow? placeOpPanel(this, 8, W-16, 62) : placeOpPanel(this, ox+58, Math.max(200, aw-ox-62), 0, cy-h/2-34);
    if(oh && Math.abs(oh-(this._oph||86))>1) this._oph=oh; },
  T:function(V,p){ return p*V*1e3/NR3; },
  /* 1 回の変化の終わりの状態 */
  target:function(k, d){ var V=this.V, p=this.p, T=this.T(V,p);
    if(k==="V") return [V, p*(T+60*d)/T];
    if(k==="P") return [V*(T+60*d)/T, p];
    var V2=V+0.5*d; if(k==="T") return [V2, p*V/V2]; return [V2, p*Math.pow(V/V2, this.g)]; },
  /* 途中の状態（u＝0〜1） */
  at:function(sg, u){ var a=sg.a, b=sg.b, k=sg.k;
    if(k==="V") return [a[0], a[1]+(b[1]-a[1])*u];
    var V=a[0]+(b[0]-a[0])*u; if(k==="P") return [V, a[1]]; if(k==="T") return [V, a[0]*a[1]/V]; return [V, a[1]*Math.pow(a[0]/V, this.g)]; },
  Wst:function(sg, u){ var q=this.at(sg,u), a=sg.a, k=sg.k;   /* 気体がした仕事［J］ */
    if(k==="V") return 0; if(k==="P") return a[1]*(q[0]-a[0])*1e3; if(k==="T") return a[0]*a[1]*Math.log(q[0]/a[0])*1e3; return (a[0]*a[1]-q[0]*q[1])/(this.g-1)*1e3; },
  /* 第11回：1 回分を動かすとグラフの範囲（V 0.5〜5.8、p 0.15〜3.4）を超えるときは、ことわらずに範囲の端まで動かす。
     すでに端にいて動けないときだけ、どちら向きに動かせないかを伝える */
  go:function(d){ if(this.cur) return; var k=this.path, b=this.target(k,d), a=[this.V,this.p], self=this;
    var ok=function(q){ return q[0]>=0.5-1e-9 && q[0]<=5.8+1e-9 && q[1]>=0.15-1e-9 && q[1]<=3.4+1e-9; };
    if(!ok(b)){ var tmp={k:k, d:d, a:a, b:b}, lo=0, hi=1; for(var i=0;i<30;i++){ var m=(lo+hi)/2; if(ok(self.at(tmp,m))) lo=m; else hi=m; }
      if(lo<0.02){ var why=(k==="V")? (d>0? "圧力がグラフの上の端（3.4）" : "圧力がグラフの下の端") : (d>0? "体積がグラフの右の端" : (b[1]>3.4? "圧力がグラフの上の端（3.4）" : "体積がグラフの左の端（0.5）"));
        toast(this.sec, why+"に来たので、これ以上は"+(k==="V"? (d>0? "加熱" : "冷却") : (d>0? "膨張" : "圧縮"))+"できない。反対向きに動かすか、「すべて最初の設定に戻す」で点 A に戻ろう。"); this.note=""; this.draw(); return; }
      b=self.at(tmp,lo); }
    this.cur={k:k, d:d, a:a, b:b, u:0}; this.note=""; this.run.state="run"; },
  tick:function(dt){ var cu=this.cur; if(cu && !cu.drag){ cu.u=Math.min(1, cu.u+dt/this.SD); var q=this.at(cu, cu.u); this.V=q[0]; this.p=q[1];
      if(cu.u>=1){ this.segs.push(cu); this.last=cu; this.cur=null; this.run.state="idle"; } }
    if(this.g2) this.gas.step(dt, this.g2.L, this.g2.h, 55*Math.sqrt(this.T(this.V,this.p)/300), 4); },
  draw:function(){
    /* 第40回：「操作」のパネル（.op31）の高さ oph の分だけ、シリンダーを下げる（せまい画面は図も高くする：exn） */
    var oph=this._oph||86, exn=Math.max(0, Math.round(62+oph+72-128));
    var self=this, f=fitCanvas(this.cv, function(W){ return W<620? clamp(W*1.15+64, 514, 604)+exn : clamp(W*0.40, 340, 420); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<620, aw=narrow? W : W*0.46, ah=narrow? (H-exn)*0.46+exn : H, V=this.V, p=this.p, Tk=this.T(V,p), k=this.path, cfg=KINDCFG[k], cu=this.cur, sh=cu||this.last;
    var ox=46, h=narrow? 74 : 92, Lmax=aw-ox-110, L=Lmax*V/6.2, cy=narrow? 128+exn+h/2 : Math.max(ah*0.52, 62+oph+40+h/2);   /* 幅がせまいときは「注目」ボタンと「操作」の下から描く */
    this.placeOp(narrow, W, ox, cy, h, aw);
    this.g2={L:L, h:h}; this.geo={ox:ox, cy:cy, h:h, L:L, Lmax:Lmax}; this._pb=cy+h/2+44;   /* 第33回：シリンダーと「断熱材」「定圧変化」の文字の下 */
    var F=new CylFrame(ox, cy, "right"), act=!!cu && !cu.drag, kk=cu? cu.k : k, cf=KINDCFG[kk];
    drawCylinder(c, F, {L:L, Lmax:Lmax, h:h, T:Tk, gas:this.gas, r:4, pt:14, rod:36, hand:(cf.pis==="hand"), lock:(cf.pis==="lock"), cont:cf.cont, noInsLab:true, bathT:Tk,
      heater:true, heat:(act && cf.heat? cu.d : 0), bathFlow:(cu && kk==="T"? cu.d : 0), clk:this.clk, thermo:true, thLen:36});
    if(cf.cont==="ins") T(c, "断熱材", ox-14, cy+h/2+30, {size:11, bold:true, col:"#7a5230"});
    if(cf.pis==="hand") T(c, "↔ ドラッグ", ox+L+14+30, cy-h/2-14, {size:11.5, bold:true, col:"#9c4e06", halo:true});   /* 第26回 */
    if(sh && sh.a) moveDir(c, ox+Lmax*0.12, cy+h/2+32, sh.b[0]-sh.a[0]);
    T(c, this.NM[kk], ox+Lmax*0.45, cy+h/2+(sh && sh.a? 54 : 30), {size:13, bold:true, align:"center", col:this.CC[kk]});
    if(this.focus==="gas") gasGlow(c, F, L, h);
    if(kk!=="V") pistonForce(c, F, L, 14, h, p, this.focus);
    /* p-V 図 */
    var gx0=narrow? 54 : aw+52, gy0=H-40, gx1=W-14, gy1=narrow? ah+44 : 44;
    graphTitle(c, this.focus==="gas"? "p-V 図（色の面積＝気体がした仕事の大きさ）" : "p-V 図（色の面積＝外力がした仕事の大きさ）", gx0-34, gy1-24);
    var P=plotFrame(c, gx0, gy0, gx1, gy1, PV3.V, PV3.p, {xl:"V〔×10⁻² m³〕", yl:"p〔×10⁵ Pa〕", xstep:1, ystep:0.5});
    /* 点 A を通る等温線（参考） */
    curve(c, P, function(v){ return PV3.VA*PV3.pA/v; }, 0.75, 5.9, "#d5cfc3", 1.2, [4,4]);
    /* いま（または最後）の変化の面積 */
    if(sh && sh.k!=="V"){ var a0=Math.min(sh.a[0], (cu? V : sh.b[0])), b0=Math.max(sh.a[0], (cu? V : sh.b[0]));
      if(b0-a0>1e-3){ var gw=self.Wst(sh, cu? cu.u : 1), pos=(self.focus==="gas")? gw>=0 : gw<=0;
        c.save(); c.beginPath(); c.moveTo(P.X(sh.a[0]),P.Y(0)); for(var i=0;i<=40;i++){ var uu=(cu? cu.u : 1)*i/40, q=self.at(sh, uu);   /* 第8回：始まりの V から（圧縮のとき三角になっていた） */ c.lineTo(P.X(q[0]),P.Y(q[1])); } c.lineTo(P.X(cu? V : sh.b[0]),P.Y(0)); c.closePath();
        c.fillStyle=pos? "rgba(92,196,122,.32)" : "rgba(231,76,60,.22)"; c.fill(); c.clip();
        var X0=P.X(a0), X1=P.X(b0), Yt=P.Y(PV3.p[1]), Yb=P.Y(0), hg=Yb-Yt; c.strokeStyle=pos? "rgba(28,143,74,.55)" : "rgba(192,57,43,.45)"; c.lineWidth=1;
        for(var kx=X0-hg; kx<X1+9; kx+=9){ c.beginPath(); c.moveTo(kx,Yb); c.lineTo(kx+hg,Yt); c.stroke(); } c.restore();
        var mid=(a0+b0)/2, my=P.Y(Math.min(self.at(sh,0.5)[1],PV3.p[1])*0.42);
        if(b0-a0>0.3){ var wh=(self.focus==="gas")? "した" : "された", lc=pos? "#1c6b3a" : "#a03028", oo={size:13, bold:true, col:lc, halo:true}, xx=P.X(mid)-46;
          /* 第12回：いつも「W_した ＝ …」の形（例：W_した ＝ 面積 ＞ 0、W_した ＝ −面積 ＜ 0） */
          xx=P.X(mid)-58; xx+=symW(c, wh, xx, my, oo); T(c, pos? " ＝ 面積 ＞ 0" : " ＝ −面積 ＜ 0", xx, my, {size:13, bold:true, col:lc, halo:true}); } } }
    /* これまでの変化（色で種類を区別） */
    var all=this.segs.slice(); if(cu) all.push(cu);
    all.forEach(function(sg){ var top=(sg===cu)? cu.u : 1; c.save(); c.strokeStyle=self.CC[sg.k]; c.lineWidth=2.6; c.beginPath();
      for(var i=0;i<=40;i++){ var q=self.at(sg, top*i/40); if(i) c.lineTo(P.X(q[0]),P.Y(q[1])); else c.moveTo(P.X(q[0]),P.Y(q[1])); } c.stroke(); c.restore(); });
    dot(c, P.X(PV3.VA), P.Y(PV3.pA), 5, "#3a414c"); T(c, "A", P.X(PV3.VA)-8, P.Y(PV3.pA)+13, {size:13, bold:true, serif:true, align:"right", halo:true});
    /* 定積：変化が始まってから、仕事は 0 であることを示す */
    if(sh && sh.k==="V"){ T(c, "体積が変わらない → 面積は 0（仕事は 0）", P.X(V)+12, P.Y(p)-14, {size:11.5, bold:true, col:"#1c6b3a", halo:true}); }
    dot(c, P.X(V), P.Y(p), 6.5, this.CC[kk]);
    /* 種類の色の見本 */
    var lx=P.x1-4, ly=P.y1+4; ["V","P","T","A"].forEach(function(q,i){ T(c, "━ "+self.NM[q].replace("変化",""), lx, ly+i*15, {size:10.5, bold:true, col:self.CC[q], align:"right", halo:true}); });
    eqMarks(c);   /* 第11回：同じ大きさの力に「｜」 */
    notebook(c,W,H);
    var w=sh? this.Wst(sh, cu? cu.u : 1) : 0, wr=Math.round(w);
    var mh=this.note? this.note : !sh? '点 A から始める。「変化」を選び、ピストンの上の「操作」のボタンを押そう。押すたびに、いまの状態から続けて変化する。' :
      (this.focus==="gas"? 'この変化で気体がした仕事 '+tex(WS)+' = <span class="num">'+(wr>0? "+" : wr<0? "−" : "")+Math.abs(wr)+'</span> J' : 'この変化で外力がした仕事 '+tex(WD)+' = <span class="num">'+(wr<0? "+" : wr>0? "−" : "")+Math.abs(wr)+'</span> J')+
      '（'+this.NM[sh.k]+'）<br>'+({V:"体積が変わらないので、仕事は 0。", P:tex(WS+"=p\\Delta V")+'（グラフは横軸に平行な直線）', T:'等温変化。グラフは反比例の曲線（点線は点 A を通る等温線）', A:'断熱変化。グラフは等温の曲線より傾きが急'}[sh.k]);
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ③-2 4 つの変化 ----------------
   単原子分子の理想気体 1 mol、状態 A：p＝1.0、V＝2.5（T≒301 K）。膨張は V→5.0、圧縮は V→1.25。定積は p→2.0／0.5 */
var S32 = {
  DUR:6, pA:1.0, VA:2.5, g:5/3, NM:{V:"定積変化", P:"定圧変化", T:"等温変化", A:"断熱変化"},
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.kind="V"; this.ex="exp"; this.gas=new Gas(30, 32); this.clk=0; this.focus="gas"; this.touched=false;   /* 第12回：はじめは定積 */
    /* 第5回：スタート類はなし。② 操作のボタンを押すと、点 A からその変化をする（③-1 と同じ並べ方） */
    this.run=new Runner({ again:true, step:function(dt){ self.clk+=dt; self.mv(dt); return self.run.t>=self.DUR; }, draw:function(){ self.draw(); }, reset:function(){} });
    this.tb={sync:function(){}};
    wireOps(sec, this); var ctr=sec.querySelector(".ctrls"); ctr.querySelector(".prepbox").classList.add("one");
    this.op3=makeOpPanel(sec, this, "32", false);   /* 第42回：③-1 と同じく「操作」をピストンの上のパネルに */
    wireShowW(sec, this);
    this.s1=wireSeg(sec,"kind",function(v){ self.kind=v; kindPrep(sec, v); self.touched=false; self.run.reset(); });
    kindPrep(sec, this.kind);
    var rs=sec.querySelector(".rsrow"); if(rs){ ctr.querySelector(".row1b").appendChild(rs.querySelector(".resetall")); rs.remove(); }
    sec.querySelector(".resetall").addEventListener("click", function(){ self.kind="V"; self.ex="exp"; self.s1.set("V"); kindPrep(sec,"V"); self.touched=false; self.run.reset(); });
    /* 第12回：操作のボタンを押したら「初め」は静止図のまま（押し直した瞬間に t＝0 でヒーターが出るのを防ぐ） */
    sec.querySelectorAll(".prepbox .hbtn, .prepbox .mbtn").forEach(function(b){ b.addEventListener("pointerdown", function(){ self.touched=true; }, true); b.addEventListener("click", function(){ self.touched=true; }, true); });
    this.focus="gas";   /* 第10回：③-2 では「注目」ボタンは使わない */
    wireOpScroll(sec, this);   /* 第33回：操作の直後に「変化」の行〜変化後のパネルが見えるようにスクロール */
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.clk+=dt; self.mv(dt); self.draw(); } });
    this.draw();
  },
  /* 変化の途中（u＝0〜1）の状態 [V, p] */
  st:function(kind, ex, u){ var A=this.pA*this.VA, VA=this.VA;
    if(kind==="V"){ var p1=(ex==="exp")? 2.0 : 0.5; return [VA, this.pA+(p1-this.pA)*u]; }
    var V1=(ex==="exp")? 5.0 : 1.25, V=VA+(V1-VA)*u;
    if(kind==="P") return [V, this.pA]; if(kind==="T") return [V, A/V]; return [V, this.pA*Math.pow(VA/V, this.g)]; },
  /* エネルギー［J］：Q・W_された・ΔU */
  en:function(kind, ex, u){ var s=this.st(kind, ex, u), V=s[0], p=s[1], A=this.pA*this.VA, VA=this.VA, Ws;
    if(kind==="V") Ws=0; else if(kind==="P") Ws=this.pA*(V-VA); else if(kind==="T") Ws=A*Math.log(V/VA); else Ws=(A-p*V)/(this.g-1);
    var dU=1.5*(p*V-A); return [(dU+Ws)*1e3, -Ws*1e3, dU*1e3]; },
  Tof:function(V,p){ return p*V*1e3/NR3; },
  mv:function(dt){ var s=this.st(this.kind,this.ex,clamp(this.run.t/this.DUR,0,1)); if(this.gg) this.gas.step(dt, this.gg.L, this.gg.h, 52*Math.sqrt(this.Tof(s[0],s[1])/300), 4);
    if(this.gg0 && this.gas0 && !this.touched) this.gas0.step(dt, this.gg0.L, this.gg0.h, 52*Math.sqrt(this.Tof(this.VA,this.pA)/300), 4); },   /* 第11回：変化させたら「初め」は止める */
  draw:function(){
    /* 第42回：「操作」のパネルを、変化の矢印と「変化後」のあいだに入れる。入りきらないときは ex だけ図を高くする（下の図の位置を下げる） */
    var self=this, f=fitCanvas(this.cv, function(W){ var nar=W<700, oph=(self._ophMax||74), exOf=function(H0){ var hf=(nar? H0*0.36 : H0)/2, hh=Math.min(64, hf*0.40); return Math.max(0, Math.round(nar? hh/2+66+84+oph-hf : hh+102+oph-hf)); };   /* 第43回：広い画面はピストンの右上（③-1 と同じ）に置くぶん */
      if(nar){ var Hn=clamp(W*3.1, 1150, 1280); self._ex=exOf(Hn); return OYW+Hn+self._ex; }
      /* 画面の高さに合わせる上限（m3Cap）は、ex もふくめた全体にかける */
      var full=clamp(W*0.46, 480, 560), ex=exOf(full), tot=m3Cap(self, full+ex+OYW), H0=tot-OYW-ex; for(var it=0; it<6; it++){ ex=exOf(H0); H0=tot-OYW-ex; } self._ex=ex;   /* 第44回：すき間と図の高さがつり合うまでくり返す */ return OYW+H0+ex; }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H); c.translate(0,OYW); H-=OYW;   /* 第16回：上に「表示 気体の仕事」のぶんのすき間 */
    var narrow=W<700, t=this.run.t, u=clamp(t/this.DUR,0,1), kind=this.kind, ex=this.ex, s=this.st(kind,ex,u), V=s[0], p=s[1], Tk=this.Tof(V,p), E=this.en(kind,ex,u), running=this.run.state==="run";
    /* 区画 */
    /* 第3回：内部エネルギーと速さの分布は ②-3（旧 ②-4）へ移した */
    /* 第5回：左＝シリンダー、まん中＝p-V 図（③-1 と同じ範囲）、右＝熱力学第一法則の棒 */
    /* 第9回：左＝「初め」と「変化後」のシリンダー（それぞれ左に p・V・T のパネル、あいだに太い下向き矢印）、まん中＝p-V 図、右＝熱力学第一法則の棒 */
    var exH=this._ex||0, Hc=H-exH;   /* 第44回：名前を exH に（ex は「加熱か冷却か」で、同じ名前にしたら加熱が冷却として描かれていた） */
    var top=narrow? [0,0,W,Hc*0.36+exH] : [0,0,W*0.40,H], pv=narrow? [0,Hc*0.36+exH,W,Hc*0.79+exH] : [W*0.40,0,W*0.73,Hc];   /* 第11回：T-V 図のぶん、せまい画面は縦にのばす */
    var b1=narrow? [0,Hc*0.80+exH,W,H] : [W*0.74,Hc*0.04,W,Hc];
    top[1]+=14;
    var pw=narrow? 88 : 96, half=(top[3]-top[1]-exH)/2, ox=top[0]+pw+34, h=Math.min(64,half*0.40), Lmax=top[2]-ox-62, Lof=function(VV){ return Lmax*VV/6.2; };
    var cy0=top[1]+half*0.50, cy1=top[1]+half*1.50+exH, TA=this.Tof(this.VA,this.pA);
    var q=(kind==="A")? 0 : (E[0]>=0? 1 : -1);
    /* 初め（点 A の状態。装置はいま選んでいる変化のもの） */
    var opt=function(L, Tq, gas, live){ return {L:L, Lmax:Lmax, h:h, T:Tq, gas:gas, r:3.2, pt:12, rod:26, lock:(kind==="V"), hand:(kind==="T"||kind==="A"),
      cont:(kind==="T"? "bath" : "ins"), bathT:Tq, heater:true, heat:(live && (kind==="V"||kind==="P") && running? (ex==="exp"? 1 : -1) : 0), bathFlow:(live && kind==="T" && running? (ex==="exp"? 1 : -1) : 0), clk:self.clk, thermo:true, thLen:(narrow? 14 : 22), noInsLab:true, p0:false, pvt:false}; };
    if(!this.gas0) this.gas0=new Gas(30, 33);
    this.gg0={L:Lof(this.VA), h:h};
    /* 第11回：変化させたら「初め」は完全に最初の状態のままの静止図（手・ヒーターの矢印などはかかない） */
    var o0=opt(Lof(this.VA), TA, this.gas0, false); if(t>0 || this.touched){ o0.hand=false; o0.lock=false; o0.cont="ins"; o0.heater=false; o0.heat=0; o0.bathFlow=0; }
    drawCylinder(c, new CylFrame(ox, cy0, "right"), o0);
    cvPanel(c, top[0]+10, cy0-62, pw, this.pA, this.VA, TA, {hc:31, lab:"初め", U:true});
    /* 太い下向きの矢印 */
    var knm=this.NM[kind]+({V:"（ピストン固定）", A:"（断熱材・手で動かす）", P:"（ピストンは自由に動ける）", T:"（恒温槽・手で動かす）"})[kind];
    if(narrow){   /* 第42回：せまい画面は、矢印と「変化後」のあいだに全幅で */
      var ax=ox+Lmax*0.30, oh32=placeOpPanel(this, top[0]+10, top[2]-top[0]-20, 0, OYW+cy1-62-22), ay0=cy0+h/2+24, ay1=Math.max(ay0+20, cy1-62-22-oh32-8);
      blockArrow(c, ax, ay0, ax, ay1, 14, "#9aa1ab"); T(c, knm, ax+20, (ay0+ay1)/2, {size:12, bold:true, col:"#3a414c", halo:true});
    } else {   /* 第43回：広い画面は ③-1 と同じく、変化後のピストンの右上（温度計の右）に。矢印はシリンダーの左へ寄せ、変化の名前は矢印の右上に */
      var ax2=ox-18, ay0=cy0+h/2+18, ay1=cy1-h/2-18; placeOpPanel(this, ox+4, Math.max(200, top[2]-ox-4+30), 0, OYW+cy1-h/2-54);   /* 第44回：左端をシリンダーの左端に（幅をかせぐ） */
      blockArrow(c, ax2, ay0, ax2, ay1, 14, "#9aa1ab"); T(c, knm, ax2+14, ay0+12, {size:12, bold:true, col:"#3a414c", halo:true}); }
    /* 変化後（いまの状態） */
    var L=Lof(V); this.gg={L:L, h:h};
    drawCylinder(c, new CylFrame(ox, cy1, "right"), opt(L, Tk, this.gas, true));
    cvPanel(c, top[0]+10, cy1-62, pw, p, V, Tk, {hc:31, lab:"変化後", labCol:"#c0392b", U:true}); this._pb=cy1-62+4*35+OYW; this._pr=this._pb/(H+OYW);   /* 第33回：操作したあとのスクロールで、画面の下に合わせる所 */
    if(kind!=="V") pistonForce(c, new CylFrame(ox, cy1, "right"), L, 12, h, p, this.focus);
    if(u>0) moveDir(c, ox+Lmax*0.10, cy1+h/2+28, kind==="V"? 0 : (ex==="exp"? 1 : -1));
    /* p-V 図：900 K・600 K・300 K の等温線と、初めからの等温・断熱の曲線（点線） */
    graphTitle(c, "p-V 図（初めからの変化）", pv[0]+20, pv[1]+20);
    /* 第11回：p-V 図は前の半分の高さ。下に T-V 図（たためる） */
    var pvMid=pv[1]+(pv[3]-pv[1])*0.52;
    var P=plotFrame(c, pv[0]+54, pvMid-34, pv[2]-12, pv[1]+40, PV3.V, PV3.p, {xl:"V〔×10⁻² m³〕", yl:"p〔×10⁵ Pa〕", xstep:1, ystep:1});
    isoLines(c, P, [900,600,300], NR3/1e3, PV3.V, PV3.p);
    var CC=KCOL;
    ["T","A"].forEach(function(k){ ["exp","cmp"].forEach(function(e){
      c.save(); c.strokeStyle=CC[k]; c.globalAlpha=0.55; c.lineWidth=1.5; c.setLineDash([5,4]); c.beginPath();
      for(var i=0;i<=60;i++){ var q2=self.st(k,e,i/60), x=P.X(q2[0]), y=P.Y(Math.min(q2[1],3.45)); if(i) c.lineTo(x,y); else c.moveTo(x,y); } c.stroke(); c.restore(); }); });
    /* 第12回：点線の見分け方（凡例） */
    [["T","等温曲線"],["A","断熱曲線"]].forEach(function(r,i){ var lx=P.x1-150, ly=P.y1+8+i*17; c.save(); c.strokeStyle=CC[r[0]]; c.lineWidth=2; c.setLineDash([5,4]); c.beginPath(); c.moveTo(lx,ly); c.lineTo(lx+26,ly); c.stroke(); c.restore();
      T(c, KCOLNM[r[0]]+"の点線："+r[1], lx+32, ly, {size:11, bold:true, col:CC[r[0]], halo:true}); });
    if(this.showW && kind!=="V" && u>0.01) workFill(c, P, function(uu){ return self.st(kind,ex,uu); }, u, 3.45);
    c.save(); c.strokeStyle=CC[kind]; c.lineWidth=3; c.beginPath(); for(var i=0;i<=60;i++){ var q3=this.st(kind,ex,u*i/60), x=P.X(q3[0]), y=P.Y(Math.min(q3[1],3.45)); if(i) c.lineTo(x,y); else c.moveTo(x,y); } c.stroke(); c.restore();
    dot(c, P.X(this.VA), P.Y(this.pA), 5, "#3a414c"); T(c, "初め", P.X(this.VA)-8, P.Y(this.pA)+14, {size:12.5, bold:true, align:"right", halo:true});
    dot(c, P.X(V), P.Y(Math.min(p,3.45)), 6.5, CC[kind]); if(u>0.02) ptTemp(c, P.X(V), P.Y(Math.min(p,3.45)), Tk, {col:CC[kind]});
    tvButton(this.sec, this, pv[0]+20, pvMid-4+OYW);
    if(this.tvOpen){ var Q=tvFrame(c, pv[0]+54, pv[3]-34, pv[2]-12, pvMid+44), TofV=function(q){ return self.Tof(q[0],q[1]); };
      ["T","A"].forEach(function(k){ ["exp","cmp"].forEach(function(e){ c.save(); c.strokeStyle=CC[k]; c.globalAlpha=0.55; c.lineWidth=1.5; c.setLineDash([5,4]); c.beginPath();
        for(var i=0;i<=60;i++){ var q2=self.st(k,e,i/60), x=Q.X(q2[0]), y=Q.Y(Math.min(TofV(q2),1190)); if(i) c.lineTo(x,y); else c.moveTo(x,y); } c.stroke(); c.restore(); }); });
      c.save(); c.strokeStyle=CC[kind]; c.lineWidth=3; c.beginPath(); for(var i2=0;i2<=60;i2++){ var q4=this.st(kind,ex,u*i2/60), x2=Q.X(q4[0]), y2=Q.Y(Math.min(TofV(q4),1190)); if(i2) c.lineTo(x2,y2); else c.moveTo(x2,y2); } c.stroke(); c.restore();
      dot(c, Q.X(this.VA), Q.Y(TA), 5, "#3a414c"); T(c, "初め", Q.X(this.VA)-8, Q.Y(TA)+14, {size:12, bold:true, align:"right", halo:true}); dot(c, Q.X(V), Q.Y(Math.min(Tk,1190)), 6, CC[kind]); }
    /* 棒グラフ Q ＋ W_された ＝ ΔU */
    barsQWU(c, b1[0]+8, b1[1]+8, b1[2]-8, b1[3]-8, E, 7000, "今の変化 の\n熱力学第一法則の各要素の値", true);
    eqMarks(c);   /* 第11回：同じ大きさの力に「｜」 */
    c.translate(0,-OYW); H+=OYW; notebook(c,W,H);
    var mh='<b>'+this.NM[kind]+'</b>（'+(ex==="exp"? (kind==="V"? "加熱" : "膨張") : (kind==="V"? "冷却" : "圧縮"))+'）　'+tex("Q")+' = <span class="num">'+sgn(E[0])+'</span> J　'+tex(WD)+' = <span class="num">'+sgn(E[1])+'</span> J　'+tex("\\Delta U")+' = <span class="num">'+sgn(E[2])+'</span> J　温度 <span class="num">'+Math.round(Tk)+'</span> K'+
      '<br>'+({V:"体積が変わらないので仕事はしない。受け取った熱が全て内部エネルギーになる。", P:"受け取った熱の一部が、外にする仕事になる。", T:"温度が変わらないので内部エネルギーは変わらない。受け取った熱が全て仕事になる。", A:"熱の出入りがないので、気体がした仕事の分だけ内部エネルギーが減る（圧縮では増える）。"}[kind]);
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ③-3 連続する状態変化（第9回） ----------------
   shin-phys「熱力学第一法則シミュレーター」を参考に、変化を続けて入力する。単原子分子 1 mol、シリンダーは上向き。
   1 回の操作で：定積は p を ±0.25、定圧・等温・断熱は V を ±0.5、斜めのボタンは (V, p) を (±0.5, ±0.25) だけ直線で動かす。
   おもり 1 個で、ピストンが自由なときにつり合う圧力が 0.5 ×10⁵ Pa ふえる（おもりなしで 1.0）。おもりはピストンを固定（定積）しているときだけ乗せ下ろしできる。
   同じ変化を続けて押したものは 1 つの変化にまとめる。6 回以内の変化で初めの点に戻ったら「1 サイクル完了」とし、
   ④-1 と同じ模式図の流れと、Q・W_した・ΔU の表を下に出す */
var S3C = {
  SD:0.9, g:5/3, V0:2.5, p0:1.0, DV:0.5, DP:0.25, NM:{V:"定積変化", P:"定圧変化", T:"等温変化", A:"断熱変化", L:"直線の変化"},
  CC:{V:KCOL.V, P:KCOL.P, T:KCOL.T, A:KCOL.A, L:"#b07a00"}, NMS:["A","B","C","D","E","F","G","H"],
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.kind="V"; this.gas=new Gas(28, 61); this.gas0=new Gas(28, 62); this.clk=0; this.run={state:"idle"};
    this.reset0();
    var ctr=sec.querySelector(".ctrls"); ctr.querySelector(".row1b").insertAdjacentHTML("afterend", H_prep(true,true)); ctr.querySelector(".prepbox").classList.add("one");
    /* ② 操作の右に、おもりのボタン */
    var mg=ctr.querySelector(".prepbox .pgrp:last-child");
    /* 第10回：「容器」と「おもり」の前で改行して、並びを見やすく */
    /* 第46回：「準備」は ③-2 と同じく 1 列に（「容器」の前の改行はやめた） */
    mg.insertAdjacentHTML("beforeend", '<span class="segbr"></span><span class="pl2">おもり</span><button type="button" class="b wbtn" data-w="1">'+ICON.wOn+'おもりを乗せる</button><button type="button" class="b wbtn" data-w="-1">'+ICON.wOff+'取り去る</button><span class="pnote" hidden></span>');
    /* 第16回：目標の温度・体積を入れる欄（空なら 1 回ぶんだけ動かす） */
    var hb1=ctr.querySelector(".prepbox .hbtn"), mb1=ctr.querySelector(".prepbox .mbtn");
    if(hb1) hb1.insertAdjacentHTML("beforebegin", '<label class="tgtw"><input class="tgt" data-t="T" type="number" step="10" inputmode="decimal" autocomplete="off" aria-label="目標の温度（K）"><span>K まで</span></label>');
    /* 第17回：「手の動き」の前で改行。欄は数字だけ・スピンボタンつき・行ける範囲だけ（範囲は sync で決める） */
    /* 第25回：「手の動き」は「冷却する」の右（改行しない）。縦をつめる */
    if(mb1) mb1.insertAdjacentHTML("beforebegin", '<label class="tgtw"><input class="tgt" data-t="V" type="number" step="0.1" inputmode="decimal" autocomplete="off" aria-label="目標の体積（×10⁻² m³）"><span>×10⁻² m³ まで</span></label>');
    /* 第46回：欄はふだん空。クリックしたときだけ今の値を灰色で入れる（.dflt）。数を変えたら黒字にし、そのときだけ「そこまで」動かす。
       変えずに欄から出たら空にもどす */
    var selfC=this;
    sec.querySelectorAll(".tgt").forEach(function(inp){
      inp.addEventListener("focus", function(){ if(inp.value===""){ var c=selfC._cur&&selfC._cur[inp.dataset.t]; if(c!=null){ inp.value=c; inp.classList.add("dflt"); } } });
      inp.addEventListener("blur", function(){ if(inp.classList.contains("dflt")){ inp.value=""; inp.classList.remove("dflt"); } });
      inp.addEventListener("input", function(){ inp.classList.remove("dflt"); }); });
    sec.querySelectorAll(".tgt").forEach(function(inp){ inp.addEventListener("change", function(){ var v=parseFloat(inp.value); if(!isFinite(v)){ inp.value=""; return; }
        var lo=parseFloat(inp.min), hi=parseFloat(inp.max), u=inp.dataset.t==="T"? " K" : "×10⁻² m³";
        if(v<lo){ inp.value=inp.min; toast(sec, "いまの変化で行けるのは "+inp.min+u+" から "+inp.max+u+" まで。"+inp.min+u+" にした。"); }
        else if(v>hi){ inp.value=inp.max; toast(sec, "いまの変化で行けるのは "+inp.min+u+" から "+inp.max+u+" まで。"+inp.max+u+" にした。"); } }); });
    sec.querySelectorAll(".prepbox .hbtn").forEach(function(b){ b.addEventListener("click", function(){ self.op(self.kind, parseFloat(b.dataset.h)); }); });
    sec.querySelectorAll(".prepbox .mbtn").forEach(function(b){ b.addEventListener("click", function(){ self.op(self.kind, parseFloat(b.dataset.m)); }); });
    sec.querySelectorAll(".prepbox .wbtn").forEach(function(b){ b.addEventListener("click", function(){ self.weight(parseFloat(b.dataset.w)); }); });
    sec.querySelectorAll("button.dg").forEach(function(b){ b.addEventListener("click", function(){ self.diag(parseFloat(b.dataset.dv), parseFloat(b.dataset.dp)); }); });
    sec.querySelector("button.undo3").addEventListener("click", function(){ self.undo(); });
    /* 第26回：等温・断熱（手で動かす）のときは、「現在」のピストンをドラッグして動かせる（①-5 と同じ）。
       押す向きが変わったら、そこで 1 回の変化を区切る（同じ向きのあいだは 1 つの変化） */
    pistonDrag(this.cv, {cursor:"ns-resize",
      hit:function(x,y){ var g=self.gg; if(!g || g.cx===undefined || !(self.kind==="T" || self.kind==="A") || (self.cur && !self.cur.drag)) return false; y-=OYW; var yp=g.yB-g.L; return Math.abs(x-g.cx)<g.h/2+24 && y>yp-18-60 && y<yp+16; },
      start:function(x,y){ if(self.done && !self.saved){ self.askSave(function(){}); return false; } if(self.done){ self.steps=[]; self.done=null; } self.overN=false;
        self.dy=(y-OYW)-(self.gg.yB-self.gg.L); self.cur=null; self.run.state="run"; self._dr=true; },
      move:function(x,y){ if(!self._dr) return; var g=self.gg, k=self.kind, V=(g.yB-((y-OYW)-self.dy))/g.Lmax*6.2, a=[self.V,self.p], cu=self.cur;
        var base=cu? cu.a : a, r=handVrange(k, base, self.g, 0.5, 5.5, 0.25, 3.25); V=clamp(V, r[0], r[1]);
        var dir=Math.sign(V-self.V); if(Math.abs(V-self.V)<1e-4) return;
        if(!cu || String(dir)!==cu.d){ if(cu) self.endDrag(true); cu=self.cur={k:k, d:String(dir), a:[self.V,self.p], b:[self.V,self.p], u:1, wk:self.wk, drag:true}; r=handVrange(k, cu.a, self.g, 0.5, 5.5, 0.25, 3.25); V=clamp(V, r[0], r[1]); }
        var b=[V, handP(k, cu.a, V, self.g)];
        /* 初めの点 A のごく近くを通ったら、A にぴったり合わせる */
        if(self.steps.length && Math.hypot((b[0]-self.V0)/5,(b[1]-self.p0)/3)<0.006) b=[self.V0, self.p0];
        cu.b=b; self.V=b[0]; self.p=b[1]; },
      end:function(){ if(!self._dr) return; self._dr=false; self.endDrag(false); } });
    wireShowW(sec, this);
    this.s1=wireSeg(sec,"kind3",function(v){ self.kind=v; kindPrep(sec, v); self.sync(); self.draw(); });
    kindPrep(sec, this.kind);
    var rs=sec.querySelector(".rsrow"); if(rs){ ctr.querySelector(".row1b").appendChild(rs.querySelector(".resetall")); rs.remove(); }
    sec.querySelector(".resetall").addEventListener("click", function(){ self.kind="V"; self.s1.set("V"); kindPrep(sec,"V"); self.reset0(); self.sync(); self.draw(); });
    this.op3=makeOpPanel(sec, this, "3c", true);
    (function(op){ /* 第46回：「○ K まで」の欄は「操作」と同じ行に。行（加熱・冷却）が隠れたら欄も隠す */
      var ti=op.querySelector('.tgt[data-t="T"]'), hd=op.querySelector(".ophd"); if(!ti || !hd) return;
      var tw=ti.closest(".tgtw"), r1=tw.closest(".oprow"); if(!r1) return; hd.appendChild(tw);
      var upd=function(){ tw.hidden=r1.hidden; }; upd(); new MutationObserver(upd).observe(r1,{attributes:true,attributeFilter:["hidden"]}); })(this.op3);   /* 第42回：「操作」を「現在」の上のパネルに。押せないボタンは初めから出さない。⚠ の文は前と同じ位置 */
    wireOpScroll(sec, this);   /* 第33回：操作の直後に「変化」の行〜変化後のパネルが見えるようにスクロール */
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ self.clk+=dt; self.tick(dt); self.draw(); });
    this.sync(); this.draw();
  },
  reset0:function(){ this.V=this.V0; this.p=this.p0; this.wk=0; this.steps=[]; this.cur=null; this.done=null; this.note=""; this.saved=true; this.showPw=false; this.overN=false;
    if(this.sec) [].forEach.call(this.sec.querySelectorAll(".tgt"), function(inp){ inp.value=""; }); },   /* 第19回：全て戻すで「○○ K まで」「○○ ×10⁻² m³ まで」も空に */
  /* ===== 第12回：1 サイクル完了のポップ・保存（PDF）・記録し直す前の確認 ===== */
  ui12:function(){ var self=this, w=this.cv.parentElement; if(getComputedStyle(w).position==="static") w.style.position="relative";
    var pop=document.createElement("div"); pop.className="cycpop"; pop.innerHTML='<span class="cf"></span><span class="cf"></span><span class="cf"></span><span class="cf"></span><span class="cf"></span><span class="cf"></span><span class="cf"></span><span class="cf"></span>'+
      '<b class="ctit">🎉 1 サイクル完了！</b><button type="button" class="b savecyc">💾 この変化を保存する</button>'; w.appendChild(pop); this.pop=pop;
    pop.querySelector(".savecyc").addEventListener("click", function(){ self.savePDF(); });
    var pg=this.sec.querySelectorAll(".prepbox .pgrp"); if(pg[1]) pg[1].insertAdjacentHTML("afterbegin", '<p class="renote" hidden>1 サイクル完了。このあと操作のボタンを押すと、新しく記録し直す。</p>'); this.renote=this.sec.querySelector(".renote"); },
  askSave:function(fn){ var self=this, w=this.cv.parentElement; if(w.querySelector(".askbox")) return;
    var d=document.createElement("div"); d.className="askbox"; d.innerHTML='<div class="askin"><p><b>この 1 サイクルの記録を保存しますか？</b><br>新しく記録し直すと、いまの記録は消える。</p><p><button type="button" class="b play ay">はい（保存する）</button> <button type="button" class="b an">いいえ</button></p></div>';
    w.appendChild(d); d.scrollIntoView({block:"nearest"});
    d.querySelector(".ay").addEventListener("click", function(){ d.remove(); self.savePDF(); self.saved=true; fn(); });
    d.querySelector(".an").addEventListener("click", function(){ d.remove(); self.saved=true; fn(); }); },
  /* 記録の図（PDF 用）：p-V 図・T-V 図・1 サイクルの流れ（縦）・熱と仕事 */
  reportPages:function(){ var self=this, done=this.done, C=this.cyc(done), PW=1240, PH=1754, pages=[], c, y;
    var newPage=function(){ var cv=document.createElement("canvas"); cv.width=PW; cv.height=PH; c=cv.getContext("2d"); c.fillStyle="#fff"; c.fillRect(0,0,PW,PH); pages.push(cv);
      T(c, "熱力学 ③-3 連続する状態変化　1 サイクルの記録", 60, 60, {size:26, bold:true}); var dt=new Date(), first=(pages.length===1), QS=190;
      /* 第14回：題名の下にこのページのアドレス。第30回：サイト名を黒ではっきり、右上に ③-3 の QR コードを大きく */
      if(first){ T(c, "楽楽（らくらく）高校物理　熱力学", 60, 112, {size:24, bold:true, col:"#000"});
        T(c, "https://physics-chiba.github.io/physics-site/thermo/thermo-dynamics.html#3-3", 60, 150, {size:15, col:"#1f5f99"});
        drawQR(c, QR33, PW-60-QS, 24, QS); T(c, "③-3 のページ", PW-60-QS/2, 24+QS+16, {size:15, bold:true, col:"#000", align:"center"}); }
      T(c, dt.getFullYear()+"/"+(dt.getMonth()+1)+"/"+dt.getDate()+"　（"+pages.length+" ページ）", first? 60 : PW-60, first? 186 : 60, {size:16, col:"#69717d", align:first? "left" : "right"});
      var ly=first? 250 : 78; c.save(); c.strokeStyle="#e07b18"; c.lineWidth=3; c.beginPath(); c.moveTo(60,ly); c.lineTo(PW-60,ly); c.stroke(); c.restore(); y=ly+32; };
    var pts=done.map(function(c2){ return c2.a; });
    var graph=function(kind, y0, h){ T(c, kind==="pv"? "p-V 図" : "T-V 図", 60, y0+8, {size:22, bold:true});
      var P= kind==="pv"? plotFrame(c, 130, y0+h-50, PW-80, y0+40, PV3.V, PV3.p, {xl:"V〔×10⁻² m³〕", yl:"p〔×10⁵ Pa〕", xstep:1, ystep:0.5}) : tvFrame(c, 130, y0+h-50, PW-80, y0+40);
      if(kind==="pv") isoLines(c, P, [900,600,300], NR3/1e3, PV3.V, PV3.p);
      var Yf=function(q){ return kind==="pv"? P.Y(q[1]) : P.Y(Math.min(self.Tof(q[0],q[1]),1190)); };
      done.forEach(function(sg){ c.save(); c.strokeStyle=self.CC[sg.k]; c.lineWidth=4; c.beginPath(); for(var i=0;i<=40;i++){ var q=self.at(sg,i/40); if(i) c.lineTo(P.X(q[0]),Yf(q)); else c.moveTo(P.X(q[0]),Yf(q)); } c.stroke(); c.restore();
        var m=self.at(sg,0.45), n2=self.at(sg,0.6); arrow(c, P.X(m[0]),Yf(m),P.X(n2[0]),Yf(n2), self.CC[sg.k], 2.2, 12); });
      pts.forEach(function(q,i){ dot(c, P.X(q[0]), Yf(q), 6, "#3a414c"); T(c, self.NMS[i]+"（"+Math.round(self.Tof(q[0],q[1]))+" K）", P.X(q[0])+10, Yf(q)-12, {size:17, bold:true, halo:true}); }); };
    newPage(); graph("pv", y, 720); y+=740; graph("tv", y, 640); y+=660;
    /* 流れ（縦）：左に p・V・T のパネル */
    newPage(); T(c, "1 サイクルの流れ", 60, y, {size:24, bold:true}); y+=30;
    var fh=300, fw=760, fx=PW-60-fw;
    done.forEach(function(c2,j){ if(y+fh>PH-40){ newPage(); }
      var q=c2.a; c.save(); c.scale(1.6,1.6); cvPanel(c, 60/1.6, (y+40)/1.6, 230/1.6, q[1], q[0], self.Tof(q[0],q[1]), {hc:40, lab:self.NMS[j], labCol:"#14171c", U:true}); c.restore();
      S41.frame.call(S41, c, C, j, fx, y, fw, fh, {u:1, live:false, lift:(c2.wk? 0 : null)});
      y+=fh+14; if(j<done.length-1){ blockArrow(c, fx+fw/2, y-12, fx+fw/2, y+8, 10, "#b0806a"); y+=14; } });
    /* 第16回：最後は A に戻って終わる（A のパネルをもう一度） */
    if(y+460>PH-40) newPage(); else { blockArrow(c, 60+115, y-6, 60+115, y+18, 10, "#b0806a"); y+=26; }
    c.save(); c.scale(1.6,1.6); cvPanel(c, 60/1.6, (y+40)/1.6, 230/1.6, self.p0, self.V0, self.Tof(self.V0,self.p0), {hc:40, lab:"A", labCol:"#14171c", U:true}); c.restore();
    T(c, "初めの点 A に戻った（1 サイクル完了）", 340, y+120, {size:22, bold:true, col:"#1c6b3a"}); y+=430;
    /* 熱と仕事 */
    if(y+80+28*(done.length+5)+112>PH-40) newPage(); else y+=112; y+=30; T(c, "熱と仕事〔J〕", 60, y, {size:24, bold:true});   /* 第17回：前のまとまりと 4 行あける */ y+=44;
    var cols=[60, 420, 640, 860, 1080]; T(c,"変化",cols[0],y,{size:18,bold:true}); SYM(c,"Q",null,cols[2],y,{size:18,bold:true,col:COL.heat,align:"right"}); symW(c,"した",cols[3],y,{size:18,bold:true,col:COL.work,align:"right"}); T(c,"ΔU",cols[4],y,{size:18,bold:true,col:COL.dU,align:"right"});
    var qi=0, qo=0, ws=0; done.forEach(function(c2,i){ var r=self.en(c2); y+=32; T(c, C.seg[i].f+"→"+C.seg[i].t+"　"+C.seg[i].nm, cols[0], y, {size:17, bold:true});
      [r[0],r[1],r[2]].forEach(function(v,k){ T(c, sgn(v), cols[k+2], y, {size:17, col:[COL.heat,COL.work,COL.dU][k], align:"right"}); }); if(r[0]>0) qi+=r[0]; else qo-=r[0]; ws+=r[1]; });
    var sm=[0,0,0]; done.forEach(function(c2){ var r=self.en(c2); sm[0]+=r[0]; sm[1]+=r[1]; sm[2]+=r[2]; });   /* 第17回：合計の行 */
    y+=12; c.save(); c.strokeStyle="#d5cfc3"; c.lineWidth=1.5; c.beginPath(); c.moveTo(60,y); c.lineTo(cols[4]+10,y); c.stroke(); c.restore(); y+=26;
    T(c, "合計", cols[0], y, {size:17, bold:true}); sm.forEach(function(v,k){ T(c, sgn(Math.abs(v)<0.5? 0 : v), cols[k+2], y, {size:17, bold:true, col:[COL.heat,COL.work,COL.dU][k], align:"right"}); });
    y+=40; T(c, "受け取った熱の合計 Q_in = "+Math.round(qi)+" J　　放出した熱の合計 Q_out = "+Math.round(qo)+" J", 60, y, {size:18, bold:true, col:COL.heat});
    y+=32; T(c, "1 周で気体がした仕事 W_した = "+Math.round(ws)+" J（p-V 図で囲まれた面積）", 60, y, {size:18, bold:true, col:COL.work});
    if(qi>0){ y+=32; T(c, "熱効率 e = W_した ÷ Q_in = "+(ws/qi).toFixed(3), 60, y, {size:18, bold:true}); }
    return pages; },
  savePDF:function(){ if(!this.done) return; try{ var pages=this.reportPages(); makePDF(pages, "熱力学_3-3_1サイクルの記録.pdf", [{page:0, x:56, y:138, w:760, h:24, url:"https://physics-chiba.github.io/physics-site/thermo/thermo-dynamics.html#3-3"}, {page:0, x:1240-60-190, y:24, w:190, h:190, url:"https://physics-chiba.github.io/physics-site/thermo/thermo-dynamics.html#3-3"}]); this.saved=true; toast(this.sec, "PDF を保存した（ダウンロードのフォルダを見よう）。"); }
    catch(e){ toast(this.sec, "保存できなかった："+e.message); } },
  Tof:function(V,p){ return p*V*1e3/NR3; },
  pw:function(){ return 1.0+0.5*this.wk; },   /* ピストンが自由なときにつり合う圧力 */
  eq:function(a,b){ return Math.abs(a-b)<1e-6; },
  near0:function(){ return Math.abs(this.V-this.V0)<0.005 && Math.abs(this.p-this.p0)<0.005; },   /* 第12回：表示の桁（小数 2 けた）で初めと同じ */
  /* 1 回の操作の終わりの状態 */
  target:function(k, d){ var V=this.V, p=this.p; this._used=null;
    /* 第16回：「○○ K まで」「○○ ×10⁻² m³ まで」に数が入っていれば、そこまで動かす */
    var uv=function(q){ var e=this.sec.querySelector('.tgt[data-t="'+q+'"]'); return (e && !e.classList.contains("dflt"))? parseFloat(e.value) : NaN; }.bind(this);   /* 灰色（今の値のまま）は空と同じ */
    var tT=uv("T"), tV=uv("V"), Tn=this.Tof(V,p);
    if((k==="V" || k==="P") && isFinite(tT) && tT>0){ if((tT-Tn)*d<=0.4){ toast(this.sec, (d>0? "加熱" : "冷却")+"では "+Math.round(tT)+" K にできない（いまは "+Math.round(Tn)+" K）。"+(d>0? "今より高い" : "今より低い")+"温度を入れよう。"); return null; }
      this._used="T";
      if(k==="V"){ var p2=NR3*tT/(V*1e3); if(Math.abs(p2-this.pw())<0.01) p2=this.pw();   /* 温度を整数にしたぶんのずれは、つり合いの圧力にそろえる */ return [V, p2]; }
      return [NR3*tT/(p*1e3), p]; }
    if((k==="T" || k==="A") && isFinite(tV) && tV>0){ if((tV-V)*d<=0.004){ toast(this.sec, (d>0? "引いて（膨張）" : "押して（圧縮）")+"では "+tV+"×10⁻² m³ にできない（いまは "+V.toFixed(2)+"）。"); return null; }
      this._used="V"; return k==="T"? [tV, p*V/tV] : [tV, p*Math.pow(V/tV, this.g)]; }
    if(k==="V") return [V, p+this.DP*d]; if(k==="P") return [V+this.DV*d, p];
    var V2=V+this.DV*d; if(k==="T") return [V2, p*V/V2]; return [V2, p*Math.pow(V/V2, this.g)]; },
  at:function(sg, u){ var a=sg.a, b=sg.b, k=sg.k;
    if(k==="V") return [a[0], a[1]+(b[1]-a[1])*u]; if(k==="L") return [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u];
    var V=a[0]+(b[0]-a[0])*u; if(k==="P") return [V, a[1]]; if(k==="T") return [V, a[0]*a[1]/V]; return [V, a[1]*Math.pow(a[0]/V, this.g)]; },
  inside:function(b){ return b[0]>=0.5-1e-9 && b[0]<=5.5+1e-9 && b[1]>=0.25-1e-9 && b[1]<=3.25+1e-9; },
  start:function(k, d, b){ if(this.cur) return false;
    this.overN=false; var self0=this; if(this.done && !this.saved){ this.askSave(function(){ self0.start(k, d, b); }); return false; }   /* 第12回：保存していなければ聞く */
    if(!this.inside(b)){ var self=this, tmp={k:k, a:[this.V,this.p], b:b}, lo=0, hi=1; for(var i=0;i<30;i++){ var m=(lo+hi)/2; if(self.inside(self.at(tmp,m))) lo=m; else hi=m; }   /* 第11回：端まで動かす */
      if(lo<0.02){ toast(this.sec, "グラフの端に来たので、この向きにはこれ以上動かせない。反対向きに動かすか、「1つ戻す」を使おう。"); return false; }
      b=this.at(tmp,lo); }
    /* 第12回：途中で「初め」の点を通る（またはごく近くを通る）ときは、そこで止める。
       等温・断熱のあとは p が 0.25 きざみからずれるので、止めないと初めの点をとび越えてしまう */
    if(this.steps.length && !(this.eq(this.V,this.V0) && this.eq(this.p,this.p0))){ var self2=this, pth={k:k, a:[this.V,this.p], b:b}, dist=function(u){ var q=self2.at(pth,u); return Math.hypot((q[0]-self2.V0)/5,(q[1]-self2.p0)/3); };
      var bu=0, bd=1e9; for(var j=1;j<=200;j++){ var dj=dist(j/200); if(dj<bd){ bd=dj; bu=j/200; } }
      var l2=Math.max(0,bu-0.005), h2=Math.min(1,bu+0.005); for(var it=0;it<40;it++){ var m1=l2+(h2-l2)/3, m2=h2-(h2-l2)/3; if(dist(m1)<dist(m2)) h2=m2; else l2=m1; }
      bu=(l2+h2)/2; if(dist(bu)<0.006 && bu>0.02){ b=this.at(pth,bu); this.snapTo0=true; } }
    if(this.done){ this.steps=[]; this.done=null; }   /* サイクルが完了したあとは、新しく記録し直す */
    this.cur={k:k, d:d, a:[this.V,this.p], b:b, u:0, wk:this.wk}; this.run.state="run"; return true; },
  op:function(k, d){ if(k==="P" && !this.eq(this.p, this.pw())){ toast(this.sec, this.whyP()); return; } var b=this.target(k,d); if(!b) return; var used=this._used;
    if(this.start(k, String(d), b)===true && used){ var inp=this.sec.querySelector('.tgt[data-t="'+used+'"]'); if(inp) inp.value=""; } },   /* 第19回：目標まで動かしはじめたら、欄は空に戻す */
  /* 第14回：斜めに動かすときは、どんな装置ならこう変化するかをトーストで 1 行（右上がり＝⑤-1 ばね付きピストン、右下がり＝⑤-2 ピストン上の水） */
  diag:function(dv, dp){ var ok=this.start("L", dv+","+dp, [this.V+this.DV*dv, this.p+this.DP*dp]);
    if(ok!==false) toast(this.sec, (dv*dp>0)? 'この直線は、<b>ばね付きピストン</b>のような変化（体積に比例して圧力が変わる）。詳しくは <a href="#5-1">⑤-1</a> へ。'
      : 'この直線は、<b>ピストンの上の水が流れ出す</b>ような変化（体積が増えるほど圧力が下がる）。詳しくは <a href="#5-2">⑤-2</a> へ。', 5000); },
  weight:function(d){ if(this.cur) return; var self0=this; if(this.done && !this.saved){ this.askSave(function(){ self0.weight(d); }); return; } var k2=this.wk+d; if(k2<0 || k2>4){ toast(this.sec, d>0? "おもりは 4 個までにしよう。" : "おもりは乗っていない。"); return; }
    if(this.done){ this.steps=[]; this.done=null; }
    this.steps.push({k:"W", d:String(d), a:[this.V,this.p], b:[this.V,this.p], wk:this.wk}); this.wk=k2; this.sync(); },
  undo:function(){ if(this.cur || !this.steps.length){ if(!this.steps.length) toast(this.sec, "戻す操作がない。"); return; }
    var s=this.steps.pop(); this.V=s.a[0]; this.p=s.a[1]; this.wk=s.wk; this.done=null; this.overN=false; this.sync(); },
  whyP:function(){ return "定圧変化は、気体の圧力 p がおもりとつり合うとき（p ＝ 1.0 ＋ 0.5×おもりの数 ＝ "+this.pw().toFixed(2)+"）にできる。いまは p ＝ "+this.p.toFixed(2)+"。定積で p を合わせるか、おもりの数を変えよう。"; },
  /* ボタンの押せる・押せない（理由はトーストで） */
  sync:function(){ var self=this, sec=this.sec, ws=sec.querySelectorAll(".prepbox .wbtn"), hb=sec.querySelectorAll(".prepbox .hbtn");
    ws.forEach(function(b){ b.disabled=(self.kind!=="V"); if(b.disabled) b.dataset.why="おもりの乗せ下ろしは、ピストンを固定しているとき（定積）にする。"; else delete b.dataset.why; });
    if(this.kind==="P"){ var ok=this.eq(this.p, this.pw()); hb.forEach(function(b){ b.disabled=!ok; if(!ok) b.dataset.why=self.whyP(); else delete b.dataset.why; }); }
    /* 第15回：定圧を選んでいて今はできないとき、おもりの右に「どうすればできるか」 */
    var pn=sec.querySelector(".pnote"); if(pn){ var bad=(this.kind==="P" && !this.eq(this.p, this.pw()));
      if(bad){ var kk=(this.p-1)/0.5, ki=Math.round(kk), how;
        if(ki>=0 && Math.abs(kk-ki)<1e-6) how="「定積」にして、おもりを "+ki+" 個にすれば（いまは "+this.wk+" 個）";
        else { var Tneed=this.pw()*this.V*1e3/NR3; how="「定積」にして「"+Math.round(Tneed)+" K まで」"+(this.pw()>this.p? "加熱" : "冷却")+"し、圧力を "+this.pw().toFixed(2)+"×10⁵ Pa（おもり "+this.wk+" 個とつり合う圧力）にすれば"; }
        pn.innerHTML="⚠ 現在この変化はできません。"+how+"できるようになります。"; }
      pn.hidden=!bad; }
    if(this.kind==="P" || this.wk>0) this.showPw=true;
    /* 第17回：目標の欄。その変化で加熱・手の動きができないときは灰色で押せない。行ける範囲（グラフの中）を min・max に */
    var tI=sec.querySelector('.tgt[data-t="T"]'), vI=sec.querySelector('.tgt[data-t="V"]'), Vn=this.V, pn2=this.p, g=this.g, lo, hi;
    if(tI){ var offT=!(this.kind==="V" || this.kind==="P") || [].every.call(hb, function(b){ return b.disabled; }); tI.disabled=offT; tI.parentElement.classList.toggle("off", offT);
      if(this.kind==="V"){ lo=this.Tof(Vn,0.25); hi=this.Tof(Vn,3.25); } else { lo=this.Tof(0.5,pn2); hi=this.Tof(5.5,pn2); }
      tI.min=Math.ceil(lo/10)*10; tI.max=Math.floor(hi/10)*10; }
    if(vI){ var offV=!(this.kind==="T" || this.kind==="A"); vI.disabled=offV; vI.parentElement.classList.toggle("off", offV);
      if(this.kind==="T"){ lo=Math.max(0.5, pn2*Vn/3.25); hi=Math.min(5.5, pn2*Vn/0.25); } else { lo=Math.max(0.5, Vn*Math.pow(pn2/3.25,1/g)); hi=Math.min(5.5, Vn*Math.pow(pn2/0.25,1/g)); }
      vI.min=(Math.ceil(lo*10-1e-6)/10).toFixed(1); vI.max=(Math.floor(hi*10+1e-6)/10).toFixed(1); }
    /* 第45回：変化を切り替えたとき・状態が変わったときは、欄を今の値（灰色）にもどす */
    /* 第46回：今の値はおぼえておくだけ（欄をクリックしたときに灰色で出す）。状態が変わったら欄は空にもどす。クリック中なら灰色の値を入れかえる */
    this._cur={T:String(Math.round(this.Tof(Vn,pn2))), V:Vn.toFixed(2)};
    var self2=this; [tI,vI].forEach(function(e){ if(!e) return; var foc=(document.activeElement===e);
      if(foc && (e.value==="" || e.classList.contains("dflt"))){ e.value=self2._cur[e.dataset.t]; e.classList.add("dflt"); }
      else if(!foc){ e.value=""; e.classList.remove("dflt"); } }); },
  tick:function(dt){ var cu=this.cur; if(cu && !cu.drag){ cu.u=Math.min(1, cu.u+dt/this.SD); var q=this.at(cu, cu.u); this.V=q[0]; this.p=q[1];
      if(cu.u>=1){ if(this.snapTo0){ cu.b=[this.V0,this.p0]; this.snapTo0=false; } this.V=cu.b[0]; this.p=cu.b[1]; this.steps.push(cu); this.cur=null; this.run.state="idle"; this.check(); this.sync(); } }
    if(this.gg) this.gas.step(dt, this.gg.L, this.gg.h, 50*Math.sqrt(this.Tof(this.V,this.p)/300), 4);
    },   /* 第11回：「変化前」の図は止めておく */
  /* 第26回：ドラッグでの 1 回の変化を記録する（mid＝向きが変わって区切るとき） */
  endDrag:function(mid){ var cu=this.cur; if(cu && cu.drag){ cu.drag=false; if(Math.abs(cu.b[0]-cu.a[0])>1e-3){ this.steps.push(cu); } this.cur=null; if(!mid){ this.check(); } }
    if(!mid){ this.run.state="idle"; this.sync(); } },
  /* 同じ変化を続けて押したものを 1 つにまとめる */
  changes:function(){ var out=[]; this.steps.forEach(function(s){ if(s.k==="W") return; var l=out[out.length-1];
      if(l && l.k===s.k && l.d===s.d && Math.abs(l.b[0]-s.a[0])<1e-9 && Math.abs(l.b[1]-s.a[1])<1e-9){ l.b=s.b; } else out.push({k:s.k, d:s.d, a:s.a.slice(), b:s.b.slice(), wk:s.wk}); });
    return out; },
  /* 第11回：いまの変化（同じ操作を続けたものはひとまとめ）。動いている途中もふくめる。なければ null */
  curChange:function(){ var ch=this.changes(), l=ch[ch.length-1], cu=this.cur;
    if(cu){ var b=this.at(cu,cu.u); if(l && l.k===cu.k && l.d===cu.d && Math.abs(l.b[0]-cu.a[0])<1e-9 && Math.abs(l.b[1]-cu.a[1])<1e-9) return {k:cu.k, a:l.a, b:b, wk:l.wk}; return {k:cu.k, a:cu.a, b:b, wk:cu.wk}; }
    return l||null; },
  check:function(){ var ch=this.changes(); if(ch.length>=2 && this.near0()){ this.V=this.V0; this.p=this.p0; var l=this.steps[this.steps.length-1]; if(l) l.b=[this.V0,this.p0]; ch=this.changes();
      /* 第13回：行って同じ道を戻っただけ（p-V 図で囲まれた面積が 0）はサイクルとみなさない */
      var self3=this, Wnet=0; ch.forEach(function(c2){ Wnet+=self3.en(c2)[1]; });
      if(Math.abs(Wnet)<1){ this.note="初めの点 A に戻ったが、同じ道を行って戻っただけ（p-V 図で囲まれた面積が 0）なので、1 サイクルとはみなさない。別の道を通って戻ろう。"; return; }
      if(ch.length<=6){ this.done=ch; this.saved=false; this.popShow=true; } else { this.note="初めの点 A に戻ったが、6 回を超える操作だった。もう一度やってみよう。"; this.overN=true; } } },
  /* 変化の列を、④-1 の模式図が使える形にする */
  cyc:function(ch){ var self=this, pts={}, seg=[]; ch.forEach(function(c2,i){ var f=self.NMS[i], t=(i===ch.length-1)? self.NMS[0] : self.NMS[i+1]; pts[f]=c2.a; pts[t]=c2.b;
      seg.push({f:f, t:t, k:c2.k, nm:self.knm(c2)+self.dname(c2)}); }); return {pts:pts, seg:seg}; },
  /* 第17回：変化の名前（「変化」を除く）。直線は向きの矢印で「直線↗」など */
  knm:function(c2){ if(c2.k!=="L") return this.NM[c2.k].replace("変化",""); var a=c2.a, b=c2.b, r=b[0]>a[0], u=b[1]>a[1]; return "直線"+(r? (u? "↗" : "↘") : (u? "↖" : "↙")); },
  dname:function(c2){ var a=c2.a, b=c2.b; if(c2.k==="V") return b[1]>a[1]? "（加圧）" : "（減圧）"; return b[0]>a[0]? "（膨張）" : "（圧縮）"; },
  en:function(c2){ var s=cycSt({pts:{a:c2.a,b:c2.b}}, {f:"a",t:"b",k:c2.k}, 1); return [s.Q*1e3, s.W*1e3, s.dU*1e3]; },
  /* 上向きのシリンダー 1 本（パネルつき） */
  cyl:function(c, x0, yT, wB, hB, V, p, Tk, gas, live, lab, labCol, k, heat, wk, narrow){
    var pw=narrow? 84 : 94, cw=Math.min(78, (wB-pw)*0.36), cx=x0+pw+(narrow? 58 : 44)+cw/2, by=yT+hB-12, Lmax=hB-86, L=Lmax*V/6.2;
    ground(c, cx-cw/2-20, cx+cw/2+20, by+2);
    var F=new CylFrame(cx, by-6, "up");
    drawCylinder(c, F, {L:L, Lmax:Lmax+6, h:cw, T:Tk, gas:gas, r:2.6, pt:9, wall:6, lock:(k==="V"), hand:(k==="T"||k==="A"||k==="L"), rod:18,
      cont:(k==="T"? "bath" : "ins"), bathT:Tk, noInsLab:true, heater:(k!==null), heat:(live && (k==="V"||k==="P"||k==="L")? heat : 0), bathFlow:(live && k==="T"? heat : 0), clk:this.clk, thermo:true, thLen:16, p0:false, pvt:false});
    /* おもり（ピストンの上に積む） */
    var top=by-6-L-9; for(var i=0;i<wk;i++){ c.save(); c.fillStyle="#6d747d"; c.strokeStyle="#2b323c"; c.lineWidth=1; rrect(c, cx-cw*0.30, top-11*(i+1), cw*0.60, 10, 2); c.fill(); c.stroke(); c.restore(); }
    if(wk){ if(narrow) T(c, "おもり ×"+wk, cx+cw/2+10, top-6, {size:10, bold:true, col:"#3a414c", halo:true});
      else T(c, "おもり ×"+wk, cx, top-11*wk-7, {size:9.5, bold:true, col:"#3a414c", halo:true, align:"center"}); }   /* 第43回：広い画面は右に「操作」のパネルがあるので、おもりの上に */
    cvPanel(c, x0+6, yT+24, pw, p, V, Tk, {hc:29, lab:lab, labCol:labCol, U:true}); if(lab==="現在"){ this._pb=yT+24+4*33+OYW; if(!(this.done && this.done.length)) this._pr=this._pb/(this.cv._H||1); }   /* 第33回 */
    if((k==="T" || k==="A") && lab==="現在"){ if(narrow) T(c, "↕ ドラッグ", cx+cw/2+12, by-6-L-34, {size:11, bold:true, col:"#9c4e06", halo:true});   /* 第26回 */
      else T(c, "↕ ドラッグ", cx, by-6-Lmax-18, {size:11, bold:true, col:"#9c4e06", halo:true, align:"center"}); }   /* 第43回：広い画面はシリンダーの上に */
    return {L:L, h:cw, cx:cx, yB:by-6, Lmax:Lmax}; },
  draw:function(){
    var self=this, done=this.done, nF=done? done.length : 0;
    /* 第42回：「操作」のパネルを、変化の矢印と「現在」のあいだに入れる（exS だけ下げ、図を高くする） */
    var exS=(this.cv.clientWidth||0)<700? Math.round((this._ophMax||40)+12) : 0; this._exS=exS;   /* 第43回：広い画面はピストンの右上に置くので下げない */
    var f=fitCanvas(this.cv, function(W){ var nar=W<700, main=nar? clamp(W*4.1, 1480, 1640) : (nF? clamp(W*0.46, 500, 550) : m3Cap(self, OYW+clamp(W*0.46, 500, 550)+exS)-OYW-exS), extra=0;   /* 第13回：U のタイルのぶん高く。第42回：上限は exS もふくめた全体にかける */
      if(nF){ var cols=nar? 2 : nF, rows=Math.ceil(nF/cols); extra=rows*(nar? 210 : 230)+70+(nF+5)*24+120; } return OYW+main+extra+exS; }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H); c.translate(0,OYW); H-=OYW;   /* 第16回：上に「表示 気体の仕事」のぶんのすき間 */
    var narrow=W<700, mainH=narrow? clamp(W*4.1, 1480, 1640) : (nF? clamp(W*0.46, 500, 550) : H-exS), cu=this.cur, live=!!cu, kNow=cu? cu.k : this.kind, V=this.V, p=this.p, Tk=this.Tof(V,p);
    var e=cu? this.en({k:cu.k, a:cu.a, b:this.at(cu,cu.u)}) : null, heat=e? (e[0]>1? 1 : e[0]<-1? -1 : 0) : 0;
    /* 区画：左＝初めと現在のシリンダー、まん中＝p-V 図、右＝熱力学第一法則の棒 */
    var L1=narrow? [0,0,W,mainH*0.33] : [0,0,W*0.36,mainH], PVr=narrow? [0,mainH*0.33+exS,W,mainH*0.67+exS] : [W*0.36,0,W*0.70,mainH],   /* 第43回：左の列を 0.32→0.36（ピストンの右上に「操作」） */ Br=narrow? [0,mainH*0.68+exS,W,mainH+exS] : [W*0.71,mainH*0.04,W,mainH];
    var hB=(L1[3]-L1[1]-40)/2, T0=this.Tof(this.V0,this.p0);
    /* 第11回：上の図は「変化前」…いまの変化（同じ操作を続けたまとまり）が始まる前の状態。静止図で、手などはかかない */
    var cc0=this.curChange(), Vb=cc0? cc0.a[0] : this.V0, pb=cc0? cc0.a[1] : this.p0, wb=cc0? (cc0.wk||0) : this.wk;
    var g0=this.cyl(c, L1[0], L1[1], L1[2]-L1[0], hB, Vb, pb, this.Tof(Vb,pb), this.gas0, false, "変化前", "#14171c", null, 0, wb, narrow); this.gg0=g0;
    var ax=L1[0]+(narrow? 84 : 94)+80; blockArrow(c, ax, L1[1]+hB+2, ax, L1[1]+hB+36, 13, "#9aa1ab");
    if(narrow) placeOpPanel(this, L1[0]+6, W-12, OYW+L1[1]+hB+42);   /* 第42回：せまい画面は矢印のすぐ下・「現在」の上 */
    var g1=this.cyl(c, L1[0], L1[1]+hB+40+exS, L1[2]-L1[0], hB, V, p, Tk, this.gas, live, "現在", "#c0392b", kNow, heat, this.wk, narrow); this.gg=g1;
    if(!narrow) placeOpPanel(this, g1.cx+g1.h/2+16, L1[2]-(g1.cx+g1.h/2+16)+34, OYW+L1[1]+hB+30);   /* 第44回：「現在」のピストンの右上。上端は「変化前」と「現在」のあいだ（矢印の文字のすぐ下） */
    T(c, cu? (cu.k==="L"? this.knm({k:"L", a:cu.a, b:cu.b})+"の変化" : this.NM[cu.k])+"中" : this.NM[this.kind]+"を選んでいる", ax+22, L1[1]+hB+20, {size:11.5, bold:true, col:cu? this.CC[cu.k] : "#3a414c", halo:true});
    /* p-V 図 */
    graphTitle(c, "p-V 図（変化の記録）", PVr[0]+20, PVr[1]+20);
    var pvMid=PVr[1]+(PVr[3]-PVr[1])*0.52;
    var popRoom=done? 66 : 0;   /* 第17回：完了のポップは p-V 図の上（グラフと重ねない） */
    var P=plotFrame(c, PVr[0]+54, pvMid-34, PVr[2]-12, PVr[1]+40+popRoom, PV3.V, PV3.p, {xl:"V〔×10⁻² m³〕", yl:"p〔×10⁵ Pa〕", xstep:1, ystep:1});
    /* 第14回：p-V 図の右上に「温度の表示」「等温曲線」のスイッチ（初めはどちらも ON） */
    if(!this.ck){ this.showT=true; this.showIso=true; this.ck=cvChecks(this.cv.parentElement, [["t","温度の表示",true],["iso","等温曲線",true]], function(k,on){ if(k==="t") self.showT=on; else self.showIso=on; self.draw(); }); }
    this.ck.place(P.x1, PVr[1]+6+OYW);
    if(this.showIso) isoLines(c, P, [900,600,300], NR3/1e3, PV3.V, PV3.p);
    if(this.showW && cc0 && cc0.k!=="V" && cc0.k!=="W") workFill(c, P, function(uu){ return self.at({k:cc0.k, a:cc0.a, b:cc0.b}, uu); }, 1, 3.45);   /* 第16回：直近の変化の仕事 */
    var segs=this.steps.filter(function(s){ return s.k!=="W"; }); if(cu) segs=segs.concat([{k:cu.k, a:cu.a, b:cu.b, u:cu.u}]);
    segs.forEach(function(sg){ var uu=(sg.u===undefined)? 1 : sg.u; c.save(); c.strokeStyle=self.CC[sg.k]; c.lineWidth=2.6; c.beginPath();
      for(var i=0;i<=24;i++){ var q=self.at(sg, uu*i/24); if(i) c.lineTo(P.X(q[0]),P.Y(q[1])); else c.moveTo(P.X(q[0]),P.Y(q[1])); } c.stroke(); c.restore();
      if(uu>=1){ var m=self.at(sg,0.45), n2=self.at(sg,0.6); arrow(c, P.X(m[0]),P.Y(m[1]),P.X(n2[0]),P.Y(n2[1]), self.CC[sg.k], 1.6, 8); } });
    /* 頂点（まとめた変化の終わり）と温度 */
    var ch=this.changes(), used=[];
    /* 第48回：温度の文字は、すぐ上（下）に別の点があれば反対がわに置く（A の 300 K も動かす）。定積で加熱すると、新しい点は A の真上に来るため */
    var pts=[[P.X(this.V0),P.Y(this.p0)],[P.X(V),P.Y(p)]]; ch.forEach(function(c2){ pts.push([P.X(c2.b[0]),P.Y(c2.b[1])]); });
    var lab=function(V2,p2,Tq,txt){ var X=P.X(V2), Y=P.Y(p2), up=false, dn=false;
      pts.forEach(function(q){ var dX=Math.abs(q[0]-X), dY=q[1]-Y; if(dX<40 && Math.abs(dY)>2 && Math.abs(dY)<40){ if(dY<0) up=true; else dn=true; } });
      var dy=(up && !dn)? +16 : -12;
      used.forEach(function(u2){ if(Math.abs(u2[0]-X)<40 && Math.abs(u2[1]-(Y+dy))<14) dy=(dy<0)? +16 : -12; }); used.push([X,Y+dy]);
      dot(c, X, Y, 4, "#3a414c"); if(self.showT) ptTemp(c, X, Y, Tq, {dy:dy}); if(txt) T(c, txt, X-8, Y+14, {size:12, bold:true, align:"right", halo:true}); };
    lab(this.V0, this.p0, T0, "A");
    ch.forEach(function(c2,i){ if(i===ch.length-1 && self.eq(c2.b[0],self.V0) && self.eq(c2.b[1],self.p0)) return; lab(c2.b[0], c2.b[1], self.Tof(c2.b[0],c2.b[1]), self.done? self.NMS[i+1] : ""); });
    if(cc0){ c.save(); c.strokeStyle="#14171c"; c.lineWidth=1.6; c.beginPath(); c.arc(P.X(Vb), P.Y(pb), 7.5, 0, 7); c.stroke(); c.restore(); T(c, "変化前", P.X(Vb)-12, P.Y(pb)+1, {size:11, bold:true, col:"#14171c", align:"right", halo:true}); }   /* 第15回：温度の文字と重ならないよう左に */
    dot(c, P.X(V), P.Y(p), 6.5, "#c0392b");   /* 第14回：いまの点の温度は書かない（頂点の温度と 2 か所になるため） */
    /* T-V 図（たためる） */
    /* 第16回：6 回をこえて A に戻ったときは、p-V 図の上に大きく */
    if(this.overN){ var bw2=Math.min(P.x1-P.x0, 430), bx2=(P.x0+P.x1)/2; c.save(); c.fillStyle="rgba(253,236,234,.97)"; c.strokeStyle="#c0392b"; c.lineWidth=1.6; c.shadowColor="rgba(0,0,0,.18)"; c.shadowBlur=8;
      rrect(c, bx2-bw2/2, P.y1+24, bw2, 44, 10); c.fill(); c.shadowBlur=0; c.stroke(); c.restore();
      T(c, "初めの点 A に戻ったが、6 回を超える操作だった。", bx2, P.y1+38, {size:bw2<380? 11 : 12.5, bold:true, col:"#a03028", align:"center"}); T(c, "もう一度やってみよう。", bx2, P.y1+56, {size:bw2<380? 11 : 12.5, bold:true, col:"#a03028", align:"center"}); }
    tvButton(this.sec, this, PVr[0]+20, pvMid-4+OYW);
    if(this.tvOpen){ var Q=tvFrame(c, PVr[0]+54, PVr[3]-34, PVr[2]-12, pvMid+44);
      segs.forEach(function(sg){ var uu=(sg.u===undefined)? 1 : sg.u; c.save(); c.strokeStyle=self.CC[sg.k]; c.lineWidth=2.6; c.beginPath();
        for(var i=0;i<=24;i++){ var q=self.at(sg, uu*i/24), Tq=Math.min(self.Tof(q[0],q[1]),1190); if(i) c.lineTo(Q.X(q[0]),Q.Y(Tq)); else c.moveTo(Q.X(q[0]),Q.Y(Tq)); } c.stroke(); c.restore(); });
      dot(c, Q.X(this.V0), Q.Y(T0), 4, "#3a414c"); T(c, "A", Q.X(this.V0)-8, Q.Y(T0)+14, {size:11.5, bold:true, align:"right", halo:true});
      dot(c, Q.X(V), Q.Y(Math.min(Tk,1190)), 6, "#c0392b"); }
    /* つり合いの圧力（おもり） */
    /* 第15回：おもりを乗せたあと、または定圧を選んだあとから出す */
    if(this.showPw){ c.save(); c.setLineDash([2,4]); c.strokeStyle="rgba(181,137,0,.75)"; c.beginPath(); c.moveTo(P.X(0), P.Y(this.pw())); c.lineTo(P.X(6), P.Y(this.pw())); c.stroke(); c.restore();
    /* 第13回：等温線の温度の文字と重ならないよう、左はしに短く */
    var lgx=P.X(0)+96, lgy=P.y1-14;   /* 第16回：p 軸の外（軸の名前の右、枠の上）に */ c.save(); c.setLineDash([2,4]); c.strokeStyle="rgba(181,137,0,.9)"; c.lineWidth=1.6; c.beginPath(); c.moveTo(lgx, lgy); c.lineTo(lgx+22, lgy); c.stroke(); c.restore();
    T(c, "つり合いの圧力（おもり "+this.wk+" 個）", lgx+27, lgy, {size:10, bold:true, col:"#8a6a00", halo:true}); }   /* 第13回：線の上ではなく、左上に凡例として */
    if(!this.pop) this.ui12();
    if(done){ this.pop.style.left=Math.round((P.x0+P.x1)/2)+"px"; this.pop.style.top=Math.round(PVr[1]+38+OYW)+"px"; if(this.popShow){ this.pop.classList.remove("show"); void this.pop.offsetWidth; this.pop.classList.add("show"); this.popShow=false; } this.pop.hidden=false; }
    else { this.pop.hidden=true; this.pop.classList.remove("show"); }
    if(this.renote) this.renote.hidden=!done;
    /* 熱力学第一法則（いまの変化、なければ最後の変化） */
    var lastC=cc0;   /* 第11回：同じ操作を続けたものはひとまとめにして表示 */
    /* 第15回：右の区画は「エネルギー」と「状態・速度分布」のタブ（shin-phys の熱力学のページにならう） */
    if(!this.rt){ this.rtab="E"; var wrp=this.cv.parentElement, dv=document.createElement("div"); dv.className="rtabs"; dv.innerHTML='<button type="button" data-t="E" class="on">エネルギー</button><button type="button" data-t="S">状態・速度分布</button>'; wrp.appendChild(dv); this.rt=dv;
      dv.querySelectorAll("button").forEach(function(b){ b.addEventListener("click", function(){ self.rtab=b.dataset.t; dv.querySelectorAll("button").forEach(function(x){ x.classList.toggle("on", x===b); }); self.draw(); }); }); }
    this.rt.style.left=Math.round(Br[0]+8)+"px"; this.rt.style.top=Math.round(Br[1]+2+OYW)+"px"; this.rt.style.width=Math.round(Br[2]-Br[0]-16)+"px";
    var B0=[Br[0]+8, Br[1]+40, Br[2]-8, Br[3]-8], BH=B0[3]-B0[1];
    /* 第17回：右の区画をカードのように（まわりより少しだけ色を変える） */
    c.save(); c.fillStyle="rgba(237,233,225,.55)"; c.shadowColor="rgba(20,23,28,.10)"; c.shadowBlur=10; c.shadowOffsetY=2; rrect(c, Br[0]+2, Br[1]+30, Br[2]-Br[0]-4, Br[3]-Br[1]-30, 14); c.fill(); c.restore();
    if(this.rtab==="E"){
      var E=lastC? this.en(lastC) : [0,0,0]; barsQWU(c, B0[0], B0[1], B0[2], B0[1]+BH*0.50, [E[0], -E[1], E[2]], 7000, "直近の変化 の\n熱力学第一法則の各要素の値", true);
      /* これまでの履歴（④-1 の右上の表と同じ形） */
      var hy=B0[1]+BH*0.54, HL=ch.slice(), cuC=cc0, cw3=(B0[2]-B0[0])/4.3; if(cu && cuC && (!HL.length || HL[HL.length-1].a!==cuC.a)) HL=HL.concat([cuC]);
      if(cu && cuC && HL.length && ch.length && cuC.a===ch[ch.length-1].a) HL[HL.length-1]=cuC;
      c.save(); c.strokeStyle="#d5cfc3"; c.beginPath(); c.moveTo(B0[0], hy-8); c.lineTo(B0[2], hy-8); c.stroke(); c.restore();
      T(c, "これまでの変化の履歴〔J〕", B0[0], hy+6, {size:12.5, bold:true});
      var hx=B0[0], yh=hy+28; SYM(c,"Q",null,hx+cw3*2.2,yh,{size:12,bold:true,col:COL.heat,align:"right"}); symW(c,"された",hx+cw3*3.25,yh,{size:12,bold:true,col:COL.work,align:"right"}); T(c,"ΔU",hx+cw3*4.25,yh,{size:12,bold:true,col:COL.dU,align:"right"});
      var maxR=Math.max(1, Math.floor((B0[3]-yh-34)/21)), st0=Math.max(0, HL.length-maxR), sq=0, sw=0, su=0;
      if(!HL.length) T(c, "（まだ変化していない）", hx, yh+24, {size:11.5, col:COL.sub});
      HL.forEach(function(c2,i){ var r=self.en(c2); sq+=r[0]; sw-=r[1]; su+=r[2]; if(i<st0) return; var y=yh+21*(i-st0+1);
        var nmA=self.NMS[i]||"?", nmB=self.NMS[i+1]||"?", ing=(cu && i===HL.length-1);
        if(!ing && i===HL.length-1 && self.eq(c2.b[0],self.V0) && self.eq(c2.b[1],self.p0)) nmB="A";   /* 第17回：A に戻ったら A */
        T(c, nmA+"→"+(ing? "（途中）" : nmB)+" "+self.knm(c2), hx, y, {size:11, bold:true, col:self.CC[c2.k]});
        [r[0],-r[1],r[2]].forEach(function(v,k2){ T(c, sgn(v), hx+cw3*(2.2+k2*1.025), y, {size:11.5, col:[COL.heat,COL.work,COL.dU][k2], align:"right"}); }); });
      if(HL.length){ var yt2=yh+21*(Math.min(HL.length,maxR)+1)+6; c.save(); c.strokeStyle="#d5cfc3"; c.beginPath(); c.moveTo(hx, yt2-13); c.lineTo(B0[2], yt2-13); c.stroke(); c.restore();
        T(c, "合計", hx, yt2, {size:11.5, bold:true}); [sq,sw,su].forEach(function(v,k2){ T(c, sgn(v), hx+cw3*(2.2+k2*1.025), yt2, {size:11.5, bold:true, col:[COL.heat,COL.work,COL.dU][k2], align:"right"}); });
        if(st0>0) T(c, "（初めの "+st0+" 回分は省略）", B0[2], yh, {size:9.5, col:COL.sub, align:"right"}); }
    } else {
      /* 状態：p・V・T・U のタイル（2×2）と、速さの分布（ヘリウム、2-3 と同じ） */
      var tw=(B0[2]-B0[0]-8)/2, th=54, Ttiles=[["圧力 p", p.toFixed(2), "×10⁵ Pa", "#ff6b9a", "#1b2230"],["体積 V", V.toFixed(2), "×10⁻² m³", "#6fc3ff", "#1b2230"],["温度 T", String(Math.round(Tk)), "K", "#ffc24b", "#1b2230"],["内部エネルギー U", String(Math.round(1.5*NR3*Tk)), "J", "#5b2a9e", "#ece3fb"]];
      Ttiles.forEach(function(r,i){ var x=B0[0]+(i%2)*(tw+8), y=B0[1]+Math.floor(i/2)*(th+8); c.save(); c.fillStyle=r[4]; rrect(c, x, y, tw, th, 10); c.fill(); c.restore();
        var lt=(i===3); T(c, r[0], x+10, y+14, {size:10.5, bold:true, col:lt? "#6b4a9a" : "#c9d3e0"}); c.save(); c.font="800 21px "+FONT; var vw=c.measureText(r[1]).width; c.restore();
        T(c, r[1], x+10, y+38, {size:21, bold:true, col:r[3]}); T(c, r[2], x+16+vw, y+40, {size:10, col:lt? "#8a72ad" : "#9fb0c4"}); });
      T(c, "単原子分子の理想気体 1 mol（pV＝nRT、U＝3/2 nRT）", B0[0], B0[1]+2*(th+8)+8, {size:10.5, col:COL.sub});
      var gy=B0[1]+2*(th+8)+30; graphTitle(c, "分子の速さの分布（ヘリウム）", B0[0]+4, gy);
      var D=plotFrame(c, B0[0]+30, B0[3]-30, B0[2]-6, gy+34, [0,3500], [0,1], {noYt:true, xl:"v〔m/s〕", yl:"分子の数の割合", xstep:1000});
      var fv2=function(Tq,v){ var a=0.004/(2*RGAS*Tq); return v*v*Math.exp(-a*v*v)*Math.pow(a,1.5); }, mx2=0; for(var vv=0; vv<=3500; vv+=20) mx2=Math.max(mx2, fv2(300,vv)); mx2*=2;   /* 第17回：縦軸は固定（300 K の山が高さの半分）。温度を変えても 300 K の形は変わらない */
      [[300,"#69717d",[5,4]],[Math.max(Tk,60),"#e0457b",null]].forEach(function(o){ c.save(); c.strokeStyle=o[1]; c.lineWidth=o[2]? 1.6 : 2.6; if(o[2]) c.setLineDash(o[2]); c.beginPath();
        for(var v=0; v<=3500; v+=25){ var y=D.Y(Math.min(1.02, fv2(o[0],v)/mx2*0.95)); if(v) c.lineTo(D.X(v),y); else c.moveTo(D.X(v),y); } c.stroke();
        if(!o[2]){ c.lineTo(D.X(3500),D.Y(0)); c.lineTo(D.X(0),D.Y(0)); c.closePath(); c.globalAlpha=0.16; c.fillStyle=o[1]; c.fill(); } c.restore(); });
      var vr=function(Tq){ return Math.sqrt(3*RGAS*Tq/0.004); }, l2=[[vr(300),"#69717d",300],[vr(Math.max(Tk,60)),"#e0457b",Math.max(Tk,60)]], same2=Math.abs(D.X(l2[0][0])-D.X(l2[1][0]))<74;
      l2.forEach(function(o,i){ if(o[0]>3490) return; var x=D.X(o[0]); c.save(); c.setLineDash([3,3]); c.strokeStyle=o[1]; c.lineWidth=1.3; c.beginPath(); c.moveTo(x, D.Y(0)); c.lineTo(x, D.Y(Math.min(1.02, fv2(o[2],o[0])/mx2*0.95))); c.stroke(); c.restore();
        T(c, "平均 "+Math.round(o[0]), x, D.Y(0)-9-(same2 && i? 15 : 0), {size:11, bold:true, col:o[1], align:"center", halo:true}); });
      T(c, "点線＝300 K、実線＝いまの温度 "+Math.round(Tk)+" K", D.x1, gy+18, {size:10.5, col:COL.sub, align:"right", halo:true});
    }
    /* 1 サイクル完了：④-1 と同じ模式図の流れと、表 */
    if(done){ var C=this.cyc(done), y0=mainH+44+exS, cols=narrow? 2 : nF, rows=Math.ceil(nF/cols), ga=narrow? 18 : 22, fw=(W-16-(cols-1)*ga)/cols, fh=narrow? 200 : 220;
      c.save(); c.fillStyle="#fae4c8"; rrect(c, 6, y0-14, 196, 32, 10); c.fill(); c.restore(); T(c, "1 サイクルの流れ", 16, y0+2, {size:17, bold:true, col:"#9c4e06"});
      for(var j=0;j<nF;j++){ var fx=8+(j%cols)*(fw+ga), fy=y0+18+Math.floor(j/cols)*(fh+10);
        S41.frame.call(S41, c, C, j, fx, fy, fw, fh, {u:1, live:false, lift:(done[j].wk? 0 : null)});
        if(j+1<nF && (j%cols)<cols-1) blockArrow(c, fx+fw+3, fy+fh/2, fx+fw+ga-4, fy+fh/2, 8, "#b0806a"); }
      var ty=y0+18+rows*(fh+10)+20, tx=12, cw2=narrow? (W-24)/4.6 : 120, rowsE=done.map(function(c2){ return self.en(c2); }), qi=0, qo=0, wsum=0;
      T(c, "熱と仕事〔J〕", tx, ty, {size:12.5, bold:true});
      SYM(c,"Q",null,tx+cw2*1.6,ty+22,{size:12.5,bold:true,col:COL.heat,align:"right"}); symW(c,"した",tx+cw2*2.6,ty+22,{size:12.5,bold:true,col:COL.work,align:"right"}); T(c,"ΔU",tx+cw2*3.6,ty+22,{size:12,bold:true,col:COL.dU,align:"right"});
      rowsE.forEach(function(r,i){ var y=ty+22+24*(i+1); T(c, C.seg[i].f+"→"+C.seg[i].t+(narrow? "" : "　"+C.seg[i].nm), tx, y, {size:11, bold:true});
        [r[0],r[1],r[2]].forEach(function(v,k2){ T(c, sgn(v), tx+cw2*(1.6+k2), y, {size:11.5, col:[COL.heat,COL.work,COL.dU][k2], align:"right"}); });
        if(r[0]>0) qi+=r[0]; else qo-=r[0]; wsum+=r[1]; });
      /* 第17回：合計の行 */
      var yS=ty+22+24*(nF+1)+6, sm=[0,0,0]; rowsE.forEach(function(r){ sm[0]+=r[0]; sm[1]+=r[1]; sm[2]+=r[2]; });
      c.save(); c.strokeStyle="#d5cfc3"; c.beginPath(); c.moveTo(tx, yS-14); c.lineTo(tx+cw2*3.8, yS-14); c.stroke(); c.restore();
      T(c, "合計", tx, yS, {size:11.5, bold:true}); sm.forEach(function(v,k2){ T(c, sgn(Math.abs(v)<0.5? 0 : v), tx+cw2*(1.6+k2), yS, {size:11.5, bold:true, col:[COL.heat,COL.work,COL.dU][k2], align:"right"}); });
      var yt=yS+30; c.save(); c.strokeStyle="#d5cfc3"; c.beginPath(); c.moveTo(tx, yt-14); c.lineTo(tx+cw2*3.8, yt-14); c.stroke(); c.restore();
      var line=function(y,html){ T(c, html, tx, y, {size:12, bold:true}); };
      SYM(c,"Q","in",tx,yt,{size:12,bold:true,col:COL.heat}); T(c," = "+Math.round(qi)+" J（受け取った熱の合計）", tx+24, yt, {size:12, bold:true, col:COL.heat});
      SYM(c,"Q","out",tx,yt+22,{size:12,bold:true,col:COL.heat}); T(c," = "+Math.round(qo)+" J（放出した熱の合計）", tx+30, yt+22, {size:12, bold:true, col:COL.heat});
      var ww=symW(c,"した",tx,yt+44,{size:12,bold:true,col:COL.work}); T(c," = "+Math.round(wsum)+" J（1 周で気体がした仕事 ＝ 囲まれた面積）", tx+ww, yt+44, {size:12, bold:true, col:COL.work});
      if(qi>0){ SYM(c,"e",null,tx,yt+66,{size:13,bold:true}); T(c," = "+(wsum/qi).toFixed(3)+"（熱効率）", tx+10, yt+66, {size:12.5, bold:true}); } }
    c.translate(0,-OYW); H+=OYW; notebook(c,W,H);
    var n=ch.length, mh='いまの状態：'+tex("p")+' = <span class="num">'+p.toFixed(2)+'</span>×10⁵ Pa　'+tex("V")+' = <span class="num">'+V.toFixed(2)+'</span>×10⁻² m³　'+tex("T")+' = <span class="num">'+Math.round(Tk)+'</span> K　（変化 '+n+' 回）'+
      (done? '<br><b>1 サイクル完了</b>：下に、変化の流れと熱・仕事の表を出した。' : this.note? '<br>'+this.note : '<br>6 回以内の変化で初めの点 A に戻ると、1 サイクル完了。');
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ③-4 モル比熱（第9回で ③-3 から番号を 1 つずらした） ----------------
   第3回：thermal-energy.html の ①-4（比熱）と同じ並び。左＝定積、まん中＝定圧、右＝2 つの T-t グラフ。
   同じヒーターで同じ熱量を加え、温度の上がり方の違いでモル比熱の違いを見る（1 mol、300 K から） */
var S33 = {
  DUR:6, T0:300, op:"heat",   /* 第37回：操作「加熱する（300 K から）｜冷却する（400 K から）」 */ COLS:["#1f6fb2","#b5651d"], COLD:["#7b3fd4","#0f8a6e"],   /* 第13回：二原子分子は色を変える（定積＝紫、定圧＝青緑） */
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.A=new Gas(20, 331); this.B=new Gas(20, 332); this.A2=new Gas(20, 333); this.B2=new Gas(20, 334); this.clk=0;
    this.run=new Runner({ startText:function(){ return self.op==="cool"? "▶ スタート（冷却する）" : "▶ スタート（加熱する）"; }, step:function(dt){ self.clk+=dt; self.mv(dt); self.tb.sync(); return self.run.t>=self.DUR; }, draw:function(){ self.draw(); }, reset:function(){}, info:function(){ return ''; } });
    this.run.bind(sec);
    this.tb=wireTimeBar(sec, this.run, function(){ return self.DUR; }, function(){});
    this.og=objGrid(sec, true);   /* 第5回：thermal-energy ①-2 と同じ。箱から図のシリンダーへ点線。左にスタート類とグラフ */
    /* 第9回：時間バーは「リセット」の右、「すべて最初の設定に戻す」はその行の右はし */
    var btns=sec.querySelector(".playbar .btns"), tbar=sec.querySelector(".playbar .tbar"), ra=sec.querySelector(".playbar .resetall");
    if(btns && tbar){ btns.appendChild(tbar); } if(btns && ra){ btns.appendChild(ra); ra.classList.add("rsend"); }
    /* 第37回：時間バーを半分にして「すべて最初の設定に戻す」もいっしょに左へ。空いた右に「操作　加熱する｜冷却する」（thermal-energy ①-5 の「組み合わせ」と同じ目立つボタン） */
    if(btns){ var ob=document.createElement("div"); ob.className="subbtns op34"; ob.innerHTML='<span class="subcap">操作</span>'+
        '<button class="b seg on" type="button" data-g="op34" data-v="heat" aria-pressed="true">加熱する</button><button class="b seg" type="button" data-g="op34" data-v="cool" aria-pressed="false">冷却する</button>';
      btns.appendChild(ob);
      this.sop=wireSeg(sec, "op34", function(v){ if(self.op===v) return; self.op=v; self.run.reset(); self.tb.sync(); self._mh=null; self.draw(); }); }
    var pbar=sec.querySelector(".playbar"), ogEl=sec.querySelector(".og"); if(pbar && ogEl){ ogEl.parentNode.insertBefore(pbar, ogEl); pbar.classList.add("pb34"); }   /* 1 行に並ぶよう、行の幅いっぱいに出す */
    /* 第9回：下の段（二原子分子）は、たたんでおき、押すと開く */
    this.cv.parentElement.insertAdjacentHTML("afterend", '<details class="di34"><summary>二原子分子の場合（クリックで開く）</summary><div class="cvwrap cv2w"><canvas class="c2"></canvas></div></details>');   /* 第11回：下の注は消す */
    this.cv2=sec.querySelector("canvas.c2"); this.dt=sec.querySelector("details.di34");
    this.dt.addEventListener("toggle", function(){ self.draw(); });
    sec.querySelector(".resetall").addEventListener("click", function(){ resetSlow(sec,self.run); self.op="heat"; if(self.sop) self.sop.set("heat"); self.run.reset(); self.tb.sync(); self._mh=null; self.draw(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.clk+=dt; self.mv(dt); self.draw(); } });
    this.draw();
  },
  Tst:function(){ return this.op==="cool"? 400 : this.T0; },   /* はじめの温度：加熱は 300 K、冷却は 400 K */
  CV:function(mol){ return (mol==="di"? 2.5 : 1.5)*RGAS; },
  rate:function(){ return 1.5*RGAS*100/this.DUR; },                     /* ヒーターの熱［J/s］：単原子分子の定積がちょうど 100 K 上がる（2 つの段で同じ） */
  Ts:function(t, mol){ var sg=(this.op==="cool")? -1 : 1, T0=this.Tst(), Q=this.rate()*clamp(t,0,this.DUR), cv=this.CV(mol); return [T0+sg*Q/cv, T0+sg*Q/(cv+RGAS), Q]; },   /* 冷却は同じ速さで熱を取り去る */
  mv:function(dt){ var a=this.Ts(this.run.t,"mono"), b=this.Ts(this.run.t,"di");
    if(this.ga) this.A.step(dt, this.ga.L, this.ga.h, 50*Math.sqrt(a[0]/300), 5); if(this.gb) this.B.step(dt, this.gb.L, this.gb.h, 50*Math.sqrt(a[1]/300), 5);
    if(this.ga2) this.A2.step(dt, this.ga2.L, this.ga2.h, 50*Math.sqrt(b[0]/300), 5); if(this.gb2) this.B2.step(dt, this.gb2.L, this.gb2.h, 50*Math.sqrt(b[1]/300), 5); },
  /* 式を 1 行（["C","V"] は添字つき） */
  eq:function(c, x, y, parts, col, fs){ fs=fs||12; var x0=x; parts.forEach(function(pt){ if(typeof pt==="string") x+=T(c, pt, x, y, {size:fs, bold:true, col:col, halo:true}); else x+=SYM(c, pt[0], pt[1], x, y, {size:fs+0.5, bold:true, col:col, halo:true}); }); return x-x0; },
  tier:function(cv, mol, gA, gB, og){
    var self=this, wide=(this.cv.parentElement.clientWidth>=760);
    var f=fitCanvas(cv, function(W){ return wide? clamp(W*0.23, 250, 280) : clamp(W*1.2, 450, 520)+22; }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var t=this.run.t, T2=this.Ts(t,mol), di=(mol==="di"), running=this.run.state==="run";
    var gw=wide? W*0.40 : W, c1=wide? gw+(W-gw)/2 : W/2, figH=wide? H : (H-22)*0.56+22,   /* 第38回：せまい画面は定圧の式が 3 行になったぶん図の段を 22px 高く */ anc=[];
    var V0=RGAS*this.Tst()/1e5*100, cool=(this.op==="cool");   /* 定積のシリンダーの体積は、はじめの状態（1.0×10⁵ Pa）のまま */
    for(var i=0;i<2;i++){
      var R=wide? {x:(i? c1 : gw), w:(i? W-c1 : c1-gw)} : {x:i*W/2, w:W/2};
      var h=Math.min(64, R.w*0.30), ox=wide? R.x+Math.max(h/2+34, R.w*0.30) : R.x+R.w*0.5, baseY=figH-(wide? 26 : 62+22), Lmax=baseY-(wide? 74 : 66), Tk=T2[i], Vv=i? RGAS*Tk/1e5*100 : V0, L=Lmax*Vv/4.6;
      var g={L:L, h:h}; if(di){ if(i===0) this.ga2=g; else this.gb2=g; } else { if(i===0) this.ga=g; else this.gb=g; }
      ground(c, ox-h/2-30, ox+h/2+30, baseY+13);
      drawCylinder(c, new CylFrame(ox, baseY, "up"), {L:L, Lmax:Lmax, h:h, T:Tk, gas:i? gB : gA, r:3.8, pt:11, lock:(i===0), rotDi:di, clk:this.clk, cont:"ins", noInsLab:true, heater:true, heat:(running? (cool? -1 : 1) : 0), thermo:true, thLen:18});
      if(i===1 && (running || t>0)){ var yb=Math.max(baseY-L-30, baseY-Lmax+24);
        if(cool){ blockArrow(c, ox+h/2+20, yb-22, ox+h/2+20, yb+10, 8, "#5cc47a"); T(c, "仕事（外から）", ox+h/2+34, yb-8, {size:10.5, bold:true, col:COL.work, halo:true}); }   /* 第37回：冷却では外から押しこまれる */
        else { blockArrow(c, ox+h/2+20, yb+10, ox+h/2+20, yb-22, 8, "#5cc47a"); T(c, "仕事", ox+h/2+34, yb-8, {size:10.5, bold:true, col:COL.work, halo:true}); } }
      /* 第13回：ピストンの上に「定積　ピストン固定」「定圧　ピストンは自由」（二原子分子は色を変える）。式は図の右に、入りきらないときは字を小さく */
      var cl=(di? this.COLD : this.COLS)[i], ytop=baseY-Lmax-38;
      c.save(); c.font="800 14px "+FONT; var w1=c.measureText(i? "定圧" : "定積").width; c.font="700 10.5px "+FONT; var w2=c.measureText(i? "ピストンは自由" : "ピストン固定").width; c.restore();
      var lx=clamp(ox-(w1+6+w2)/2, R.x+6, R.x+R.w-6-(w1+6+w2));
      T(c, i? "定圧" : "定積", lx, ytop, {size:14, bold:true, col:cl, halo:true}); T(c, i? "ピストンは自由" : "ピストン固定", lx+w1+6, ytop+1, {size:10.5, bold:true, col:"#3a414c", halo:true});
      var ex=ox+h/2+(i? 46 : 26), ey=Math.max(ytop+52, baseY-Lmax*0.55), avail=R.x+R.w-6-ex, need=i? 118 : 92, fs=clamp(12*avail/need, 9, 12);
      if(!wide && avail<need*0.85){ ex=R.x+8; ey=baseY+30; fs=clamp(12*(R.w-14)/need, 9, 12); }   /* せまい画面は図の下に */
      if(i===0){ this.eq(c, ex, ey, ["Q ＝ ΔU"], cl, fs); this.eq(c, ex, ey+fs+6, ["　＝ n", ["C","V"], "ΔT"], cl, fs); }
      else { this.eq(c, ex, ey, ["Q ＝ ΔU ＋ W"], cl, fs); this.eq(c, ex, ey+fs+6, ["　＝ n", ["C","V"], "ΔT ＋ pΔV"], cl, fs); this.eq(c, ex, ey+2*(fs+6), ["　＝ n", ["C","p"], "ΔT"], cl, fs); }   /* 第38回：3 行目 ＝ nC_pΔT */
      anc[i]={x:ox, y:baseY-Lmax-8, col:this.COLS[i]};
    }
    T(c, di? "二原子分子" : "単原子分子", wide? gw+8 : 8, 14, {size:12.5, bold:true, col:"#14171c", halo:true});
    /* T-t グラフ（2 つの段で同じ目盛り） */
    var gx0=50, gy0=H-42, gx1=wide? gw-22 : W-14, gy1=wide? 34 : figH+36;
    graphTitle(c, "温度の時間変化（"+(di? "二原子分子" : "単原子分子")+"）", gx0-32, gy1-20);
    var P=plotFrame(c, gx0, gy0, gx1, gy1, [0,this.DUR], [280,420], {xl:"t〔s〕", yl:"T〔K〕", xstep:1, ystep:20, noO:true, xz:true});
    var CL=di? this.COLD : this.COLS;
    for(var k=0;k<2;k++){ c.save(); c.strokeStyle=CL[k]; c.lineWidth=2.6; c.beginPath();
      for(var j=0;j<=40;j++){ var tt=t*j/40, Tq=this.Ts(tt,mol)[k]; if(j) c.lineTo(P.X(tt),P.Y(Tq)); else c.moveTo(P.X(tt),P.Y(Tq)); } c.stroke();
      c.fillStyle=CL[k]; c.beginPath(); c.arc(P.X(t),P.Y(T2[k]),4,0,7); c.fill(); c.restore();
      if(t>0) T(c, (k? "定圧" : "定積"), P.X(t)+(t>this.DUR*0.8? -8 : 8), P.Y(T2[k])+((k? 1 : 0)!==(this.op==="cool"? 1 : 0)? 14 : -10),   /* 冷却では定積が下 */ {size:11, bold:true, col:CL[k], align:(t>this.DUR*0.8? "right" : "left"), halo:true}); }
    /* 第12回：単原子分子の点線は、二原子分子の線の上に重ねてはっきり描く（単原子分子の定圧と二原子分子の定積は同じ線になる） */
    /* 第14回：単原子分子の点線は、アニメが終わってから描く。グラフの右上のスイッチで消せる（初めは ON） */
    if(di){ if(!this.ckm){ this.showMono=true; this.ckm=cvChecks(cv.parentElement, [["mono","単原子分子のグラフを表示",true]], function(k,on){ self.showMono=on; self.draw(); }); }
      this.ckm.place(gx1, gy1-30); }
    if(di && this.showMono && t>=this.DUR-1e-6){ for(var m=0;m<2;m++){ c.save(); c.strokeStyle="#fff"; c.lineWidth=4.2; c.globalAlpha=0.9; c.setLineDash([8,6]); c.beginPath();
        for(var j2=0;j2<=40;j2++){ var t2=t*j2/40, Tm=this.Ts(t2,"mono")[m]; if(j2) c.lineTo(P.X(t2),P.Y(Tm)); else c.moveTo(P.X(t2),P.Y(Tm)); } c.stroke();
        c.globalAlpha=1; c.strokeStyle=this.COLS[m]; c.lineWidth=2.4; c.stroke(); c.restore();
        /* 第13回：ラベルは線のすぐ上（単原子分子の定積の点線と重なってもよい） */
        if(t>this.DUR*0.25){ var tm=t*(m? 0.42 : 0.5), Tq2=this.Ts(tm,"mono")[m], ang=Math.atan2(P.Y(this.Ts(t,"mono")[m])-P.Y(this.Tst()), P.X(t)-P.X(0));
          c.save(); c.translate(P.X(tm), P.Y(Tq2)-6); c.rotate(ang); T(c, m? (W>560? "単原子分子の定圧（二原子分子の定積と同じ）" : "単原子分子の定圧") : "単原子分子の定積", m? 0 : -4, 0, {size:10.5, bold:true, col:this.COLS[m], align:(m? "left" : "right"), halo:true}); c.restore(); } } }
    /* 第11回：グラフ・定積・定圧の間に区切りの線 */
    c.save(); c.strokeStyle="#9aa1ab"; c.lineWidth=1.4; c.beginPath();
    if(wide){ c.moveTo(gw-6, 10); c.lineTo(gw-6, H-10); c.moveTo(c1, 10); c.lineTo(c1, H-10); }
    else { c.moveTo(W/2, 10); c.lineTo(W/2, figH-6); c.moveTo(10, figH+4); c.lineTo(W-10, figH+4); }
    c.stroke(); c.restore();
    notebook(c,W,H);
    if(og && this.og){ this.og.set(cv, [gw, c1, W], wide); this.og.links(cv, anc, wide); }
  },
  draw:function(){
    if(this.tb) this.tb.sync();
    this.tier(this.cv, "mono", this.A, this.B, true);
    if(this.dt && this.dt.open) this.tier(this.cv2, "di", this.A2, this.B2, false);
    var t=this.run.t, a=this.Ts(t,"mono"), b=this.Ts(t,"di"), Q=a[2], T0=this.Tst(), cool=(this.op==="cool"), sgn=function(v){ return (v>0.05? "＋" : (v<-0.05? "−" : ""))+Math.abs(v).toFixed(1); };
    var mh=(cool? '取り去った熱量 ' : '加えた熱量 ')+tex("Q")+' = <span class="num">'+Math.round(Q)+'</span> J（初め '+T0+' K）　単原子分子：定積 '+tex("\\Delta T")+' = <span class="num">'+sgn(a[0]-T0)+'</span> K、定圧 <span class="num">'+sgn(a[1]-T0)+'</span> K'+
      '　／　二原子分子：定積 <span class="num">'+sgn(b[0]-T0)+'</span> K、定圧 <span class="num">'+sgn(b[1]-T0)+'</span> K'+
      (t>=this.DUR-1e-6? (cool? '<br>定圧では、ピストンが押しこまれて外から仕事をされる分、同じ熱を取り去っても温度の下がり方が小さい。二原子分子は '+tex("C_V")+' が大きいので、さらに下がりにくい（熱を蓄えて温度を保つ）。'
        : '<br>定圧では、受け取った熱の一部が仕事になるので、温度の上がり方が小さい。二原子分子は回転にもエネルギーが分かれるので、さらに上がりにくい（'+tex("C_V")+' が大きい）。') : '');
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};
