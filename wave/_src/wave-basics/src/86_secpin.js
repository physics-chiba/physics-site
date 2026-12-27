/* 節の番号（①-1 など）を、スクロールして見出しが隠れてもタブ列のすぐ下に残す（physics-sim-page §3.7。2026-12-13） */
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
    if(sl<pw+16){ pin.classList.remove("on"); cur=null; return; }   /* カードの左に余白がない（スマホなど）ときは出さない。ボタンに重なるため（2026-12-13 千葉さん） */
    pin.style.left=Math.round(sl-pw-8)+"px"; pin.style.top=Math.round(top+8)+"px";
    pin.classList.add("on");
  }
  pin.addEventListener("click", function(ev){ ev.preventDefault(); if(!cur) return;
    window.scrollTo({top:window.scrollY+cur.getBoundingClientRect().top-navH()-12, behavior:"auto"}); });
  var q=false; function req(){ if(q) return; q=true; requestAnimationFrame(function(){ q=false; upd(); }); }
  window.addEventListener("scroll", req, {passive:true}); window.addEventListener("resize", req);
  setTimeout(upd, 300);
})();
/* 07 トースト：押せないボタンを押したら、図の上のはしに理由を 2.6 秒だけ出す（理由はボタンの data-why） */
function toast(sec, html){ var cv=sec.querySelector("canvas"); if(!cv) return; var host=cv.parentElement, el=host.querySelector(":scope > .toast");
  if(!el){ el=document.createElement("div"); el.className="toast"; el.setAttribute("role","status"); host.appendChild(el); if(getComputedStyle(host).position==="static") host.style.position="relative"; }
  el.innerHTML=html; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
  clearTimeout(el._tm); el._tm=setTimeout(function(){ el.classList.remove("show"); }, 2600); }
document.addEventListener("pointerdown", function(ev){ var b=ev.target && ev.target.closest && ev.target.closest("button");
  if(!b || !b.disabled) return; var sec=b.closest(".sec"); if(!sec) return;
  toast(sec, b.dataset.why || b.title || "このボタンは、いまは使えない。"); }, true);
/* 01b 押すと図が動く・音が鳴るボタンは、押した瞬間に少し浮く */
document.addEventListener("pointerdown", function(ev){ var b=ev.target && ev.target.closest && ev.target.closest("button.b.play, button.b.act, button.b.spk, button.b.m4hjoy, button.b.rplay");
  if(!b || b.disabled) return; b.classList.remove("lift"); void b.offsetWidth; b.classList.add("lift");
  clearTimeout(b._lt); b._lt=setTimeout(function(){ b.classList.remove("lift"); }, 450); }, true);
