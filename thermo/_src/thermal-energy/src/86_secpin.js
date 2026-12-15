/* =========================================================================
   第30回：節の番号（①-1 など）を、スクロールしても左上に残す（千葉さん）
   ・節の見出しの番号が、上に固定したタブ列の下へ隠れたら、同じ番号を
     タブ列のすぐ下に出す（カードの左に余白があればカードの外、なければカードの左上）。節が画面から出たら消す。
   ・番号を押すと、その節の頭へもどる。
   ========================================================================= */
(function(){
  var pin=document.createElement("a");
  pin.className="secnum secpin"; pin.href="#"; pin.setAttribute("aria-hidden","true"); pin.tabIndex=-1;
  document.body.appendChild(pin);
  var cur=null;
  function navH(){ var t=document.getElementById("tabs"); if(!t) return 0; var r=t.getBoundingClientRect(); return Math.max(0, r.bottom); }
  function upd(){
    var top=navH(), secs=document.querySelectorAll("article.sec"), hit=null, num=null;
    for(var i=0;i<secs.length;i++){
      var s=secs[i]; if(s.offsetParent===null) continue;
      var r=s.getBoundingClientRect(); if(r.bottom<top+48 || r.top>top) continue;   /* 上のはしが、タブ列の下にかかっている節 */
      num=s.querySelector(".sechead .secnum"); if(!num) continue;
      if(num.getBoundingClientRect().bottom<top+2){ hit=s; }   /* 見出しの番号はもう見えない */
      break;
    }
    if(!hit){ if(cur){ pin.classList.remove("on"); cur=null; } return; }
    var nr=num.getBoundingClientRect();
    if(cur!==hit){ cur=hit; pin.textContent=num.textContent; pin.href="#"+(typeof secAddr==="function" && DEFS[hit.id]? secAddr(hit.id) : ""); }
    /* 節のカードの左に余白があれば、カードの外（左）に出す。なければカードの左上に重ねる */
    var sl=hit.getBoundingClientRect().left, pw=pin.offsetWidth||nr.width;
    pin.style.left=Math.round(sl>=pw+16? sl-pw-8 : nr.left)+"px"; pin.style.top=Math.round(top+8)+"px";
    pin.classList.add("on");
  }
  pin.addEventListener("click", function(ev){ ev.preventDefault(); if(!cur) return;
    var top=navH(); window.scrollTo({top:window.scrollY+cur.getBoundingClientRect().top-top-12, behavior:"auto"}); });
  var q=false; function req(){ if(q) return; q=true; requestAnimationFrame(function(){ q=false; upd(); }); }
  window.addEventListener("scroll", req, {passive:true}); window.addEventListener("resize", req);
  setTimeout(upd, 300);
})();
