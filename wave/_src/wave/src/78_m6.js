/* ===== 78_m6.js ===== */
/* =========================================================================
   78_m6.js … 章 ⑥ 入試物理（2026-12-28 千葉さん）　⑥-1 速さの違う媒質で起こること／⑥-2 入試物理で問われること
   ・長さ〔cm〕、f = 10 Hz、速い所 20 cm/s（λ = 2.0 cm）、遅い所 20/√2 cm/s。③-4 と同じ
   ・角の記号：入射 θ₁・屈折 θ₂・反射 θ₃（千葉さんの指定）
   ・反射波の振幅 M6.R は、見やすい値に決めたもの。屈折波の振幅 M6.T も、入射波より小さくした（波のエネルギーが 2 つに分かれる。2026-12-28 千葉さん）。反射で位相は変わらないとする
   ========================================================================= */
'use strict';
var M6 = { R: 0.4, T: 0.8, ys: 3 }, M6C = { r3: '#7a4fb8', l1: '#1663b5', l2: '#c0392b' };      /* ys：波源の高さ */

/* ---------- 数式の上のシンプルな図：屈折の法則と反射の法則を合わせたもの ---------- */
function m6Fig(rev) {
  var x = 150, y = 98, H = 84, a = (rev ? 30 : 45) * RAD, b = (rev ? 45 : 30) * RAD, ta = Math.tan(a), tb = Math.tan(b), dk = '#dfe4ee', lt = '#f7f7f5', q = function (X, Y, an, n) { return '<text x="' + X.toFixed(1) + '" y="' + Y + '" class="fs" text-anchor="' + an + '">v<tspan class="fb" dy="4">' + n + '</tspan><tspan dy="-4">, λ</tspan><tspan class="fb" dy="4">' + n + '</tspan><tspan dy="-4">, f</tspan></text>'; };
  return '<svg class="lawfig" viewBox="0 -18 300 204" role="img" aria-label="媒質 1 と媒質 2 の境界での反射と屈折。入射角 θ₁、屈折角 θ₂、反射角 θ₃"><rect x="0" y="0" width="300" height="98" fill="' + (rev ? dk : lt) + '"/><rect x="0" y="' + y + '" width="300" height="88" fill="' + (rev ? lt : dk) + '"/>' +
    '<path d="M' + x + ' 2V182" stroke="#14171c" stroke-width="1.4" stroke-dasharray="5 4"/><path d="M' + (x - H * ta).toFixed(1) + ' ' + (y - H) + 'L' + x + ' ' + y + 'L' + (x + H * tb).toFixed(1) + ' ' + (y + H) + 'M' + x + ' ' + y + 'L' + (x + H * ta).toFixed(1) + ' ' + (y - H) + '" fill="none" stroke="#14171c" stroke-width="2.4"/><path d="M0 ' + y + 'H300" stroke="#14171c" stroke-width="2.2"/>' +
    m3FigArrow(x - 54 * ta, y - 54, Math.PI - a) + m3FigArrow(x + 62 * ta, y - 62, a) + m3FigArrow(x + 56 * tb, y + 56, Math.PI - b) + m3FigArc(x, y, 34, -a, 0, M3C.i) + m3FigArc(x, y, 34, 0, a, M6C.r3) + m3FigArc(x, y, 34, Math.PI - b, Math.PI, M3C.r) +
    m3FigSym(x - 48 * Math.sin(a / 2) - 1, y - 48 * Math.cos(a / 2) + 5, 'θ', '1', '', M3C.i) + m3FigSym(x + 48 * Math.sin(a / 2) + 2, y - 48 * Math.cos(a / 2) + 5, 'θ', '3', '', M6C.r3) + m3FigSym(x + 50 * Math.sin(b / 2) + 1, y + 50 * Math.cos(b / 2) + 5, 'θ', '2', '', M3C.r) +
    q(x - 58 * ta - 12, 58, 'end', 1) + q(x + 58 * ta + 12, 58, 'start', 1) + q(x + 76 * tb + 10, y + 75, 'start', 2) +
    '<text x="150" y="-4" text-anchor="middle">法線</text><text x="' + (x - 78 * ta - 6).toFixed(1) + '" y="38" text-anchor="end">入射波</text><text x="' + (x + 78 * ta + 6).toFixed(1) + '" y="38">反射波</text><text x="' + (x + 56 * tb + 14).toFixed(1) + '" y="' + (y + 53) + '">屈折波</text><text x="8" y="' + (y - 8) + '">媒質 1</text><text x="8" y="' + (y + 19) + '">媒質 2</text></svg>';
}

/* =====================================================================
   ⑥-1 速さの違う媒質で起こること（③-4 の図に、反射波を合わせたもの）
   ===================================================================== */
(function () {
  var B = DEFS.m3s3, o = Object.assign({}, B); delete o.afterBuild; delete o.draw; delete o.onDefaults; delete o.credit;
  DEFS.m6s1 = m3Def(Object.assign(o, {
    id: 'm6s1', mode: 'mode6', num: 1,
    title: '速さの違う媒質で起こること３つは本来「全て」起こる', short: '速さの違う媒質で起こること３つは本来「全て」起こる',
    desc: '<a class="xlink" href="#3-2">③-2</a> で示したように、速さが異なる境界では <b>3 つの現象（反射・透過or屈折）</b>が起こる。ただし、媒質 1（遅い）→ 媒質 2（速い）の場合に入射角がある値以上だと全反射する。<span class="todo">スタートを押して、1 つの波が反射波と屈折波に分かれる様子を見よう。「射線上の波の進み方」で 3 つの角を比べよう。</span>',
    init: function (s) { s.rev = false; s.one = false; s.show = 'n'; s.dots = false; s.ref = M6.R; s.n3 = 'θ3'; s.w1 = s.w2 = s.w3 = true; s.gk = 't'; s.x0 = 0; },
    extra: function (s, r) {
      s.b1 = m3Chk(r, s, 'w1', '入射波'); s.b2 = m3Chk(r, s, 'w2', '反射波'); s.b3 = m3Chk(r, s, 'w3', '屈折波');
      s.bPh = m6Ph();
      s.gSeg = segBtns(el('div'), '射線のつづき', [['t', '入射波 → 屈折波'], ['r', '入射波 → 反射波']], function () { return s.gk; }, function (x) { s.gk = x; m3Sync(s); s.draw(); });
    },
    groups: function (s) { return [['1 次元で見る', [s.b1r]], ['描く波', [s.b1, s.b2, s.b3]], ['境界面での位相変化（反射波）', [s.bPh]]]; },
    sync: function (s) { if (!s.b3) return; s.kSeg.sync(); setChk(s.b1, s.w1); setChk(s.b2, s.w2); setChk(s.b3, s.w3); var q = m33q(s); m6PhSet(s.bPh, q.flip, q.tot ? '全反射では、位相のずれは角度によって変わる。この図では、ずれは考えていない。' : m6PhWhy(q)); if (s.gbox && !s.gSeg.parentNode.parentNode) { s.gSeg.parentNode.className = 'gkrow'; s.gbox.insertBefore(s.gSeg.parentNode, s.gcv); } s.gSeg.sync(); },
    graph: function (s) {
      var q = m33q(s), G = B.graph(s), A = q.tot ? 1 : M6.T; G.two = true; if (q.tot) { G.two = false; return G; } var f0 = G.f; G.f = function (r) { return f0(r) * (r < 0 ? 1 : A); };
      if (s.gk === 'r') { var a = G.seg[0]; G.two = false; G.seg[1] = { a: 0, b: G.h, d0: a.d0, lam: q.l1, th: q.i, up: true, sub: '1', name: '反射波（媒質 1）', bg: '#ebe4f5', dim: true }; G.f = function (r) { var p = s.t / M3.T - (r - a.d0) / q.l1; return p < 0 || p > M3.N ? 0 : (r < 0 ? 1 : q.R) * Math.sin(TAU * p); }; G.memo = q.tot ? '波長は変わらない' : q.flip ? '波長は変わらない（振幅は減り、位相は π ずれる）' : '波長は変わらない（振幅は減る）'; }
      return G;
    },
    note: '※ 実際の約 1/10 の速さで描いている。白い線は入射波・屈折波の山、黄色い線は反射波の山の波面。反射波と屈折波の強さは、見やすい値にしている。',
    low: true, segGlow: false, top0: 0, onResize: function (s) { if (B.onResize) B.onResize(s); m61Place(s); },
    right: function (s, R) {
      var q = m33q(s), i = Math.round(s.v.i), n = s.rev ? '\\dfrac{1}{\\sqrt2}' : '\\sqrt2', r = q.r / RAD, rt = Math.abs(r - Math.round(r)) < 1e-6 ? Math.round(r) : fmt(r, 1);
      R.innerHTML = mathify('<div class="qcard"><p class="qt">反射の法則と屈折の法則</p>' + m6Fig(s.rev) + '<div class="eq2"><div class="qeq key"><span class="eqn">反射の法則</span>$$\\theta_1=\\theta_3$$</div><div class="qeq key"><span class="eqn">屈折の法則</span>$$\\frac{\\sin\\theta_1}{\\sin\\theta_2}=\\frac{v_1}{v_2}=\\frac{\\lambda_1}{\\lambda_2}=n_{12}$$</div></div>' +
        '<p>入射角 $\\theta_1$、屈折角 $\\theta_2$、反射角 $\\theta_3$ は、どれも<b>法線</b>と射線の間の角。</p>' + m3Now('<span class="nw">$n_{12}=' + n + '$</span>、<span class="nw">$\\theta_1=' + i + '\\degree$</span> → <span class="nw">$\\theta_3=' + i + '\\degree$</span>、' + (q.tot ? '<b class="jg2">屈折波は出ない（全反射）</b>' : '<span class="nw">$\\theta_2=' + rt + '\\degree$</span>' + (i === 0 ? '　（まっすぐ透過する）' : ''))) + '</div>');
      if (s.Rlow) s.Rlow.innerHTML = mathify('<div class="qcard"><p class="qt">何が変わり、何が変わらないか</p><table class="reltab m3t"><thead><tr><th></th><th>反射波</th><th>屈折波</th></tr></thead><tbody><tr><th>速さ</th><td>変わらない</td><td><b>変わる</b></td></tr><tr><th>波長</th><td>変わらない</td><td><b>変わる</b></td></tr><tr><th>振動数</th><td>変わらない</td><td>変わらない</td></tr><tr><th>位相</th><td' + (m33q(s).tot ? '' : ' class="onc"') + '>' + (m33q(s).tot ? '（考えない）' : m33q(s).flip ? '<b>変わらない<br>または $\\pi$ ずれる</b>' : '<b>変わらない<br>または $\\pi$ ずれる</b>') + '</td><td>変わらない</td></tr></tbody></table><p class="keybox">振動数 $f$ は、どちらも変わらない</p><p>反射波の位相は、「速い → 遅い」の境界で $\\pi$ ずれ、「遅い → 速い」の境界では変わらない（ひもの波や光）。水面波では逆になることもあるので、<b>入試では問題文の指示に従う</b>（<a class="xlink" href="#6-4">⑥-4</a> は「変わらない」とした。）</p></div>');
    }
  }));
})();

/* =====================================================================
   ⑥-2 入試物理で問われること
   ・境界（y = 0）：媒質の境界 'a'（速い → 遅い）・'b'（遅い → 速い）、壁 'w'。波源：平面波（棒）・球面波（点）
   ・見る波：'r' ＝ 入射波と反射波（重なって干渉する）、't' ＝ 入射波と屈折波
   ・仮想波源 S′ ＝ 境界について波源 S と対称な点。S → 境界 → P の道のり ＝ S′P。反射波は S′ から出た波と同じ
   ・球面波の屈折波が着く時刻は、いちばん早く着く道のり（屈折の法則を満たす道のり）の時間
   ===================================================================== */
/* 「境界面での位相変化」のスイッチ（2026-12-28 千葉さん）：生徒は押さない。境界の選び方で、自動的に ON・OFF が決まる。押すと、理由を短く出す */
function m6Ph() { var b = el('button', 'b chkb ovb autoc', ''); b.type = 'button'; b.disabled = true; return b; }
function m6PhSet(b, on, why) { b.innerHTML = on ? '<i>π</i> ずれる' : '変わらない'; b.dataset.why = '自動で決まるスイッチ。' + why; setChk(b, on); }
function m6PhWhy(q) { return q.wall ? 'この図の壁では、反射波の位相は変わらない（自由端反射）。' : q.flip ? '「速い → 遅い」の境界なので、反射波の位相は π ずれる（固定端反射）。' : '「遅い → 速い」の境界なので、反射波の位相は変わらない（自由端反射）。'; }
/* ⑥-1：「射線上の波の進み方」のカードは、広い画面では右の列に置き、左の図と並べる（2026-12-28 千葉さん）。せまい画面では図のすぐ下 */
function m61Place(s) {
  if (!s.gbox || !s.Rlow) return; var side = s.R.getBoundingClientRect().left > s.L.getBoundingClientRect().right - 4, want = side ? s.R : s.L; if (s.gbox.parentNode === want) return;
  if (side) s.R.insertBefore(s.gbox, s.Rlow); else s.L.querySelector('.slownote').insertAdjacentElement('afterend', s.gbox);
}
function m6Geo(W) { var lo = window.innerHeight < 560, h = lo ? clamp(window.innerHeight - 90, 200, 320) : Math.round(clamp(W * 0.64, 250, 480)); return { W: W, h: h, S: Math.min(W / 16, h / 10.4), cx: W / 2, cy: h / 2 }; }
function m6q(s) { var w = s.bd === 'w', q = m33q({ v: { i: s.v.i }, rev: s.bd === 'b', wall: w, ref: w ? 1 : M6.R }); q.wall = w; q.y0 = M6.ys; q.look = w ? 'r' : s.look; q.vi = s.vi && q.look === 'r'; if (s.pt) { q.tot = false; q.R = w ? 1 : M6.R * (q.flip ? -1 : 1); } q.ph = q.flip ? 0.5 : 0; return q; }      /* ph：反射波の位相のずれ（周期の何倍か） */
/* 高さ h の点の波源から、媒質 2 の点（横 x ≧ 0、深さ d）への、屈折の法則を満たす道：境界を横切る所 u */
function m6Foot(q, h, x, d, u) { var a = 0, b = x, n; if (x < 1e-9) return 0; if (u === undefined) u = x * h / (h + d + 1e-9); for (n = 0; n < 24; n++) { var p = Math.hypot(u, h), r = Math.hypot(x - u, d), f = u / p / q.v1 - (x - u) / (r + 1e-12) / q.v2; if (Math.abs(f) < 1e-10) break; if (f > 0) b = u; else a = u; var g = h * h / (p * p * p) / q.v1 + d * d / (r * r * r + 1e-12) / q.v2, w = u - f / g; u = w > a && w < b ? w : (a + b) / 2; } return u; }
function m6Tau(q, h, x, d) { x = Math.abs(x); var u = m6Foot(q, h, x, d); return Math.hypot(u, h) / q.v1 + Math.hypot(x - u, d) / q.v2; }
/* 高さ h の点から出た波の、時間 T 後の屈折波の波面（点の列） */
function m6Front(q, h, T) { var o = [], im = q.v2 > q.v1 ? Math.asin(q.v1 / q.v2) - 1e-6 : 89.5 * RAD, n, N = 120, mx = h / q.v1 / T; if (mx >= 1) return o; im = Math.min(im, Math.acos(mx)); for (n = -N; n <= N; n++) { var i = im * Math.sin(n / N * Math.PI / 2), l = (T - h / Math.cos(i) / q.v1) * q.v2, sr = Math.sin(i) * q.v2 / q.v1; o.push([h * Math.tan(i) + l * sr, -l * Math.sqrt(Math.max(0, 1 - sr * sr))]); } return o; }
/* 平面波の棒から出た波、または点の波源から出た波：(x, y) → [振幅, 着く時刻] */
function m6W(q, s, b) {
  var h = q.y0; if (!s.pt) { var w = m33W(q, b, q.look === 'r' ? q.R : 0); return [function (x, y) { return y < 0 && q.look === 'r' ? [0, 0] : w[0](x, y); }].concat(w[1] && (q.look === 'r' || q.tot) ? [function (x, y) { if (y >= 0 || q.look !== 'r') return w[1](x, y); var d = x * b.si + y * b.ci; return q.vi && d >= b.d0 ? [q.R, (d - b.d0) / q.v1] : [0, 0]; }] : []); }      /* y < 0（境界の向こう）の反射波は、仮想波源から出てくる波（仮想波源を出しているときだけ） */
  var o = [function (x, y) { return y >= 0 ? [1, Math.hypot(x, y - h) / q.v1] : q.look === 't' ? [1, m6Tau(q, h, x, -y)] : [0, 0]; }]; if (q.look === 'r') o.push(function (x, y) { return [y < 0 && !q.vi ? 0 : q.R, Math.hypot(x, y + h) / q.v1]; }); return o;
}
/* 経路差〔cm〕。球面波：S′P − SP、平面波：2y cos θ₁ */
function m6D(q, s, p) { return s.pt ? Math.hypot(p[0], p[1] + M6.ys) - Math.hypot(p[0], p[1] - M6.ys) : 2 * p[1] * Math.cos(q.i); }
function m6Snap(q, s, p) { var n = Math.round(m6D(q, s, p) / q.l1 * 2) / 2 * q.l1, y = p[1], k; if (Math.abs(m6D(q, s, p) - n) > 0.09 * q.l1) return p; if (s.pt && n > 2 * M6.ys - 0.02) return p; for (k = 0; k < 30; k++) { var e = m6D(q, s, [p[0], y]) - n, g = (m6D(q, s, [p[0], y + 1e-4]) - m6D(q, s, [p[0], y])) / 1e-4; if (Math.abs(g) < 1e-3) return p; y -= clamp(e / g, -0.2, 0.2); } return y > 0.25 && y < 4.9 && Math.abs(y - p[1]) < 0.5 ? [p[0], y] : p; }
/* 点 P は、2 つの波が両方とも来る所（波源の棒より前で、反射する点 Q も図の中に入る所）だけに置く */
function m6Fix(s) {
  var p = s.P, g = m6Geo(s.W || 600), vx = g.W / g.S / 2, vy = g.cy / g.S; if (s.pt) { s.P = [clamp(p[0], 0.4 - vx, vx - 0.4), clamp(p[1], 0.3, vy - 0.4)]; return; }
  var b = m3Beam(g, s.v.i * RAD), t = b.si / b.ci, y = clamp(p[1], 0.3, Math.min(vy - 0.4, t > 0 ? (2 * vx - 1) / t : 99)), lo = Math.max(0.4 - vx, 0.3 - vx + y * t); if (b.si > 1e-6) lo = Math.max(lo, (b.d0 + 0.5 + y * b.ci) / b.si, (b.d0 + 0.3) / b.si + y * t); else y = Math.min(y, -b.d0 - 0.5); s.P = [clamp(p[0], Math.min(lo, vx - 0.4), vx - 0.4), y];
}
/* 見てほしい組み合わせの例（2026-12-28 千葉さん）。押すと、下の選択と「表示」をまとめて選ぶ */
var M6EX = [
  { n: '球面波の<br>境界への侵入', set: { look: 't', pt: true, bd: 'a', show: 'f', vi: false, ls: false, lw: false, pp: false, ov: false }, P: [4, 1.732051] },
  { n: '球面波の<br>壁反射波との干渉', set: { look: 'r', pt: true, bd: 'w', show: 'f', vi: true, ls: true, lw: false, pp: true, ov: false }, P: [4, 1.732051] },
  { n: '平面波の<br>壁反射波との干渉', set: { look: 'r', pt: false, bd: 'w', show: 'f', vi: true, ls: true, lw: false, pp: true, ov: false }, P: [2.6, 2 / Math.cos(30 * RAD)] }];
function m6ExIcon(k) {
  var a = '<svg viewBox="0 0 96 56" aria-hidden="true"><rect width="96" height="56" rx="8" fill="#dcebf8"/>', w = '<rect y="38" width="96" height="18" fill="#efe6d8"/><rect y="36" width="96" height="4" fill="#8b6a43"/>', c = function (y, col, rs) { return rs.map(function (r) { return '<circle cx="48" cy="' + y + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="2"/>'; }).join(''); }, clip = function (id, y, h, s) { return '<clipPath id="m6c' + id + '"><rect y="' + y + '" width="96" height="' + h + '"/></clipPath><g clip-path="url(#m6c' + id + ')">' + s + '</g>'; };
  if (k === 0) return a + '<rect y="28" width="96" height="28" fill="#b9cbe0"/>' + clip('0', 0, 28, c(10, '#1663b5', [8, 16, 24, 32, 40])) + '<g fill="none" stroke="#1663b5" stroke-width="2"><path d="M20 28Q48 44 76 28M32 28Q48 35 64 28M8 28Q48 53 88 28"/></g><path d="M0 28H96" stroke="#14171c" stroke-width="2"/><circle cx="48" cy="10" r="4" fill="#14171c"/></svg>';
  if (k === 1) return a + w + clip('1', 0, 36, c(16, '#1663b5', [8, 16, 24, 32, 40]) + c(56, '#e0a800', [24, 32, 40, 48])) + '<circle cx="48" cy="16" r="4" fill="#14171c"/></svg>';
  return a + w + clip('2', 0, 36, '<g stroke="#1663b5" stroke-width="2"><path d="M-6 36L42 0M12 36L60 0M30 36L78 0M48 36L96 0M66 36L114 0"/></g><g stroke="#e0a800" stroke-width="2"><path d="M0 0L48 36M18 0L66 36M36 0L84 36M54 0L102 36M-18 0L30 36"/></g>') + '<path d="M-4 20L24 -4" stroke="#14171c" stroke-width="5"/></svg>';
}
function m6Ex(s, k) { var e = M6EX[k]; Object.assign(s, e.set); s.v.i = 30; s.P = e.P.slice(); m6Fix(s); s.syncSliders(true); s.resetT(); m6Sync(s); s.resize(); s.draw(); s.renderRight(); }
function m6ExOn(s) { return M6EX.findIndex(function (e) { return e.set.look === m6q(s).look && e.set.pt === s.pt && e.set.bd === s.bd; }); }
function m6Bd() { return [['a', '速い → 遅い'], ['b', '遅い → 速い'], ['w', '壁']]; }
DEFS.m6s2 = {
  id: 'm6s2', mode: 'mode6', num: 2,
  title: '入試物理で問われること', short: '入試物理で問われること',
  desc: '⑥-1 の波のうち、反射波か屈折波のどちらか 1 つに注目して考える。<span class="todo">下の 3 つの例を順に選び、スタートを押そう。例 2・3 では、点 P を動かして経路差を調べよう。</span>',
  noReal: true, strobe: false, baseRate: 0.1,
  vars: [{ k: 'i', label: '入射角 $\\theta_1$', aria: '入射角', min: 0, max: 75, step: 5, tick: 15, tu: '°', def: 30, fmt: function (x) { return Math.round(x) + '°'; } }],
  init: function (s) { Object.assign(s, M6EX[0].set); s.P = M6EX[0].P.slice(); },
  onChanged: function (s, k) { m6Fix(s); m6Sync(s); return 'keepT'; },
  onDefaults: function (s) { m6Sync(s); s.resize(); },
  onResize: function (s) { m6Fix(s); },
  tEnd: function () { return 1.5; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return m6Geo(w).h; },
  sync: function (s) { m6Sync(s); },
  afterBuild: function (s) {
    s.L.closest('.sec').classList.add('m3sec'); var top = el('div', 'm6top'), row = function (n) { var r = el('div', 'm6row'); r.appendChild(el('span', 'seglbl', n)); top.appendChild(r); return r; }, go = function (f) { return function (x) { f(x); m6Fix(s); if (s.t > s.tEnd()) s.setT(s.tEnd()); m6Sync(s); s.resize(); s.draw(); s.renderRight(); }; };
    var ex = el('div', 'm6ex'); ex.setAttribute('role', 'group'); ex.setAttribute('aria-label', '見てほしい組み合わせの例'); ex.appendChild(el('p', 'm6exh', '見てほしい組み合わせの例')); s.L.insertBefore(ex, s.L.querySelector('.ctrls')); s.L.insertBefore(top, s.L.querySelector('.ctrls'));
    s.exB = M6EX.map(function (e, k) { var b = el('button', 'm6exb', m6ExIcon(k) + '<span><i>例 ' + (k + 1) + '</i>' + e.n + '</span>'); b.type = 'button'; b.addEventListener('click', function () { m6Ex(s, k); }); ex.appendChild(b); return b; });
    s.lSeg = segBtns(row('注目する波'), '注目する波', [['r', '反射波のみ（干渉を考える）'], ['t', '屈折波のみ']], function () { return s.bd === 'w' ? 'r' : s.look; }, go(function (x) { s.look = x; }));
    var rb = row('波源'); rb.classList.add('two'); s.pSeg = segBtns(rb, '波源の形', [[true, '球面波'], [false, '平面波']], function () { return s.pt; }, go(function (x) { s.pt = x; }));
    rb.appendChild(el('span', 'seglbl', '境界')); s.bSeg = segBtns(rb, '境界の種類', m6Bd(), function () { return s.bd; }, go(function (x) { s.bd = x; }));
    var d = el('div'); s.wSeg = segBtns(d, '波面・射線の表示', M3SEG4, function () { return s.show; }, function (x) { s.show = x; m6Sync(s); s.draw(); });
    var ch = function (k, n) { var b = m3Chk(d, s, k, n, function () { m6Sync(s); }); return b; };
    s.bPh = m6Ph(); s.bVi = ch('vi', '仮想波源 S′'); s.bLs = ch('ls', '強めあう線'); s.bLw = ch('lw', '弱めあう線'); s.bPp = ch('pp', '経路差'); s.bOv = ch('ov', '波の重なり方'); viewPanel(s, [['波面と射線', [s.wSeg]], ['反射波を出す所', [s.bVi]], ['境界面での位相変化', [s.bPh]], ['点 P', [s.bPp, s.bOv]], ['強めあう所・弱めあう所', [s.bLs, s.bLw]]]);
    slowNote(s, '※ 実際の約 1/10 の速さで描いている。白い線は入射波・屈折波の山、黄色い線は反射波の山の波面。破線は、仮想波源から出たと考えた波の山。');
    m6Bind(s); m6Sync(s);
  },
  draw: function (s, ctx, W, H) { var g = m6Geo(W), q = m6q(s); ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip(); drawM6(s, ctx, g, q); ctx.restore(); },
  right: function (s, R) { rightM6(s, R); }
};
function m6Sync(s) {
  if (!s.bPp) return; var q = m6q(s), r = q.look === 'r'; s.exB.forEach(function (b, k) { var on = k === m6ExOn(s); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); s.lSeg.sync(); s.pSeg.sync(); s.bSeg.sync(); s.wSeg.sync(); setChk(s.bVi, s.vi); setChk(s.bLs, s.ls); setChk(s.bLw, s.lw); setChk(s.bPp, s.pp); setChk(s.bOv, s.ov);
  m6PhSet(s.bPh, r && q.flip, !r ? '屈折波の位相は、いつも変わらない。' : q.tot ? '全反射では、位相のずれは角度によって変わる。この図では、ずれは考えていない。' : m6PhWhy(q));
  s.sl.i.row.closest('.varbox').style.display = s.pt ? 'none' : '';      /* 球面波では、入射角のスライダーは使わない */
  var dis = function (b, on, why) { b.disabled = !on; if (on) delete b.dataset.why; else b.dataset.why = why; }, bs = s.lSeg.querySelectorAll('button');
  dis(bs[1], !q.wall, '壁では、波は全部反射する。屈折波はない。'); s.bVi.style.display = r ? '' : 'none'; [s.bLs, s.bLw, s.bPp, s.bOv].forEach(function (b) { b.style.display = r ? '' : 'none'; }); vpSync(s);
}
/* 点 P：つまんで動かす */
function m6Bind(s) {
  var cv = s.cv, on = false, pos = function (ev) { var r = cv.getBoundingClientRect(), g = m6Geo(s.W); return { x: (ev.clientX - r.left - g.cx) / g.S, y: (g.cy - ev.clientY + r.top) / g.S, S: g.S, vx: g.W / g.S / 2, vy: g.cy / g.S }; }, ok = function (p) { var q = m6q(s); return q.look === 'r' && (s.pp || s.ov) && Math.hypot(p.x - s.P[0], p.y - s.P[1]) * p.S < 26; };
  cv.addEventListener('touchstart', function (ev) { if (ev.touches.length === 1 && ok(pos(ev.touches[0]))) ev.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', function (ev) { ev.stopImmediatePropagation(); if (!ok(pos(ev))) return; on = true; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); }, true);
  cv.addEventListener('pointermove', function (ev) { ev.stopImmediatePropagation(); var p = pos(ev); if (!on) { cv.style.cursor = ok(p) ? 'grab' : 'default'; return; } s.P = m6Snap(m6q(s), s, [clamp(p.x, -p.vx + 0.4, p.vx - 0.4), clamp(p.y, 0.3, p.vy - 0.4)]); m6Fix(s); s.draw(); s.renderRight(); }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function (ev) { ev.stopImmediatePropagation(); on = false; }, true); });
}
/* 点 P での波の重なり方（②-2 の m2Over と同じ見せ方）：直接の波（青）と反射波（赤）の道の上に 1 次元の波を描き、P で足す（緑）。d、r：道の線分の列（r は、仮想波源を出しているときは S′ からの 1 本） */
function m6Over(s, ctx, g, q, d, r) {
  var X = m3X(g), Y = m3Y(g), t = s.t, p = { x: X(s.P[0]), y: Y(s.P[1]) }, a = clamp((p.y - 10) / 2, 9, g.W < 480 ? 13 : 19), v = [], len = function (c) { return c.reduce(function (n, e) { return n + Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]); }, 0); };
  [[d, M6C.l1, 1], [r, M6C.l2, q.R]].forEach(function (k) {
    var f = function (l) { var T = t - l / q.v1; return T <= 0 ? 0 : k[2] * Math.sin(TAU * (q.f || M3.f) * T); }, l0 = 0;
    k[0].forEach(function (e) {
      var l = len([e]), A = { x: X(e[0][0]), y: Y(e[0][1]) }, B = { x: X(e[1][0]), y: Y(e[1][1]) }, L = Math.hypot(B.x - A.x, B.y - A.y), c = [], i, N = 160; if (L < 2) return; var nx = (B.y - A.y) / L, ny = -(B.x - A.x) / L; if (ny > 1e-6 || (Math.abs(ny) <= 1e-6 && nx > 0)) { nx = -nx; ny = -ny; }
      for (i = 0; i <= N; i++) { var h = a * f(l0 + l * i / N); c.push({ x: A.x + (B.x - A.x) * i / N + nx * h, y: A.y + (B.y - A.y) * i / N + ny * h }); } dotted(ctx, A.x, A.y, B.x, B.y, 'rgba(20,23,28,.6)', [4, 3]); polyLine(ctx, c, 'rgba(255,255,255,.9)', 6.2); polyLine(ctx, c, k[1], 3); l0 += l;
    }); v.push(f(l0));
  });
  var y = function (u) { return p.y - a * u; }, sum = v[0] + v[1]; ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.beginPath(); ctx.roundRect(p.x - 19, y(2) - 8, 38, 4 * a + 16, 9); ctx.fill(); ctx.restore(); dotted(ctx, p.x - 17, p.y, p.x + 17, p.y, 'rgba(20,23,28,.7)', [4, 3]);
  m2VArrow(ctx, p.x - 11, p.y, y(v[0]), M6C.l1, 3.2); m2VArrow(ctx, p.x + 11, y(v[0]), y(sum), M6C.l2, 3.2); m2VArrow(ctx, p.x, p.y, y(sum), M2C.sum, 4.2); bead(ctx, p.x, y(sum), 6.5, M2C.sum); s._ov = v;
}
function drawM6(s, ctx, g, q) {
  var X = m3X(g), Y = m3Y(g), P = function (p) { return { x: X(p[0]), y: Y(p[1]) }; }, t = s.t, r = q.look === 'r', b = m3Beam(g, q.i), sm = g.W < 480, vx = b.vx, yT = b.yT, ys = M6.ys, w = TAU * M3.f, u = Math.sin(w * t), ry = s.show === 'r' || s.show === 'b', fr = s.show === 'f' || s.show === 'b', ln = function (a, c, col, wd, dash) { polyLine(ctx, [P(a), P(c)], 'rgba(255,255,255,.85)', wd + 2.6); polyLine(ctx, [P(a), P(c)], col, wd, dash); }, fz = sm ? 10.5 : 12.5;
  m3Wave(s, ctx, g, ['m6', s.bd, s.pt, q.look, s.pt ? 0 : s.v.i, q.vi].join(), m6W(q, s, b), r ? 1 + Math.abs(q.R) * 0.7 : q.tot ? 1.6 : 1.15, 0);
  /* 境界の下：壁、または見ない媒質 */
  ctx.save(); if (q.wall) { ctx.fillStyle = q.vi ? 'rgba(239,230,216,.6)' : '#efe6d8'; ctx.fillRect(0, g.cy, g.W, g.h - g.cy); ctx.fillStyle = '#8b6a43'; ctx.fillRect(0, g.cy, g.W, 6); } else if (r) { ctx.fillStyle = q.vi ? 'rgba(228,233,242,.6)' : q.v2 < q.v1 ? '#dfe4ee' : '#eef2f7'; ctx.fillRect(0, g.cy, g.W, g.h - g.cy); } else { ctx.fillStyle = 'rgba(20,23,28,.16)'; if (q.v2 < q.v1) ctx.fillRect(0, g.cy, g.W, g.h - g.cy); else ctx.fillRect(0, 0, g.W, g.cy); } ctx.restore();
  /* 波面 */
  if (fr) {
    var clip = function (up, f) { ctx.save(); ctx.beginPath(); ctx.rect(0, up ? 0 : g.cy, g.W, up ? g.cy : g.h - g.cy); ctx.clip(); f(); ctx.restore(); }, ring = function (y, rad, col, dash) { if (rad < 0.03 || rad > 30) return; ctx.strokeStyle = col; ctx.lineWidth = dash ? 1.8 : 2.2; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.arc(X(0), Y(y), rad * g.S, 0, TAU); ctx.stroke(); };
    if (s.pt) { var te, L = []; for (te = 0.25 / M3.f; te <= t + 1e-9; te += 1 / M3.f) L.push([ys, t - te]); var hf = q.ph / M3.f;      /* hf：反射波の山は、位相が π ずれるときは半周期おくれる */
      clip(true, function () { L.forEach(function (c) { ring(c[0], c[1] * q.v1, M3C.front); if (r) ring(-c[0], (c[1] - hf) * q.v1, M3C.front2); }); });
      if (r && s.vi) clip(false, function () { L.forEach(function (c) { ring(-c[0], (c[1] - hf) * q.v1, M3C.virt, [6, 5]); }); });
      if (!r) clip(false, function () { L.forEach(function (c) { polyLine(ctx, m6Front(q, c[0], c[1]).map(P), M3C.front, 2.2); }); });
    } else { var t0 = -b.d0 / q.v1, cr = function (l, p) { var tt = t - (p || 0) * M3.T; return m3Crests(tt, M3.T, l, 0, tt * l / M3.T).map(function (d) { return d - t0 * l / M3.T; }).filter(function (d) { return Math.abs(d) < 24; }); }; m3Band(ctx, g, cr(q.l1), [b.si, -b.ci], [b.ci, b.si], 0, yT, M3C.front); if (r || q.tot) m3Back(ctx, g, b, function () { m3Band(ctx, g, cr(q.l1, q.ph), [b.si, b.ci], [b.ci, -b.si], 0, yT, M3C.front2); }); if (q.vi) m3Band(ctx, g, cr(q.l1, q.ph), [b.si, b.ci], [b.ci, -b.si], (g.cy - g.h) / g.S, -0.1, M3C.virt, [6, 5]); if (!r && !q.tot && q.cr > 0.02) m3Band(ctx, g, cr(q.l2), [q.sr, -q.cr], [q.cr, q.sr], -yT, 0, M3C.front); }
  }
  polyLine(ctx, [{ x: 0, y: g.cy }, { x: g.W, y: g.cy }], '#fff', q.wall ? 0.01 : 5); if (!q.wall) polyLine(ctx, [{ x: 0, y: g.cy }, { x: g.W, y: g.cy }], '#14171c', 2.6);
  /* 強めあう線・弱めあう線 */
  if (r) [['ls', 0, '#0a8f45', null, 3], ['lw', 0.5, '#d2261f', [8, 6], 2.6]].forEach(function (k) {
    if (!s[k[0]]) return; for (var m = 0; m < 14; m++) { var D = (m + (k[1] + q.ph) % 1) * q.l1, c = [], n; if (s.pt) { var a = D / 2, b2 = M6.ys * M6.ys - a * a; if (b2 < -1e-6) break; if (b2 < 1e-6) c = [[0, M6.ys], [0, yT]]; else for (n = 0; n <= 80; n++) { var x = -vx + 2 * vx * n / 80; c.push([x, a * Math.sqrt(1 + x * x / b2)]); } } else { var y = D / 2 / b.ci; if (y > yT) break; c = [[-vx, y], [vx, y]]; } polyLine(ctx, c.map(P), 'rgba(255,255,255,.75)', k[4] + 2.4); polyLine(ctx, c.map(P), k[2], k[4], k[3]); }
  });
  /* 射線 */
  if (ry) {
    var rs = [], v2 = function (d) { return [d[0] * 20, d[1] * 20]; }; if (s.pt) [-60, -45, -30, -15, 0, 15, 30, 45, 60].forEach(function (d) { var i = d * RAD, x = M6.ys * Math.tan(i), sr = Math.sin(i) * q.v2 / q.v1, e = r ? [Math.sin(i), Math.cos(i)] : Math.abs(sr) > 1 ? null : [sr, -Math.sqrt(1 - sr * sr)], p = [[0, M6.ys], [x, 0]]; if (r && s.vi) ln([0, -M6.ys], [x, 0], 'rgba(20,23,28,.55)', 1.2, [6, 5]); if (e) p.push([x + v2(e)[0], v2(e)[1]]); rs.push({ pts: p }); });
    else [-6, -3.6, -1.2, 1.2, 3.6, 6].forEach(function (x) { var z = Math.min(-0.1, b.d0 - x * b.si), e = r || q.tot ? [b.si, b.ci] : [q.sr, -q.cr]; if (q.vi) ln([x + z * b.si, z * b.ci], [x, 0], 'rgba(20,23,28,.55)', 1.2, [6, 5]); rs.push({ pts: [[x + z * b.si, -z * b.ci], [x, 0], [x + v2(e)[0], v2(e)[1]]] }); });
    rs.forEach(function (o) { m3Ray(ctx, g, o.pts, false); }); m3Heads(ctx, g, m3Legs(rs, 0), s.pt ? [0, M6.ys] : null); var L2 = rs.filter(function (o) { return o.pts.length > 2; }); if (r || !s.pt) m3Heads(ctx, g, m3Legs(L2, 1), s.pt ? [0, -M6.ys] : null); else L2.forEach(function (o) { m3Heads(ctx, g, m3Legs([o], 1)); });
  }
  /* 点 P：2 つの道のり */
  if (r && (s.pp || s.ov)) {
    var pp = s.pp, p = s.P, qx = s.pt ? p[0] * M6.ys / (M6.ys + p[1]) : p[0] - p[1] * Math.tan(q.i), Q = [qx, 0];
    if (s.pt) { if (pp) { ln([0, M6.ys], p, M6C.l1, 3); ln([0, M6.ys], Q, M6C.l2, 3); ln(Q, p, M6C.l2, 3); if (s.vi) ln([0, -M6.ys], Q, M6C.l2, 2.6, [8, 5]); } if (s.ov) m6Over(s, ctx, g, q, [[[0, M6.ys], p]], s.vi ? [[[0, -M6.ys], p]] : [[[0, M6.ys], Q], [Q, p]]); }
    else {                                                 /* H：P から、Q を通る射線（延ばした線も入れる）に下ろした垂線の足。P′：境界について P と対称な点。P と H は同じ波面の上なので、経路差は HP′ */
      var z = Math.min(-0.1, b.d0 - Q[0] * b.si), z1 = Math.min(-0.1, b.d0 - p[0] * b.si + p[1] * b.ci), D = m6D(q, s, p), Pm = [p[0], -p[1]], Hh = [Pm[0] - D * b.si, Pm[1] + D * b.ci], S1 = [p[0] + z1 * b.si, p[1] - z1 * b.ci], S2 = [Q[0] + z * b.si, -z * b.ci];
      if (pp) {
      if (q.vi) ln([S2[0], -S2[1]], Q, M6C.l2, 2.2, [8, 5]);
      ln(S1, p, M6C.l1, 3.2); ln(S2, Q, M6C.l2, 3.2); ln(Q, p, M6C.l2, 3.2); ln(Q, Pm, M6C.l2, 2.2, [3, 4]); ln(p, Pm, 'rgba(20,23,28,.6)', 1.4, [4, 4]);
      ln(p, Hh, '#0a7d46', 2.6, [7, 5]); ln(Hh, Pm, '#e07b18', 6); m3Right(ctx, g, Hh[0], Hh[1], b.si, -b.ci, false);
      m3Dot(ctx, X(Pm[0]), Y(Pm[1]), false); m3Dot(ctx, X(Hh[0]), Y(Hh[1]), false); m2Tag(ctx, 'P′', '', X(Pm[0]) + 18, Y(Pm[1]) + 4, g.W, g.h); m2Tag(ctx, 'H', '', X(Hh[0]) - 16, Y(Hh[1]) + (Hh[1] > 0 ? -4 : 6), g.W, g.h);
      }
      if (s.ov) m6Over(s, ctx, g, q, [[S1, p]], q.vi ? [[[S2[0], -S2[1]], p]] : [[S2, Q], [Q, p]]);
    }
    if (s.ov) m2Tag(ctx, 'P', '', X(p[0]) + (X(p[0]) > g.W - 52 ? -34 : 34), Y(p[1]), g.W, g.h, 1); else m2P(ctx, X(p[0]), Y(p[1]), g.W, g.h); m2Tag(ctx, 'Q', '', X(Q[0]) - 16, g.cy + 20, g.W, g.h);
  }
  /* 波源と仮想波源 */
  if (s.pt) {
    srcTop(ctx, X(0), Y(ys), u, 0.9); m2Pill(ctx, '波源 S', X(0) - (sm ? 34 : 42), Y(ys), fz, '#14171c');
    if (r && s.vi) { srcTop(ctx, X(0), Y(-ys), q.flip ? -u : u, 0.7); m2Pill(ctx, q.flip ? '仮想波源 S′（逆位相）' : '仮想波源 S′', X(0) - (q.flip ? (sm ? 74 : 94) : sm ? 48 : 60), Y(-ys), fz, '#6b5a12'); dotted(ctx, X(0), Y(ys) + 12, X(0), Y(-ys) - 12, 'rgba(20,23,28,.7)', [4, 4]); }
  } else { m3Bar(s, ctx, g, b); if (q.vi) m3VBar(ctx, g, b, q.flip ? (sm ? 'S′（逆位相）' : '仮想波源 S′（逆位相）') : '仮想波源 S′'); if (q.tot) bubble(ctx, '全反射！', X(0) + 10, Y(-0.25), { size: 15, side: 'up', bg: '#fde2dc', border: '#d1352b', color: '#9b2418' }); }
  /* 名前 */
  var nm = function (tx, y, col, right) { ctx.save(); ctx.font = '700 ' + fz + 'px ' + FONT; var W2 = ctx.measureText(tx).width + 10; ctx.restore(); m2Pill(ctx, tx, right ? g.W - W2 / 2 - 8 : W2 / 2 + 8, y, fz, col || '#14171c'); };
  if (q.wall) nm('壁', g.cy + 20, '#5d4425'); else { nm('媒質 1（' + (q.v1 > q.v2 ? '速い' : '遅い') + '）', g.cy - 16); nm('媒質 2（' + (q.v1 > q.v2 ? '遅い' : '速い') + '）', g.cy + 18); if (r) nm('屈折波は考えない', g.h - 16, '#69717d', true); }
  if (!t && !s.playing) m2Pill(ctx, '▶ スタートで、波源から波が出る', g.W / 2 + (s.pt ? 0 : 60), 16, sm ? 11 : 13, '#a8560a');
}
function m6Num(x) { return fmt(x, 2); }
function rightM6(s, R) {
  var q = m6q(s), r = q.look === 'r', h = '', bn = q.wall ? '壁' : '境界';
  if (r) {
    var D = m6D(q, s, s.P) / q.l1, k = Math.round(D * 2) / 2, on = Math.abs(D - k) < 0.02, S = on && (k === Math.round(k)) !== q.flip, eI = '$=m\\lambda_1$', eH = '$=\\left(m+\\dfrac12\\right)\\lambda_1$', jg = '<b class="jg ' + (on ? (S ? 'S' : 'W') : 'N') + '">' + (on ? (S ? '強めあう' : '弱めあう') : 'その間') + '</b>', dn = (on ? (k === 0 ? '0' : k === Math.round(k) ? (k === 1 ? '' : k) + '\\lambda_1' : '\\dfrac{' + Math.round(k * 2) + '}{2}\\lambda_1') : m6Num(D) + '\\lambda_1');
    h = '<div class="qcard"><p class="qt">反射波と仮想波源</p><p>反射の法則から、反射波は、' + bn + 'について波源 S と対称な点 <b>S′（仮想波源）</b>から' + (q.flip ? '<b>逆位相で</b>' : '') + '出た波と同じになる。</p>' + (s.pt ? '<p class="keybox">S → Q → P の道のり ＝ S′P</p>' : '<p class="keybox">平面波でも、' + bn + 'の向こうの仮想波源から、反射波がまっすぐ進んでくると考える</p>') + '<p>つまり、反射波と直接の波の干渉は、<b>' + (q.flip ? '逆位相の' : '') + ' 2 つの波源 S と S′ の干渉</b>と同じである（<a class="xlink" href="#2-2">②-2</a>）。</p></div>' +
      '<div class="qcard"><p class="qt">点 P での干渉</p>' + (s.pt ? '<div class="qeq">$$\\text{経路差}=\\mathrm{S\'P}-\\mathrm{SP}$$</div>' : '<p>P と H は、入射波の<b>同じ波面</b>の上にある。' + (s.v.i > 45 ? '' : '反射波は、H のあと Q ではね返って P に着くので、そのぶんだけ長い道のりを進む。') + '</p>' + (s.v.i > 45 ? '<p>$\\theta_1$ が $45\\degree$ をこえると、H は、Q を通る入射波の射線を' + bn + 'の向こうに延ばした線の上にくる。経路差の式は同じ。</p>' : '') + '<p>' + bn + 'について P と対称な点を P′ とすると、QP ＝ QP′ なので</p><div class="qeq">$$\\text{経路差}=\\mathrm{HP\'}=2y\\cos\\theta_1$$</div><p>$y$ は、' + bn + 'から P までの距離（PP′ ＝ $2y$）。図の<b class="ordk">太いオレンジ</b>が経路差。</p>') +
      '<table class="reltab grid1 m2tab"><tbody><tr><th>強めあう</th><td class="l">経路差 ' + (q.flip ? eH : eI) + '</td></tr><tr><th>弱めあう</th><td class="l">経路差 ' + (q.flip ? eI : eH) + '</td></tr></tbody></table><p class="qnow m2now"><span class="qtag now">点 P</span><span class="nw">経路差 $=' + dn + '$</span> → ' + jg + '</p>' +
      (q.flip ? '<p>「速い → 遅い」の境界では、反射で位相が <b>$\\pi$ ずれる</b>（固定端反射）ので、強めあう条件と弱めあう条件が、<b>ふつうと逆</b>になる。</p></div>' : '<p>' + (q.wall ? 'この図の壁' : '「遅い → 速い」の境界') + 'では、反射で位相は変わらない（自由端反射）。位相が $\\pi$ ずれる（固定端反射）ときは、<b>条件が逆</b>になる。</p></div>');
    if (q.wall && s.pt) h = m6StCard({ k: 'm62', src: 'S', im: 'S′', wall: '壁', note: '<p>この図では、S から壁まで 3.0 cm、$\\lambda=2.0$ cm。S と壁の間の節は、壁から 0.5、1.5、2.5 cm の <b>3 つ</b>。だから、弱めあう線は 3 本出る。</p>' }) + h;
  } else {
    h = '<div class="qcard"><p class="qt">屈折波だけを考える</p><div class="qeq key">$$\\frac{\\sin\\theta_1}{\\sin\\theta_2}=\\frac{v_1}{v_2}=\\frac{\\lambda_1}{\\lambda_2}$$</div>' + (s.pt ? '<p>球面波では、射線ごとに入射角 $\\theta_1$ が違う。1 本ずつに屈折の法則を使うと、屈折波の進む向きが決まる。</p><p class="keybox">屈折波の波面は、円ではなくなる</p><p>' + (q.v2 > q.v1 ? '入射角が $45\\degree$ をこえる射線は、媒質 2 に入れない（全反射）。' : '遅い媒質に入ると、射線は法線に近づく。') + '</p>' : m3Now('<span class="nw">$\\theta_1=' + Math.round(s.v.i) + '\\degree$</span> → ' + (q.tot ? '<b class="jg2">屈折波は出ない（全反射）</b>' : '<span class="nw">$\\theta_2=' + (Math.abs(q.r / RAD - Math.round(q.r / RAD)) < 1e-6 ? Math.round(q.r / RAD) : fmt(q.r / RAD, 1)) + '\\degree$</span>')) + '<p>平面波は、屈折しても平面波のまま進む。</p>') + '<p class="keybox">振動数 $f$ は変わらない</p></div>';
  }
  R.innerHTML = mathify(h); m6StDraw(R);
}
/* =====================================================================
   「超重要　物理基礎の定在波の考えを応用する」（2026-12-28 千葉さん）　⑥-2（反射波・球面波・壁）・⑥-3・⑥-4 の干渉で使う
   波源と仮想波源を結ぶ線の上には定在波ができる。節 × から弱めあう線（節線）が出る。図は、壁・境界を y = 0、波源を y = a とする
   ===================================================================== */
var M6ST = {
  m62: { a: 3, lam: 2, x: [-4.6, 4.6], y: [-3.7, 4.3], src: 'S', im: 'S′', wall: '壁', r: 0.87 },
  x3: { a: 3, lam: 0.8, x: [-2.5, 9.2], y: [-3.7, 4.0], src: 'O', im: 'O′', wall: '器壁', r: 0.66, line: 'L', pt: [8, 'P'], n: true },
  x4: { a: 1, lam: 0.5, x: [-2.15, 2.15], y: [-1.22, 1.5], src: 'P (0, d)', im: 'P′', wall: '境界（x 軸）', bd: true, r: 0.63, line: 'y = d', cross: true } };
function m6St(ctx, W, H, k) {
  var o = M6ST[k], S = Math.min(W / (o.x[1] - o.x[0]), H / (o.y[1] - o.y[0])), g = { W: W, h: H, S: S, ox: W / 2 - (o.x[0] + o.x[1]) / 2 * S, oy: H / 2 + (o.y[0] + o.y[1]) / 2 * S }, P = m6xXY(g), yW = g.oy, sm = W < 430, fz = sm ? 11 : 12.5, x0 = -g.ox / S, x1 = (W - g.ox) / S, n, D, y, h2 = o.lam / 2, A = Math.min(13, h2 * S * 0.62), c, top = Math.min(o.a, g.oy / S);
  ctx.fillStyle = '#e9f2fa'; ctx.fillRect(0, 0, W, yW); ctx.fillStyle = o.bd ? '#dfe4ee' : '#efe6d8'; ctx.fillRect(0, yW, W, H - yW);
  if (o.line) { polyLine(ctx, [P([x0, o.a]), P([x1, o.a])], '#14171c', 1.4, [7, 5]); }
  /* 弱めあう線（節線） */
  m6xClip(ctx, 0, 0, W, yW, function () { for (n = 0; (D = (n + 0.5) * o.lam) <= 2 * o.a + 1e-9; n++) { c = m6xHyp(g, 0, o.a, D, x0, x1).map(P); polyLine(ctx, c, 'rgba(255,255,255,.8)', 4.6); polyLine(ctx, c, '#d2261f', 2.2, [8, 5]); } });
  polyLine(ctx, [{ x: 0, y: yW }, { x: W, y: yW }], o.bd ? '#14171c' : '#8b6a43', o.bd ? 2.4 : 5);
  /* 波源と仮想波源を結ぶ線と、その上の定在波（腹の所でふくらむ） */
  [[0, o.a, 1], [-o.a, 0, 0.35]].forEach(function (q) { ctx.save(); ctx.globalAlpha = q[2]; [1, -1].forEach(function (sg) { c = []; for (n = 0; n <= 160; n++) { y = q[0] + (q[1] - q[0]) * n / 160; c.push({ x: g.ox + sg * A * Math.cos(TAU * y / o.lam), y: g.oy - y * S }); } polyLine(ctx, c, '#e07b18', 2.2); }); ctx.restore(); });
  polyLine(ctx, [P([0, o.a]), P([0, 0])], '#14171c', 1.6); polyLine(ctx, [P([0, 0]), P([0, -o.a])], '#14171c', 1.3, [5, 4]);
  var mk = function (y, nd, al) { var p = P([0, y]), r = Math.min(sm ? 4 : 5, h2 * S * 0.2); ctx.save(); ctx.globalAlpha = al; if (nd) { [['#fff', 5], ['#d2261f', 2.6]].forEach(function (w) { ctx.strokeStyle = w[0]; ctx.lineWidth = w[1]; ctx.beginPath(); ctx.moveTo(p.x - r, p.y - r); ctx.lineTo(p.x + r, p.y + r); ctx.moveTo(p.x + r, p.y - r); ctx.lineTo(p.x - r, p.y + r); ctx.stroke(); }); } else { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#0a8f45'; ctx.lineWidth = 2.2; ctx.stroke(); } ctx.restore(); };
  [m6xDot].forEach(function (f) { f(ctx, P([0, o.a]), sm ? 6.5 : 7.5, '#14171c'); f(ctx, P([0, -o.a]), sm ? 5.5 : 6.5, '#8a5a00'); });
  for (n = 0; n * h2 <= o.a + 1e-9; n++) { mk(n * h2, false, 1); if (n) mk(-n * h2, false, 0.45); } for (n = 0; (n + 0.5) * h2 <= o.a + 1e-9; n++) { mk((n + 0.5) * h2, true, 1); mk(-(n + 0.5) * h2, true, 0.45); }
  /* 寸法：節と節 λ/2、壁と節 λ/4 */
  var dx = g.ox - A - (sm ? 9 : 14), dv = function (a, b, tx) { polyLine(ctx, [{ x: dx, y: g.oy - a * S }, { x: dx, y: g.oy - b * S }], '#14171c', 1.4); [a, b].forEach(function (v) { polyLine(ctx, [{ x: dx - 4, y: g.oy - v * S }, { x: dx + 4, y: g.oy - v * S }], '#14171c', 1.4); }); m2Pill(ctx, tx, dx - (sm ? 17 : 21), g.oy - (a + b) / 2 * S, fz, '#14171c'); };
  dv(0.5 * h2, 1.5 * h2, 'λ/2');
  /* 名前 */
  var l = -(A + (sm ? 26 : 32)); m6xPill(ctx, g, '波源 ' + o.src, g.ox + l - (o.src.length > 3 ? 26 : 4), P([0, o.a]).y - (o.line ? 13 : 0), fz); m6xPill(ctx, g, '仮想波源 ' + o.im, g.ox + l - 20, P([0, -o.a]).y, fz, '#6b5a12'); m6xPill(ctx, g, o.wall, W, yW + 16, fz, o.bd ? '#14171c' : '#5d4425');
  if (o.pt) { m6xDot(ctx, P([o.pt[0], o.a]), 5, '#d1352b'); m6xPill(ctx, g, o.pt[1], P([o.pt[0], 0]).x + 3, P([0, o.a]).y - 16, fz + 1); }
  if (o.n) for (n = 3; n < 8; n++) { D = (n - 0.5) * o.lam; var xx = (4 * o.a * o.a - D * D) / (2 * D); if (n > 3) m6xDot(ctx, P([xx, o.a]), sm ? 3 : 4, '#d2261f'); m2Pill(ctx, sm ? '' + n : 'n=' + n, P([xx, 0]).x + (n > 6 ? 5 : 0), P([0, o.a]).y + 15, sm ? 10 : 11, '#a01a14'); }
  if (o.n) [1, 2].forEach(function (n) { D = (n - 0.5) * o.lam; m6xPill(ctx, g, sm ? '' + n : 'n=' + n, W, g.oy - m6xHyp(g, 0, o.a, D, x0, x1 - 0.5)[90][1] * S, sm ? 10 : 11, '#a01a14'); });
  if (o.cross) { [-1, 1].forEach(function (q) { for (n = 1; n < 4; n++) m6xDot(ctx, P([q * x4X(n), o.a]), 4, '#d2261f'); }); }
  if (o.line) m6xPill(ctx, g, o.line, W, P([0, o.a]).y - 14, fz);
  m6xPill(ctx, g, '○ 腹　× 節', W, H - 38, fz, '#14171c'); m6xPill(ctx, g, sm ? '赤い破線：節線' : '赤い破線：弱めあう線（節線）', W, H - 15, fz, '#a01a14');
}
function m6StCard(o) {
  return '<div class="qcard stcard"><p class="qt"><span class="stk">超重要</span>物理基礎の定在波の考えを応用する</p><p>波源 ' + o.src + ' と仮想波源 ' + o.im + ' を結ぶ線の上では、<b>逆向きに進む 2 つの波</b>が重なる。だから、この線の上には<b>定在波</b>ができる。</p><canvas class="stcv" data-st="' + o.k + '" role="img" aria-label="' + o.src + ' と ' + o.im + ' を結ぶ線の上の定在波と、節から出る弱めあう線"></canvas><ul class="refl"><li>' + o.wall + 'では位相が変わらないので、' + o.wall + 'は<b>腹</b>（自由端）</li><li>腹と腹、節と節の間隔は <b>$\\dfrac{\\lambda}{2}$</b>。となりあう腹と節の間隔は <b>$\\dfrac{\\lambda}{4}$</b></li><li><b>節を通って、弱めあう線（節線）</b>が 1 本ずつ出る。腹を通る線は、強めあう線</li></ul><p class="keybox">弱めあう線の本数は、' + o.src + ' と' + o.wall + 'の間の節の数</p>' + o.note + basicLink('2-1', '②-1') + '</div>';
}
function m6StDraw(R) { R.querySelectorAll('canvas[data-st]').forEach(function (cv) { var W = Math.max(200, Math.floor(cv.clientWidth || cv.parentNode.clientWidth - 32)), H = Math.round(W * M6ST[cv.dataset.st].r); cv.style.height = H + 'px'; m6St(prep(cv, W, H), W, H, cv.dataset.st); }); }
