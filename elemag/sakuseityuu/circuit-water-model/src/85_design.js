/* =========================================================================
   85_design.js … デザイン統一（光電効果ページの 85_design.js と同じしくみ）
   ・スライドバーの塗り（--p）を値に合わせる。プログラムから値が変わる場合
     （スケール最適化・プリセット切替など）にも追いつくよう、見えているものを定期的に見直す。
   ========================================================================= */
(function () {
  'use strict';
  function syncRange(e) {
    var mn = parseFloat(e.min) || 0, mx = parseFloat(e.max), v = parseFloat(e.value);
    var p = (isFinite(mx) && mx > mn) ? (v - mn) / (mx - mn) * 100 : 0, s = p.toFixed(1) + '%';
    if (e._p !== s) { e._p = s; e.style.setProperty('--p', s); }
  }
  function sweep() {
    if (document.hidden) return;
    var list = document.querySelectorAll('input[type=range]');
    for (var i = 0; i < list.length; i++) if (list[i].offsetParent !== null) syncRange(list[i]);
  }
  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.type === 'range') syncRange(ev.target);
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sweep); else sweep();
  setInterval(sweep, 150);
})();
