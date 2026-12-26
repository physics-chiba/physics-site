# 図に描いた字の場所を記録する（labels.py が使う）
HOOK = """(()=>{ const C=CanvasRenderingContext2D.prototype,f=C.fillText,r=C.clearRect;
 C.clearRect=function(...a){this._T=[];return r.apply(this,a)};
 C.fillText=function(s,x,y,...z){ if(String(s).trim()){const m=this.measureText(s),t=this.getTransform(); const g=(X,Y)=>[(t.a*X+t.c*Y+t.e)/2,(t.b*X+t.d*Y+t.f)/2];
  const a=g(x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent),b=g(x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent);(this._T=this._T||[]).push([String(s),a[0],a[1],b[0],b[1]]);} return f.call(this,s,x,y,...z)}; })()"""
