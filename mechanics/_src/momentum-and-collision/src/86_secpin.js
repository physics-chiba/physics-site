/* ===== 86_secpin.js ===== */
/* =========================================================================
   節の番号をスクロールしても残す（physics-sim-page §3.7・千葉さん 2026-12-13。第 39 回）
   見出しの番号（.sechead .secnum）がタブ列の下に隠れたら、同じ番号を position:fixed の 1 つの要素に写し、
   タブ列のすぐ下・節のカードの左の外に出す。カードの左に余白がないとき（スマホ・タブレット）は出さない。
   番号を押すと、その節の頭へもどる。（thermal-energy.html の 86_secpin.js と同じ）
   ========================================================================= */
(function(){
  var pin=document.createElement("a");
  pin.className="secnum secpin"; pin.href="#"; pin.setAttribute("aria-hidden","true"); pin.tabIndex=-1;
  document.body.appendChild(pin);
  var cur=null;
  function navH(){ var t=document.getElementById("tabs"); if(!t) return 0; return Math.max(0, t.getBoundingClientRect().bottom); }
  function upd(){
    var top=navH(), secs=document.querySelectorAll("article.sec"), hit=null, num=null;
    for(var i=0;i<secs.length;i++){
      var s=secs[i]; if(s.offsetParent===null) continue;
      var r=s.getBoundingClientRect(); if(r.bottom<top+48 || r.top>top) continue;
      num=s.querySelector(".sechead .secnum"); if(!num) continue;
      if(num.getBoundingClientRect().bottom<top+2) hit=s;
      break;
    }
    if(!hit){ if(cur){ pin.classList.remove("on"); cur=null; } return; }
    var nr=num.getBoundingClientRect();
    if(cur!==hit){ cur=hit; pin.textContent=num.textContent; }
    var sl=hit.getBoundingClientRect().left, pw=pin.offsetWidth||nr.width;
    if(sl<pw+16){ pin.classList.remove("on"); cur=null; return; }   /* 左に余白がないときは出さない */
    pin.style.left=Math.round(sl-pw-8)+"px"; pin.style.top=Math.round(top+8)+"px";
    pin.classList.add("on");
  }
  pin.addEventListener("click", function(ev){ ev.preventDefault(); if(!cur) return;
    window.scrollTo({top:window.scrollY+cur.getBoundingClientRect().top-navH()-12, behavior:"auto"}); });
  var q=false; function req(){ if(q) return; q=true; requestAnimationFrame(function(){ q=false; upd(); }); }
  window.addEventListener("scroll", req, {passive:true}); window.addEventListener("resize", req);
  setTimeout(upd, 300);
})();

