/* =========================================================================
   運動量保存則と力学的エネルギー保存則の適用範囲 — クイズ＆シミュレーション
   Part 1 : 共通ユーティリティ / 描画ヘルパ（Painter）
   ========================================================================= */
"use strict";
const G = 9.8;
const COL = {
  ink:"#1b1f24", grey:"#8b96a2", faint:"#b9c2cc",
  v:"#1663b5",           // 速度ベクトル
  f:"#111111",           // 力（一般）
  mg:"#111111", N:"#111111", fr:"#a2371f", sp:"#0f7a5a", T:"#6b3fa0", grav:"#7a4bbf",
  A:"#c0392b", B:"#1663b5", C:"#1c8f4a", U:"#e07b18", tot:"#111111", lost:"#8b96a2",
  ext:"#c0392b",          // 外力（赤）
  inner:"#e6007e",
  iA:"#e0115f",           // A が受ける内力（赤寄りのマゼンタ）
  iB:"#8e2fd0"            // B が受ける内力（青寄りのマゼンタ）
};

/* 同じ大きさのしるし（合同記号）をまとめるグループ：
   矢印の色が違っても、同じ種類の量どうしなら比べる */
const TICKG = {};
TICKG[COL.iA]="inner"; TICKG[COL.iB]="inner"; TICKG[COL.inner]="inner";

function clamp(a,b,c){return a<b?b:(a>c?c:a);}
function fmt(x,n){ if(!isFinite(x)) x=0; let s=x.toFixed(n); if(s==="-"+(0).toFixed(n)) s=(0).toFixed(n); return s; }
function lerp(a,b,t){return a+(b-a)*t;}

/* ---------- KaTeX helper ---------- */
function K(tex, display){
  try{ return katex.renderToString(tex, {displayMode:!!display, throwOnError:false, output:"html"}); }
  catch(e){ return tex; }
}
/* $...$ / $$...$$ を含む HTML 文字列を KaTeX 展開 */
function mathify(html){
  html = html.replace(/\$\$([^$]+)\$\$/g, (m,a)=>K(a.trim(), true));
  html = html.replace(/\$([^$]+)\$/g,   (m,a)=>K(a.trim(), false));
  return html;
}

/* =========================================================================
   Painter : world(メートル) -> screen(px)
   ========================================================================= */
class Painter{
  constructor(ctx){ this.c=ctx; this.s=60; this.ox=0; this.oy=0; this.k=1; }
  setView(scale, ox, oy){ this.s=scale; this.ox=ox; this.oy=oy; }
  X(x){ return this.ox + x*this.s; }
  Y(y){ return this.oy - y*this.s; }
  L(l){ return l*this.s; }

  clear(w,h){ const c=this.c; c.clearRect(0,0,w,h); }

  /* ---- 基本図形 ---- */
  line(x1,y1,x2,y2,col,w,dash){
    const c=this.c; c.save(); c.strokeStyle=col||COL.ink; c.lineWidth=w||1.4;
    if(dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(this.X(x1),this.Y(y1)); c.lineTo(this.X(x2),this.Y(y2)); c.stroke(); c.restore();
  }
  poly(pts, fill, stroke, w, close){
    const c=this.c; c.save(); c.beginPath();
    pts.forEach((p,i)=>{ const X=this.X(p[0]),Y=this.Y(p[1]); i?c.lineTo(X,Y):c.moveTo(X,Y); });
    if(close!==false) c.closePath();
    if(fill){ c.fillStyle=fill; c.fill(); }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=w||1.6; c.stroke(); }
    c.restore();
  }
  rectW(x,y,w,h,fill,stroke,lw,r){ // x,y = 左下
    const c=this.c, X=this.X(x), Y=this.Y(y+h), W=this.L(w), H=this.L(h);
    c.save(); c.beginPath();
    const rr=Math.min(r===undefined?3:r, W/2, H/2);
    c.moveTo(X+rr,Y); c.arcTo(X+W,Y,X+W,Y+H,rr); c.arcTo(X+W,Y+H,X,Y+H,rr);
    c.arcTo(X,Y+H,X,Y,rr); c.arcTo(X,Y,X+W,Y,rr); c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke!==false){c.strokeStyle=stroke||COL.ink;c.lineWidth=lw||2;c.stroke();}
    c.restore();
  }
  ball(x,y,r,fill,stroke,lw){
    const c=this.c; c.save(); c.beginPath(); c.arc(this.X(x),this.Y(y),this.L(r),0,7);
    c.fillStyle=fill||"#fff"; c.fill(); c.strokeStyle=stroke||COL.ink; c.lineWidth=lw||2; c.stroke(); c.restore();
  }
  /* 地面（ハッチング） */
  ground(y,x0,x1,col,offPx){
    const c=this.c; c.save(); c.strokeStyle=col||"#333"; c.lineWidth=1.8;
    c.beginPath(); c.moveTo(this.X(x0),this.Y(y)); c.lineTo(this.X(x1),this.Y(y)); c.stroke();
    c.lineWidth=1.1; c.strokeStyle=col||"#555";
    const step=9, X0=this.X(x0), X1=this.X(x1), Y=this.Y(y);
    const ph=(((offPx||0)%step)+step)%step;
    c.save(); c.beginPath(); c.rect(X0,Y,X1-X0,14); c.clip();
    for(let X=X0+ph; X<X1+step; X+=step){ c.beginPath(); c.moveTo(X,Y); c.lineTo(X-7,Y+8); c.stroke(); }
    c.restore();
    c.restore();
  }
  /* 台車（本体＋車輪 2 つ）  xc=中心, yb=床, w,h=本体の幅・高さ, rw=車輪の半径 */
  cartW(xc,yb,w,h,rw,fill,stroke,lw){
    const st=stroke||COL.ink, LW=lw||2.2;
    this.rectW(xc-w/2, yb+2*rw, w, h, fill||"#fff", st, LW, 3);
    [xc-w*0.29, xc+w*0.29].forEach(x=>{
      this.ball(x, yb+rw, rw, "#fff", st, LW*0.8);
      this.ball(x, yb+rw, rw*0.40, "#fff", st, LW*0.7);
    });
  }
  /* 壁（縦のハッチング） */
  wall(x,y0,y1,side){
    const c=this.c; c.save(); c.strokeStyle="#333"; c.lineWidth=2.2;
    c.beginPath(); c.moveTo(this.X(x),this.Y(y0)); c.lineTo(this.X(x),this.Y(y1)); c.stroke();
    c.lineWidth=1.1; const X=this.X(x), s=(side===undefined?1:side);
    for(let Y=this.Y(y1); Y<this.Y(y0); Y+=9){ c.beginPath(); c.moveTo(X,Y); c.lineTo(X+7*s,Y+8); c.stroke(); }
    c.restore();
  }
  /* ばね（ジグザグ） */
  spring(x1,y1,x2,y2,coils,amp,col,lw){
    const c=this.c, X1=this.X(x1),Y1=this.Y(y1),X2=this.X(x2),Y2=this.Y(y2);
    const dx=X2-X1, dy=Y2-Y1, len=Math.hypot(dx,dy);
    c.save(); c.strokeStyle=col||"#0f7a5a"; c.lineWidth=lw||1.8;
    c.lineJoin="round"; c.lineCap="round";
    if(len<6){ c.beginPath(); c.moveTo(X1,Y1); c.lineTo(X2,Y2); c.stroke(); c.restore(); return; }
    const ux=dx/len, uy=dy/len, px=-uy, py=ux;
    const n=Math.max(3, coils||8);
    const lead=Math.min(11, len*0.16), body=Math.max(2,len-2*lead);
    const A=Math.min((amp===undefined?7:amp), body/(2*n)*1.9);
    c.beginPath(); c.moveTo(X1,Y1);
    c.lineTo(X1+ux*lead, Y1+uy*lead);
    for(let i=0;i<2*n;i++){
      const d=lead+body*(i+0.5)/(2*n), s=((i%2===0)?1:-1)*A;
      c.lineTo(X1+ux*d+px*s, Y1+uy*d+py*s);
    }
    c.lineTo(X1+ux*(lead+body), Y1+uy*(lead+body));
    c.lineTo(X2,Y2);
    c.stroke(); c.restore();
  }
  /* 矢印（world座標の始点 + px 単位のベクトル） */
  arrowPx(x,y,dxPx,dyPx,col,lw,head,tg){
    dxPx*=this.k; dyPx*=this.k;
    const c=this.c, X=this.X(x), Y=this.Y(y), X2=X+dxPx, Y2=Y+dyPx;
    const len=Math.hypot(dxPx,dyPx); if(len<0.7) return [X2,Y2];
    const h=Math.min(head||11, len*0.5), ux=dxPx/len, uy=dyPx/len, px=-uy, py=ux;
    this._rec(X,Y,X2,Y2,len,col,h,tg);
    c.save(); c.strokeStyle=col; c.fillStyle=col; c.lineWidth=lw||2.2; c.lineCap="round";
    c.beginPath(); c.moveTo(X,Y); c.lineTo(X2-ux*h*0.75,Y2-uy*h*0.75); c.stroke();
    c.beginPath(); c.moveTo(X2,Y2); c.lineTo(X2-ux*h+px*h*0.52, Y2-uy*h+py*h*0.52);
    c.lineTo(X2-ux*h-px*h*0.52, Y2-uy*h-py*h*0.52); c.closePath(); c.fill(); c.restore();
    return [X2,Y2];
  }
  /* 生ピクセル座標の矢印 */
  arrowRaw(X,Y,dxPx,dyPx,col,lw,head,tg){
    dxPx*=this.k; dyPx*=this.k;
    const c=this.c, X2=X+dxPx, Y2=Y+dyPx, len=Math.hypot(dxPx,dyPx);
    if(len<0.7) return;
    const h=Math.min(head||11,len*0.5), ux=dxPx/len, uy=dyPx/len, px=-uy, py=ux;
    this._rec(X,Y,X2,Y2,len,col,h,tg);
    c.save(); c.strokeStyle=col; c.fillStyle=col; c.lineWidth=lw||2.2; c.lineCap="round";
    c.beginPath(); c.moveTo(X,Y); c.lineTo(X2-ux*h*0.75,Y2-uy*h*0.75); c.stroke();
    c.beginPath(); c.moveTo(X2,Y2); c.lineTo(X2-ux*h+px*h*0.52,Y2-uy*h+py*h*0.52);
    c.lineTo(X2-ux*h-px*h*0.52,Y2-uy*h-py*h*0.52); c.closePath(); c.fill(); c.restore();
  }
  /* 矢印＋ラベル（ラベルは矢の先の少し外側） */
  vec(x,y,dxPx,dyPx,col,label,opt){
    opt=opt||{};
    this._skipTick=!!opt.noTick;
    const [X2,Y2]=this.arrowPx(x,y,dxPx,dyPx,col,opt.lw,opt.head,opt.tick);
    this._skipTick=false;
    dxPx*=this.k; dyPx*=this.k;
    if(label && Math.hypot(dxPx,dyPx)>3){
      const len=Math.hypot(dxPx,dyPx), ux=dxPx/len, uy=dyPx/len;
      const off=opt.off===undefined?13:opt.off;
      this.mtext(X2+ux*off+(opt.lx||0), Y2+uy*off+(opt.ly||0), label, {col:col, size:opt.size||14, align:"center"});
    }
  }
  /* 数式風テキスト：英字＝斜体(KaTeX_Math)、数字・記号＝立体(KaTeX_Main)、"v_0" の下付き対応 */
  mtext(Xpx,Ypx,str,o){
    o=o||{}; const c=this.c, size=o.size||14;
    c.save(); c.fillStyle=o.col||COL.ink; c.textBaseline="middle";
    const toks=[]; let i=0;
    while(i<str.length){
      const ch=str[i];
      if(ch==="@"){ i++; const q=str[i++]||""; toks.push({t:q,sub:false,vec:true}); continue; }
      if(ch==="_"||ch==="^"){ const up=(ch==="^"); i++; let sub="";
        if(str[i]==="{"){ i++; while(i<str.length&&str[i]!=="}"){sub+=str[i++];} i++; } else { sub=str[i++]||""; }
        for(const q of sub) toks.push({t:q,sub:!up,sup:up});
      } else { toks.push({t:ch,sub:false,sup:false}); i++; }
    }
    const runs=[]; let cur="",curIt=null,curSub=null,curSup=null,curVec=null;
    const isIt=(ch)=>/[A-Za-z\u03b1-\u03c9\u0391-\u03a9]/.test(ch);
    toks.forEach(tk=>{
      const it=isIt(tk.t), vc=!!tk.vec, sp=!!tk.sup;
      if(curIt===null||(it===curIt&&tk.sub===curSub&&sp===curSup&&!vc&&!curVec)){ cur+=tk.t; curIt=it; curSub=tk.sub; curSup=sp; curVec=vc; }
      else { if(cur!=="") runs.push({t:cur,it:curIt,sub:curSub,sup:curSup,vec:curVec});
             cur=tk.t; curIt=it; curSub=tk.sub; curSup=sp; curVec=vc; }
    });
    if(cur!=="") runs.push({t:cur,it:curIt,sub:curSub,sup:curSup,vec:curVec});
    const fontOf=(r)=>{ const sz=((r.sub||r.sup)? size*0.72 : size);
      return r.it ? ('italic '+sz+'px KaTeX_Math, "Times New Roman", serif')
                  : (sz+'px KaTeX_Main, "Times New Roman", serif'); };
    let w=0; runs.forEach(r=>{ c.font=fontOf(r); r.w=c.measureText(r.t).width; w+=r.w; });
    let X=Xpx; if(o.align==="center") X-=w/2; else if(o.align==="right") X-=w;
    runs.forEach(r=>{ c.font=fontOf(r); c.fillText(r.t, X, Ypx+(r.sub? size*0.28:(r.sup? -size*0.36:0)));
      if(r.vec){                                   // ベクトル記号（上向き矢印）
        const y=Ypx-size*0.64, x1=X+size*0.12, x2=X+r.w+size*0.18, hh=size*0.17;
        c.save(); c.strokeStyle=c.fillStyle; c.lineWidth=Math.max(1, size*0.075); c.lineCap="round";
        c.beginPath(); c.moveTo(x1,y); c.lineTo(x2,y); c.stroke();
        c.beginPath(); c.moveTo(x2,y); c.lineTo(x2-hh,y-hh*0.75); c.lineTo(x2-hh,y+hh*0.75); c.closePath(); c.fill();
        c.restore();
      }
      X+=r.w; });
    c.restore(); return w;
  }
  mtextW(x,y,str,o){ return this.mtext(this.X(x), this.Y(y), str, o); }
  /* 日本語ラベル */
  jtext(Xpx,Ypx,str,o){
    o=o||{}; if(o.cap && this.hideCap) return;
    const c=this.c; c.save();
    c.font=(o.bold?"700 ":"")+(o.size||12)+'px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    c.fillStyle=o.col||COL.grey; c.textBaseline="middle"; c.textAlign=o.align||"left";
    if(this.fitW && this._fitText(str,Xpx,Ypx,o)){ c.restore(); return; }
    c.fillText(str,Xpx,Ypx); c.restore();
  }
  /* せまい画面（fitW＝図の幅。広い画面では 0）：面の説明と「■ 重心とともに…」は図の上の帯へ。ほかの長い文字は、はみ出すぶん小さくして内側へ寄せる */
  _fitText(str,X,Y,o){
    const c=this.c, F=this.fitW, w=c.measureText(str).width, sz=o.size||12;
    if(o.cap || str[0]==="■"){
      const max=F-16, lines=[]; let cur="";
      for(const ch of str){ if(c.measureText(cur+ch).width>max && !"）。、".includes(ch)){ lines.push(cur); cur=ch; } else cur+=ch; }
      lines.push(cur); c.textAlign="left";
      lines.forEach(l=>{ c.fillText(l,8,this.capY); this.capY+=14; }); return true;
    }
    if(str.length<5) return false;                          /* 「台車」などの短い名札は、物体についたまま動かす */
    const al=o.align||"left", l=al==="center"?X-w/2:(al==="right"?X-w:X), over=Math.max(l+w-(F-4), 4-l);
    if(over<=0 || l>F || l+w<0) return false;
    const k=Math.max(8.5/sz, Math.min(1,(F-8)/w, al==="left"?(F-4-X)/w:1)), W=w*k;
    c.font=c.font.replace(/[\d.]+px/, (sz*k)+"px"); c.textAlign="left";
    c.fillText(str, clamp(al==="center"?X-W/2:(al==="right"?X-W:X), 4, Math.max(4,F-4-W)), Y); return true;
  }
  jtextW(x,y,str,o){ this.jtext(this.X(x),this.Y(y),str,o); }
  /* 白地の小ラベル（線の上に重ねて置く） */
  tagW(x,y,str,col,size){
    const c=this.c, X=this.X(x), Y=this.Y(y), sz=size||11.5;
    c.save();
    c.font='700 '+sz+'px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    const w=c.measureText(str).width, hh=sz*0.72;
    c.fillStyle="#ffffff"; c.strokeStyle=col; c.lineWidth=1;
    const rx=X-w/2-3.5, ry=Y-hh-2, rw=w+7, rh=hh*2+4, rr=3;
    c.beginPath();
    c.moveTo(rx+rr,ry); c.lineTo(rx+rw-rr,ry); c.quadraticCurveTo(rx+rw,ry,rx+rw,ry+rr);
    c.lineTo(rx+rw,ry+rh-rr); c.quadraticCurveTo(rx+rw,ry+rh,rx+rw-rr,ry+rh);
    c.lineTo(rx+rr,ry+rh); c.quadraticCurveTo(rx,ry+rh,rx,ry+rh-rr);
    c.lineTo(rx,ry+rr); c.quadraticCurveTo(rx,ry,rx+rr,ry); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle=col; c.textBaseline="middle"; c.textAlign="center";
    c.fillText(str,X,Y); c.restore();
  }
  /* 寸法線 */
  dim(x1,y1,x2,y2,label,col){
    const c=this.c, C=col||COL.faint;
    this.arrowPx(x1,y1,this.L(x2-x1),-this.L(y2-y1),C,1.1,6);
    this.arrowPx(x2,y2,this.L(x1-x2),-this.L(y1-y2),C,1.1,6);
    if(label) this.mtext((this.X(x1)+this.X(x2))/2, (this.Y(y1)+this.Y(y2))/2-9, label,{col:C,size:12,align:"center"});
  }
  /* 角度マーク */
  angle(x,y,a0,a1,r,label,col){
    const c=this.c,C=col||COL.faint; c.save(); c.strokeStyle=C; c.lineWidth=1.1;
    c.beginPath(); c.arc(this.X(x),this.Y(y),this.L(r),-a0,-a1,(a1>a0)); c.stroke(); c.restore();
    if(label){ const am=(a0+a1)/2; this.mtext(this.X(x)+Math.cos(am)*this.L(r)*1.42, this.Y(y)-Math.sin(am)*this.L(r)*1.42, label,{col:C,size:13,align:"center"}); }
  }
  /* ---- 「同じ大きさ」のしるし（幾何の合同記号と同じ考え方） ---- */
  ticksOn(){ this._recs=[]; }
  _rec(X,Y,X2,Y2,len,col,head,tg){
    if(!this._recs || this._skipTick) return;
    this._recs.push({X,Y,X2,Y2,len,col,head:head||0, g:(tg||TICKG[col]||col)});
  }
  ticksDraw(){
    const rs=this._recs; this._recs=null;
    if(!rs || rs.length<2) return;
    const used=new Array(rs.length).fill(0);
    const gcnt={};                                             // 色ごとにしるしの本数を 1,2,3… と割り当てる
    for(let i=0;i<rs.length;i++){
      if(used[i]||rs[i].len<8) continue;
      const grp=[i];
      for(let j=i+1;j<rs.length;j++){
        if(used[j]||rs[j].len<8) continue;
        if(rs[j].g!==rs[i].g) continue;                        // 同じ種類（速度どうし・内力どうし…）だけ比べる
        const a=rs[i].len, b=rs[j].len;
        if(Math.abs(a-b) <= 0.045*Math.max(a,b)+1.2) grp.push(j);
      }
      if(grp.length<2) continue;
      const col=rs[i].g;
      const n=Math.min(3,(gcnt[col]=(gcnt[col]||0)+1));
      grp.forEach(j=>{ used[j]=n; });
    }
    const c=this.c;
    for(let i=0;i<rs.length;i++){
      const n=used[i]; if(!n) continue;
      const r=rs[i];
      const ux=(r.X2-r.X)/r.len, uy=(r.Y2-r.Y)/r.len, px=-uy, py=ux;
      const shaft=Math.max(2, r.len-r.head);        // 矢じりを除いた軸の長さ
      let gap=Math.max(2.4,Math.min(3.4,shaft*0.22));
      if(n>1 && gap*(n-1) > shaft-3) gap=Math.max(1.8,(shaft-3)/(n-1));
      const cen=Math.min(shaft-1.5-gap*(n-1)/2, Math.max(1.5+gap*(n-1)/2, shaft*0.5));
      const bx=r.X+ux*cen, by=r.Y+uy*cen;
      const half=Math.max(3.0,Math.min(5.0,shaft*0.40));
      c.save(); c.strokeStyle=r.col; c.lineWidth=2.0; c.lineCap="round";
      for(let m=0;m<n;m++){
        const d=(m-(n-1)/2)*gap;
        c.beginPath();
        c.moveTo(bx+ux*d-px*half, by+uy*d-py*half);
        c.lineTo(bx+ux*d+px*half, by+uy*d+py*half);
        c.stroke();
      }
      c.restore();
    }
  }
  /* 観測者（棒人間） */
  observer(x,y,label,col){
    const c=this.c, X=this.X(x), Y=this.Y(y), h=30, CC=col||"#8b96a2";
    c.save(); c.strokeStyle=CC; c.fillStyle=CC; c.lineWidth=1.7; c.lineCap="round";
    c.beginPath(); c.arc(X,Y-h,4.4,0,7); c.fillStyle="#fff"; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(X,Y-h+4.4); c.lineTo(X,Y-h+16); c.stroke();
    c.beginPath(); c.moveTo(X-7,Y-h+9); c.lineTo(X+7,Y-h+11); c.stroke();
    c.beginPath(); c.moveTo(X,Y-h+16); c.lineTo(X-6,Y); c.moveTo(X,Y-h+16); c.lineTo(X+6,Y); c.stroke();
    c.restore();
    if(label!==false) this.jtext(X, Y+13, (typeof label==="string"?label:"観測者"), {size:10.5, align:"center", col:col||"#a8b2bd", bold:!!col});
  }
  /* 吹き出しが占める四角（字をよけるため。計算は bubble と同じ） */
  bubbleBox(Xpx,Ypx,text){
    const c=this.c; c.save(); c.font='600 12.5px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    const ls=String(text).split("\n"); let w=0; ls.forEach(l=>{ w=Math.max(w,c.measureText(l).width); }); c.restore();
    const W=w+18, H=ls.length*16+12; let X=Xpx-W/2, Y=Ypx-H-10;
    if(this.fitW && Xpx>0 && Xpx<this.fitW){ X=clamp(X,2,Math.max(2,this.fitW-W-2)); Y=Math.max(Y,this.capH); }
    else if(this.cw){ X=clamp(X,2,Math.max(2,this.cw-W-2)); Y=Math.max(Y,2); }
    return [X,Y,X+W,Y+H];
  }
  /* 吹き出し（物体に追従） */
  bubble(Xpx,Ypx,text,col,sub,below){
    const c=this.c; c.save();
    c.font='600 12.5px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    const lines=String(text).split("\n");
    let w=0; lines.forEach(l=>{ w=Math.max(w,c.measureText(l).width); });
    const padX=9, padY=6, lh=16, W=w+padX*2, H=lines.length*lh+padY*2;
    let X=Xpx-W/2, Y=below? Ypx+10 : Ypx-H-10;
    if(this.fitW && Xpx>0 && Xpx<this.fitW){ X=clamp(X,2,Math.max(2,this.fitW-W-2)); Xpx=clamp(Xpx,X+14,X+W-14); Y=Math.max(Y,this.capH); }
    else if(this.cw){ X=clamp(X,2,Math.max(2,this.cw-W-2)); Y=Math.max(Y,2); }
    c.fillStyle="rgba(255,255,255,.96)"; c.strokeStyle=col||COL.v; c.lineWidth=1.6;
    const r=8; c.beginPath();
    c.moveTo(X+r,Y); c.arcTo(X+W,Y,X+W,Y+H,r); c.arcTo(X+W,Y+H,X,Y+H,r);
    c.arcTo(X,Y+H,X,Y,r); c.arcTo(X,Y,X+W,Y,r); c.closePath(); c.fill(); c.stroke();
    const ty=below? Y : Y+H, td=below? -8 : 8;
    c.beginPath(); c.moveTo(Xpx-6,ty); c.lineTo(Xpx,ty+td); c.lineTo(Xpx+6,ty);
    c.fillStyle="rgba(255,255,255,.96)"; c.fill();
    c.beginPath(); c.moveTo(Xpx-6,ty); c.lineTo(Xpx,ty+td); c.lineTo(Xpx+6,ty); c.strokeStyle=col||COL.v; c.stroke();
    c.fillStyle=col||COL.v; c.textBaseline="middle"; c.textAlign="center";
    lines.forEach((l,i)=>{ c.fillText(l, X+W/2, Y+padY+lh*i+lh/2); });
    c.restore();
  }
}

/* 波（光子）描画用 */
function drawWave(P,x0,y0,ang,len,lam,amp,col,lw){
  const c=P.c, X0=P.X(x0), Y0=P.Y(y0), ux=Math.cos(ang), uy=-Math.sin(ang), px=-uy, py=ux;
  c.save(); c.strokeStyle=col; c.lineWidth=lw||1.8; c.beginPath();
  const N=Math.max(2,Math.round(P.L(len)/2));
  for(let i=0;i<=N;i++){
    const d=P.L(len)*i/N, s=Math.sin(2*Math.PI*d/P.L(lam))*amp;
    const X=X0+ux*d+px*s, Y=Y0+uy*d+py*s;
    i?c.lineTo(X,Y):c.moveTo(X,Y);
  }
  c.stroke(); c.restore();
}


/* =========================================================================
   3コマ図（衝突前・衝突中・衝突後）
   rows: [{label, balls:[{x,r,name,v:{lab,len},rest}], impulse, joined, note}]
   x は 0〜1（描画領域内の割合）
   ========================================================================= */
function stagesHeight(rows){ return rows.reduce((a,r)=>a+(r.h||76),0); }
function drawStages(ctx, W, rows){
  const LM=(W<440?58:72), RM=14, AW=W-LM-RM;
  const k=clamp(AW/400,0.6,1);              /* せまい画面では、球と矢印を同じ割合で小さくする（文字は小さくしない） */
  ctx.clearRect(0,0,W,stagesHeight(rows));
  const P=new Painter(ctx); P.setView(1,0,0);
  let top=0;
  rows.forEach((row)=>{
    const rh=row.h||76, base=top+rh-22; top+=rh;
    ctx.save(); ctx.strokeStyle="#444"; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(LM-14,base); ctx.lineTo(W-8,base); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W-8,base); ctx.lineTo(W-15,base-3.6); ctx.lineTo(W-15,base+3.6);
    ctx.closePath(); ctx.fillStyle="#444"; ctx.fill(); ctx.restore();
    P.jtext(6, base-16, row.label, {size:13, col:"#1b1f24", bold:true});
    const R0=((row.balls&&row.balls[0]&&row.balls[0].r)||15)*k;
    if(row.contactAt!==undefined && row.balls && row.balls.length>1){
      const Xc=LM+AW*row.contactAt;
      row.balls[0].px=Xc-R0; row.balls[1].px=Xc+R0;
    }
    (row.balls||[]).forEach(b=>{
      const R=(b.r||15)*k, X=(b.px!==undefined? b.px : LM+AW*b.x), Y=base-R;
      ctx.save(); ctx.beginPath(); ctx.arc(X,Y,R,0,7);
      ctx.fillStyle=b.fill||"#9a9a9a"; ctx.fill(); ctx.strokeStyle="#2b2b2b"; ctx.lineWidth=1.6; ctx.stroke(); ctx.restore();
      if(b.name) P.mtext(X, Y-R-13, b.name, {size:13.5, align:"center", col:"#1b1f24"});
      if(b.v && b.v.len>0){
        P.arrowRaw(X+R+4, Y, b.v.len*k, 0, "#1b1f24", 2.6, 13);
        P.mtext(X+R+4+b.v.len*k+8, Y, b.v.lab, {size:14, col:"#1b1f24"});
      } else if(b.v && b.v.lab){
        P.mtext(X+R+9, Y, b.v.lab, {size:13.5, col:"#5b6672"});
      }
    });
    if(row.impulse && row.contactAt!==undefined){
      const Xc=LM+AW*row.contactAt, Y=base-R0;
      P.arrowRaw(Xc,Y,-58*k,0,COL.inner,3.2,14); P.mtext(Xc-58*k-12,Y,"F",{size:14,align:"center",col:COL.inner});
      P.arrowRaw(Xc,Y, 58*k,0,COL.inner,3.2,14); P.mtext(Xc+58*k+12,Y,"F",{size:14,align:"center",col:COL.inner});
      ctx.save(); ctx.beginPath(); ctx.arc(Xc,Y,4.5,0,7); ctx.fillStyle=COL.inner; ctx.fill(); ctx.restore();
      P.bubble(Xc, Y-R0-16, "内力！", COL.inner);
    }
    if(row.note) P.jtext(W-14, base-30, row.note, {size:11.5, col:"#5b6672", align:"right"});
  });
}


/* =========================================================================
   図の拡大表示（マウスを重ねる／タップで大きく表示）
   ========================================================================= */
let ZOV=null, ZCV=null, ZCX=null;
function zoomInit(){
  if(ZOV) return;
  ZOV=document.createElement("div"); ZOV.className="zoomlay hidden";
  ZCV=document.createElement("canvas"); ZOV.appendChild(ZCV); ZCX=ZCV.getContext("2d");
  document.body.appendChild(ZOV);
  document.addEventListener("click",()=>zoomHide());
  window.addEventListener("resize",()=>zoomHide());
}
function zoomShow(el){
  const z=el._z; if(!z||!z.w||!z.h) return;
  zoomInit();
  const maxW=Math.min(window.innerWidth-20, 1180), maxH=window.innerHeight-20;
  const k=Math.min(maxW/z.w, maxH/z.h, 1.85);
  if(k<1.12){ return; }
  const W=z.w*k, H=z.h*k, dpr=Math.min(2, window.devicePixelRatio||1);
  ZCV.style.width=W+"px"; ZCV.style.height=H+"px";
  ZCV.width=Math.round(W*dpr); ZCV.height=Math.round(H*dpr);
  ZCX.setTransform(dpr*k,0,0,dpr*k,0,0);
  ZCX.clearRect(0,0,z.w,z.h);
  z.draw(ZCX);
  const r=el.getBoundingClientRect();
  const cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  ZCV.style.left=cl(r.left+r.width/2-W/2, 8, Math.max(8,window.innerWidth-W-8))+"px";
  ZCV.style.top =cl(r.top +r.height/2-H/2, 8, Math.max(8,window.innerHeight-H-8))+"px";
  ZOV.classList.remove("hidden");
}
function zoomHide(){ if(ZOV) ZOV.classList.add("hidden"); }
function regZoom(el){
  if(!el || el._zreg) return; el._zreg=1;
  el.classList.add("zoomable");
  const t=el.querySelector(".stagetitle");
  if(t && !t.querySelector(".zhint")){
    const s=document.createElement("span"); s.className="zhint"; s.textContent="🔍 マウスを重ねると拡大";
    t.appendChild(s);
  }
  el.addEventListener("mouseenter",()=>zoomShow(el));
  el.addEventListener("mouseleave",()=>zoomHide());
  el.addEventListener("click",(e)=>{ e.stopPropagation(); zoomShow(el); });
}

/* =========================================================================
   運動量ベクトルの和（衝突前 → 衝突後）の図
   ========================================================================= */
/* せまい画面（540px 未満）では、2 つの図をたてにならべる */
function momSumH(W,cfg){ return W<540 ? (cfg.H-34)*2+34 : cfg.H; }
function drawMomSum(ctx, W, cfg){
  const H=cfg.H, col=W<540, TH=momSumH(W,cfg);
  ctx.clearRect(0,0,W,TH);
  const P=new Painter(ctx); P.k=1; P.setView(1,0,0);
  const gap=26, pw=col?W:(W-gap)/2, SC=cfg.sc||40;
  const panels=[{ttl:cfg.t1, vs:cfg.before, sum:cfg.sum1, sumT:cfg.sumT1, sumOff:cfg.sumOff1, x0:0, y0:0},
                {ttl:cfg.t2, vs:cfg.after,  sum:cfg.sum2, sumT:cfg.sumT2, sumOff:cfg.sumOff2, x0:col?0:pw+gap, y0:col?H-34:0}];
  panels.forEach(pn=>{
    let x=0,y=0,minx=0,maxx=0,miny=0,maxy=0;
    pn.vs.forEach(v=>{ x+=v.p[0]*SC; y+=-v.p[1]*SC;
      minx=Math.min(minx,x); maxx=Math.max(maxx,x); miny=Math.min(miny,y); maxy=Math.max(maxy,y); });
    const bw=maxx-minx, bh=maxy-miny;
    const ox=pn.x0+(pw-bw)/2-minx;
    const oy=pn.y0+32+(H-70-bh)/2-miny;
    P.jtext(pn.x0+pw/2, pn.y0+15, pn.ttl, {size:12.5, align:"center", col:"#31465e", bold:true});
    let ex=ox, ey=oy;
    pn.vs.forEach(v=>{ ex+=v.p[0]*SC; ey+=-v.p[1]*SC; });
    let cx=ox, cy=oy;
    pn.vs.forEach(v=>{
      const dx=v.p[0]*SC, dy=-v.p[1]*SC, L=Math.hypot(dx,dy);
      P.arrowRaw(cx,cy,dx,dy,v.col,2.6,11);
      const nx=-dy/L, ny=dx/L, sg=(v.side||1);
      P.mtext(cx+dx/2+nx*14*sg, cy+dy/2+ny*14*sg, v.lab, {col:v.col, size:13, align:"center"});
      cx+=dx; cy+=dy;
    });
    P.arrowRaw(ox,oy,ex-ox,ey-oy,"#1b1f24",3.6,13);
    { const dx=ex-ox, dy=ey-oy, L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L;
      const tt=(pn.sumT===undefined?0.5:pn.sumT), of=(pn.sumOff===undefined?-17:pn.sumOff);
      P.mtext(ox+dx*tt+nx*of, oy+dy*tt+ny*of, pn.sum, {col:"#1b1f24", size:14, align:"center"}); }
    ctx.save(); ctx.fillStyle="#1b1f24"; ctx.beginPath(); ctx.arc(ox,oy,2.8,0,7); ctx.fill(); ctx.restore();
  });
  ctx.save(); ctx.strokeStyle="#dde3e9"; ctx.lineWidth=1; ctx.setLineDash([4,4]);
  ctx.beginPath(); if(col){ ctx.moveTo(10,H-36); ctx.lineTo(W-10,H-36); } else { ctx.moveTo(pw+gap/2, 28); ctx.lineTo(pw+gap/2, H-28); } ctx.stroke(); ctx.restore();
  P.jtext(W/2, TH-12, cfg.note||"運動量の和は変わらない", {size:12.5, align:"center", col:"#c2700f", bold:true});
}

/* =========================================================================
   (a)(b) 比較図：シーンの draw() を使って複数の瞬間を横に並べて描く
   ========================================================================= */
function snapsLayout(sc, W, hcap){
  const n=sc.snaps.length, col=W<520, pw=col?W:W/n;      /* せまい画面では、コマをたてにならべる */
  const X=sc.snapW||[sc.world.x0,sc.world.x1], Y=sc.snapY||[sc.world.y0,sc.world.y1], wW=X[1]-X[0], wH=Y[1]-Y[0];      /* snapW・snapY：コマ図だけの横・たての範囲 */
  const s=Math.min((pw-14)/wW, (hcap||(col?215:sc.snapH||160))/wH);
  const base=(n>=3?0.60:0.78), s0=Math.min(((n>=3?560:520)/n-14)/wW, (hcap||sc.snapH||160)/wH);
  const hd=col?30:22, ph=hd+wH*s+(col?6:0);
  return {n,pw,s,wW,wH,col,hd,ph,k:col?Math.min(1,base*s/s0):base,H:col?ph*n+10*(n-1):ph};
}
function drawSnaps(ctx, W, sc, hcap){
  const L=snapsLayout(sc,W,hcap);
  ctx.clearRect(0,0,W,L.H);
  const P=new Painter(ctx);
  P.k = L.k;
  P.hideCap = true;                       // 3 コマ図では状況説明を出さない
  sc.snaps.forEach((sn,i)=>{
    const px=L.col?0:i*L.pw, py=L.col?i*(L.ph+10):0;
    ctx.save(); ctx.beginPath(); ctx.rect(px,py,L.pw,L.ph); ctx.clip();
    P.setView(L.s, px+(L.pw-L.wW*L.s)/2 - (sc.snapW?sc.snapW[0]:sc.world.x0)*L.s + (sn.dx||0)*L.s, py+L.hd+(sc.snapY?sc.snapY[1]:sc.world.y1)*L.s);
    P.ticksOn();
    sc.draw(P, sc.st(sn.t), sn.t, {labels:(i===0), allForces:!!sn.forces, forces:!!sn.forces,
                                   inter:true, obs:false, started:true, snap:true,
                                   onlyInner:!!sn.onlyInner, t:sn.t});
    P.ticksDraw();
    ctx.restore();
    let ts=12;                            // 題がコマの幅より長いときだけ、字を小さくする
    for(; ts>9; ts-=0.5){ ctx.save(); ctx.font="700 "+ts+'px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif'; const tw=ctx.measureText(sn.label).width; ctx.restore(); if(tw<=L.pw-6) break; }
    P.jtext(px+L.pw/2, py+12, sn.label, {size:ts, align:"center", col:"#31465e", bold:true});
    if(i>0){ ctx.save(); ctx.strokeStyle="#e6eaef"; ctx.lineWidth=1;
      ctx.beginPath(); if(L.col){ ctx.moveTo(8,py-5); ctx.lineTo(W-8,py-5); } else { ctx.moveTo(px,4); ctx.lineTo(px,L.H-4); } ctx.stroke(); ctx.restore(); }
  });
}


/* =========================================================================
   ベクトルの成分分解（点線の補助線＋水平成分・鉛直成分）
   ========================================================================= */
function decomp(P,x,y,dxPx,dyPx,col,labX,labY,size){
  const c=P.c, X=P.X(x), Y=P.Y(y), kx=dxPx*P.k, ky=dyPx*P.k;
  c.save(); c.setLineDash([4,3]); c.strokeStyle=col; c.globalAlpha=0.5; c.lineWidth=1.2;
  c.beginPath(); c.moveTo(X+kx,Y); c.lineTo(X+kx,Y+ky);
  c.moveTo(X,Y+ky); c.lineTo(X+kx,Y+ky); c.stroke(); c.restore();
  if(Math.abs(dxPx)>7) P.vec(x,y,dxPx,0,col,labX,{lw:1.9,head:11,off:11,size:size||12.5,noTick:true});
  if(Math.abs(dyPx)>7) P.vec(x,y,0,dyPx,col,labY,{lw:1.9,head:11,off:11,size:size||12.5,noTick:true});
}


/* =========================================================================
   手（物体を押さえる）  dir=+1 なら物体の右側から押さえる
   ========================================================================= */
function drawHand(P,cx,cy,r,dir){
  // (cx,cy)=小球の中心、r=小球の半径。指が小球に重なるように描く
  const c=P.c, X=P.X(cx), Y=P.Y(cy), R=P.L(r), d=(dir||1);
  const SKIN="#f7d7b8", EDGE="#a9713f";
  c.save(); c.lineJoin="round"; c.lineCap="round";
  // そで
  c.beginPath();
  c.moveTo(X+d*R*2.05, Y-R*0.80); c.lineTo(X+d*R*3.70, Y-R*0.80);
  c.lineTo(X+d*R*3.70, Y+R*0.80); c.lineTo(X+d*R*2.05, Y+R*0.80); c.closePath();
  c.fillStyle="#cfd8e2"; c.fill(); c.strokeStyle="#8d99a6"; c.lineWidth=1.5; c.stroke();
  // 手のひら（小球の右うしろ）
  c.beginPath();
  c.moveTo(X+d*R*0.60, Y-R*1.05);
  c.lineTo(X+d*R*2.10, Y-R*0.95);
  c.lineTo(X+d*R*2.10, Y+R*0.95);
  c.lineTo(X+d*R*0.60, Y+R*1.05);
  c.closePath();
  c.fillStyle=SKIN; c.fill(); c.strokeStyle=EDGE; c.lineWidth=1.6; c.stroke();
  // 指（小球の上に重ねて 3 本）
  c.lineWidth=Math.max(5,R*0.42); c.strokeStyle=SKIN;
  const fy=[-0.62,0.02,0.62];
  fy.forEach((f,i)=>{
    const len=(i===1?1.00:0.82);
    c.beginPath();
    c.moveTo(X+d*R*1.00, Y+R*f*1.0);
    c.quadraticCurveTo(X+d*R*0.10, Y+R*f*1.35, X-d*R*len, Y+R*f*0.95);
    c.stroke();
  });
  // 指の輪郭
  c.lineWidth=1.3; c.strokeStyle=EDGE;
  fy.forEach((f,i)=>{
    const len=(i===1?1.00:0.82), w=Math.max(2.5,R*0.21);
    [-1,1].forEach(sg=>{
      c.beginPath();
      c.moveTo(X+d*R*1.00, Y+R*f*1.0+sg*w);
      c.quadraticCurveTo(X+d*R*0.10, Y+R*f*1.35+sg*w, X-d*R*len, Y+R*f*0.95+sg*w);
      c.stroke();
    });
  });
  c.restore();
}

/* =========================================================================
   Part 2 : シミュレーション・エンジン（操作系／描画ループ／連動グラフ）
   ========================================================================= */

const SIMS = [];
const EMPTY_MSG = '<div style="width:100%;font-size:.92em">▶ スタートを押すと、ここに場面ごとの説明が出ます。</div>';

class Sim{
  constructor(host, sc, opts){
    this.sc = sc; this.host = host; this.opts = opts||{};
    this.t = 0; this.playing = false; this.slow = false;
    this.speed = 0.45; this.showF = !!sc.allF; this.showObs = false; this.showLab = false;
    this.started = false; this.ab = null;
    this.build();
    this.precompute();
    this.resize();
    this.draw();
    SIMS.push(this);
  }

  /* ---------------- DOM ---------------- */
  build(){
    const sc=this.sc, h=this.host;
    h.innerHTML = "";
    const head=document.createElement("div"); head.className="simhead";
    head.innerHTML = "運動の様子をアニメで見てみよう";
    h.appendChild(head);

    /* 操作の帯を図のすぐ上に置く（▶ スタートを押すと、この帯がタブの帯のすぐ下に来る） */
    const ct=document.createElement("div"); ct.className="ctrls"; h.appendChild(ct); this.ct=ct;
    this.wrap=document.createElement("div"); this.wrap.className="cvwrap";
    this.cv=document.createElement("canvas"); this.wrap.appendChild(this.cv); h.appendChild(this.wrap);
    this.ctx=this.cv.getContext("2d"); this.P=new Painter(this.ctx);
    this.fnote=document.createElement("div"); this.fnote.className="fnote"; h.appendChild(this.fnote);

    const r1=document.createElement("div"); r1.className="row1"; ct.appendChild(r1);
    this.bPlay=this.mkBtn("▶ スタート","b play",()=>this.togglePlay()); r1.appendChild(this.bPlay);
    this.bSlow=this.mkBtn("🐢 スロー","b",()=>{ this.slow=!this.slow; this.bSlow.classList.toggle("on",this.slow); }); r1.appendChild(this.bSlow);
    r1.appendChild(this.mkBtn("↺ リセット","b",()=>this.reset()));
    if(sc.slowmo){ this.bSM=this.mkBtn("🔍 "+(sc.slowmo.label||"衝突の瞬間")+"をスローモーションで","b sm",()=>this.slowmoRun()); r1.appendChild(this.bSM); }

    // 小さめのスライダー行
    const r2=document.createElement("div"); r2.className="row2 mini2"; ct.appendChild(r2);
    const s2=document.createElement("label"); s2.className="tbox";
    s2.innerHTML='<span class="vl">時間 <i style="font-family:KaTeX_Math,serif">t</i></span>';
    this.tsl=document.createElement("input"); this.tsl.type="range"; this.tsl.min="0"; this.tsl.max=String(sc.tEnd); this.tsl.step=String(sc.tEnd/1000); this.tsl.value="0";
    this.tsl.addEventListener("input",()=>{ this.t=parseFloat(this.tsl.value); this.started=this.t>0; if(!this.playing) this.bPlay.textContent=(this.t>=this.sc.tEnd-1e-9)?"▶ 最初から":(this.t>0?"▶ 再開":"▶ スタート"); this.draw(); });
    s2.appendChild(this.tsl); this.tval=document.createElement("span"); this.tval.className="vv"; s2.appendChild(this.tval); r2.appendChild(s2);
    this.bF=this.mkBtn(this.showF?"2物体間の力だけにする":"全ての力を表示","tiny",()=>{ this.showF=!this.showF;
      this.bF.textContent=this.showF?"2物体間の力だけにする":"全ての力を表示"; this.bF.classList.toggle("on",this.showF); this.draw(); });
    this.bF.classList.toggle("on",this.showF);
    this.bLab=this.mkBtn("記号を表示","tiny",()=>{ this.showLab=!this.showLab;
      this.bLab.textContent=this.showLab?"記号を隠す":"記号を表示"; this.bLab.classList.toggle("on",this.showLab); this.draw(); });
    r2.appendChild(this.bF); r2.appendChild(this.bLab);
    if(sc.cmFrame){
      this.cmOn=false;
      this.bCM=this.mkBtn("👁 重心系の観測者から見た運動","tiny cm",()=>{ this.cmOn=!this.cmOn;
        this.bCM.textContent=this.cmOn?"👁 地面から見た運動にもどす":"👁 重心系の観測者から見た運動";
        this.cmUsed=true; this.bCM.classList.add("used");
        this.bCM.classList.toggle("on",this.cmOn); this.draw(); });
      if(this.cmUsed) this.bCM.classList.add("used");
      r2.appendChild(this.bCM);
    }
    const ra=this.mkBtn("","b resetall",()=>this.resetAll()); ra.innerHTML="すべて最初の<br>設定に戻す"; r2.appendChild(ra);

    this.msg=document.createElement("div"); this.msg.className="msgbox empty"; this.msg.innerHTML=EMPTY_MSG; h.appendChild(this.msg);

    if(sc.stages){
      const shost=this.opts.stageHost||h;
      if(this.opts.stageHost) shost.classList.remove("hidden");
      const sw=document.createElement("div"); sw.className="stagebox"; shost.appendChild(sw);
      const st=document.createElement("div"); st.className="stagetitle"; st.textContent="■ 衝突前・衝突中・衝突後";
      sw.appendChild(st);
      this.stbox=sw;
      this.stsc=document.createElement("div"); this.stsc.className="stagescroll"; sw.appendChild(this.stsc);
      this.stcv=document.createElement("canvas"); this.stsc.appendChild(this.stcv);
      this.stctx=this.stcv.getContext("2d");
    }

    if(sc.snaps){
      const nhost=this.opts.stageHost||h;
      if(this.opts.stageHost) nhost.classList.remove("hidden");
      const nw=document.createElement("div"); nw.className="stagebox"; nhost.appendChild(nw);
      const nt=document.createElement("div"); nt.className="stagetitle"; nt.textContent=sc.snapTitle||"■ (a)・途中・(b)";
      nw.appendChild(nt);
      this.snsc=document.createElement("div"); this.snsc.className="stagescroll"; nw.appendChild(this.snsc);
      this.sncv=document.createElement("canvas"); this.snsc.appendChild(this.sncv);
      this.snctx=this.sncv.getContext("2d");
      this.snbox=nw;
    }

    if(sc.momFig){
      const mhost=this.opts.stageHost||h;
      if(this.opts.stageHost) mhost.classList.remove("hidden");
      const mw=document.createElement("div"); mw.className="stagebox"; mhost.appendChild(mw);
      const mt=document.createElement("div"); mt.className="stagetitle"; mt.textContent=sc.momFig.title;
      mw.appendChild(mt);
      this.mmsc=document.createElement("div"); this.mmsc.className="stagescroll"; mw.appendChild(this.mmsc);
      this.mmcv=document.createElement("canvas"); this.mmsc.appendChild(this.mmcv);
      this.mmctx=this.mmcv.getContext("2d");
      this.mmbox=mw;
    }

    const gw=document.createElement("div"); gw.className="graphs"; h.appendChild(gw);
    const gsw=document.createElement("div"); gsw.className="row2 mini2"; gsw.style.margin="0 0 .3em";
    this.gMode="p";
    this.bP=this.mkBtn("運動量 p","tiny on",()=>{ this.gMode="p"; this.syncG(); this.draw(); });
    this.bV=this.mkBtn("速度 v","tiny",()=>{ this.gMode="v"; this.syncG(); this.draw(); });
    const glab=document.createElement("span"); glab.style.cssText="font-size:.78rem;color:#9aa4ae";
    glab.innerHTML='<span class="gpL">左</span>のグラフ：';
    gsw.appendChild(glab); gsw.appendChild(this.bP); gsw.appendChild(this.bV); gw.appendChild(gsw);
    this.gcv=document.createElement("canvas"); gw.appendChild(this.gcv);
    this.gctx=this.gcv.getContext("2d");
    const cap=document.createElement("div"); cap.className="gcap";
    cap.innerHTML="グラフ（アニメと連動・オレンジの縦線が現在時刻）：<span class=\"gpL\">左</span>＝運動量（または速度）の <i style=\"font-family:KaTeX_Math,serif\">"+(sc.comp||"x")+"</i> 成分、<span class=\"gpR\">右</span>＝エネルギー。<br><span style=\"font-size:.92em\">エネルギーの<b>合計</b>は「"+(sc.one?"小球の力学的エネルギー":"2 物体の力学的エネルギーの総和")+""+(sc.springE?"（ばねの弾性エネルギーを含む）":(sc.eNoteG?"（"+sc.eNoteG+"）":""))+"」です。</span>";
    gw.appendChild(cap);

    this.ro=document.createElement("div"); this.ro.className="readout"; h.appendChild(this.ro);
    if(sc.assume){ const a=document.createElement("div"); a.className="assume"; a.innerHTML=mathify(sc.assume); h.appendChild(a); }

    window.addEventListener("resize",()=>{ this.resize(); this.draw(); });
  }
  syncG(){ this.bP.classList.toggle("on",this.gMode==="p"); this.bV.classList.toggle("on",this.gMode==="v"); }
  mkBtn(txt,cls,fn){ const b=document.createElement("button"); b.className=cls; b.textContent=txt; b.addEventListener("click",fn); return b; }

  /* ---------------- 事前計算（グラフ用系列・メッセージ欄の高さ） ---------------- */
  precompute(){
    const sc=this.sc, N=360; this.ts=[]; this.qs=[];
    for(let i=0;i<=N;i++){ const t=sc.tEnd*i/N; this.ts.push(t); this.qs.push(sc.q(sc.st(t),t)); }
    // 系列の抽出
    const q0=this.qs[0];
    this.pSeries=q0.p.parts.map((pp,k)=>({label:pp.label,col:pp.col,dash:pp.dash,vals:this.qs.map(q=>q.p.parts[k].val)}));
    /* 合計の線は、本当の値の所に描く（ずらさない。千葉さん 2026-12-26） */
    this.pSeries.push({label:"合計",col:COL.tot,vals:this.qs.map(q=>q.p.total),thick:true});
    if(q0.p.ylabel) this.pSeries.push({label:q0.p.ylabel,col:"#c0392b",vals:this.qs.map(q=>q.p.ytotal),dash:[5,4]});
    this.vSeries=q0.p.parts.map((pp,k)=>({label:String(pp.label).split("p_x").join("v_x").split("p_y").join("v_y"),col:pp.col,
      vals:this.qs.map(q=>q.p.parts[k].val/(q.p.parts[k].mass||1))}));
    if(sc.showVG){
      const mtot=q0.p.parts.reduce((a,pp)=>a+(pp.mass||0),0)||1;
      this.vSeries.push({label:"重心の速度の x 成分",col:COL.tot,thick:true,
        vals:this.qs.map(q=>q.p.total/mtot)});
    }
    this.eSeries=q0.e.parts.map((pp,k)=>({label:pp.label,col:pp.col,dash:pp.dash,vals:this.qs.map(q=>q.e.parts[k].val)}));
    this.eSeries.push({label:"合計",col:COL.tot,vals:this.qs.map(q=>q.e.total),thick:true});
    this.fitMsg();
  }

  /* メッセージ欄の高さ：いちばん長い文を、実際と同じ形（div で包む）で見えない所に置いて測る。幅が変わったら測り直す */
  fitMsg(){
    const sc=this.sc, w=this.host.clientWidth; if(!w || w===this._msgW) return; this._msgW=w;
    const probe=document.createElement("div");
    probe.className="msgbox"; probe.style.position="absolute"; probe.style.visibility="hidden";
    probe.style.width=w+"px"; probe.style.left="-9999px";
    document.body.appendChild(probe);
    let maxH=0;
    const cands=(sc.events||[]).map(e=>e.text).concat(["静止 $v=0$"]);
    cands.forEach(tx=>{ probe.innerHTML='<div style="width:100%">'+mathify(tx)+"</div>"; maxH=Math.max(maxH,probe.offsetHeight); });
    document.body.removeChild(probe);
    this.msg.style.height=Math.max(maxH,34)+"px";
  }

  /* ---------------- レイアウト ---------------- */
  resize(){
    this.fitMsg();
    const sc=this.sc, dpr=Math.min(2,window.devicePixelRatio||1);
    const availW=Math.max(240,this.wrap.clientWidth||this.host.clientWidth||600);
    const xr=sc.xr||[sc.world.x0,sc.world.x1], wW=xr[1]-xr[0], wH=sc.world.y1-sc.world.y0;      /* xr：動きが全部入る横の範囲（せまい画面で端が切れないように） */
    const maxH=sc.maxH||330;
    let s=Math.min(availW/wW, maxH/wH);
    const cssW=Math.max(availW, wW*s);
    const P=this.P, nar=cssW<430; P.fitW=nar?cssW:0; P.capH=nar?(sc.cmFrame?48:20):0;      /* せまい画面では、図の上に説明の帯をつくる */
    const cssH=wH*s+P.capH+(nar?6:0);
    this.cssW=cssW; this.cssH=cssH; this.scale=s;
    this.cv.style.width=cssW+"px"; this.cv.style.height=cssH+"px";
    this.cv.width=Math.round(cssW*dpr); this.cv.height=Math.round(cssH*dpr);
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
    this.P.k=Math.min(1, s/(sc.minPxPerM||1));      /* 図が縮むせまい画面では、矢印も同じ割合で短くする（長さの比は変わらない） */
    P.cw=cssW; this.P.setView(s, -xr[0]*s + (cssW-wW*s)/2, sc.world.y1*s+P.capH);
    // graph
    const gW=Math.max(240,this.host.clientWidth||600);
    const two=gW>=520; const gH=two?192:360;
    this.gTwo=two;
    this.host.querySelectorAll(".gpL").forEach(e=>{ e.textContent=two?"左":"上"; }); this.host.querySelectorAll(".gpR").forEach(e=>{ e.textContent=two?"右":"下"; });
    this.gcv.style.width=gW+"px"; this.gcv.style.height=gH+"px";
    this.gcv.width=Math.round(gW*dpr); this.gcv.height=Math.round(gH*dpr);
    this.gctx.setTransform(dpr,0,0,dpr,0,0);
    this.gW=gW; this.gH=gH;
    if(this.stcv){
      const sW=Math.max(200,(this.stsc.clientWidth||this.host.clientWidth||600)), sH=stagesHeight(this.sc.stages);
      this.stcv.style.width=sW+"px"; this.stcv.style.height=sH+"px";
      this.stcv.width=Math.round(sW*dpr); this.stcv.height=Math.round(sH*dpr);
      this.stctx.setTransform(dpr,0,0,dpr,0,0);
      this.stW=sW;
      drawStages(this.stctx, sW, this.sc.stages);
      const rows=this.sc.stages;
      this.stbox._z={w:sW,h:sH,draw:(c)=>drawStages(c,sW,rows)}; regZoom(this.stbox);
    }
    if(this.sncv){
      const nW=Math.max(200,(this.snsc.clientWidth||this.host.clientWidth||600));
      const L=snapsLayout(this.sc,nW);
      this.sncv.style.width=nW+"px"; this.sncv.style.height=L.H+"px";
      this.sncv.width=Math.round(nW*dpr); this.sncv.height=Math.round(L.H*dpr);
      this.snctx.setTransform(dpr,0,0,dpr,0,0);
      drawSnaps(this.snctx, nW, this.sc);
      const sc=this.sc;
      this.snbox._z={w:nW,h:L.H,draw:(c)=>drawSnaps(c,nW,sc)}; regZoom(this.snbox);
    }
    if(this.mmcv){
      const cfg=this.sc.momFig;
      const mW=Math.max(200,(this.mmsc.clientWidth||this.host.clientWidth||600)), mH=momSumH(mW,cfg);
      this.mmcv.style.width=mW+"px"; this.mmcv.style.height=mH+"px";
      this.mmcv.width=Math.round(mW*dpr); this.mmcv.height=Math.round(mH*dpr);
      this.mmctx.setTransform(dpr,0,0,dpr,0,0);
      drawMomSum(this.mmctx, mW, cfg);
      this.mmbox._z={w:mW,h:mH,draw:(c)=>drawMomSum(c,mW,cfg)}; regZoom(this.mmbox);
    }
  }

  /* ---------------- 操作 ---------------- */
  togglePlay(){
    if(this.t>=this.sc.tEnd-1e-9) this.t=0;
    this.playing=!this.playing; this.started=true; if(this.playing) scrollCtrl(this.ct); this.ab=null; this.smEnd=undefined; if(this.bSM) this.bSM.classList.remove("on");
    this.bPlay.textContent=this.playing?"⏸ 一時停止":"▶ 再開";
    if(this.playing){ this.last=performance.now(); this.loop(); }
  }
  reset(){ this.playing=false; this.t=0; this.started=false; this.ab=null; this.smEnd=undefined;
    if(this.bSM) this.bSM.classList.remove("on");
    this.bPlay.textContent="▶ スタート"; this.tsl.value="0"; this.draw(); }
  /* すべて最初の設定に戻す：時間・スロー・力・記号・グラフ・観測者 */
  resetAll(){
    this.slow=false; this.bSlow.classList.remove("on");
    this.showF=!!this.sc.allF; this.bF.textContent=this.showF?"2物体間の力だけにする":"全ての力を表示"; this.bF.classList.toggle("on",this.showF);
    this.showLab=false; this.bLab.textContent="記号を表示"; this.bLab.classList.remove("on");
    if(this.bCM){ this.cmOn=false; this.cmUsed=false; this.bCM.textContent="👁 重心系の観測者から見た運動"; this.bCM.classList.remove("on","used"); }
    this.gMode="p"; this.syncG(); this.reset();
  }
  slowmoRun(){
    const sm=this.sc.slowmo;
    this.t=sm.t0; this.started=true; this.smEnd=sm.t1; this.smK=sm.k||0.10;
    this.playing=true; this.bPlay.textContent="⏸ 一時停止";
    this.bSM.classList.add("on"); scrollCtrl(this.ct);
    this.last=performance.now(); this.loop();
  }
  syncAB(){ /* (a)(b) ジャンプボタンは廃止（3コマ図に置き換え） */ }

  loop(){
    if(!this.playing) return;
    const now=performance.now(), dt=Math.min(0.05,(now-this.last)/1000); this.last=now;
    const smk=(this.smEnd!==undefined && this.t<this.smEnd)? this.smK : 1;
    this.t += dt*this.speed*(this.slow?0.28:1)*smk;
    if(this.smEnd!==undefined && this.t>=this.smEnd){
      this.smEnd=undefined; if(this.bSM) this.bSM.classList.remove("on");
      this.playing=false; this.bPlay.textContent="▶ 再開";
    }
    if(this.t>=this.sc.tEnd){ this.t=this.sc.tEnd; this.playing=false; this.bPlay.textContent="▶ 最初から"; }
    this.tsl.value=String(this.t);
    this.draw();
    if(this.playing) requestAnimationFrame(()=>this.loop());
  }

  /* ---------------- 描画 ---------------- */
  draw(){
    const sc=this.sc, P=this.P, c=this.ctx, t=this.t;
    c.clearRect(0,0,this.cssW,this.cssH); P.capY=11;
    const st=sc.st(t);
    const opt={forces:this.showF, allForces:this.showF, inter:true, obs:false, labels:this.showLab, started:this.started, cm:!!this.cmOn, t:t};
    P.ticksOn(); sc.draw(P,st,t,opt); P.ticksDraw();
    this.forceNote();
    // スタート前の「静止」吹き出し
    if(!this.started && sc.preBubbles){
      sc.preBubbles(st).forEach(b=>{ P.bubble(P.X(b.x),P.Y(b.y),b.text,b.col||COL.v); });
    }
    // イベント吹き出し＋メッセージ欄
    let shown=null;
    (sc.events||[]).forEach(e=>{
      if(this.started && t>=e.t0 && t<=e.t1){
        shown=e;
        const bT=(e.bubT1===undefined? e.t1 : e.bubT1);
        if(e.at && t<=bT){ const p=e.at(st); P.bubble(P.X(p[0]),P.Y(p[1]),e.bub||e.short||"", e.col||COL.v, null, !!e.below); }
      }
    });
    if(shown){ if(this.msg._k!==shown){ this.msg.innerHTML='<div style="width:100%">'+mathify(shown.text)+'</div>'; this.msg.className="msgbox"; this.msg._k=shown; } }
    else if(this.msg._k!==null){ this.msg.innerHTML=EMPTY_MSG; this.msg.className="msgbox empty"; this.msg._k=null; }
    // カメラ追尾
    if(this.cssW>this.wrap.clientWidth+2 && sc.follow && this.playing){
      const target=P.X(sc.follow(st))-this.wrap.clientWidth/2;
      this.wrap.scrollLeft=clamp(target,0,this.cssW-this.wrap.clientWidth);
    }
    this.tval.textContent=fmt(t,2)+" s";
    this.readout(st,t);
    this.graphs(t);
  }

  /* 「2 物体間の力だけ」モードであることの控えめな表示 */
  forceNote(){
    if(!this.fnote) return;
    if(this.showF){ this.fnote.textContent=""; this.fnote.classList.add("off"); return; }
    this.fnote.classList.remove("off");
    this.fnote.textContent=(this.sc&&this.sc.one)
      ? "※ 力は表示していません（「全ての力を表示」を押すと出ます）"
      : "※ 2 物体間の力だけ表示しています（「全ての力を表示」で重力・垂直抗力なども出ます）";
  }

  readout(st,t){
    const sc=this.sc;
    let h='<span class="cell">時間 <i style="font-family:KaTeX_Math,serif">t</i> = <span class="v">'+fmt(t,2)+'</span> s</span>';
    (sc.readout? sc.readout(st,t):[]).forEach(r=>{
      h+='<span class="cell">'+r.k+' = <span class="'+(r.wide?"v2":"v")+'">'+r.v+'</span> '+(r.u||"")+'</span>';
    });
    this.ro.innerHTML=h;
  }

  /* ---------- 連動グラフ ---------- */
  graphs(t){
    const c=this.gctx, W=this.gW, H=this.gH;
    c.clearRect(0,0,W,H);
    const pad=6;
    const LS=(this.gMode==="v"? this.vSeries : this.pSeries);
    const LT=(this.gMode==="v"? "速度 v（m/s）" : (this.sc.pUnit||"運動量 p（kg·m/s）"));
    if(this.gTwo){
      this.chart(c, pad, 4, W/2-pad*1.5, H-8, LS, LT, t);
      this.chart(c, W/2+pad/2, 4, W/2-pad*1.5, H-8, this.eSeries, this.sc.eUnit||"エネルギー E（J）", t);
    }else{
      this.chart(c, pad, 4, W-pad*2, H/2-8, LS, LT, t);
      this.chart(c, pad, H/2+4, W-pad*2, H/2-8, this.eSeries, this.sc.eUnit||"エネルギー E（J）", t);
    }
  }
  chart(c,x,y,w,h,series,title,t){
    const L=x+40, R=x+w-8;
    c.save(); c.font='10.5px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    let lrows=1, lxm=L+2;
    series.forEach(s=>{ const tw=c.measureText(s.label).width+16;
      if(lxm+tw>R-2){ lrows++; lxm=L+2; } lxm+=tw; });
    c.restore();
    const T=y+20+lrows*13, B=y+h-16;
    let mn=Infinity,mx=-Infinity;
    series.forEach(s=>s.vals.forEach(v=>{ if(isFinite(v)){ mn=Math.min(mn,v); mx=Math.max(mx,v);} }));
    if(!isFinite(mn)){mn=0;mx=1;}
    if(mx-mn<1e-9){ mx+=1; mn-=1; }
    const pad=(mx-mn)*0.16; mx+=pad; mn-=pad;
    if(mn>0) mn=0; if(mx<0) mx=0;
    const tE=this.sc.tEnd;
    const XX=(tt)=>L+(R-L)*tt/tE, YY=(v)=>B-(B-T)*(v-mn)/(mx-mn);
    c.save();
    c.font='11px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    // 枠
    c.strokeStyle="#dde3e9"; c.lineWidth=1; c.strokeRect(L,T,R-L,B-T);
    c.fillStyle="#5b6672"; c.textBaseline="alphabetic"; c.textAlign="left";
    c.fillText(title, x+2, y+13);
    // 0 線
    if(mn<0&&mx>0){ c.strokeStyle="#c3ccd6"; c.setLineDash([4,3]); c.beginPath(); c.moveTo(L,YY(0)); c.lineTo(R,YY(0)); c.stroke(); c.setLineDash([]); }
    // 目盛
    c.fillStyle="#8b96a2"; c.textAlign="right"; c.font='10px KaTeX_Main, "Hiragino Kaku Gothic ProN",sans-serif';
    [mn,(mn+mx)/2,mx].forEach(v=>{ c.fillText(fmt(v,1),L-4,YY(v)+3); });
    c.textAlign="center"; c.fillText("0",L,B+12); c.fillText(fmt(tE,1)+" s",R,B+12);
    // 系列
    const ord=series.slice().sort((a,b)=>(b.thick?1:0)-(a.thick?1:0));
    ord.forEach(s=>{
      c.beginPath(); c.strokeStyle=s.col; c.lineWidth=s.thick?3.2:1.8;
      if(s.dash) c.setLineDash(s.dash); else c.setLineDash([]);
      this.ts.forEach((tt,i)=>{ const X=XX(tt),Y=YY(s.vals[i]); i?c.lineTo(X,Y):c.moveTo(X,Y); });
      c.stroke(); c.setLineDash([]);
    });
    // 現在時刻マーカー
    const i=clamp(Math.round(t/tE*(this.ts.length-1)),0,this.ts.length-1);
    c.strokeStyle="#e07b18"; c.lineWidth=1.4; c.beginPath(); c.moveTo(XX(t),T); c.lineTo(XX(t),B); c.stroke();
    series.forEach(s=>{
      c.beginPath(); c.fillStyle=s.col; c.arc(XX(t),YY(s.vals[i]),s.thick?5:4.2,0,7); c.fill();
      c.strokeStyle="#fff"; c.lineWidth=1.6; c.stroke(); });
    // 凡例
    c.textAlign="left"; c.font='10.5px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    let lx=L+2, ly=y+29;
    series.forEach(s=>{
      const tw=c.measureText(s.label).width+16;
      if(lx+tw>R-2){ lx=L+4; ly+=13; }
      c.strokeStyle=s.col; c.lineWidth=s.thick?2.8:1.5;
      if(s.dash)c.setLineDash(s.dash);
      c.beginPath(); c.moveTo(lx,ly-3); c.lineTo(lx+11,ly-3); c.stroke(); c.setLineDash([]);
      c.fillStyle="#5b6672"; c.fillText(s.label,lx+14,ly);
      lx+=tw;
    });
    c.restore();
  }
}

