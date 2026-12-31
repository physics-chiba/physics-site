/* ===== 30_common.js ===== */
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
  iB:"#8e2fd0",           // B が受ける内力（青寄りのマゼンタ）
  p:"#1663b5",            // 運動量ベクトル p⃗ = m v⃗（その物体の速度と同じ色。1 物体・B は青、A は COL.A の赤。速度は二重線の矢印で区別）
  J:"#e6007e",            // 力積 F⃗Δt（マゼンタ・内力と同系）
  sys:"#1c8f4a",          // 「全体に関わること」の吹き出し（ドン！・速度が入れかわった…）。A の赤・B の青と重ならない緑
  Jb:"#8e2fd0"            // B が受ける力積（内力 iB と同系）
};

/* 同じ大きさのしるし（合同記号）をまとめるグループ：
   矢印の色が違っても、同じ種類の量どうしなら比べる（★色ではなくグループ名で比べる★） */
const TICKG = {};
TICKG[COL.iA]="inner"; TICKG[COL.iB]="inner"; TICKG[COL.inner]="inner";
TICKG[COL.J]="imp"; TICKG[COL.Jb]="imp";

function clamp(a,b,c){return a<b?b:(a>c?c:a);}
/* 記号と実際の値をいっしょに書く：symVal(2,"m",1.0,"kg") → "$2m=2.0$ kg"（最初の説明文で使う） */
function symVal(k,sym,base,unit,dec){ k=(k===undefined?1:k);
  const s=(k===1?"":(k===-1?"-":String(k)))+sym;
  return "$"+s+"="+fmt(k*base,(dec===undefined?1:dec))+"$ "+unit; }
function fmt(x,n){ if(!isFinite(x)) x=0; let s=x.toFixed(n); if(s==="-"+(0).toFixed(n)) s=(0).toFixed(n); return s; }
function lerp(a,b,t){return a+(b-a)*t;}

/* ---------- KaTeX helper ---------- */
function K(tex, display){
  try{ return katex.renderToString(tex, {displayMode:!!display, throwOnError:false, output:"html"}); }
  catch(e){ return tex; }
}
/* $...$ / $$...$$ を含む HTML 文字列を KaTeX 展開。
   ★DOM に入れたあと innerHTML から読み直すと "<" ">" "&" が実体参照になっているので、
     数式の中だけ元にもどしてから KaTeX に渡す（$M&gt;m$ が生のまま出る文字化けの原因） */
function unesc(t){ return String(t).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&").replace(/&quot;/g,'"'); }
function mathify(html){
  html = html.replace(/\$\$([^$]+)\$\$/g, (m,a)=>K(unesc(a).trim(), true));
  html = html.replace(/\$([^$]+)\$/g,   (m,a)=>K(unesc(a).trim(), false));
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
    const c=this.c; c.save(); c.strokeStyle=col||"#333"; c.lineWidth=1.6;
    c.beginPath(); c.moveTo(this.X(x0),this.Y(y)); c.lineTo(this.X(x1),this.Y(y)); c.stroke();
    c.lineWidth=1; c.strokeStyle=col||"#555";                       // 斜線はあたたかい薄いグレー（お試しデザイン）
    const step=9, X0=this.X(x0), X1=this.X(x1), Y=this.Y(y);
    const ph=(((offPx||0)%step)+step)%step;
    if(!col){ c.save(); const gr=c.createLinearGradient(0,Y,0,Y+14); gr.addColorStop(0,"#efeae1"); gr.addColorStop(1,"rgba(239,234,225,0)");
      c.fillStyle=gr; c.fillRect(X0,Y,X1-X0,14); c.restore(); }                                   // 地面の下を薄い面にして、方眼の線を隠す（お試し）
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
    if(this._dbl){ this._dblArrow(X,Y,X2,Y2,col,lw,h); return [X2,Y2]; }
    c.save(); c.strokeStyle=col; c.fillStyle=col; c.lineWidth=lw||2.2; c.lineCap="round";
    c.beginPath(); c.moveTo(X,Y); c.lineTo(X2-ux*h*0.75,Y2-uy*h*0.75); c.stroke();
    c.beginPath(); c.moveTo(X2,Y2); c.lineTo(X2-ux*h+px*h*0.52, Y2-uy*h+py*h*0.52);
    c.lineTo(X2-ux*h-px*h*0.52, Y2-uy*h-py*h*0.52); c.closePath(); c.fill(); c.restore();
    return [X2,Y2];
  }
  /* 二重線の矢印（⇒）：速度ベクトル用。2 本の軸と、白ぬきの矢じり */
  _dblArrow(X,Y,X2,Y2,col,lw,h){
    const c=this.c, dx=X2-X, dy=Y2-Y, len=Math.hypot(dx,dy), ux=dx/len, uy=dy/len, px=-uy, py=ux;
    const g=2.0, w=Math.max(1.3,(lw||2.2)*0.62), hh=Math.max(h,9), hw=hh*0.62;
    c.save(); c.strokeStyle=col; c.fillStyle="#fff"; c.lineWidth=w; c.lineCap="butt"; c.lineJoin="round";
    const bx=X2-ux*hh*0.92, by=Y2-uy*hh*0.92;                 // 矢じりのつけ根
    c.beginPath(); c.moveTo(X+px*g,Y+py*g); c.lineTo(bx+px*g,by+py*g); c.moveTo(X-px*g,Y-py*g); c.lineTo(bx-px*g,by-py*g); c.stroke();
    c.beginPath(); c.moveTo(X2,Y2); c.lineTo(X2-ux*hh+px*hw,Y2-uy*hh+py*hw); c.lineTo(X2-ux*hh-px*hw,Y2-uy*hh-py*hw); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  /* 生ピクセル座標の矢印 */
  arrowRaw(X,Y,dxPx,dyPx,col,lw,head,tg){
    dxPx*=this.k; dyPx*=this.k;
    const c=this.c, X2=X+dxPx, Y2=Y+dyPx, len=Math.hypot(dxPx,dyPx);
    if(len<0.7) return;
    const h=Math.min(head||11,len*0.5), ux=dxPx/len, uy=dyPx/len, px=-uy, py=ux;
    this._rec(X,Y,X2,Y2,len,col,h,tg);
    /* ★3 次元の図でも、速度は二重線の矢印（⇒）にする。
       arrowPx にはあった分岐がここに無かったため、3 次元では速度と運動量が同じ一本線に見えていた（第 22 回） */
    if(this._dbl){ this._dblArrow(X,Y,X2,Y2,col,lw,h); return; }
    c.save(); c.strokeStyle=col; c.fillStyle=col; c.lineWidth=lw||2.2; c.lineCap="round";
    c.beginPath(); c.moveTo(X,Y); c.lineTo(X2-ux*h*0.75,Y2-uy*h*0.75); c.stroke();
    c.beginPath(); c.moveTo(X2,Y2); c.lineTo(X2-ux*h+px*h*0.52,Y2-uy*h+py*h*0.52);
    c.lineTo(X2-ux*h-px*h*0.52,Y2-uy*h-py*h*0.52); c.closePath(); c.fill(); c.restore();
  }
  /* 矢印＋ラベル（ラベルは矢の先の少し外側） */
  vec(x,y,dxPx,dyPx,col,label,opt){
    opt=opt||{};
    const isVel=!!(opt.tick && String(opt.tick).indexOf("vel")===0);
    if(isVel && this.hideVel) return;                        // 「速度を表示」OFF
    this._skipTick=!!opt.noTick; this._dbl=isVel||!!opt.dbl;  // 速度は二重線の矢印（⇒）
    const [X2,Y2]=this.arrowPx(x,y,dxPx,dyPx,col,opt.lw,opt.head,opt.tick);
    this._skipTick=false; this._dbl=false;
    dxPx*=this.k; dyPx*=this.k;
    if(label && Math.hypot(dxPx,dyPx)>3){
      const len=Math.hypot(dxPx,dyPx), ux=dxPx/len, uy=dyPx/len;
      const off=opt.off===undefined?13:opt.off, al=opt.lalign||"center";
      let LX=X2+ux*off+(opt.lx||0);
      /* lxmin：ラベルの左端がここより左に出ないようにずらす（図の左端で文字が切れるのを防ぐ：第 22 回） */
      if(opt.lxmin!==undefined){
        let w=0; if(al!=="left"){ this.c.save(); w=this.mtext(-9999,-9999,label,{size:opt.size||14}); this.c.restore(); }
        const le=LX-(al==="right"? w : (al==="center"? w/2 : 0));
        if(le<opt.lxmin) LX+=opt.lxmin-le;
      }
      this.mtext(LX, Y2+uy*off+(opt.ly||0), label, {col:col, size:opt.size||14, align:al});
    }
  }
  /* 数式風テキスト：英字＝斜体(KaTeX_Math)、数字・記号＝立体(KaTeX_Main)、"v_0" の下付き対応 */
  mtext(Xpx,Ypx,str,o){
    o=o||{}; const c=this.c, size=o.size||14;
    c.save(); c.fillStyle=o.col||COL.ink; c.textBaseline="middle"; c.textAlign="left";   // 行ごとに X を進めるので left 固定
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
  /* 分数：num を上、den を下に描き、横線を引く。幅を返す（描かずに幅だけ知りたいときは o.measure） */
  mfrac(Xpx,Ypx,num,den,o){
    o=o||{}; const c=this.c, size=o.size||14, sz=size*0.9;
    const wn=this.mwidth(num,{size:sz}), wd=this.mwidth(den,{size:sz}), w=Math.max(wn,wd)+6;
    if(!o.measure){
      this.mtext(Xpx+(w-wn)/2, Ypx-sz*0.62, num, {size:sz,col:o.col});
      this.mtext(Xpx+(w-wd)/2, Ypx+sz*0.66, den, {size:sz,col:o.col});
      c.save(); c.strokeStyle=o.col||COL.ink; c.lineWidth=Math.max(1,size*0.08); c.beginPath(); c.moveTo(Xpx+1,Ypx); c.lineTo(Xpx+w-1,Ypx); c.stroke(); c.restore();
    }
    return w;
  }
  mwidth(str,o){ const c=this.c; c.save(); c.globalAlpha=0; const w=this.mtext(-5000,-5000,str,o); c.restore(); return w; }
  /* 数式の 1 行：parts は文字列（mtext）か {num,den}（分数）の配列。o.align で中央・右そろえ */
  mline(Xpx,Ypx,parts,o){
    o=o||{}; const size=o.size||14;
    const ws=parts.map(p=>(typeof p==="string")? this.mwidth(p,{size}) : this.mfrac(0,0,p.num,p.den,{size,measure:true}));
    const W=ws.reduce((a,b)=>a+b,0);
    let X=Xpx; if(o.align==="center") X-=W/2; else if(o.align==="right") X-=W;
    parts.forEach((p,i)=>{ if(typeof p==="string") this.mtext(X,Ypx,p,{size,col:o.col}); else this.mfrac(X,Ypx,p.num,p.den,{size,col:o.col}); X+=ws[i]; });
    return W;
  }
  /* 日本語ラベル。"m@v"・"m_A@v_A'"・"#F" のような記号の部分は数式の書体（矢印・上線つき）で描く
     （日本語の書体には合成用の矢印がなく □ になるため） */
  _jsegs(str){                                    // → [{t, math}] 交互の配列。"$v_A'$" のように $ で囲んだ部分も数式（添え字・ダッシュ・矢印 @）
    const re=/((?:[A-Za-z](?:_[A-Za-z0-9])?)?[@#][A-Za-z](?:_[A-Za-z0-9])?'?)/g, out=[];
    str=String(str);
    const parts=str.split("$");                     // 奇数番目が $…$ の中
    parts.forEach((pt,pi)=>{
      if(pi%2===1){ if(pt) out.push({t:pt,math:true}); return; }
      let last=0, m; re.lastIndex=0;
      while((m=re.exec(pt))){ if(m.index>last) out.push({t:pt.slice(last,m.index),math:false}); out.push({t:m[1],math:true}); last=m.index+m[1].length; }
      if(last<pt.length) out.push({t:pt.slice(last),math:false});
    });
    return out;
  }
  jtext(Xpx,Ypx,str,o){
    o=o||{}; if(o.cap && this.hideCap) return;
    const c=this.c; c.save();
    const font=(o.bold?"700 ":"")+(o.size||12)+'px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    c.font=font; c.fillStyle=o.col||COL.grey; c.textBaseline="middle";
    str=String(str);
    if(str.indexOf("@")<0 && str.indexOf("#")<0 && str.indexOf("$")<0){ c.textAlign=o.align||"left"; c.fillText(str,Xpx,Ypx); c.restore(); return; }
    const segs=this._jsegs(str), sz=(o.size||12)*1.08;
    const ws=segs.map(sg=>{ if(sg.math){ c.save(); const w=this.mtext(-9999,-9999,sg.t.replace("#",""),{size:sz}); c.restore(); return w+2; } c.font=font; return c.measureText(sg.t).width; });
    const W=ws.reduce((a,b)=>a+b,0);
    let X=Xpx; if(o.align==="center") X-=W/2; else if(o.align==="right") X-=W;
    segs.forEach((sg,i)=>{
      if(sg.math){ const bar=sg.t.indexOf("#")>=0, w=this.mtext(X+1,Ypx,sg.t.replace("#",""),{size:sz,col:o.col||COL.grey});
        if(bar){ c.save(); c.strokeStyle=o.col||COL.grey; c.lineWidth=Math.max(1,sz*0.08); c.beginPath(); c.moveTo(X+1,Ypx-sz*0.62); c.lineTo(X+1+w,Ypx-sz*0.62); c.stroke(); c.restore(); } }   // 上線（平均の力 F̄）
      else { c.font=font; c.fillStyle=o.col||COL.grey; c.textBaseline="middle"; c.textAlign="left"; c.fillText(sg.t,X,Ypx); }
      X+=ws[i]; });
    c.restore();
  }
  /* 文字の幅（jtext と同じ書体・同じ記法） */
  jwidth(str,o){ o=o||{}; const c=this.c; c.save(); const font=(o.bold?"700 ":"")+(o.size||12)+'px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    const sz=(o.size||12)*1.08; let W=0;
    this._jsegs(str).forEach(sg=>{ if(sg.math){ c.save(); W+=this.mtext(-9999,-9999,sg.t.replace("#",""),{size:sz})+2; c.restore(); } else { c.font=font; W+=c.measureText(sg.t).width; } });
    c.restore(); return W; }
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
    let gcnt=0;                                                // 等しい組ごとにしるしの本数を 1,2,3… と割り当てる（種類がちがえば別のしるし）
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
      const n=Math.min(3,++gcnt);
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
  /* 図の右まん中に出す吹き出し（しっぽは左＝図の中心側を向く）。「全体に関わること」用 */
  bubbleSide(Xr,Yc,text,col,leftSide){
    const c=this.c; c.save();
    c.font='600 12.5px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    const lines=String(text).split("\n"), isM=(l)=>(l.indexOf("$")>=0||l.indexOf("@")>=0), JO={size:12.5,bold:true};
    let w=0; lines.forEach(l=>{ w=Math.max(w, isM(l)? this.jwidth(l,JO) : c.measureText(l).width); });
    const padX=9, padY=6, lh=16, W=w+padX*2, H=lines.length*lh+padY*2;
    let X=(leftSide? Xr : Xr-W), Y=Yc-H/2;
    if(this.cw) X=Math.max(3,Math.min(this.cw-W-3,X));
    Y=Math.max((this.btop||3),Y);
    c.fillStyle="rgba(255,255,255,.97)"; c.strokeStyle=col||COL.sys; c.lineWidth=1.4;
    const r=Math.min(12,H/2); c.beginPath();
    c.moveTo(X+r,Y); c.arcTo(X+W,Y,X+W,Y+H,r); c.arcTo(X+W,Y+H,X,Y+H,r);
    c.arcTo(X,Y+H,X,Y,r); c.arcTo(X,Y,X+W,Y,r); c.closePath();
    c.save(); c.shadowColor="rgba(20,23,28,.16)"; c.shadowBlur=14; c.shadowOffsetY=4; c.fill(); c.restore(); c.stroke();   // ふわっと浮かせる（お試し）
    const ty=Y+H/2, tx=(leftSide? X+W : X), td=(leftSide? 9 : -9);   // しっぽは図の中心側を指す
    c.beginPath(); c.moveTo(tx,ty-6); c.lineTo(tx+td,ty); c.lineTo(tx,ty+6);
    c.fillStyle="rgba(255,255,255,.96)"; c.fill();
    c.beginPath(); c.moveTo(tx,ty-6); c.lineTo(tx+td,ty); c.lineTo(tx,ty+6); c.strokeStyle=col||COL.sys; c.stroke();
    c.fillStyle=col||COL.sys; c.textBaseline="middle"; c.textAlign="center";
    lines.forEach((l,i)=>{ if(isM(l)) this.jtext(X+W/2, Y+padY+lh*i+lh/2, l, Object.assign({col:col||COL.sys,align:"center"},JO));
      else c.fillText(l, X+W/2, Y+padY+lh*i+lh/2); });
    c.restore();
    return {x:X, y:Y, w:W, h:H};
  }
  /* 吹き出しの箱の大きさ（重ならないように並べるために先に測る） */
  bubbleSize(text){
    const c=this.c; c.save();
    c.font='600 12.5px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    const lines=String(text).split("\n"), isM=(l)=>(l.indexOf("$")>=0||l.indexOf("@")>=0), JO={size:12.5,bold:true};
    let w=0; lines.forEach(l=>{ w=Math.max(w, isM(l)? this.jwidth(l,JO) : c.measureText(l).width); });
    c.restore(); return {w:w+18, h:lines.length*16+12};
  }
  /* 吹き出し（物体に追従）。cxPx を渡すと、しっぽは Xpx のまま箱だけ左右にずらせる */
  bubble(Xpx,Ypx,text,col,sub,below,cxPx){
    const c=this.c; c.save();
    c.font='600 12.5px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    const lines=String(text).split("\n"), isM=(l)=>(l.indexOf("$")>=0||l.indexOf("@")>=0), JO={size:12.5,bold:true};
    let w=0; lines.forEach(l=>{ w=Math.max(w, isM(l)? this.jwidth(l,JO) : c.measureText(l).width); });
    const padX=9, padY=6, lh=16, W=w+padX*2, H=lines.length*lh+padY*2;
    let X=(cxPx===undefined? Xpx : cxPx)-W/2, Y=below? Ypx+10 : Ypx-H-10;
    if(this.cw){ X=Math.max(3, Math.min(this.cw-W-3, X)); }         // 枠からはみ出さない
    if(!below && this.btop!==undefined) Y=Math.max(this.btop, Y);   // 上のボタンや見出しにかぶらない
    c.fillStyle="rgba(255,255,255,.97)"; c.strokeStyle=col||COL.v; c.lineWidth=1.4;
    const r=Math.min(12,H/2); c.beginPath();
    c.moveTo(X+r,Y); c.arcTo(X+W,Y,X+W,Y+H,r); c.arcTo(X+W,Y+H,X,Y+H,r);
    c.arcTo(X,Y+H,X,Y,r); c.arcTo(X,Y,X+W,Y,r); c.closePath();
    c.save(); c.shadowColor="rgba(20,23,28,.16)"; c.shadowBlur=14; c.shadowOffsetY=4; c.fill(); c.restore(); c.stroke();
    const ty=below? Y : Y+H, td=below? -8 : 8;
    const tx=Math.max(X+10, Math.min(X+W-10, Xpx));            // しっぽは箱の中に収める（箱をずらしたとき用）
    c.beginPath(); c.moveTo(tx-6,ty); c.lineTo(tx,ty+td); c.lineTo(tx+6,ty);
    c.fillStyle="rgba(255,255,255,.96)"; c.fill();
    c.beginPath(); c.moveTo(tx-6,ty); c.lineTo(tx,ty+td); c.lineTo(tx+6,ty); c.strokeStyle=col||COL.v; c.stroke();
    c.fillStyle=col||COL.v; c.textBaseline="middle"; c.textAlign="center";
    lines.forEach((l,i)=>{ if(isM(l)) this.jtext(X+W/2, Y+padY+lh*i+lh/2, l, Object.assign({col:col||COL.v,align:"center"},JO));
      else c.fillText(l, X+W/2, Y+padY+lh*i+lh/2); });
    c.restore();
  }
}

/* 方眼ノートの地：地面と同じ座標に固定した方眼（第 29 回）
   ・細い線の間かくは 20 px くらいになるように 0.1／0.2／0.25／0.5／1 m から選ぶ（どれも 1 m を割り切る）
   ・1 m ごとに少し濃い線 → 図の中にもともとある 1 m の方眼（真上から見た図）とぴったり重なる
   ・ox・oy［px］だけずらす（観測者が動くときに、地面といっしょに流すため） */
function notebookGrid(c, W, H, P, ox, oy){
  const C=[0.1,0.2,0.25,0.5,1,2,5]; let sw=C[0]; C.forEach(v=>{ if(Math.abs(v*P.s-20) < Math.abs(sw*P.s-20)) sw=v; });
  const spx=sw*P.s; if(!(spx>=6)) return;
  const per=(sw<1? Math.round(1/sw) : 5), X0=P.X(0)+(ox||0), Y0=P.Y(0)+(oy||0);
  const big=(k)=>(((k%per)+per)%per===0);
  c.save(); c.lineWidth=1;
  for(let k=Math.ceil(-X0/spx), k1=Math.floor((W-X0)/spx); k<=k1; k++){ const x=Math.round(X0+k*spx)+0.5;
    c.strokeStyle=(big(k)? "#eee8df" : "#f7f4ef"); c.beginPath(); c.moveTo(x,0); c.lineTo(x,H); c.stroke(); }
  for(let k=Math.ceil(-Y0/spx), k1=Math.floor((H-Y0)/spx); k<=k1; k++){ const y=Math.round(Y0+k*spx)+0.5;
    c.strokeStyle=(big(k)? "#eee8df" : "#f7f4ef"); c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
  c.restore();
}
/* 波（光子）描画用 */
/* 物体ごとの吹き出しの文字：速さだけ（止まっていれば「静止」）。2 次元は方角を前につける */
/* 平面上の向きの言い方（x が右、y が上）。8 方向 */
function dirWord8(vx,vy){ const names=["右","右上","上","左上","左","左下","下","右下"];
  let a=Math.atan2(vy,vx)*180/Math.PI; a=((a%360)+360)%360; return names[Math.round(a/45)%8]; }
function spdText(v, dec, dir){ const s=Math.abs(v);
  if(s<0.05) return "静止";
  const d=(dec!==undefined? dec : (Math.abs(s*10-Math.round(s*10))<0.005? 1 : 2));
  return (dir? dir+"へ " : "")+fmt(s,d)+" m/s"; }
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
  const LM=72, RM=14, AW=W-LM-RM;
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
    const R0=(row.balls&&row.balls[0]&&row.balls[0].r)||15;
    if(row.contactAt!==undefined && row.balls && row.balls.length>1){
      const Xc=LM+AW*row.contactAt;
      row.balls[0].px=Xc-R0; row.balls[1].px=Xc+R0;
    }
    (row.balls||[]).forEach(b=>{
      const R=b.r||15, X=(b.px!==undefined? b.px : LM+AW*b.x), Y=base-R;
      ctx.save(); ctx.beginPath(); ctx.arc(X,Y,R,0,7);
      ctx.fillStyle=b.fill||"#9a9a9a"; ctx.fill(); ctx.strokeStyle="#2b2b2b"; ctx.lineWidth=1.6; ctx.stroke(); ctx.restore();
      if(b.name) P.mtext(X, Y-R-13, b.name, {size:13.5, align:"center", col:"#1b1f24"});
      if(b.v && b.v.len>0){
        P.arrowRaw(X+R+4, Y, b.v.len, 0, "#1b1f24", 2.6, 13);
        P.mtext(X+R+4+b.v.len+8, Y, b.v.lab, {size:14, col:"#1b1f24"});
      } else if(b.v && b.v.lab){
        P.mtext(X+R+9, Y, b.v.lab, {size:13.5, col:"#5b6672"});
      }
    });
    if(row.impulse && row.contactAt!==undefined){
      const Xc=LM+AW*row.contactAt, Y=base-R0;
      P.arrowRaw(Xc,Y,-58,0,COL.inner,3.2,14); P.mtext(Xc-58-12,Y,"F",{size:14,align:"center",col:COL.inner});
      P.arrowRaw(Xc,Y, 58,0,COL.inner,3.2,14); P.mtext(Xc+58+12,Y,"F",{size:14,align:"center",col:COL.inner});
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
/* =========================================================================
   かんたんな3次元（正射影）。az＝方位角[°]、el＝仰角[°]（90 で真上から）。
   basics-of-motion-on-plane.html の mk3d と同じ考え方だが、el は「上から見る」向きを正にしてある。
   ========================================================================= */
/* 3 次元の既定の視点（斜め上から）。プリセットのボタンと共通 */
const CAM0 = {az:-24, el:26};
function mkCam(azDeg, elDeg, S, cx, cy){
  const a=azDeg*Math.PI/180, e=elDeg*Math.PI/180;
  const ca=Math.cos(a), sa=Math.sin(a), ce=Math.cos(e), se=Math.sin(e);
  return { az:azDeg, el:elDeg, S:S,
    p(x,y,z){ z=z||0;
      const x1= x*ca + y*sa, y1=-x*sa + y*ca;          // x1＝画面の右向き、y1＝奥ゆき
      return { x: cx + x1*S, y: cy - (y1*se + z*ce)*S, d: y1*ce - z*se };
    } };
}
/* 面（rect）がキャンバス（W×H）にちょうど入るカメラを作る */
function fitCam(az, el, rect, W, H, pad, topPad){
  pad=(pad===undefined?26:pad); topPad=(topPad===undefined?70:topPad);   // 上は視点ボタンと説明の 2 行ぶんあける
  const t=mkCam(az,el,1,0,0);
  const pts=[[rect.x0,rect.y0],[rect.x1,rect.y0],[rect.x1,rect.y1],[rect.x0,rect.y1]].map(p=>t.p(p[0],p[1],0));
  const xs=pts.map(p=>p.x), ys=pts.map(p=>p.y);
  const x0=Math.min.apply(null,xs), x1=Math.max.apply(null,xs), y0=Math.min.apply(null,ys), y1=Math.max.apply(null,ys);
  const w=Math.max(x1-x0,1e-6), h=Math.max(y1-y0,1e-6);
  const S=Math.max(8, Math.min((W-2*pad)/w, (H-pad-topPad)/h));
  return mkCam(az, el, S, W/2-((x0+x1)/2)*S, (H+topPad-pad)/2-((y0+y1)/2)*S);
}
/* 3次元：水平な板と方眼 */
function draw3dGround(P,cam,rect,o){
  o=o||{}; const c=P.c, q=(x,y,z)=>cam.p(x,y,z||0), TH=(o.thick===undefined?11:o.thick);
  const A=q(rect.x0,rect.y0), B=q(rect.x1,rect.y0), C=q(rect.x1,rect.y1), D=q(rect.x0,rect.y1);
  c.save();
  c.fillStyle="#e3ebf3"; c.strokeStyle="#c3ccd6"; c.lineWidth=1;        // 板の厚み（手前の 2 辺）
  [[A,B],[B,C],[D,A]].forEach(pr=>{ const p=pr[0], q2=pr[1];
    c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(q2.x,q2.y); c.lineTo(q2.x,q2.y+TH); c.lineTo(p.x,p.y+TH); c.closePath(); c.fill(); c.stroke(); });
  c.beginPath(); c.moveTo(A.x,A.y); c.lineTo(B.x,B.y); c.lineTo(C.x,C.y); c.lineTo(D.x,D.y); c.closePath();
  c.fillStyle=o.fill||"#fbfdff"; c.fill(); c.strokeStyle="#9fb3c6"; c.lineWidth=1.4; c.stroke();
  c.save(); c.beginPath(); c.moveTo(A.x,A.y); c.lineTo(B.x,B.y); c.lineTo(C.x,C.y); c.lineTo(D.x,D.y); c.closePath(); c.clip();
  c.strokeStyle="#dde8f2"; c.lineWidth=1; const st=o.step||1;
  for(let x=Math.ceil(rect.x0/st)*st; x<=rect.x1+1e-9; x+=st){ const p1=q(x,rect.y0), p2=q(x,rect.y1); c.beginPath(); c.moveTo(p1.x,p1.y); c.lineTo(p2.x,p2.y); c.stroke(); }
  for(let y=Math.ceil(rect.y0/st)*st; y<=rect.y1+1e-9; y+=st){ const p1=q(rect.x0,y), p2=q(rect.x1,y); c.beginPath(); c.moveTo(p1.x,p1.y); c.lineTo(p2.x,p2.y); c.stroke(); }
  c.restore();
  /* 面の上の x・y 軸（正の向き） */
  if(o.axes!==false){ const ax=(o.axAt? o.axAt[0] : rect.x0+0.30), ay=(o.axAt? o.axAt[1] : rect.y0+0.30), LN=Math.min(1.1,(rect.x1-rect.x0)*0.16);
    const sk=P._skipTick; P._skipTick=true;
    const o0=cam.p(ax,ay,0), ox2=cam.p(ax+LN,ay,0), oy2=cam.p(ax,ay+LN,0);
    P.arrowRaw(o0.x,o0.y,ox2.x-o0.x,ox2.y-o0.y,"#111",1.8,9);
    P.arrowRaw(o0.x,o0.y,oy2.x-o0.x,oy2.y-o0.y,"#111",1.8,9);
    P._skipTick=sk;
    P.jtext(ox2.x+6,ox2.y+4,(o.xl||"$x$"),{size:11,col:"#111",bold:true});
    P.jtext(oy2.x+6,oy2.y-2,(o.yl||"$y$"),{size:11,col:"#111",bold:true});
    P.jtext(o0.x-6,o0.y+14,"正の向き",{size:10,col:"#111",bold:true,align:"right"});
  }
  c.restore();
}
/* 3次元：面の上の矢印（p0→p1、world の [x,y,z]） */
function arr3(P,cam,p0,p1,col,lab,o){
  o=o||{}; if(o.dbl && P.hideVel) return;                    // 「速度を表示」OFF（3 次元でも効かせる：第 22 回）
  const a=cam.p(p0[0],p0[1],p0[2]||0), b=cam.p(p1[0],p1[1],p1[2]||0);
  const dx=b.x-a.x, dy=b.y-a.y, L=Math.hypot(dx,dy); if(L<2) return;
  const sk=P._skipTick, db=P._dbl; P._skipTick=true; P._dbl=!!o.dbl;
  P.arrowRaw(a.x,a.y,dx,dy,col,o.lw||2.4,o.head||11); P._skipTick=sk; P._dbl=db;
  if(lab) P.mtext(b.x+dx/L*(o.off||13)+(o.lx||0), b.y+dy/L*(o.off||13)+(o.ly||0), lab, {col:col, size:o.size||13, align:"center"});
}
/* 3次元：板の上の球（影つき） */
function ball3(P,cam,x,y,r,fill,stroke,lw){
  const c=P.c, p=cam.p(x,y,r), sh=cam.p(x,y,0), R=Math.max(3,r*cam.S), se=Math.abs(Math.sin(cam.el*Math.PI/180));
  c.save(); c.fillStyle="rgba(30,50,70,.13)"; c.beginPath(); c.ellipse(sh.x,sh.y,R,Math.max(1.5,R*se),0,0,7); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(p.x,p.y,R,0,7); c.fillStyle=fill||"#fff"; c.fill();
  c.strokeStyle=stroke||COL.ink; c.lineWidth=lw||2.2; c.stroke(); c.restore();
  return p;
}
/* 3次元：板の上の多角形（バットなど。pts＝[[x,y],…]、h＝厚み[m]） */
function poly3(P,cam,pts,h,fill,stroke,lw){
  const c=P.c, top=pts.map(p=>cam.p(p[0],p[1],h||0));
  if(h){ const bot=pts.map(p=>cam.p(p[0],p[1],0));
    c.save(); c.fillStyle=fill||"#fff"; c.strokeStyle=stroke||COL.ink; c.lineWidth=1;
    for(let i=0;i<pts.length;i++){ const j=(i+1)%pts.length;
      c.beginPath(); c.moveTo(bot[i].x,bot[i].y); c.lineTo(bot[j].x,bot[j].y); c.lineTo(top[j].x,top[j].y); c.lineTo(top[i].x,top[i].y); c.closePath();
      c.globalAlpha=0.75; c.fill(); c.globalAlpha=1; c.stroke(); }
    c.restore(); }
  c.save(); c.beginPath(); top.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)); c.closePath();
  c.fillStyle=fill||"#fff"; c.fill(); c.strokeStyle=stroke||COL.ink; c.lineWidth=lw||2; c.stroke(); c.restore();
}
/* 正の向きの印（アニメの右上・黒・全シーン共通）：1 次元は「正の向き →」、平面は小さな x・y 軸（pd.ydown で y は下向き） */
/* 同じ高さに並ぶ吹き出しが重ならないように、箱だけ左右にずらす。
   「全体に関わること」の吹き出し（sys）は動かさず、物体ごとの吹き出しがよける（千葉さんの指示） */
/* リップル（physics-sim-page §3.7-10。thermo-dynamics と同じ）：当たった点から、オレンジの輪が 2 重に広がって約 0.6 秒で消える。
   age＝当たってからの時間〔s〕。sx<1 で横につぶした楕円 */
function ripple(c, x, y, age, sx){ var D=0.6; if(!(age>=0) || age>D+0.15) return; sx=sx||1;
  c.save(); c.strokeStyle="#e07b18";
  [0,0.15].forEach(function(d){ var u=(age-d)/D; if(u<0 || u>1) return; var r=4+24*u;
    c.globalAlpha=0.95*(1-u); c.lineWidth=3.4*(1-u)+0.8; c.beginPath(); c.ellipse(x, y, r*sx, r, 0, 0, Math.PI*2); c.stroke(); });
  c.restore(); }
function layoutBubbles(P, list){
  const top=(P.btop===undefined? 4 : P.btop);
  list.forEach(b=>{ const z=P.bubbleSize(b.text); b.w=z.w; b.h=z.h; b.cx=b.X+(b.dx||0);   // dx：箱だけ左右にずらす（しっぽの先はそのまま）
    b.ty=(b.below? b.Y+10 : Math.max(top, b.Y-z.h-10));
    if(!b.below) b.Y=b.ty+z.h+10; });                          // 上に押し下げたぶんは、しっぽの位置もそろえる
  if(list.length<=1) return list;
  const GAP=6;
  /* 箱のたての範囲が重なるものを「同じ段」としてまとめ、その中で左右によける */
  const srt=list.slice().sort((p,q)=>p.ty-q.ty), rows=[];
  let cur=[srt[0]], bot=srt[0].ty+srt[0].h;
  for(let i=1;i<srt.length;i++){ const b=srt[i];
    if(b.ty<bot-2){ cur.push(b); bot=Math.max(bot,b.ty+b.h); } else { rows.push(cur); cur=[b]; bot=b.ty+b.h; } }
  rows.push(cur);
  const lo=(P.bubX? Math.max(P.bubX[0],3) : 3), hi=(P.bubX? Math.min(P.bubX[1],(P.cw||1e9)-3) : (P.cw||1e9)-3);
  rows.forEach(a=>{
    a.sort((p,q)=>p.X-q.X);
    let i0=a.findIndex(b=>b.sys); if(i0<0) i0=0;
    for(let i=i0+1;i<a.length;i++) a[i].cx=Math.max(a[i].cx, a[i-1].cx+(a[i-1].w+a[i].w)/2+GAP);
    for(let i=i0-1;i>=0;i--)       a[i].cx=Math.min(a[i].cx, a[i+1].cx-(a[i].w+a[i+1].w)/2-GAP);
    /* 段ごと（＝並びを崩さず）に、置いてよい範囲へずらす */
    const L=Math.min.apply(null,a.map(b=>b.cx-b.w/2)), R=Math.max.apply(null,a.map(b=>b.cx+b.w/2));
    const LO=3, HI=(P.cw||1e9)-3; let d=0;
    if(R-L<=hi-lo){ if(L<lo) d=lo-L; else if(R>hi) d=hi-R; }
    else if(R-L<=HI-LO){ if(L<LO) d=LO-L; else if(R>HI) d=HI-R; }
    else d=LO-L;
    if(d) a.forEach(b=>{ b.cx+=d; });
  });
  return list;
}
function drawPosDir(P, W, pd, yOff){
  pd=pd||{type:"1d"}; const col="#111", right=W-10, top=10+(yOff||0), k=P.k; P.k=1; const sk=P._skipTick; P._skipTick=true;
  if(pd.type==="2d"){
    const L=30, xw=10+(pd.xn? P.jwidth("（"+pd.xn+"）",{size:10}) : 0), ox=right-L-xw-4, oy=top+(pd.ydown? 24 : 24+L);
    P.jtext(right, top+7, "正の向き", {size:11,bold:true,col,align:"right"});
    P.arrowRaw(ox,oy,L,0,col,1.8,8); P.arrowRaw(ox,oy,0,(pd.ydown? L : -L),col,1.8,8);
    const wx=P.mtext(ox+L+5, oy, pd.xl||"x", {size:12,col}); if(pd.xn) P.jtext(ox+L+5+wx, oy, "（"+pd.xn+"）", {size:10,col});
    const yy=(pd.ydown? oy+L-2 : oy-L+2), wy=P.mtext(ox+5, yy, pd.yl||"y", {size:12,col}); if(pd.yn) P.jtext(ox+5+wy, yy, "（"+pd.yn+"）", {size:10,col});
    P.c.save(); P.c.fillStyle=col; P.c.beginPath(); P.c.arc(ox,oy,2.2,0,7); P.c.fill(); P.c.restore();
  } else {
    P.jtext(right-40, top+7, "正の向き", {size:11,bold:true,col,align:"right"});
    P.arrowRaw(right-34, top+7, 32, 0, col, 2, 9);
  }
  P.k=k; P._skipTick=sk;
}
function drawMomSum(ctx, W, cfg, noClear){
  const H=cfg.H;
  if(!noClear) ctx.clearRect(0,0,W,H);
  const P=new Painter(ctx); P.k=1; P.setView(1,0,0);
  const gap=26, pw=(W-gap)/2, SC=cfg.sc||40;
  const panels=[{ttl:cfg.t1, vs:cfg.before, lvs:cfg.beforeL, sum:cfg.sum1, sumT:cfg.sumT1, sumOff:cfg.sumOff1, x0:0},
                {ttl:cfg.t2, vs:cfg.after,  lvs:cfg.afterL,  sum:cfg.sum2, sumT:cfg.sumT2, sumOff:cfg.sumOff2, x0:pw+gap}];
  panels.forEach(pn=>{
    let x=0,y=0,minx=0,maxx=0,miny=0,maxy=0;
    const lv=pn.lvs||pn.vs;                                              // 位置決めは最終の値で（リアルタイムに描くとき図が動かないように）
    lv.forEach(v=>{ x+=v.p[0]*SC; y+=-v.p[1]*SC;
      minx=Math.min(minx,x); maxx=Math.max(maxx,x); miny=Math.min(miny,y); maxy=Math.max(maxy,y); });
    if(cfg.para) lv.forEach(v=>{ const px=v.p[0]*SC, py=-v.p[1]*SC; minx=Math.min(minx,px); maxx=Math.max(maxx,px); miny=Math.min(miny,py); maxy=Math.max(maxy,py); });
    const bw=maxx-minx, bh=maxy-miny;
    const ox=pn.x0+(pw-bw)/2-minx;
    const oy=32+(H-70-bh)/2-miny;
    P.jtext(pn.x0+pw/2, 15, pn.ttl, {size:12.5, align:"center", col:"#31465e", bold:true});
    let ex=ox, ey=oy;
    pn.vs.forEach(v=>{ ex+=v.p[0]*SC; ey+=-v.p[1]*SC; });
    if(pn.vs.length===0){ P.jtext(pn.x0+pw/2, 32+(H-70)/2, "（衝突後に出ます）", {size:11, align:"center", col:"#aab3bd"}); return; }
    if(cfg.para && pn.vs.length===2){
      /* 平行四辺形：A と B の運動量を同じ点から描き、対角線が和（大きさも向きも変わらない） */
      const va=pn.vs[0], vb=pn.vs[1], ax=va.p[0]*SC, ay=-va.p[1]*SC, bx=vb.p[0]*SC, by=-vb.p[1]*SC;
      const gx=ox+(ax+bx)/2, gy=oy+(ay+by)/2;                                   // 平行四辺形の中心
      ctx.save(); ctx.strokeStyle="#9aa4b0"; ctx.lineWidth=1; ctx.setLineDash([4,3]);
      ctx.beginPath(); ctx.moveTo(ox+ax,oy+ay); ctx.lineTo(ox+ax+bx,oy+ay+by); ctx.lineTo(ox+bx,oy+by); ctx.stroke(); ctx.restore();
      [va,vb].forEach(v=>{ const dx=v.p[0]*SC, dy=-v.p[1]*SC, mx=ox+dx/2, my=oy+dy/2;
        P.arrowRaw(ox,oy,dx,dy,v.col,2.6,11);
        let nx=mx-gx, ny=my-gy; const L=Math.hypot(nx,ny)||1; nx/=L; ny/=L;   // 中心から外向きにラベル
        P.mtext(mx+nx*15, my+ny*15, v.lab, {col:v.col, size:13, align:"center"}); });
      P.arrowRaw(ox,oy,ax+bx,ay+by,"#1b1f24",3.6,13);
      { const L=Math.hypot(ax+bx,ay+by)||1, ux=(ax+bx)/L, uy=(ay+by)/L;
        P.mtext(ox+ax+bx+ux*10, oy+ay+by+uy*10, pn.sum, {col:"#1b1f24", size:14, align:(ux>=0?"left":"right")}); }
    } else {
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
    }
    ctx.save(); ctx.fillStyle="#1b1f24"; ctx.beginPath(); ctx.arc(ox,oy,2.8,0,7); ctx.fill(); ctx.restore();
  });
  ctx.save(); ctx.strokeStyle="#dde3e9"; ctx.lineWidth=1; ctx.setLineDash([4,4]);
  ctx.beginPath(); ctx.moveTo(pw+gap/2, 28); ctx.lineTo(pw+gap/2, H-28); ctx.stroke(); ctx.restore();
  P.jtext(W/2, H-12, cfg.note||"運動量の和は変わらない", {size:12.5, align:"center", col:"#c2700f", bold:true});
}

/* =========================================================================
   (a)(b) 比較図：シーンの draw() を使って複数の瞬間を横に並べて描く
   ========================================================================= */
function snapsLayout(sc, W, hcap){
  const n=sc.snaps.length, pw=W/n, wd=sc.snapWorld||sc.world;
  const wW=wd.x1-wd.x0, wH=wd.y1-wd.y0;
  const s=Math.min((pw-14)/wW, (hcap||sc.snapH||160)/wH);
  return {n,pw,s,wW,wH,H:22+wH*s};
}
function drawSnaps(ctx, W, sc, hcap){
  const L=snapsLayout(sc,W,hcap);
  ctx.clearRect(0,0,W,L.H);
  const P=new Painter(ctx);
  P.k = (L.n>=3? 0.60 : 0.78);
  P.hideCap = true;                       // 3 コマ図では状況説明を出さない
  sc.snaps.forEach((sn,i)=>{
    const px=i*L.pw;
    ctx.save(); ctx.beginPath(); ctx.rect(px,0,L.pw,L.H); ctx.clip();
    P._clipL=px;                            // このコマの左端［px］（文字がコマの外にはみ出さないように使う）
    { const wd=sc.snapWorld||sc.world; P.setView(L.s, px+(L.pw-L.wW*L.s)/2 - (wd.x0+(sn.dx||0))*L.s, 22+wd.y1*L.s); }   // sn.dx：そのコマだけ横にずらす（衝突のまわりを大きく見せる）
    P.ticksOn();
    sc.draw(P, sc.st(sn.t), sn.t, {labels:(i===0), allForces:!!sn.forces, forces:!!sn.forces,
                                   inter:true, obs:false, started:true, snap:true,
                                   onlyInner:!!sn.onlyInner, snapI:i, snapLabel:sn.label, t:sn.t});
    P.ticksDraw();
    ctx.restore();
    P.jtext(px+L.pw/2, 12, sn.label, {size:12, align:"center", col:"#31465e", bold:true});
    if(i>0){ ctx.save(); ctx.strokeStyle="#e6eaef"; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(px,4); ctx.lineTo(px,L.H-4); ctx.stroke(); ctx.restore(); }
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
   効果音（Web Audio で合成。音声ファイルは持たない）
   ========================================================================= */
let _AC=null;
function sfxWarm(){ try{ if(!_AC) _AC=new (window.AudioContext||window.webkitAudioContext)(); if(_AC.state==="suspended") _AC.resume(); }catch(e){} }
function sfx(kind,vol){
  try{
    if(!_AC) _AC=new (window.AudioContext||window.webkitAudioContext)();
    if(_AC.state==="suspended") _AC.resume();
    const ac=_AC, t0=ac.currentTime, g=ac.createGain(); g.connect(ac.destination);
    const vg=ac.createGain(); vg.gain.value=Math.max(0.02,Math.min(1,(vol===undefined?1:vol))); g.disconnect(); g.connect(vg); vg.connect(ac.destination);   // 音量（衝突が弱くなるほど小さく）
    if(kind==="pico"){                       // ピコッ！（高い短い音が下がる）
      const o=ac.createOscillator(); o.type="square"; o.connect(g);
      o.frequency.setValueAtTime(1500,t0); o.frequency.exponentialRampToValueAtTime(600,t0+0.09);
      g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.16,t0+0.01);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+0.13);
      o.start(t0); o.stop(t0+0.14);
    } else if(kind==="pon"){                 // バットの「コン」
      const o=ac.createOscillator(); o.type="triangle"; o.connect(g);
      o.frequency.setValueAtTime(900,t0); o.frequency.exponentialRampToValueAtTime(400,t0+0.08);
      g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.2,t0+0.008);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+0.12);
      o.start(t0); o.stop(t0+0.13);
    } else {                                 // ドンッ！（低い音）
      const o=ac.createOscillator(); o.type="sine"; o.connect(g);
      o.frequency.setValueAtTime(180,t0); o.frequency.exponentialRampToValueAtTime(45,t0+0.22);
      g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.5,t0+0.012);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+0.28);
      o.start(t0); o.stop(t0+0.3);
      const n=ac.createBufferSource(), buf=ac.createBuffer(1,ac.sampleRate*0.08,ac.sampleRate), d=buf.getChannelData(0);
      for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
      n.buffer=buf; const g2=ac.createGain(); g2.gain.value=0.12; n.connect(g2); g2.connect(ac.destination); n.start(t0);
    }
  }catch(e){}
}

/* =========================================================================
   ピコピコハンマー（簡略化した線画：頭・柄・グリップ）
   (Xp,Yp)=柄のつけ根（手で持つ側）[px]、Lpx=柄の長さ、phi=柄の向き（画面の角、つけ根→頭）、
   sq=頭のつぶれ具合 0〜1（当たっている瞬間だけ 1 に近づける）
   ========================================================================= */
function drawHammer(c,Xp,Yp,Lpx,phi,sq,k,sqSide){
  k=k||1; sq=sq||0;
  c.save(); c.translate(Xp,Yp); c.rotate(phi);
  c.lineCap="round"; c.lineJoin="round";
  /* 柄 */
  c.strokeStyle="#1b1f24"; c.lineWidth=5.2*k;
  c.beginPath(); c.moveTo(0,0); c.lineTo(Lpx,0); c.stroke();
  c.strokeStyle="#f3d27a"; c.lineWidth=2.6*k;
  c.beginPath(); c.moveTo(3*k,0); c.lineTo(Lpx-4*k,0); c.stroke();
  /* グリップ（つけ根の太い部分。模様なし） */
  const gl=Lpx*0.30;
  c.fillStyle="#fff"; c.strokeStyle="#1b1f24"; c.lineWidth=1.8*k;
  rr(c,0,-5.5*k,gl,11*k,4*k); c.fill(); c.stroke();
  /* 頭（柄に垂直な円筒）。当たると「長い辺」（円筒の軸の向き）の、ぶつかる側の半分だけがつぶれる。
     ぶつからない側（sqSide と反対の端）は何も変わらない。sqSide=−1 なら局所座標の −y 側がぶつかる側 */
  const HL0=40*k, HT=24*k, comp=HL0*0.38*sq, HL=HL0-comp, side=(sqSide===undefined?1:sqSide);
  c.translate(Lpx,0);
  const yFar=-side*HL0*0.5;                           // ぶつからない側の端（固定）
  const yA=Math.min(yFar,yFar+side*HL), yB=Math.max(yFar,yFar+side*HL);
  c.fillStyle="#fff"; c.strokeStyle="#1b1f24"; c.lineWidth=2.2*k;
  rr(c,-HT*0.5,yA,HT,yB-yA,HT*0.35); c.fill(); c.stroke();
  c.restore();                                        // 頭の模様（じゃばらの線）はなし。つぶれは形だけで見せる
}
/* 頭のつぶれの量 [px]（m1s1 で、ぶつかる面を物体に付けたままにするために柄ごとこの分だけ進める） */
function hammerComp(k,sq){ return 40*k*0.38*(sq||0); }
function rr(c,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath();
}

/* =========================================================================
   バット（真上から見た図。木の色の細長い丸い棒）
   (Xc,Yc)=バットの中心 [px]、Lpx=長さ、ang=向き（画面の角）
   ========================================================================= */
function drawBat(c,Xc,Yc,Lpx,ang,k){
  k=k||1;
  c.save(); c.translate(Xc,Yc); c.rotate(ang);
  c.lineCap="round";
  c.strokeStyle="#7a4b1e"; c.lineWidth=15*k; c.beginPath(); c.moveTo(-Lpx/2,0); c.lineTo(Lpx/2,0); c.stroke();
  c.strokeStyle="#c98a4a"; c.lineWidth=10*k;
  c.beginPath(); c.moveTo(-Lpx/2+2*k,0); c.lineTo(Lpx/2-2*k,0); c.stroke();
  c.strokeStyle="#7a4b1e"; c.lineWidth=17*k;                 // グリップ側（太い方は先端）
  c.beginPath(); c.moveTo(Lpx*0.12,0); c.lineTo(Lpx/2-4*k,0); c.stroke();
  c.strokeStyle="#d9a066"; c.lineWidth=12*k;
  c.beginPath(); c.moveTo(Lpx*0.12,0); c.lineTo(Lpx/2-5*k,0); c.stroke();
  c.restore();
}

/* ---- 姉妹ページの共通の描画ヘルパ（そのまま引き継ぎ） ---- */
/* ---- 共通の描画ヘルパ ---- */
function MV(a,b){ return '<i style="font-family:KaTeX_Math,serif">'+a+'</i>'+(b?'<sub style="font-size:.8em">'+b+'</sub>':''); }
/* 矢印を x に「中心ぞろえ」するときの、根もとのずらし量（世界の単位）。
   3 コマ図では矢印が P.k 倍に縮むので、そのぶんを考える（第 20 回） */
function ctrOff(P,Lpx){ return (Lpx*(P.k||1)/2)/P.s; }
function vArrow(P,cx,ytop,v,VSC,lab,col,dy,labMid){
  if(Math.abs(v)*VSC<4) return;
  /* 3 コマ図では矢印が P.k 倍に縮むので、根もとも P.k 倍でずらす
     （そうしないと矢印が左にずれて、コマの左端で切れてしまう：第 20 回） */
  const dx=v*VSC, x0=cx-ctrOff(P,dx);
  P.vec(x0, ytop, dx, dy||0, col||COL.v, labMid?null:lab, {off:12,lw:2.2,tick:"vel"});
  if(labMid&&lab) P.mtextW(cx, ytop+0.26, lab, {size:14, align:"center", col:col||COL.v});
}
function vArrow2(P,cx,cy,vx,vy,VSC,lab,col){
  const dx=vx*VSC, dy=-vy*VSC;
  if(Math.hypot(dx,dy)<4) return;
  P.vec(cx, cy, dx, dy, col||COL.v, lab, {off:12,lw:2.2,tick:"vel"});
}
function fLen(F,FSC){ return Math.max(18, Math.min(56, F*FSC)); }
function fClip(F,FSC){ const v=F*FSC; return v<18-1e-9 || v>56+1e-9; }   // 頭打ちの矢印は「同じ大きさ」判定から外す
function mgArrow(P,cx,cy,m,FSC,lab,op){ P.vec(cx,cy,0,fLen(m*G,FSC),COL.mg,lab||"mg",Object.assign({off:11,lw:2,noTick:fClip(m*G,FSC)},op||{})); }
function NArrow(P,cx,ycon,N,FSC,lab,offpx){ P.vec(cx+(offpx||0)/P.s,ycon,0,-fLen(N,FSC),COL.N,lab||"N",{off:11,lw:2,noTick:fClip(N,FSC)}); }

/* 鉛直の速度ベクトル（つねに物体の上側の空間を使う） */
function vArrowV(P,x,y,v,VSC,lab,col){
  const L=Math.abs(v)*VSC; if(L<4) return;
  const Lk=L*(P.k||1);
  if(v<0) P.vec(x, y+Lk/P.s, 0, L, col||COL.v, lab, {off:0,lx:15,ly:-Lk*0.5,lw:2.2,tick:"vel"});
  else    P.vec(x, y, 0, -L, col||COL.v, lab, {off:12,lw:2.2,tick:"vel"});
}

/* ---- デコピン（circular-motion.html 3-1 と同じ絵。第 34 回で移植） ----
   flickHand：(x,y)＝手のひらの中心［px］、ang＝はじく向き（画面の向き。右が 0）、k＝0（曲げて待つ）〜1（はじいた）、sc＝大きさ */
function flickHand(ctx, x, y, ang, k, dir, sc, alpha) {
  k = Math.max(0, Math.min(1, k || 0)); sc = sc || 0.45;
  const SKIN = '#fbd7b7', INK = '#4a3730';
  const mix = (a, b) => a + (b - a) * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); if (dir < 0) ctx.scale(-1, 1); ctx.scale(sc, sc);
  ctx.globalAlpha = (alpha === undefined) ? 1 : alpha; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.lineWidth = 26; ctx.strokeStyle = SKIN; ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(-96, 58); ctx.stroke();
  ctx.lineWidth = 3.4; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(-100, 46); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2, 22); ctx.lineTo(-92, 70); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fillStyle = SKIN; ctx.fill(); ctx.lineWidth = 3.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(24, -18, 15, 11, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(28, 2, 16, 12, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(22, 22, 17, 12, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const jx = mix(34, 44), jy = mix(-52, -20), tx = mix(52, 80), ty = mix(-16, -12);
  ctx.beginPath(); ctx.moveTo(16, -20); ctx.lineTo(jx, jy); ctx.lineTo(tx, ty); ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = SKIN; ctx.beginPath(); ctx.moveTo(16, -20); ctx.lineTo(jx, jy); ctx.lineTo(tx, ty); ctx.stroke();
  if (k > 0.15 && k < 0.95) {                                  /* はじいた瞬間の勢いの線 */
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.globalAlpha *= (1 - k);
    for (let i2 = -1; i2 <= 1; i2++) { ctx.beginPath(); ctx.moveTo(tx + 12, ty + i2 * 14); ctx.lineTo(tx + 30, ty + i2 * 20); ctx.stroke(); }
  }
  ctx.restore();
}
/* デコピン（まとめて）：時刻 t を渡すだけ。はじく前（t = 0）は曲げた指で待ち、はじいたらすっと消える。吹き出し「デコピン！」は手の真上。
   (X,Y)＝手のひらの中心［px］。物体の左はしから 38px ほど左に置くと、のばした指先がちょうど物体にとどく */
function flickStart(P, t, X, Y, ang, up) {
  if (t >= 0.34) return;
  const k = clamp(t / 0.10, 0, 1), a = (t <= 0.13) ? 1 : Math.max(0, 1 - (t - 0.13) / 0.18);
  if (a <= 0.02) return;
  const c = P.c;
  flickHand(c, X, Y, ang, k, 1, 0.42, a);
  c.save(); c.globalAlpha = a; P.bubble(X, Y - (up || 34), "デコピン！", "#c2700f", null, false, X - 26); c.restore();   // 箱は少し左へ（物体の上の矢印と重ねない）
}

/* 接点から描く「内力」（作用・反作用）の矢印 */
function drawInner(P,xc,y,F){
  const L=Math.max(42, Math.min(72, F*5.0));
  P.vec(xc,y,-L,0,COL.iA,"F",{off:11,lw:3.0,head:10});
  P.vec(xc,y, L,0,COL.iB,"F",{off:11,lw:3.0,head:10});
  P.c.save(); P.c.beginPath(); P.c.arc(P.X(xc),P.Y(y),4.5,0,7);
  P.c.fillStyle=COL.inner; P.c.fill(); P.c.restore();
  P.jtextW(xc,y+0.52,"接点",{size:10.5,col:COL.inner,align:"center"});
}

/* 一体化した2球（完全非弾性）の描画などで使う小物 */
function blockLabel(P,x,y,txt,o){ P.mtextW(x,y,txt,Object.assign({size:15,align:"center",col:COL.ink},o||{})); }

