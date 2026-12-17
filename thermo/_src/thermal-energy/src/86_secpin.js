/* =========================================================================
   第30回：節の番号（①-1 など）を、スクロールしても左上に残す（千葉さん）
   ・節の見出しの番号が、上に固定したタブ列の下へ隠れたら、同じ番号を
     タブ列のすぐ下に出す（カードの左に余白があればカードの外、なければカードの左上）。節が画面から出たら消す。
   ・番号を押すと、その節の頭へもどる。
   2026-12-16：thermo-dynamics の 86_secpin.js（案 C）にそろえた（千葉さん）。
   ・余白がない幅 768 以上：小さくして（.compact）、見出しの番号の左はしより左に置く。中身にかぶせない。
   ・幅 768 未満（スマホ）では出さない。
   ========================================================================= */
(function(){
  var MINW=768;   /* これより狭い画面では出さない */
  var pin=document.createElement("a");
  pin.className="secnum secpin"; pin.href="#"; pin.setAttribute("aria-hidden","true"); pin.tabIndex=-1;
  document.body.appendChild(pin);
  var cur=null;
  function navH(){ var t=document.getElementById("tabs"); if(!t) return 0; var r=t.getBoundingClientRect(); return Math.max(0, r.bottom); }
  function hide(){ if(cur){ pin.classList.remove("on"); cur=null; } }
  function upd(){
    if(window.innerWidth<MINW){ hide(); return; }
    var top=navH(), secs=document.querySelectorAll("article.sec"), hit=null, num=null;
    for(var i=0;i<secs.length;i++){
      var s=secs[i]; if(s.offsetParent===null) continue;
      var r=s.getBoundingClientRect(); if(r.bottom<top+48 || r.top>top) continue;   /* 上のはしが、タブ列の下にかかっている節 */
      num=s.querySelector(".sechead .secnum"); if(!num) continue;
      if(num.getBoundingClientRect().bottom<top+2){ hit=s; }   /* 見出しの番号はもう見えない */
      break;
    }
    if(!hit){ hide(); return; }
    if(cur!==hit){ cur=hit; pin.textContent=num.textContent; pin.href="#"+(typeof secAddr==="function" && DEFS[hit.id]? secAddr(hit.id) : ""); }
    /* 節のカードの左に余白があれば、カードの外（左）に出す。余白があるかは、ふつうの大きさで測る */
    pin.classList.remove("compact"); pin.classList.remove("tight");
    var sl=hit.getBoundingClientRect().left, pw=pin.offsetWidth||num.getBoundingClientRect().width;
    if(sl>=pw+16){ pin.style.left=Math.round(sl-pw-8)+"px"; pin.style.top=Math.round(top+8)+"px"; }
    else { pin.classList.add("compact");   /* 小さくして、カードの中身の左はし（見出しの番号の左はし）より左に置く。はみ出す分はページの余白へ */
      var nl=num.getBoundingClientRect().left, pc=pin.offsetWidth||40;
      pin.classList.toggle("tight", nl-pc-3<2); pc=pin.offsetWidth||pc;   /* それでも入らなければ、もう一段つめる */
      pin.style.left=Math.round(Math.max(2, nl-pc-3))+"px"; pin.style.top=Math.round(top+6)+"px"; }
    pin.classList.add("on");
  }
  pin.addEventListener("click", function(ev){ ev.preventDefault(); if(!cur) return;
    var top=navH(); window.scrollTo({top:window.scrollY+cur.getBoundingClientRect().top-top-12, behavior:"auto"}); });
  var q=false; function req(){ if(q) return; q=true; requestAnimationFrame(function(){ q=false; upd(); }); }
  window.addEventListener("scroll", req, {passive:true}); window.addEventListener("resize", req);
  setTimeout(upd, 300);
})();
