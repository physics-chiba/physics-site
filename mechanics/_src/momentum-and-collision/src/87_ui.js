/* ===== 87_ui.js ===== */
/* =========================================================================
   UI の動き（physics-sim-page §3.7。thermo-dynamics.html と同じ考え方：第 39 回）
   ・07 トースト：押せないボタンを押したら、図の上のはしに理由を 2.6 秒だけ出す（理由はボタンの data-why）
   ・01b 浮く：押すとシミュレーションが動くボタン（▶ スタート・リセット・スローモーション）は、押した瞬間に少し浮く
   ========================================================================= */
function toast(sec, html){ var host=sec.querySelector(".cvwrap"); if(!host) return; var el=host.querySelector(":scope > .toast");
  if(!el){ el=document.createElement("div"); el.className="toast"; el.setAttribute("role","status"); host.appendChild(el); if(getComputedStyle(host).position==="static") host.style.position="relative"; }
  el.innerHTML=html; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
  clearTimeout(el._tm); el._tm=setTimeout(function(){ el.classList.remove("show"); }, 2600); }
/* disabled のボタンでも pointerdown は届く（click は届かない）ので、document で capture して拾う */
document.addEventListener("pointerdown", function(ev){ var b=ev.target && ev.target.closest && ev.target.closest("button");
  if(!b || !b.disabled) return; var sec=b.closest(".sec"); if(!sec) return;
  toast(sec, b.dataset.why || "このボタンは、いまは使えない。"); }, true);
/* 押すと図が動くボタンだけ「浮く」（設定を選ぶだけのボタンには付けない） */
var LIFT_SEL="button.b.play, button.b.rst, button.b.sm";
document.addEventListener("pointerdown", function(ev){ var b=ev.target && ev.target.closest && ev.target.closest(LIFT_SEL);
  if(!b || b.disabled) return; b.classList.remove("lift"); void b.offsetWidth; b.classList.add("lift"); }, true);
document.addEventListener("animationend", function(ev){ if(ev.animationName==="liftPop" && ev.target.classList) ev.target.classList.remove("lift"); }, true);

