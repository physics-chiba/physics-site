"use strict";
/* =========================================================================
   ピタゴラ装置（pythagorean-device.html）。共通の部品（数式・操作の HTML）。
   thermal-energy の 10_core.js から、このページで使うものだけを写した。
   ========================================================================= */
var FONT = '"Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
var MATHF = '"KaTeX_Math","Times New Roman",serif';
var SERIF = '"KaTeX_Main","Times New Roman",serif';
/* エネルギーの色は mechanical-energy の COL と同じ */
var COL = { eK:"#22a465", eU:"#63390c", eE:"#38475a", areaNeg:"#7a8794", ink:"#14171c", sub:"#5b6672", vel:"#1663b5" };
function clamp(x,a,b){ return x<a?a:(x>b?b:x); }
function tex(s, disp){ try{ return katex.renderToString(s,{throwOnError:false, displayMode:!!disp}); }catch(e){ return s; } }
function TX(s){
  return String(s).replace(/\$\$([^$]+)\$\$/g, function(_,a){ return tex(a,true); })
                  .replace(/\$([^$]+)\$/g, function(_,a){ return tex(a,false); });
}
function fx(x, d){ return (Math.abs(x) < 0.5*Math.pow(10,-d)? 0 : x).toFixed(d); }
function H_reset(){ return '<button class="b resetall" type="button">すべて最初の<br>設定に戻す</button>'; }
function H_slider(k,label,min,max,step,val){
  return '<div class="varbox"><div class="vrow cell" data-k="'+k+'"><div class="vhead"><span class="vl">'+TX(label)+'</span><span class="vsp"></span><span class="vv"></span></div>'+
    '<div class="vbar"><button class="tiny nudge" type="button" data-d="-1" title="1 目盛り小さく">−</button>'+
    '<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" aria-label="'+label.replace(/\$[^$]*\$/g,"").replace(/<[^>]*>/g,"").replace(/&nbsp;/g," ").trim()+'">'+
    '<button class="tiny nudge" type="button" data-d="1" title="1 目盛り大きく">＋</button></div></div></div>';
}
function H_chk(k,label,on){ return '<button class="b chkb'+(on?' on':'')+'" type="button" data-chk="'+k+'" aria-pressed="'+(!!on)+'">'+label+'</button>'; }
function wireSlider(root,k,fmt,onchg){
  var row = root.querySelector('.vrow[data-k="'+k+'"]'), inp=row.querySelector("input"), vv=row.querySelector(".vv");
  var upd=function(){ vv.innerHTML = fmt(parseFloat(inp.value)); var mn=parseFloat(inp.min), mx=parseFloat(inp.max); inp.style.setProperty("--p", ((inp.value-mn)/(mx-mn)*100).toFixed(1)+"%"); };
  inp.addEventListener("input", function(){ upd(); onchg(parseFloat(inp.value)); });
  row.querySelectorAll(".nudge").forEach(function(b){ b.addEventListener("click", function(){
    var st=parseFloat(inp.step), v=clamp(parseFloat(inp.value)+st*parseFloat(b.dataset.d), parseFloat(inp.min), parseFloat(inp.max));
    inp.value = v; upd(); onchg(v); }); });
  upd();
  return { set:function(v){ inp.value=v; upd(); }, get:function(){ return parseFloat(inp.value); } };
}
function wireChk(root,k,fn){
  var b = root.querySelector('button[data-chk="'+k+'"]');
  b.addEventListener("click", function(){ var on=!b.classList.contains("on"); b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); fn(on); });
  return { set:function(on){ b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); } };
}
function onResize(el, fn){
  if("ResizeObserver" in window){ var w=0; new ResizeObserver(function(es){ var nw=Math.round(es[0].contentRect.width); if(nw!==w){ w=nw; fn(); } }).observe(el); }
  else window.addEventListener("resize", fn);
}
