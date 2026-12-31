/* ===== 79_m6x.js ===== */
/* =========================================================================
   79_m6x.js … 入試問題の 2 節（2026-12-28 千葉さん）　⑥-3 円形波の反射（千葉工大）／⑥-4 水面波の反射と屈折（2016 東京大）
   ・問題文は言いまわしを変えて書き直し、図はすべて自分で描いたもの（元の問題の文と図は、ここにも控えにも置かない）
   ・「問題はこちら」「解答と解き方はこちら」は、ページの中の窓で開く（examOpen）。単振動のページ ④ のしくみと同じ
   ・節の中は、問いごとの場面 s.sc に分かれる。場面ごとの再生の速さは def.rates
   ・波はどれも本当の道のり・時間から計算する（動く波源は、いま着いた波が波源を出た時刻を解く）
   ========================================================================= */
'use strict';

/* ---------- 問題・解答の窓 ---------- */
function examBtns(sid) {
  if (!DEFS[sid] || !DEFS[sid].exam) return '';
  return '<div class="exbtns"><button type="button" class="problink" data-exam="prob" data-sid="' + sid + '">問題はこちら。まず解いてから以下を読もう</button><button type="button" class="problink ans" data-exam="ans" data-sid="' + sid + '">解答と解き方はこちら</button></div>';
}
function examOverlay() {
  var ov = document.getElementById('examov'); if (ov) return ov;
  ov = el('div', 'examov'); ov.id = 'examov'; ov.hidden = true;
  ov.innerHTML = '<div class="exwin" role="dialog" aria-modal="true" aria-labelledby="exttl"><div class="exbar"><span id="exttl"></span><button type="button" class="exclose">× 閉じる</button></div><div class="exbody" tabindex="0"></div></div>';
  document.body.appendChild(ov);
  var close = function () { ov.hidden = true; document.body.classList.remove('exopen'); if (ov._from) ov._from.focus({ preventScroll: true }); };
  ov._close = close; ov.querySelector('.exclose').addEventListener('click', close);
  ov.addEventListener('click', function (e) { if (e.target === ov || (e.target.closest && e.target.closest('a.xlink'))) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) close(); });
  window.addEventListener('resize', function () { if (!ov.hidden) examFigs(ov); });
  return ov;
}
function examFigs(ov) {
  ov.querySelectorAll('canvas[data-fig]').forEach(function (cv) { var W = Math.floor(cv.clientWidth || 300), H = Math.round(W * +cv.dataset.r); cv.style.height = H + 'px'; ov._def.exam.fig(cv.dataset.fig, prep(cv, W, H), W, H); });
}
function examOpen(sid, kind, from) {
  var d = DEFS[sid]; if (!d || !d.exam) return; var ov = examOverlay(), mi = MODES.findIndex(function (m) { return m.id === d.mode; }), no = CIRC[mi] + '-' + d.num, ans = kind === 'ans', body = ov.querySelector('.exbody');
  SIMS.forEach(function (s) { if (s.playing) { s.playing = false; s.syncPlayLabel(); } });
  ov.querySelector('#exttl').innerHTML = no + '　' + d.short + '　<b>' + (ans ? '解答と解き方' : '問題') + '</b>';
  body.innerHTML = mathify('<div class="exhead' + (ans ? ' ans' : '') + '"><h3>' + no + '　' + d.short + (ans ? '　—　解答と解き方' : '') + '</h3><p>出典：' + d.exam.src + '</p></div>' + (ans ? d.exam.ans() : d.exam.prob()));
  ov._def = d; ov._from = from || null; ov.hidden = false; document.body.classList.add('exopen'); body.scrollTop = 0; examFigs(ov);
  ov.querySelector('.exclose').focus({ preventScroll: true });
}
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-exam]'); if (b) examOpen(b.dataset.sid, b.dataset.exam, b); });
function exFig(k, r, cap, w) { return '<div class="exfig"' + (w ? ' style="--fw:' + w + 'px"' : '') + '><canvas data-fig="' + k + '" data-r="' + r + '" role="img" aria-label="' + cap.replace(/<[^>]+>|\$/g, '') + '"></canvas><p class="excap">' + cap + '</p></div>'; }
function exQA(q, a, body) { return '<div class="exqa"><p class="exq">' + q + '</p><div class="exans"><span class="exansl">答</span>' + a + '</div>' + (body || '') + '</div>'; }

/* ---------- 2 つの節で共通の部品 ---------- */
/* 場面の割りつけ：見える範囲 v = [x0, x1, y0, y1]（m、または d）を、幅いっぱいに入れる */
function m6xGeo(W, v) { var S = W / (v[1] - v[0]), h = Math.round(S * (v[3] - v[2])), lo = window.innerHeight < 560, mx = lo ? clamp(window.innerHeight - 140, 200, 340) : 470, cx = 0; if (h > mx) { S *= mx / h; h = mx; cx = (W - S * (v[1] - v[0])) / 2; } return { W: W, h: h, S: S, ox: cx - v[0] * S, oy: v[3] * S }; }
function m6xXY(g) { return function (p) { return { x: g.ox + p[0] * g.S, y: g.oy - p[1] * g.S }; }; }
function m6xLn(ctx, g, a, b, col, w, dash) { var P = m6xXY(g); polyLine(ctx, [P(a), P(b)], 'rgba(255,255,255,.85)', w + 2.6); polyLine(ctx, [P(a), P(b)], col, w, dash); }
/* 図のはしで切れない名前の札 */
function m6xPill(ctx, g, tx, x, y, sz, col) { ctx.save(); ctx.font = '700 ' + sz + 'px ' + FONT; var w = ctx.measureText(tx).width / 2 + 9; ctx.restore(); m2Pill(ctx, tx, clamp(x, w, Math.max(w, g.W - w)), y, sz, col || '#14171c'); }
function m6xDot(ctx, p, r, col) { ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore(); }
/* 横に速さ u で動く波源：いまの波源から見た横の位置 X0、たてのへだたり h の点に、いま着いた波が出てからの時間 */
function m6xTau(X0, h, u, v) { var k = v * v - u * u, b = X0 * u; return (b + Math.sqrt(b * b + k * (X0 * X0 + h * h))) / k; }
/* 波の強めあう線・弱めあう線：波源 (0, yS) と仮想波源（壁 yW について対称）からの経路差 D の線の、壁より上の枝 */
function m6xHyp(g, yW, c, D, x0, x1) { var a = D / 2, b2 = c * c - a * a, o = [], n; if (b2 < 1e-9) return [[0, yW + c], [0, yW + 60]]; for (n = 0; n <= 90; n++) { var x = x0 + (x1 - x0) * n / 90; o.push([x, yW + a * Math.sqrt(1 + x * x / b2)]); } return o; }
function m6xClip(ctx, x, y, w, h, f) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); f(); ctx.restore(); }
function m6xRing(ctx, g, x, y, r, col, w, dash) { if (!(r > 0.02) || r > 40) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.arc(g.ox + x * g.S, g.oy - y * g.S, r * g.S, 0, TAU); ctx.stroke(); ctx.restore(); }
/* グラフのカードの canvas を用意する */
function m6xCv(s, H) { if (!s.gcv.offsetParent) return null; var W = Math.max(230, Math.floor(s.gbox.clientWidth - parseFloat(getComputedStyle(s.gbox).paddingLeft) * 2)), c = prep(s.gcv, W, H); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); return { c: c, W: W, H: H, sm: W < 480 }; }
/* 波源（壁・境界から ys の高さ）を出た射線。q があれば屈折波、なければ反射波（⑥-2 と同じ見せ方）。yB：壁・境界の画面の高さ */
function m6xRays(ctx, g, yB, ys, degs, vi, q) {
  var xc = (g.W / 2 - g.ox) / g.S, G = { W: g.W, h: g.h, S: g.S, cx: g.W / 2, cy: yB }, far = 3 * g.W / g.S, rs = degs.map(function (d) { var i = d * RAD, x = ys * Math.tan(i), sr = q ? Math.sin(i) * q.v2 / q.v1 : 0, e = q ? [sr, -Math.sqrt(1 - sr * sr)] : [Math.sin(i), Math.cos(i)]; if (vi) polyLine(ctx, [m6xXY(G)([-xc, -ys]), m6xXY({ ox: G.cx, oy: G.cy, S: G.S })([x - xc, 0])].slice(1).concat([{ x: G.cx - xc * G.S, y: G.cy + ys * G.S }]), 'rgba(20,23,28,.55)', 1.2, [6, 5]); return { pts: [[-xc, ys], [x - xc, 0], [x - xc + e[0] * far, e[1] * far]] }; });
  rs.forEach(function (o) { m3Ray(ctx, G, o.pts, false); }); m3Heads(ctx, G, m3Legs(rs, 0), [-xc, ys]); if (q) rs.forEach(function (o) { m3Heads(ctx, G, m3Legs([o], 1)); }); else m3Heads(ctx, G, m3Legs(rs, 1), [-xc, -ys]);
}
/* つまんで動かす点（⑥-2 の点 P と同じ見た目） */
function m6xRd(ctx, x, y) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, 6.5, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#d1352b'; ctx.stroke(); ctx.restore(); }
function m6xP(ctx, x, y, name, dx, dy, g) { m6xRd(ctx, x, y); m2Tag(ctx, name, '', x + dx, y + dy, g.W, g.h, 1); }
/* 問いのカードの小さな絵。k：1 つの山・ring／干渉・壁 intw／干渉・境界 intb／屈折 refr／右へ動く波源・壁 movw／上へ動く波源 upb／右へ動く波源・境界 movb */
function m6xIcon(k) {
  var wall = k === 'ring' || k === 'intw' || k === 'movw', arr = function (x1, y1, x2, y2) { var a = Math.atan2(y2 - y1, x2 - x1), p = function (d) { return (x2 - 7 * Math.cos(a + d)).toFixed(1) + ' ' + (y2 - 7 * Math.sin(a + d)).toFixed(1); }; return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + p(0.5) + 'L' + x2 + ' ' + y2 + 'L' + p(-0.5) + '" fill="none" stroke="#d1352b" stroke-width="2.6"/>'; };
  var c = function (y, col, rs, dx) { return rs.map(function (r, i) { return '<circle cx="' + (48 + (dx || 0) * i) + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="2"/>'; }).join(''); }, B = '#1663b5', Y = '#e0a800', top = '', src = 18, more = '';
  if (k === 'ring') { top = c(18, B, [30]); more = '<text x="76" y="30" text-anchor="middle" font-size="20" font-weight="800" fill="#c9670c">？</text>'; } else if (k === 'refr') { top = c(18, B, [8, 16, 24, 32, 40]); more = '<text x="48" y="53" text-anchor="middle" font-size="16" font-weight="800" fill="#14171c">？</text>'; }
  else if (k === 'movw' || k === 'movb') { src = 16; top = c(16, B, [6, 13, 20, 27, 34], -4); more = arr(52, 16, 74, 16); } else if (k === 'upb') { top = [6, 13, 20, 27].map(function (r, i) { return '<circle cx="48" cy="' + (18 + 4 * i) + '" r="' + r + '" fill="none" stroke="' + B + '" stroke-width="2"/>'; }).join(''); more = arr(48, 18, 48, 2); } else top = c(18, B, [8, 16, 24, 32, 40]) + c(54, Y, [24, 32, 40, 48]);
  return '<svg viewBox="0 0 96 56" aria-hidden="true"><defs><clipPath id="m6x_' + k + '"><rect width="96" height="36"/></clipPath></defs><rect width="96" height="56" rx="8" fill="#dcebf8"/><g clip-path="url(#m6x_' + k + ')">' + top + '</g>' + (wall ? '<rect y="38" width="96" height="18" fill="#efe6d8"/><rect y="36" width="96" height="4" fill="#8b6a43"/>' : '<rect y="36" width="96" height="20" fill="#b9cbe0"/><path d="M0 36H96" stroke="#14171c" stroke-width="2"/>') + more + '<circle cx="' + (k === 'movw' || k === 'movb' ? 48 : 48) + '" cy="' + src + '" r="4" fill="#14171c"/></svg>';
}
/* 問いのカード（⑥-2 の「見てほしい組み合わせの例」と同じ形）と、グラフのカード。items：[場面, 絵, 問いの番号, 名前, 最初の波面の表示] */
function m6xBuild(s, items) {
  s.L.closest('.sec').classList.add('m3sec', 'm6x'); var ex = el('div', 'm6ex n' + items.length); ex.setAttribute('role', 'group'); ex.setAttribute('aria-label', '見る問い'); ex.appendChild(el('p', 'm6exh', '見る問いを選ぶ')); s.L.insertBefore(ex, s.L.querySelector('.ctrls'));
  s.items = items; s.cB = items.map(function (it) { var b = el('button', 'm6exb', m6xIcon(it[1]) + '<span><i>' + it[2] + '</i>' + it[3] + '</span>'); b.type = 'button'; b.addEventListener('click', function () { m6xSet(s, it[0]); }); ex.appendChild(b); return b; });
  s.gbox = el('div', 'qcard ppbox'); s.gttl = el('p', 'qt'); s.gcv = el('canvas', 'ppcv'); s.gbox.appendChild(s.gttl); s.gbox.appendChild(s.gcv);
  s.note = slowNote(s, ''); s.note.insertAdjacentElement('afterend', s.gbox);
}
function m6xSet(s, x) { s.sc = x; m6xHide(s); s.show = s.items.filter(function (i) { return i[0] === x; })[0][4]; m6xGo(s); }
/* 「表示」のパネル。組の分け方と名前は ⑥-2 と同じ */
function m6xPanel(s, pt, vi, more, dyn) {
  var d = el('div'), ch = function (k, n) { return m3Chk(d, s, k, n); }; s.wSeg = segBtns(d, '波面・射線の表示', M3SEG4, function () { return s.show; }, function (x) { s.show = x; s.def.sync(s); s.draw(); });
  s.bVi = ch('vi', vi); s.bPp = ch('pp', '経路差'); s.bOv = ch('ov', '波の重なり方'); s.bLs = ch('ls', '強めあう線'); s.bLw = ch('lw', '弱めあう線');
  s.bPh = m6Ph(); m6PhSet(s.bPh, false, 'この問題では、反射で位相は変わらないと決められている。'); viewPanel(s, more.concat([['波面と射線', [s.wSeg]], ['反射波を出す所', [s.bVi]], [pt, [s.bPp, s.bOv]], ['強めあう所・弱めあう所', [s.bLs, s.bLw]], ['境界面での位相変化', [s.bPh]]])); s.dyn = dyn;
}
function m6xSync(s, o) {      /* o：この場面で出すもの */
  var sh = function (b, on) { b.style.display = on ? '' : 'none'; }; s.cB.forEach(function (b, k) { var on = s.items[k][0] === s.sc; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  if (o.mv && (s.show === 'r' || s.show === 'b')) s.show = 'f'; s.wSeg.sync(); setChk(s.bVi, s.vi); setChk(s.bPp, s.pp); setChk(s.bOv, s.ov); setChk(s.bLs, s.ls); setChk(s.bLw, s.lw);
  sh(s.wSeg, o.seg); sh(s.bVi, o.vi); sh(s.bPp, o.pp); sh(s.bOv, o.ov); sh(s.bLs, o.ln); sh(s.bLw, o.ln); s.bPp.textContent = o.pp || '経路差'; [2, 3].forEach(function (k) { var b = s.wSeg.children[k]; b.disabled = !!o.mv; if (o.mv) b.dataset.why = '波源が動くときは、波面だけを見る。'; else delete b.dataset.why; }); vpSync(s);
}
function m6xGo(s) { s.base = s.def.rates[s.sc]; s.setSlow(s.slow); s.resetT(); s.def.sync(s); s.resize(); s.draw(); s.renderRight(); }
/* 図の中の点をつまんで動かす。def.grab(s, p, S) → つまめるか、def.drag(s, p) */
function m6xBind(s) {
  var cv = s.cv, on = false, pos = function (ev) { var r = cv.getBoundingClientRect(), g = s.def.geo(s, s.W); return { x: (ev.clientX - r.left - g.ox) / g.S, y: (g.oy - ev.clientY + r.top) / g.S, S: g.S }; };
  cv.addEventListener('touchstart', function (ev) { if (ev.touches.length === 1 && s.def.grab(s, pos(ev.touches[0]))) ev.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', function (ev) { ev.stopImmediatePropagation(); if (!s.def.grab(s, pos(ev))) return; on = true; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); }, true);
  cv.addEventListener('pointermove', function (ev) { ev.stopImmediatePropagation(); var p = pos(ev); if (!on) { cv.style.cursor = s.def.grab(s, p) ? 'grab' : 'default'; return; } s.def.drag(s, p); s.draw(); s.renderRight(); }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function (ev) { ev.stopImmediatePropagation(); on = false; }, true); });
}
function m6xPoints(a) { return '<div class="qcard m6xpt"><p class="qt">この問題のポイント</p><ol>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>'; }

/* ---------- 考えてみよう（かみくだいた問い）と、スタートを押してから出すもの（2026-12-30 千葉さん） ----------
   def.quiz[場面]＝[{ q：問い, l：補足, o：選択肢（文字の並び、または { fig, n } ＝図 n 枚）, a：正しい番号, h：まちがえたときのヒント（番号ごと）, g：正解のときの一言 }]
   def.rvOn[場面]：スタートを押したら ON にするスイッチ。それまでは答えになる線・点・グラフを出さない（s.rv） */
var KANA = ['ア', 'イ', 'ウ', 'エ'];
function m6xHide(s) { s.rv = false; s.vi = s.pp = s.lw = s.ls = s.ov = s.ray = false; }
function m6xReveal(s) { if (s.rv || !(s.t > 0)) return; s.rv = true; s.def.rvOn[s.sc].forEach(function (k) { s[k] = true; }); s.def.sync(s); s.renderRight(); }
/* スタートの前のグラフの所：高さだけ同じにして、答えは出さない */
function m6xWait(s, H) { var q = H && m6xCv(s, H); if (!q) return; q.c.fillStyle = '#f7f5f0'; q.c.fillRect(0, 0, q.W, H); label(q.c, 'スタートを押すと、グラフが出る', q.W / 2, H / 2, { size: 13, color: '#69717d' }); }
/* 答えた印：正解は大きな赤い 〇、ちがうときは青い × が問いの上に出て、1.5 秒で消える。小さい印と文は残る（2026-12-31 千葉さん） */
var M6XMK = ['<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38"/></svg>', '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 22L78 78M78 22L22 78"/></svg>'];
function m6xMark(s, i, ok) {
  var bx = s.R.querySelectorAll('.m6xqi')[i]; if (!bx) return; var f = el('div', 'm6xfx ' + (ok ? 'ok' : 'ng'), M6XMK[ok ? 0 : 1]); f.setAttribute('aria-hidden', 'true'); bx.appendChild(f); bx.querySelector('.m6xcm').setAttribute('role', 'status'); setTimeout(function () { f.remove(); }, 1500);
}
function m6xRight(s, R, now, body) {      /* now：いまの点の値（スタートのあとに出す）、body：考え方と答え（たたんでおく） */
  var L = s.def.quiz[s.sc], qa = s.qa, id = function (i) { return s.sc + i; };
  R.innerHTML = mathify('<div class="qcard m6xq"><p class="qt">考えてみよう</p>' + L.map(function (q, i) {
    var c = qa[id(i)], fig = q.o.fig, n = fig ? q.o.n : q.o.length, h = '', k, cl;
    for (k = 0; k < n; k++) { cl = c === k ? (k === q.a ? 'ok' : 'ng') : ''; h += '<button type="button" data-q="' + i + '" data-k="' + k + '" class="' + cl + '" aria-pressed="' + (c === k) + '">' + (fig ? '<canvas></canvas><span>（' + KANA[k] + '）</span>' : q.o[k]) + '</button>'; }
    return '<div class="m6xqi' + (c == null ? '' : c === q.a ? ' good' : ' bad') + '"><p class="m6xqq"><i>' + q.n + '</i>' + q.q + '</p>' + (q.l ? '<p class="m6xql">' + q.l + '</p>' : '') + '<div class="' + (fig ? 'm6xch n' + n : 'm6xop') + '" role="group" aria-label="' + q.n + ' の選択肢">' + h + '</div><p class="m6xcm">' + (c == null ? (fig ? '図を押して答えよう。' : 'どれかを押して答えよう。') : c === q.a ? '<b class="mk">' + M6XMK[0] + '正解！</b><span>' + q.g + '</span>' : '<b class="mk">' + M6XMK[1] + 'ちがう</b><span>' + (q.h[c] || q.h[0]) + '</span>') + '</p></div>';
  }).join('') + '</div>' + (now ? '<div class="qcard">' + (s.rv ? now : '<p class="m6xwait">スタートを押すと、いまの点の道のりの差がここに出る。</p>') + '</div>' : '') + '<details class="m6xans"' + (s.dt[s.sc] ? ' open' : '') + '><summary>考え方と答え<span>（押すと開く）</span></summary>' + body + '</details>');
  R.querySelectorAll('.m6xch button,.m6xop button').forEach(function (b) {
    var q = L[+b.dataset.q], k = +b.dataset.k, cv = b.querySelector('canvas');
    if (cv) { var W = Math.max(76, Math.floor(b.clientWidth - 12)), H = Math.round(W * 0.94); cv.style.width = W + 'px'; cv.style.height = H + 'px'; q.o.fig(prep(cv, W, H), W, H, k); }
    b.addEventListener('click', function () { qa[id(+b.dataset.q)] = k; s.renderRight(); m6xMark(s, +b.dataset.q, k === q.a); });
  });
  var d = R.querySelector('.m6xans'); m6StDraw(d); d.addEventListener('toggle', function () { s.dt[s.sc] = d.open; if (d.open) m6StDraw(d); });
}

/* =====================================================================
   ⑥-3 円形波の反射　長さ〔m〕。O (0, 0)、壁 y = −3、仮想波源 O′ (0, −6)、P (8, 0)、L は x 軸の正の側
   ===================================================================== */
var X3 = { a: 3, f: 5, xP: 8, v: 4, lam: 0.8, vs: 1 };
function x3D(x, y) { return Math.hypot(x, y + 2 * X3.a) - Math.hypot(x, y); }                          /* 経路差 O′Q − OQ */
function x3L(n) { var D = (n - 0.5) * X3.lam; return (4 * X3.a * X3.a - D * D) / (2 * D); }             /* L の上で、経路差が (2n − 1)λ/2 の点の x */
/* 動く波源（t = 0 に O から P へ動き始める。それより前は O で波を出しつづけている）：点 (x, h だけ離れた高さ) に時刻 t に着いた波が出た時刻 */
function x3Te(x, h, t) { var r = Math.hypot(x, h), te; if (t <= r / X3.v) return t - r / X3.v; te = t - m6xTau(x - X3.vs * t, h, X3.vs, X3.v); return te; }
/* P に届く波の振動数。im：反射波 */
function x3F(im, t) { var h = im ? 2 * X3.a : 0, te = x3Te(X3.xP, h, t); if (te < 0) return X3.f; var dx = X3.xP - X3.vs * te, c = im ? dx / Math.hypot(dx, h) : 1; return X3.f * X3.v / (X3.v - X3.vs * c); }
var X3V = { a: [-13, 13, -6.9, 10.5], b: [-1.7, 15.7, -6.75, 2.5], c: [-1.7, 15.7, -6.75, 2.5] };
/* (1) の 4 つの図。O を中心とする円と、もう 1 つの円（O′ 中心など）。壁より上（水面）が実線 */
function x3Choice(ctx, W, H, k, bw) {
  var S = Math.min(W / 24, H / 31), g = { W: W, h: H, S: S, ox: W / 2, oy: 11 * S + 6 }, w = g.oy + 3 * S, C = [[0, 0, 10]], a = '#1663b5', b = '#c9670c', q = 73 / 16;      /* q：壁の上に中心があり、P と、O の真下の壁の点を通る円の半径 */
  if (k === 0) C.push([0, 0, 8]); if (k === 1) C.push([-q, -3, q], [q, -3, q]); if (k === 2) C.push([q, -3, q]); if (k === 3) C.push([0, -6, 10]);
  ctx.fillStyle = '#e9f2fa'; ctx.fillRect(0, 0, W, w); ctx.fillStyle = '#efe6d8'; ctx.fillRect(0, w, W, H - w); ctx.fillStyle = '#8b6a43'; ctx.fillRect(0, w, W, 4);
  C.forEach(function (c, i) { m6xClip(ctx, 0, 0, W, w, function () { m6xRing(ctx, g, c[0], c[1], c[2], i ? b : a, 2.4); }); m6xClip(ctx, 0, w + 4, W, H - w, function () { m6xRing(ctx, g, c[0], c[1], c[2], 'rgba(20,23,28,.5)', 1.3, [4, 3]); }); });
  m6xDot(ctx, { x: g.ox, y: g.oy }, 3.4, '#14171c'); label(ctx, 'O', g.ox - 11, g.oy, { size: 12, bold: true }); m6xDot(ctx, { x: g.ox + 8 * S, y: g.oy }, 3.2, '#d1352b'); label(ctx, 'P', g.ox + 8 * S - 1, g.oy - 11, { size: 12, bold: true });
}
/* 入試の図：器壁・O・P・L・Q */
function x3Setup(ctx, W, H, img) {
  var g = m6xGeo(W, [-3, 11.5, img ? -7.2 : -4.2, 2.6]); g.S = W / 14.5; g.ox = 3 * g.S; g.oy = 2.6 * g.S; var X = function (x) { return g.ox + x * g.S; }, Y = function (y) { return g.oy - y * g.S; }, sm = W < 420;
  ctx.fillStyle = '#e9f2fa'; ctx.fillRect(0, 0, W, Y(-3)); ctx.fillStyle = '#efe6d8'; ctx.fillRect(0, Y(-3), W, H - Y(-3)); ctx.fillStyle = '#8b6a43'; ctx.fillRect(0, Y(-3), W, 5);
  [0.8, 1.6].forEach(function (r) { m6xRing(ctx, g, 0, 0, r, '#1663b5', 1.6); }); polyLine(ctx, [{ x: X(0), y: Y(0) }, { x: W, y: Y(0) }], '#14171c', 1.6, [7, 5]);
  dimV(ctx, X(-2.1), Y(0), Y(-3) - 1, '#5d6875', '', 1); label(ctx, '3.0 m', X(-2.1) + 5, Y(-2.1), { size: sm ? 10 : 12, align: 'left' }); polyLine(ctx, [{ x: X(-2.4), y: Y(0) }, { x: X(0), y: Y(0) }], '#5d6875', 1, [3, 3]);
  dimH(ctx, X(0), X(8), Y(1.9), '#5d6875', '', { y2: Y(0) }); label(ctx, '8.0 m', X(5.6), Y(1.9), { size: sm ? 10 : 12 }); dimH(ctx, X(0), X(4), Y(1.0), '#5d6875', '', { y2: Y(0) }); sym(ctx, 'x', X(2.6), Y(1.0), { size: 15 });
  [[0, 'O', '#14171c'], [4, 'Q', '#7a4fb8'], [8, 'P', '#d1352b']].forEach(function (p) { m6xDot(ctx, { x: X(p[0]), y: Y(0) }, 4.4, p[2]); label(ctx, p[1], X(p[0]) + (p[0] ? 0 : img ? -13 : 9), Y(0) + 14, { size: 13, bold: true }); });
  label(ctx, 'L', X(10.6), Y(0) - 13, { size: 14, bold: true }); label(ctx, '器壁', X(9.6), Y(-3) + 17, { size: 12, bold: true, color: '#5d4425' });
  if (img) {
    var ln = function (a, b, c, w, d) { m6xLn(ctx, g, a, b, c, w, d); }; ln([0, 0], [2, -3], M6C.l2, 2.4); ln([2, -3], [4, 0], M6C.l2, 2.4); ln([0, -6], [2, -3], M6C.l2, 2, [6, 5]); ln([0, 0], [4, 0], M6C.l1, 2.6); ln([0, -0.5], [0, -6], '#5d6875', 1.2, [4, 4]);
    m6xDot(ctx, { x: X(0), y: Y(-6) }, 4.4, '#8a5a00'); label(ctx, 'O′（仮想波源）', X(0) + 9, Y(-6) + 13, { size: 12, bold: true, align: 'left' }); label(ctx, '6.0 m', X(0) - 5, Y(-4.7), { size: sm ? 10 : 12, align: 'right' }); m6xDot(ctx, { x: X(0), y: Y(0) }, 4.4, '#14171c'); m6xDot(ctx, { x: X(4), y: Y(0) }, 4.4, '#7a4fb8');
  }
}
var X3Q = ['ア', 'イ', 'ウ', 'エ'];
var X3QZ = {
  a: [{ n: '(1)', q: '入射波と反射波を表す、正しい図はどれ？', l: 'O から出た 1 つの山が壁ではね返り、P に着いた瞬間の、波の形を選ぼう。青が入射波、オレンジが反射波。', o: { fig: x3Choice, n: 4 }, a: 3, g: 'スタートを押して、t = 2.5 s の形と比べよう。', h: ['これでは、壁に当たっていない波がもう 1 つ出たことになる。はね返った波は、どこから広がってきたように見える？', 'オレンジの波が、壁の上から広がっている。波は、壁のどこか 1 点ではなく、壁の全体ではね返る。', 'オレンジの波が、壁の上の 1 点から広がっている。波は、壁の全体ではね返る。'] }],
  b: [{ n: '(2)', q: '2 つの波が弱めあって、水面が動かないのは、どんな点？', l: 'O からまっすぐ来る波と、壁ではね返って来る波が重なる。2 つの波が進んできた道のりの差に注目しよう。', o: ['差が 0 の点', '差が波長の整数倍の点', '差が半波長の奇数倍の点'], a: 2, g: '山と谷が、いつも重なる。', h: ['差が 0 なら、山と山が重なる。', '差がちょうど波長の整数倍なら、山と山が重なる。'] },
    { n: '(3)', q: '水面が動かない点を結ぶと線になる。P を通るのは、壁に近いほうから何本目の線？', l: 'L の上で、P より遠くに、水面が動かない点は 2 個だけある。壁に近い線ほど、L と交わる点は O から遠い。', o: ['2 本目', '3 本目', '4 本目'], a: 1, g: 'P より遠くで L と交わる線が 2 本あり、その次が P。', h: ['P より遠くに 2 個あるので、P は何番目になる？'] },
    { n: '(5)', q: 'L の上で、O と P の間に、水面が動かない点は何個ある？', l: '', o: ['3 個', '4 個', '5 個'], a: 1, g: 'スタートを押して、赤い点を数えよう。', h: ['スタートを押して、O と P の間の赤い点を数えよう（P は数えない）。'] }],
  c: [{ n: '(8)', q: '波源が P に近づくとき、まっすぐ P に届く波の振動数はどうなる？', l: '波源が止まっているときの 5.0 Hz と比べよう。', o: ['大きくなる', '変わらない', '小さくなる'], a: 0, g: '波源の前では、波面の間隔がつまる。', h: ['', '波源の前と後ろで、波面の間隔を比べてみよう。', '波源の前と後ろで、波面の間隔を比べてみよう。'] },
    { n: '(10)', q: '壁ではね返って P に届く波の振動数は、波源が P の近くまで来ると、動き始めと比べてどうなる？', l: '', o: ['大きくなる', '変わらない', '小さくなる'], a: 2, g: '下のグラフの赤い線で確かめよう。', h: ['スタートを押して、下のグラフの赤い線（反射波）を見よう。'] }]
};
DEFS.m6s3 = {
  id: 'm6s3', mode: 'mode6', num: 3, wideHead: true,
  title: '円形波の反射（千葉工大）', short: '円形波の反射（千葉工大）',
  desc: '壁の近くの波源から出た円形波が、壁で反射する。<span class="todo">下の 3 つの問いを順に選び、「考えてみよう」に答えてから、スタートを押して確かめよう。(2)〜(6) では、点 Q も動かしてみよう。</span>',
  noReal: true, strobe: false, baseRate: 0.4, rates: { a: 0.4, b: 0.2, c: 0.3 }, vars: [],
  init: function (s) { s.sc = 'a'; s.show = 'f'; m6xHide(s); s.on = 'L'; s.Q = [X3.xP, 0]; s.qa = {}; s.dt = {}; },
  onDefaults: function (s) { s.qa = {}; s.dt = {}; m6xSet(s, 'a'); },
  rvOn: { a: ['vi', 'pp'], b: ['pp', 'lw', 'vi'], c: ['vi'] }, quiz: X3QZ,
  tEnd: function (s) { return s.sc === 'a' ? 2.5 : s.sc === 'b' ? 4.5 : 8; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  geo: function (s, W) { return m6xGeo(W, X3V[s.sc]); },
  height: function (s, W) { return this.geo(s, W).h; },
  afterBuild: function (s) {
    m6xBuild(s, [['a', 'ring', '(1)', '反射した<br>波の形', 'f'], ['b', 'intw', '(2)〜(6)', '直接の波と<br>反射波の干渉', 'n'], ['c', 'movw', '(7)〜(10)', '波源が<br>動くとき', 'f']]);
    s.oSeg = segBtns(el('div'), '点 Q を動かす線', [['L', 'L の上'], ['N', '壁に垂直な線の上']], function () { return s.on; }, function (x) { s.on = x; s.Q = x === 'L' ? [X3.xP, 0] : [0, -0.2]; s.def.sync(s); s.draw(); s.renderRight(); });
    m6xPanel(s, '点 Q', '仮想波源 O′', [['点 Q を動かす線', [s.oSeg]]]); m6xBind(s); s.def.sync(s);
  },
  sync: function (s) {
    if (!s.bLw) return; var c = s.sc, b = c === 'b', L = s.on === 'L'; s.oSeg.style.display = b ? '' : 'none'; s.oSeg.sync(); m6xSync(s, { seg: c !== 'a', mv: c === 'c', vi: true, pp: c === 'a' ? '反射波の道のり' : b ? '経路差' : '', ov: b && L, ln: b }); s.vpg[3].querySelector('.vpl').textContent = c === 'a' ? '波の道' : '点 Q'; s.gbox.style.display = c === 'a' ? 'none' : '';
    s.gttl.textContent = b ? (L ? 'L の上の点 Q での経路差' : '壁に垂直な線の上の点 Q での経路差') : 'P に届く波の振動数'; s.gcv.setAttribute('aria-label', s.gttl.textContent + 'のグラフ');
    slowSet(s.note, (c === 'a' ? '※ 1 つの山だけを、実際の 0.4 倍の速さで描いている。' : b ? '※ 実際の 1/5 の速さで描いている。' : '※ 実際の 0.3 倍の速さで描いている。t = 0 までは、波源は O に止まって波を出しつづけていた。') + '白い線は直接の波の山、黄色い線は反射波の山の波面。破線は、その円を壁の向こうへのばした線。');
  },
  grab: function (s, p) { return s.sc === 'b' && Math.hypot(p.x - s.Q[0], p.y - s.Q[1]) * p.S < 26; },
  drag: function (s, p) {
    var n, x;
    if (s.on === 'L') { x = clamp(p.x, 0.15, 15.4); for (n = 2; n < 8; n++) if (Math.abs(x - x3L(n)) < 0.14) x = x3L(n); s.Q = [x, 0]; }
    else { x = clamp(p.y, -2.99, 2.3); if (x < 0.06) { n = Math.round((6 + 2 * x) / X3.lam * 2) / 2; var y = (n * X3.lam - 6) / 2; if (Math.abs(x - y) < 0.05 && y > -3 && y < -0.01) x = y; } if (Math.abs(x) < 0.1) x = x < 0 ? -0.1 : 0.1; s.Q = [0, x]; }
  },
  draw: function (s, ctx, W) { m6xReveal(s); var g = this.geo(s, W); ctx.clearRect(0, 0, W, g.h); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip(); x3Draw(s, ctx, g); ctx.restore(); if (!s.rv) { m6xWait(s, s.sc === 'a' ? 0 : s.sc === 'b' ? 236 : 214); return; } if (s.sc === 'b') x3GraphD(s); else if (s.sc === 'c') x3GraphF(s); },
  right: function (s, R) { x3Right(s, R); },
  exam: { src: '千葉工大（文章を書き直し、図は作り直しています）', prob: function () { return x3Prob(); }, ans: function () { return x3Ans(); }, fig: function (k, ctx, W, H) { if (k === 'set') x3Setup(ctx, W, H); else if (k === 'img') x3Setup(ctx, W, H, true); else if (k === 'dop') x3Dop(ctx, W, H); else if (k === 'st') m6St(ctx, W, H, 'x3'); else if (k === 'ref') x3Ref(ctx, W, H); else x3Choice(ctx, W, H, +k); } }
};
function x3Draw(s, ctx, g) {
  var c = s.sc, t = s.t, P = m6xXY(g), yW = P([0, -X3.a]).y, sm = g.W < 480, fz = sm ? 10.5 : 12.5, x0 = -g.ox / g.S, x1 = (g.W - g.ox) / g.S, k = TAU * X3.f, xs = c === 'c' ? X3.vs * t : 0, ln = function (a, b, col, w, d) { m6xLn(ctx, g, a, b, col, w, d); }, up = function (f) { m6xClip(ctx, 0, 0, g.W, yW, f); }, dn = function (f) { m6xClip(ctx, 0, yW + 6, g.W, g.h, f); }, fr = s.show === 'f' || s.show === 'b', ry = c === 'b' && (s.show === 'r' || s.show === 'b');
  var U = function (T) { return T > 0 ? Math.sin(k * T) : 0; }, F = c === 'b' ? function (x, y, im) { return U(t - Math.hypot(x, im ? y + 6 : y) / X3.v); } : function (x, y, im) { return Math.cos(k * x3Te(x, im ? y + 6 : y, t)); };
  if (c === 'a') { ctx.fillStyle = '#6fa3d3'; ctx.fillRect(0, 0, g.W, g.h); }
  else waterField(ctx, 0, 0, g.W, s.vi ? g.h : yW, function (px, py) { var x = (px - g.ox) / g.S, y = (g.oy - py) / g.S; return (py > yW ? 0 : F(x, y)) + F(x, y, 1); }, { step: 3, amp: 2 });
  ctx.fillStyle = s.vi ? 'rgba(239,230,216,.6)' : '#efe6d8'; ctx.fillRect(0, yW, g.W, g.h - yW); ctx.fillStyle = '#8b6a43'; ctx.fillRect(0, yW, g.W, 6);
  /* 波面：白＝直接の波の山、黄色＝反射波の山、破線＝仮想波源から出たと考えた波の山（⑥-2 と同じ） */
  if (c === 'a') { var r = X3.v * t; up(function () { m6xRing(ctx, g, 0, 0, r, M3C.front, 3.4); m6xRing(ctx, g, 0, -6, r, M3C.front2, 3.4); }); if (s.vi) dn(function () { m6xRing(ctx, g, 0, -6, r, M3C.virt, 1.8, [6, 5]); }); }
  else if (fr) { var L = function (y, col, w, d) { for (var i = c === 'b' ? 0 : -20; ; i++) { var te = (i + (c === 'b' ? 0.25 : 0)) / X3.f; if (te > t + 1e-9) break; m6xRing(ctx, g, te > 0 && c === 'c' ? X3.vs * te : 0, y, (t - te) * X3.v, col, w, d); } }; up(function () { L(0, M3C.front, 2.2); L(-6, M3C.front2, 2.2); }); if (s.vi) dn(function () { L(-6, M3C.virt, 1.8, [6, 5]); }); }
  if (c === 'b') [['ls', 0, '#0a8f45', null, 3], ['lw', 0.5, '#d2261f', [8, 6], 2.6]].forEach(function (q) { if (!s[q[0]]) return; up(function () { for (var m = 0; m < 8; m++) { var D = (m + q[1]) * X3.lam, a = D > 5.99 ? [[0, 0], [0, 9]] : m6xHyp(g, -3, 3, D, x0, x1); a = a.map(P); polyLine(ctx, a, 'rgba(255,255,255,.75)', q[4] + 2.4); polyLine(ctx, a, q[2], q[4], q[3]); } }); });
  if (ry) m6xRays(ctx, g, yW, 3, [-60, -30, 0, 20, 35, 48, 58, 66], s.vi, null);
  /* L の線 */
  polyLine(ctx, [P([0, 0]), { x: g.W, y: g.oy }], '#14171c', 1.6, [7, 5]); if (c === 'b' && s.on === 'N') polyLine(ctx, [P([0, 2.5]), P([0, -3])], '#14171c', 1.6, [7, 5]); m6xPill(ctx, g, 'L', g.W - 14, g.oy - 14, fz + 1);
  if (s.vi && c !== 'b') dotted(ctx, P([xs, 0]).x, g.oy + 12, P([xs, 0]).x, P([0, -6]).y - 12, 'rgba(20,23,28,.7)', [4, 4]);
  if (c === 'a') {
    if (s.pp) { var l = Math.min(X3.v * t, 10), f = [4, -3], e = l <= 5 ? [l * 0.8, -l * 0.6] : [4 + (l - 5) * 0.8, -3 + (l - 5) * 0.6]; if (l > 0.1) { ln([0, 0], l > 5 ? f : e, M6C.l2, 3); if (l > 5) ln(f, e, M6C.l2, 3); if (s.vi) ln([0, -6], l > 5 ? f : [e[0], -6 - e[1]], M6C.l2, 2.6, [8, 5]); } }
    if (t > 2.499) { bubble(ctx, '反射波の山が P に着いた！', P([8, 0]).x, P([8, 0]).y - 8, { size: sm ? 12 : 15, bg: '#fff5d6' }); m6xPill(ctx, g, 'O 中心の円', P([0, 10]).x, P([0, 10]).y + 18, fz, '#1663b5'); m6xPill(ctx, g, sm ? 'O′ 中心の円' : 'O′ 中心の円（反射波）', P([sm ? -4.6 : 0, 4]).x, P([0, sm ? 1.3 : 4]).y + (sm ? 0 : 18), fz, '#8a5a00'); }
  }
  if (c === 'b') {
    var n, Q = s.Q, dot = s.rv || s.lw; if (!dot) { } else if (s.on === 'L') for (n = 2; n < 8; n++) m6xDot(ctx, P([x3L(n), 0]), sm ? 4 : 5, '#d2261f'); else for (n = 0; n < 8; n++) { m6xDot(ctx, P([0, (n * X3.lam - 6) / 2]), sm ? 3.2 : 4.6, '#0a8f45'); if (n < 7) m6xDot(ctx, P([0, ((n + 0.5) * X3.lam - 6) / 2]), sm ? 2.6 : 3.8, '#d2261f'); }
    if (s.pp) {
      if (s.on === 'L') { var h = [Q[0] / 2, -3]; ln([0, 0], Q, M6C.l1, 3); ln([0, 0], h, M6C.l2, 3); ln(h, Q, M6C.l2, 3); if (s.vi) ln([0, -6], h, M6C.l2, 2.6, [8, 5]); }
      else { var o = 5 / g.S; ln([-o, 0], [-o, Q[1]], M6C.l1, 3); ln([o, 0], [o, -3], M6C.l2, 3); ln([o * 2.6, -3], [o * 2.6, Q[1]], M6C.l2, 3); if (s.vi) ln([o * 2.6, -6], [o * 2.6, -3], M6C.l2, 2.6, [8, 5]); }
    }
    if (s.ov && s.on === 'L') { var gg = { W: g.W, h: g.h, S: g.S, cx: g.ox, cy: yW }, fake = { t: t, P: [Q[0], 3] }; m6Over(fake, ctx, gg, { v1: X3.v, f: X3.f, R: 1 }, [[[0, 3], [Q[0], 3]]], s.vi ? [[[0, -3], [Q[0], 3]]] : [[[0, 3], [Q[0] / 2, 0]], [[Q[0] / 2, 0], [Q[0], 3]]]); s._ov = fake._ov; m2Tag(ctx, 'Q', '', P(Q).x + (P(Q).x > g.W - 52 ? -34 : 34), P(Q).y + 16, g.W, g.h, 1); }
    else m6xP(ctx, P(Q).x, P(Q).y, 'Q', s.on === 'L' ? 15 : 22, s.on === 'L' ? 18 : 6, g);
    if (dot && s.on === 'L' && !s.ov) for (n = 2; n < 8; n++) m6xPill(ctx, g, sm ? '' + n : 'n = ' + n, P([x3L(n), 0]).x, g.oy - (sm ? 14 : 18), sm ? 9.5 : 11.5, '#a01a14');
  }
  if (c === 'c') { var p = P([xs, 0]); m2Go4(ctx, p.x + 8, p.y - 0.72 * g.S, p.x + 8 + 1.1 * g.S, p.y - 0.72 * g.S, '#d1352b', 4); m6xPill(ctx, g, sm ? '1.0 m/s' : '波源の速さ 1.0 m/s', p.x + (sm ? 10 : 30), p.y - 1.35 * g.S, fz, '#b3271e'); }
  /* 点の名前。波源と仮想波源は、振動のようすが見える丸（⑥-2 と同じ） */
  var u = c === 'a' ? 0 : c === 'b' ? U(t) : Math.cos(k * t), O = P([xs, 0]), i = P([xs, -6]), far = O.x > 90, mv = c === 'c';
  if (s.vi) { srcTop(ctx, i.x, i.y, u, sm ? 0.55 : 0.7); m6xPill(ctx, g, '仮想波源 O′', i.x + (c === 'a' ? -(sm ? 48 : 60) : sm ? 48 : 62), i.y, fz, '#6b5a12'); }
  srcTop(ctx, O.x, O.y, u, sm ? 0.65 : 0.9); m6xPill(ctx, g, mv && t > 0.05 ? '波源' : sm || !far && c === 'b' ? 'O' : '波源 O', O.x - (mv && t > 0.05 ? (xs > 5.5 ? (sm ? 14 : 24) : 0) : c === 'a' ? (sm ? 17 : 42) : sm ? 14 : far ? 42 : 20), O.y + (mv && t > 0.05 ? 20 : c === 'a' ? 0 : 14), fz + (sm ? 1 : 0));
  if (!(c === 'b' && s.on === 'L' && Math.abs(s.Q[0] - 8) < 0.01)) m6xDot(ctx, P([8, 0]), sm ? 4.5 : 5.5, c === 'b' && s.on === 'L' ? '#d2261f' : '#14171c'); if (!(c === 'a' && t > 2.499)) m6xPill(ctx, g, mv ? 'P（観測者）' : 'P', P([8, 0]).x + (mv ? (sm ? 32 : 44) : 0), P([8, 0]).y + (mv ? 18 : c === 'b' && s.on === 'L' ? (s.ov ? (Math.abs(s.Q[0] - 8) < 2.5 ? (sm ? 22 : -58) : -17) : sm ? -31 : -37) : -17), fz + 1, '#14171c'); else m6xPill(ctx, g, 'P', P([8, 0]).x + 4, P([8, 0]).y + 15, fz + 1);
  m2Pill(ctx, '器壁', g.W - 26, yW + 18, fz, '#5d4425');
  if (s.rv && c === 'b' && s.on === 'N' && !sm) m6xPill(ctx, g, 'この側では、経路差はいつも 6.0 m ＝ 7.5λ（弱めあう）', P([0, 0]).x + 220, 14, 11.5, '#a01a14');
  if (mv && s.rv) { var fd = x3F(false, t), f2 = x3F(true, t); m6xPill(ctx, g, 'P に届く　直接の波 ' + fmt(fd, 1) + ' Hz　反射波 ' + fmt(f2, 1) + ' Hz', sm ? 0 : g.W - 10, yW + (sm ? 18 : -16), fz + (sm ? 0 : 1), '#0a6b3c'); }
  if (!t && !s.playing) m2Pill(ctx, c === 'a' ? '▶ スタートで、1 つの山が広がる' : c === 'b' ? '▶ スタートで、波源から波が出る' : '▶ スタートで、波源が動く', g.W / 2 + (c === 'b' && s.on === 'N' ? 0 : 0), c === 'b' && s.on === 'N' && !sm ? 40 : 16, sm ? 11 : 13, '#a8560a');
}
/* 経路差のグラフ */
function x3GraphD(s) {
  var q = m6xCv(s, 236); if (!q) return; var c = q.c, L = s.on === 'L', x0 = 46, x1 = q.W - 20, y0 = 206, y1 = 24, xm = L ? 15.4 : 3, X = function (x) { return x0 + x / xm * (x1 - x0 - 14); }, Y = function (D) { return y0 - D / 6.4 * (y0 - y1); }, n, x;
  for (n = L ? 1 : 0; n < 9 && (L || n < 8); n++) { var D = (L ? n - 0.5 : n) * X3.lam; polyLine(c, [{ x: x0, y: Y(D) }, { x: x1, y: Y(D) }], L ? 'rgba(210,38,31,.28)' : 'rgba(10,143,69,.3)', 1.2, [5, 4]); label(c, L ? 'n = ' + n : (n ? (n > 1 ? n : '') + 'λ' : ''), x0 - 5, Y(D), { size: 10, align: 'right', color: L ? '#a01a14' : '#0a6b3c' }); }
  axisArrow(c, x0, y0, x1 + 8, y0, '#14171c'); axisArrow(c, x0, y0 + 4, x0, y1 - 12, '#14171c'); label(c, L ? 'x〔m〕' : 'O から壁へ向かう距離〔m〕', x1 + 8, y0 + 18, { size: 11, align: 'right' }); label(c, '経路差〔m〕', x0 + 8, 12, { size: 11, align: 'left' });
  for (x = 0; x <= xm; x += L ? 2 : 0.5) { polyLine(c, [{ x: X(x), y: y0 - 3 }, { x: X(x), y: y0 + 3 }], '#14171c', 1.2); if (x < xm - (L ? 3.5 : 1.7) || q.W > 560 && x < xm - (L ? 2 : 0.9)) label(c, L ? '' + x : fmt(x, 1), X(x), y0 + 14, { size: 10 }); }
  plotD(c, function (u) { x = (u - x0) / (x1 - x0 - 14) * xm; return Y(L ? x3D(x, 0) : 6 - 2 * x); }, X(0), X(xm), '#14171c', 2.4);
  if (L) for (n = 2; n < 8; n++) m6xDot(c, { x: X(x3L(n)), y: Y((n - 0.5) * X3.lam) }, 4.6, '#d2261f'); else for (n = 0; n < 8; n++) m6xDot(c, { x: X((6 - n * X3.lam) / 2), y: Y(n * X3.lam) }, 4.6, '#0a8f45');
  if (L) label(c, 'P', X(8), Y(2) - 13, { size: 12, bold: true, color: '#a01a14' }); var z = L ? s.Q[0] : -s.Q[1]; if (z >= 0) { polyLine(c, [{ x: X(z), y: y0 }, { x: X(z), y: Y(L ? x3D(z, 0) : 6 - 2 * z) }], '#d1352b', 1.4, [4, 3]); m6xRd(c, X(z), Y(L ? x3D(z, 0) : 6 - 2 * z)); }
  if (L) label(c, q.sm ? 'n = 1 は x = 44.8 m' : 'n = 1 の点は、ずっと遠くの x = 44.8 m', x1, 34, { size: 11, align: 'right', color: '#a01a14' });
}
/* P に届く波の振動数のグラフ */
function x3GraphF(s) {
  var q = m6xCv(s, 214); if (!q) return; var c = q.c, x0 = 44, x1 = q.W - 20, y0 = 182, y1 = 26, X = function (t) { return x0 + t / 8 * (x1 - x0 - 16); }, Y = function (f) { return y0 - (f - 4) / 3.2 * (y0 - y1); }, inv = function (u) { return clamp((u - x0) / (x1 - x0 - 16) * 8, 0, 8); }, k;
  [4, 5, 6, 7].forEach(function (f) { polyLine(c, [{ x: x0, y: Y(f) }, { x: x1, y: Y(f) }], '#e6e9ee', 1); label(c, fmt(f, 1), x0 - 6, Y(f), { size: 10, align: 'right' }); }); axisArrow(c, x0, y0, x1 + 8, y0, '#14171c'); axisArrow(c, x0, y0 + 4, x0, y1 - 14, '#14171c'); label(c, q.W < 330 ? 'Hz' : '振動数〔Hz〕', x0 + (q.W < 330 ? -9 : 8), 12, { size: 11, align: 'left' }); label(c, 't〔s〕', x1 + 6, y0 + 18, { size: 11, align: 'right' });
  for (k = 0; k <= 7; k++) label(c, '' + k, X(k), y0 + 13, { size: 10 }); polyLine(c, [{ x: x0 - 5, y: y0 - 7 }, { x: x0 + 5, y: y0 - 11 }], '#fff', 4); polyLine(c, [{ x: x0 - 5, y: y0 - 5 }, { x: x0 + 5, y: y0 - 9 }], '#14171c', 1); polyLine(c, [{ x: x0 - 5, y: y0 - 9 }, { x: x0 + 5, y: y0 - 13 }], '#14171c', 1);
  [[false, M6C.l1], [true, M6C.l2]].forEach(function (o) { plotD(c, function (u) { return Y(x3F(o[0], inv(u))); }, X(0), X(8), o[0] ? 'rgba(192,57,43,.22)' : 'rgba(22,99,181,.22)', 2); plotD(c, function (u) { return Y(x3F(o[0], inv(u))); }, X(0), X(s.t), o[1], 3); bead(c, X(s.t), Y(x3F(o[0], s.t)), 5, o[1]); });
  legendR(c, [[M6C.l1, 0, 3, '直接の波'], [M6C.l2, 0, 3, '反射波']], x1 + 6, 12);
}
function x3Right(s, R) {
  var c = s.sc, h, now = '';
  if (c === 'a') {
    h = '<div class="qcard"><p class="qt">(1) 反射波は、O′ を中心とする球面波</p><p>反射で位相は変わらず、入射角と反射角は等しい。だから反射波は、<b>壁について O と対称な点 O′（仮想波源）から出たように進む</b>。</p><p class="keybox">反射波の波面は、O′ を中心とし、入射波と同じ半径の円</p></div>';
  } else if (c === 'b') {
    var Q = s.Q, L = s.on === 'L', D = x3D(Q[0], Q[1]), k = Math.round(D / X3.lam * 2) / 2, on = Math.abs(D / X3.lam - k) < 0.02, S = on && k === Math.round(k), jg = '<b class="jg ' + (on ? (S ? 'S' : 'W') : 'N') + '">' + (on ? (S ? '強めあう' : '弱めあう') : 'その間') + '</b>';
    now = '<p class="qnow m2now"><span class="qtag now">点 Q</span><span class="nw">' + (L ? '$x=' + fmt(Q[0], 1) + '$ m' : Q[1] < 0 ? '器壁から $' + fmt(3 + Q[1], 2) + '$ m' : '壁と反対側') + '</span>、<span class="nw">経路差 $=' + fmt(D, 2) + '$ m $=' + fmt(D / X3.lam, 2) + '\\lambda$</span> → ' + jg + '</p>';
    h = '<div class="qcard"><p class="qt">(2) 弱めあう条件</p><p>O から直接届く波と反射波の干渉は、<b>O と O′ から同じ位相で出た 2 つの波の干渉</b>と同じ。$\\mathrm{OQ}=x$、$\\mathrm{O\'Q}=\\sqrt{x^2+6.0^2}$ なので</p><div class="qeq key">$$\\sqrt{x^2+36}-x=(2n-1)\\frac{\\lambda}{2}$$</div><p>$n=1$ から始めるので、$(2n+1)$ でなく $(2n-1)$ になる。</p>' + '</div>' +
      '<div class="qcard"><p class="qt">(3)(4) P を通る節線の番号と波長</p><p>弱めあう点をつらねた線が<b>節線</b>。器壁に近いほうから $n=1,2,3,\\cdots$ で、どの節線も L と 1 点で交わる。L の上では、<b>O から遠い順に $n=1,2,3,\\cdots$</b>。</p><p>P より遠くに 2 か所あるので、<b>P は $n=3$</b>。(2) の式に $x=8.0$、$n=3$ を入れると</p><div class="qeq">$$\\sqrt{8.0^2+36}-8.0=\\frac{5}{2}\\lambda\\ \\ \\text{より}\\ \\ \\lambda=0.80\\ \\mathrm{m}$$</div></div>' +
      m6StCard({ k: 'x3', src: 'O', im: 'O′', wall: '器壁', note: '<p><b>(5)</b> 腹と腹の間隔は $\\dfrac{\\lambda}{2}=0.40$ m。器壁から数えて 3 つ目の節から出る節線が P を通る。O と P の間を通るのは、4〜7 つ目の節から出る <b>4 本</b>。</p><p><b>(6)</b> 図から、<b>O は節</b>にあたる。いちばん近い腹は $\\dfrac{\\lambda}{4}=0.20$ m のところ。</p>' });
  } else {
    h = '<div class="qcard"><p class="qt">(7)〜(9) 直接届く波</p><p>波の速さは $V=f\\lambda=5.0\\times0.80=4.0$ m/s。<b>O → P の向きを正</b>とすると</p><div class="qeq key">$$f\'=\\frac{V-v_\\mathrm{O}}{V-v_\\mathrm{S}}f=\\frac{4.0-0}{4.0-1.0}\\times5.0\\fallingdotseq6.7\\ \\mathrm{Hz}$$</div><p>波の速さは変わらないので、$V=f\'\\lambda\'$ より</p><div class="qeq">$$\\lambda\'=4.0\\div\\frac{20}{3.0}=0.60\\ \\mathrm{m}$$</div></div>' +
      '<div class="qcard"><p class="qt">(10) 反射波：仮想波源も動く</p><p>反射波は O′ から出た波と考える。波源が P に近づくと、仮想波源も同じ速度で O′ から O″ へ動く。</p><p>ドップラー効果を起こすのは、<b>仮想波源の速度の、P へ向かう方向の成分</b>だけ。O″ では、この成分が O′ のときより小さい。</p><p>これは、(8) の式の $v_\\mathrm{S}$ が小さくなることにあたる。</p><p class="keybox">反射波の振動数は、小さくなる</p></div>';
  }
  h += m6xPoints(['<b>反射波は、仮想波源 O′ から出た波</b>と考える。', '<b>節線が何本、どこを通るか</b>は、波源と壁の間の定在波の節で数える。', '波源が斜めの方向へ動くときは、<b>観測者へ向かう速度の成分</b>だけがドップラー効果を起こす。']);
  m6xRight(s, R, now, h);
}
/* (10) の図：O′ から P へ向かう速さの成分 */
function x3Dop(ctx, W, H) {
  var g = { W: W, h: H, S: W / 14.5, ox: 2.4 * W / 14.5, oy: 1.6 * W / 14.5 }, P = m6xXY(g), ln = function (a, b, c, w, d) { m6xLn(ctx, g, a, b, c, w, d); }, sm = W < 420; ctx.fillStyle = '#e9f2fa'; ctx.fillRect(0, 0, W, P([0, -3]).y); ctx.fillStyle = '#efe6d8'; ctx.fillRect(0, P([0, -3]).y, W, H); ctx.fillStyle = '#8b6a43'; ctx.fillRect(0, P([0, -3]).y, W, 5);
  ln([0, 0], [8, 0], '#14171c', 1.4, [7, 5]); [0, 7].forEach(function (x, i) { ln([x, -6], [8, 0], M6C.l2, 2, [7, 5]); var a = P([x, -6]), l = 2.3 * g.S, co = (8 - x) / Math.hypot(8 - x, 6), si = 6 / Math.hypot(8 - x, 6); m2Go4(ctx, a.x, a.y, a.x + l, a.y, '#1663b5', 3.4); if (co * l > 6) m2Go4(ctx, a.x, a.y, a.x + l * co * co, a.y - l * co * si, '#e07b18', 4); m6xDot(ctx, a, 5, '#8a5a00'); label(ctx, i ? 'O″（P の近く）' : 'O′（動き始め）', a.x + (i ? 0 : 12), a.y + 16, { size: sm ? 10 : 12, bold: true }); });
  m6xDot(ctx, P([0, 0]), 4.6, '#14171c'); label(ctx, 'O', P([0, 0]).x - 12, P([0, 0]).y, { size: 13, bold: true }); m6xDot(ctx, P([8, 0]), 4.6, '#d1352b'); label(ctx, 'P', P([8, 0]).x + 12, P([8, 0]).y - 8, { size: 13, bold: true }); legendR(ctx, [['#1663b5', 0, 3, '仮想波源の速度'], ['#e07b18', 0, 4, 'P へ向かう成分']], W - 6, 11);
}
/* (1) の図：O 中心と O′ 中心の、同じ半径の円と、反射の道 */
function x3Ref(ctx, W, H) {
  x3Choice(ctx, W, H, 3); var S = Math.min(W / 24, H / 31), g = { W: W, h: H, S: S, ox: W / 2, oy: 11 * S + 6 }, P = m6xXY(g), q = P([4, -3]), ln = function (a, b, d) { m6xLn(ctx, g, a, b, M6C.l2, 2, d); };
  ln([0, -6], [4, -3], [6, 4]); ln([0, 0], [4, -3]); ln([4, -3], [8, 0]); dotted(ctx, P([0, -3]).x, P([0, 0]).y + 6, P([0, 0]).x, P([0, -6]).y - 6, '#5d6875', [3, 3]); m6xDot(ctx, P([0, 0]), 3.6, '#14171c'); m6xDot(ctx, P([0, -6]), 3.8, '#8a5a00'); label(ctx, 'O′', P([0, -6]).x - 13, P([0, -6]).y + 3, { size: 12, bold: true }); m6xDot(ctx, q, 2.6, '#14171c'); m6xDot(ctx, P([8, 0]), 3.4, '#d1352b');
}
function x3Prob() {
  return '<h4 class="exh">問題の設定</h4><div class="exbox"><p>水槽の平らな器壁から 3.0 m 離れた水面上の点 O に、振動数 5.0 Hz の波源がある。波源からは円形波が次々に出て、水面を広がっていく。点 P は、O を通り器壁に平行な直線の上にあり、O から 8.0 m 離れている。O から P の向きにのびる半直線を L とよぶ。</p><p>波は器壁で反射するが、このとき振幅も位相も変わらない。水面は十分に広く、深さはどこも同じで、波の速さは一定とする。波が進む間の減衰は考えない。</p></div>' + exFig('set', 0.42, '図　真上から見た水槽。円は、波の山の位置', 560) +
    '<h4 class="exh">問</h4><ol class="exol"><li>O から出た 1 つの山が器壁で反射し、反射波の山がちょうど P に着いた。このときの山全体の形（水面上の実線）として正しいものを、次の（ア）〜（エ）から選べ。</li></ol><div class="ex4">' + X3Q.map(function (n, k) { return '<figure><canvas data-fig="' + k + '" data-r="0.94"></canvas><figcaption>（' + n + '）</figcaption></figure>'; }).join('') + '</div>' +
    '<p>次に、L の上の点 Q で、O から直接届く波と、器壁で反射して届く波の干渉を考える。OQ $=x$〔m〕とする。</p><ol class="exol" start="2"><li>波長を $\\lambda$〔m〕、$n=1,2,\\cdots$ とする。Q で 2 つの波が弱めあう条件は「［　　　］$=(2n-1)\\dfrac{\\lambda}{2}$」と書ける。［　　　］に入る式を、$x$ で表せ。</li></ol><p>$x=8.0$ m の点 P では、2 つの波が弱めあって水面が動かなかった。L の上で同じように水面が動かない点は、P より遠くには 2 個だけあった。</p>' +
    '<ol class="exol" start="3"><li>P は、(2) の条件の $n$ がいくつの点か。</li><li>波長 $\\lambda$ は何 m か。</li><li>L の上で、O と P の間に、水面が動かない点は何個あるか（O と P は数えない）。</li><li>O を通り器壁に垂直な直線の上で、2 つの波が強めあう点のうち、O に最も近い点は、O から何 m のところにあるか。</li><li>この波の速さは何 m/s か。</li></ol><p>続いて、波を出しつづけたまま、波源を L にそって P に向かって一定の速さ 1.0 m/s で動かした。</p>' +
    '<ol class="exol" start="8"><li>波源から P に直接届く波の振動数は何 Hz か。</li><li>(8) の波の波長は何 m か。</li><li>器壁で反射して P に届く波の振動数は、波源が P の近くまで来たときには、O から動き始めた直後と比べてどうなるか。</li></ol>';
}
function x3Ans() {
  return '<h4 class="exh">解答と解き方</h4>' +
    exQA('(1) 反射した山の形', '（エ）', '<p>器壁で反射しても波の位相は変わらず、入射角と反射角は等しい。だから反射波は、<b>器壁について O と対称な点 O′（仮想波源）から出た波</b>のように広がる。</p>' + exFig('ref', 1.05, '図 a　O から出た波面と、O′ から出たように見える反射波の波面', 300) + '<p>O から出た波と、O′ から出たと考えた波は、同じ時間に同じ距離だけ進む。よって反射波の波面は、O′ を中心とし、入射波と同じ半径の円になる。</p>') +
    exQA('(2) 弱めあう条件', '$\\sqrt{x^2+36}-x$', '<p>Q での干渉は、O と O′ から同じ位相で出た 2 つの波の干渉と同じである。</p>' + exFig('img', 0.68, '図 b　O → 器壁 → Q の道のりは、O′Q に等しい', 480) + '<p>$\\mathrm{OQ}=x$。O′ は O から $3.0\\times2=6.0$ m 離れているので、$\\mathrm{O\'Q}=\\sqrt{x^2+6.0^2}$。</p><p>同じ位相の 2 つの波は、経路差が半波長の<b>偶数倍</b>のとき強めあい、<b>奇数倍</b>のとき弱めあう。よって $\\sqrt{x^2+36}-x=(2n-1)\\dfrac{\\lambda}{2}$。</p><p class="qnote">$n$ が 1 から始まるので、いちばん小さい奇数の 1 は $2n-1$ で表す（$2n+1$ ではない）。</p>') +
    exQA('(3) P の番号', '$n=3$', '<p>弱めあう点をつらねた線（節線）は、器壁に近いほうから順に、経路差が $\\dfrac{\\lambda}{2}$、$\\dfrac{3\\lambda}{2}$、$\\dfrac{5\\lambda}{2}$、…、つまり $n=1,2,3,\\cdots$ である。</p>' + exFig('st', 0.62, '図 c　節線（赤い破線）と、O と O′ を結ぶ線の上の定在波。○ は腹、× は節', 560) + '<p>どの節線も L と 1 点で交わり、交点は O から遠い順に $n=1,2,3,\\cdots$ となる。P より遠くに 2 か所あるので、P を通る節線は $n=3$。</p>') +
    exQA('(4) 波長 $\\lambda$', '$0.80$ m', '<p>(2) の式に $x=8.0$ と $n=3$ を入れる。</p><p style="text-align:center">$\\sqrt{8.0^2+36}-8.0=(2\\times3-1)\\dfrac{\\lambda}{2}$　より　$2.0=\\dfrac52\\lambda$、$\\lambda=0.80$ m</p>') +
    exQA('(5) O と P の間の個数', '4 個', '<p>節線はどれも、L と交わり、<b>O と器壁の間も通る</b>。そこで、O と器壁の間にある節の数を調べる（図 c）。</p><p>O と器壁の間では、器壁へ向かう波と反射波が重なって定在波ができる。器壁では位相が変わらないので、器壁は腹。腹と隣の腹の間隔は $\\dfrac{\\lambda}{2}=0.40$ m で、節はそのまん中にある。</p><p>(3) から、器壁から 3 つ目の節を通る節線が P を通る。O と P の間を通るのは、4、5、6、7 つ目の節を通る 4 本なので、水面が動かない点は 4 個。</p><p class="exalt"><b>別の解き方</b>　(2) の式は $\\sqrt{x^2+36}-x=(2n-1)\\times0.40$。O では $x=0$ なので $6.0=(2n-1)\\times0.40$ から $n=8$。P では $n=3$。その間は $n=4,5,6,7$ の 4 個。</p>') +
    exQA('(6) 強めあう点', '$0.20$ m', '<p>図 c から、O は節にあたる。節と、隣の腹（強めあう点）の間隔は $\\dfrac{\\lambda}{4}$ なので、$\\dfrac{0.80}{4}=0.20$ m。</p>') +
    exQA('(7) 波の速さ', '$4.0$ m/s', '<p>$V=f\\lambda=5.0\\times0.80=4.0$ m/s。</p>') +
    exQA('(8) 直接届く波の振動数', '$6.7$ Hz', '<p>進む波源の前では、波長は短く、振動数は大きくなる。O から P への向きを正とすると、波源の速度は $v_\\mathrm{S}=1.0$ m/s、P の速度は $v_\\mathrm{O}=0$。</p><p style="text-align:center">$f\'=\\dfrac{V-v_\\mathrm{O}}{V-v_\\mathrm{S}}f=\\dfrac{4.0-0}{4.0-1.0}\\times5.0=\\dfrac{20}{3.0}\\fallingdotseq6.7$ Hz</p>') +
    exQA('(9) その波長', '$0.60$ m', '<p>波の速さは変わらないので、$V=f\'\\lambda\'$ より $\\lambda\'=4.0\\div\\dfrac{20}{3.0}=0.60$ m。</p>') +
    exQA('(10) 反射波の振動数', '小さくなる', '<p>反射波は、仮想波源 O′ から出た波と考える。波源が動くと仮想波源も同じ速度で動き、ドップラー効果は、<b>仮想波源の速度の、P へ向かう方向の成分</b>で起こる。</p>' + exFig('dop', 0.58, '図 d　仮想波源の速度（青）と、P へ向かう方向の成分（オレンジ）', 480) + '<p>波源が P に近づくと、仮想波源は O′ から O″ へ移り、P へ向かう方向の成分は小さくなる。これは (8) の式の $v_\\mathrm{S}$ が小さくなることと同じなので、P に届く反射波の振動数は小さくなる。</p>');
}

/* =====================================================================
   ⑥-4 水面波の反射と屈折　長さは d、速さは V を 1 とする。f = 2V/d、λ_A = d/2、λ_B = d/4、周期 T = d/(2V) ＝ 0.5
   ===================================================================== */
var X4 = { f: 2, T: 0.5, lam: 0.5, R: 0.6, q: { v1: 1, v2: 0.5 }, u0: Math.sqrt(17) / 9, p0: 0.15 };
var X4V = { a: [-3.3, 3.3, -1.35, 2.05], b: [-2.05, 2.05, -0.78, 1.4], c: [-3.7, 3.7, -1.65, 2.5], d: [-1.7, 2.9, -1.2, 1.72] };
/* 「考えてみよう」の図。p：はね返って R に届く道、w：領域 B に入った波面、m：動く波源にもどる道 */
function x4Opt(kind) {
  return function (ctx, W, H, k) {
    var v = kind === 'p' ? [-0.55, 1.95, -0.65, 1.7] : kind === 'w' ? [-1.65, 1.65, -1.35, 1.75] : [-0.6, 1.75, -0.6, 1.65], S = W / (v[1] - v[0]), g = { W: W, h: H, S: S, ox: -v[0] * S, oy: v[3] * S }, P = m6xXY(g), ln = function (a, b) { m6xLn(ctx, g, a, b, M6C.l2, 2.4); }, dot = function (p, c, n, dx, dy) { m6xDot(ctx, P(p), 4, c); if (n) label(ctx, n, P(p).x + dx, P(p).y + dy, { size: 12, bold: true }); };
    ctx.fillStyle = '#e4eef8'; ctx.fillRect(0, 0, W, g.oy); ctx.fillStyle = '#b9c8dc'; ctx.fillRect(0, g.oy, W, H - g.oy); polyLine(ctx, [{ x: 0, y: g.oy }, { x: W, y: g.oy }], '#14171c', 2);
    if (kind === 'p') { var q = [[0, 0], [0.7, 0], [1.4, 0]][k]; ln([0, 1], q); ln(q, [1.4, 1]); dot([1.4, 1], '#7a4fb8', 'R', 0, -13); }
    if (kind === 'm') { ln([0, 1], k ? [0, 0] : [0.6, 0]); ln(k ? [0.05, 0] : [0.6, 0], k === 1 ? [0.05, 1] : [1.2, 1]); dot([0, 1], '#8a93a0', '出た所', 0, -13); dot([1.2, 1], '#d1352b', W < 125 ? '今' : '今の波源', -2, -13); }
    if (kind === 'w') {
      m6xClip(ctx, 0, 0, W, g.oy, function () { [0.5, 1, 1.5].forEach(function (r) { m6xRing(ctx, g, 0, 1, r, '#1663b5', 2); }); });
      if (k === 2) polyLine(ctx, m6Front(X4.q, 1, 1.5).map(P), '#c9670c', 3); else m6xClip(ctx, 0, g.oy + 1, W, H, function () { if (!k) { m6xRing(ctx, g, 0, 1, 1.5, '#c9670c', 3); return; } ctx.beginPath(); ctx.ellipse(g.ox, g.oy, Math.sqrt(1.25) * S, S, 0, 0, Math.PI); ctx.strokeStyle = '#c9670c'; ctx.lineWidth = 3; ctx.stroke(); });
    }
    if (kind !== 'm') dot([0, 1], '#14171c', kind === 'w' ? '' : 'P', 0, -13);
    if (W > 105) { label(ctx, 'A', W - 9, g.oy - 10, { size: 11, color: '#5d6875' }); label(ctx, 'B', W - 9, g.oy + 11, { size: 11, color: '#3f4c5e' }); }
  };
}
var X4QZ = {
  a: [{ n: '〔A〕(3)', q: '波源 P から出て、境界ではね返って点 R に届く波は、どこを通る？', l: '波がはね返るときは、入射角と反射角が等しい。', o: { fig: x4Opt('p'), n: 3 }, a: 1, g: 'この道のりを、直線におきかえて計算する。', h: ['境界に垂直に当たった波は、どの向きにはね返る？', '', '斜めに当たった波が、真上にはね返ることはある？'] },
    { n: '〔A〕(4)', q: '波源と同じ高さの直線 $y=d$ の上で、水面が動かない点は、全部で何個？', l: 'まっすぐ来る波と、はね返って来る波が弱めあう点の数。左右どちらにもある。', o: ['6 個', '8 個', '10 個'], a: 1, g: '図に見えているのは 6 個。あと 2 個は、左右の遠くにある。', h: ['図の外の、左右の遠くにもある。スタートを押して、下のグラフの赤い点を数えよう。', '', 'スタートを押して、下のグラフの赤い点を数えよう。'] }],
  b: [{ n: '〔A〕(5)', q: '円形の波が、波の遅い領域 B に入った。波面の形はどうなる？', l: '青が領域 A の波面、オレンジが領域 B に入った部分。領域 B では、速さが半分になる。', o: { fig: x4Opt('w'), n: 3 }, a: 2, g: '遅いので、同じ時間に進む距離が短い。', h: ['速さが変わっても、同じ形のまま進めるだろうか。', 'これでは、領域 B のほうが速く進んだことになる。'] },
    { n: '〔A〕(5)', q: '点 T で領域 B に入った波が進む向きは、どちらに曲がる？', l: '法線は、境界に垂直な線。', o: ['法線に近づく', '曲がらない', '法線から遠ざかる'], a: 0, g: '遅い領域に入ると、屈折角は入射角より小さくなる。', h: ['', '速さが変わる境界に斜めに入ると、波は曲がる。', '速い領域から遅い領域に入ることに注意しよう。'] }],
  c: [{ n: '〔B〕(1)', q: '波源が上へ（境界から遠ざかる向きに）動く。はね返って波源にもどってきた波の振動数は、もとの振動数と比べてどうなる？', l: '', o: ['大きい', '同じ', '小さい'], a: 2, g: '波を出すときも、受け取るときも、境界から遠ざかっている。', h: ['波源は、境界から遠ざかりながら波を出し、遠ざかりながら受け取る。'] },
    { n: '〔B〕(1)', q: '領域 B の点が下へ（境界から遠ざかる向きに）動く。この点で観測される波の振動数は、もとの振動数と比べてどうなる？', l: '', o: ['大きい', '同じ', '小さい'], a: 2, g: '波から逃げるので、1 秒間に出会う波の数が減る。', h: ['この点は、波から逃げる向きに動いている。'] }],
  d: [{ n: '〔B〕(2)', q: '波源が右へ動いている。はね返って、動いた先の波源にもどる波は、どこを通る？', l: '', o: { fig: x4Opt('m'), n: 3 }, a: 0, g: '〔A〕(3) の道と、同じ形をしている。', h: ['', '波源は、もう出た所にはいない。', '真下に進んだ波は、真上にはね返る。'] },
    { n: '〔B〕(3)', q: 'もどってきた波が、波源の振動と逆（波源が山のとき、もどった波は谷）になるのは、もどるまでの時間が周期の何倍のとき？', l: '', o: ['4 倍', '4.5 倍', '5 倍'], a: 1, g: '$u$ を変えて、4.5 倍になる速さをさがそう。', h: ['周期のちょうど整数倍なら、山のときに山がもどってくる。'] }]
};
function x4D(x, y) { return Math.hypot(x, y + 1) - Math.hypot(x, y - 1); }                            /* 経路差（単位 d） */
function x4X(n) { var D = (2 * n + 1) / 4; return (4 - D * D) / (2 * D); }                              /* 直線 y = d の上で弱めあう点の |x| */
function x4Back(u) { return 2 / Math.sqrt(1 - u * u); }                                               /* 横に動く波源に、反射波がもどるまでの時間（単位 d/V） */
/* 上へ動く波源：いまの波源に届く反射波が出た時刻、領域 B の動く点に届く波が出た時刻 */
function x4TeR(u, t) { return t - (2 + 2 * u * t) / (1 + u); }
function x4TeB(u, w, t) { return (t - 1 - 2 * (X4.p0 + w * t)) / (1 + u); }
/* 領域 B の点 (x, −D) に時刻 t に着いた波が、上へ動く波源を出た時刻 */
function x4TeQ(u, x, D, t, o) { var h = Math.max(0.05, 1 + u * (o.te == null ? t : o.te)), te = 0, n, a = Math.abs(x), v = clamp(o.u, 0, a); for (n = 0; n < 8; n++) { var p = Math.hypot(v, h), r = Math.hypot(a - v, D) + 1e-9, f = v / p - (a - v) / r * 2, g = h * h / (p * p * p) + D * D / (r * r * r) * 2; v = clamp(v - f / (g + 1e-12), 0, a); te = t - Math.hypot(v, h) - Math.hypot(a - v, D) * 2; h = Math.max(0.05, 1 + u * te); } o.u = v; o.te = te; return te; }
DEFS.m6s4 = {
  id: 'm6s4', mode: 'mode6', num: 4, wideHead: true,
  title: '水面波の反射と屈折（2016 東京大）', short: '水面波の反射と屈折（2016 東京大）',
  desc: '深さの違う 2 つの領域の境界で、波が反射・屈折する。止まっている波源（〔A〕）と、動く波源（〔B〕）を考える。<span class="todo">下の 4 つの問いを順に選び、「考えてみよう」に答えてから、スタートを押して確かめよう。〔B〕(2)(3) では、波源の速さ $u$ を変えて、逆位相になる速さをさがそう。</span>',
  noReal: true, strobe: false, baseRate: 0.25, rates: { a: 0.25, b: 0.25, c: 0.25, d: 0.25 },
  vars: [{ k: 'u', label: '波源の速さ $u$', aria: '波源が上へ動く速さ', stops: [0, 0.1, 0.2, 0.3, 0.4], tu: '$V$', def: 0.2, fmt: function (x) { return x ? fmt(x, 1) + '$V$' : '0'; } }, { k: 'w', label: '領域 B の点の速さ $w$', aria: '領域 B の点が下へ動く速さ', stops: [0, 0.1, 0.2, 0.3, 0.4], tu: '$V$', def: 0.2, fmt: function (x) { return x ? fmt(x, 1) + '$V$' : '0'; } },
    { k: 'k', label: '波源の速さ $u$', aria: '波源が右へ動く速さ', stops: [0, 0.1, 0.2, 0.3, 0.4, X4.u0, 0.49], tu: '$V$', def: 0.3, fmt: function (x) { return x === X4.u0 ? '0.458$V$' : x ? fmt(x, x > 0.45 ? 2 : 1) + '$V$' : '0'; } }],
  init: function (s) { s.sc = 'a'; s.show = 'n'; s.pR = [x4X(1), 1]; m6xHide(s); s.qa = {}; s.dt = {}; },
  rvOn: { a: ['pp', 'vi', 'lw'], b: ['ray'], c: [], d: ['vi', 'pp'] }, quiz: X4QZ,
  onChanged: function (s) { if (s.t > s.tEnd()) s.setT(s.tEnd()); return s.sc === 'd' ? undefined : 'keepT'; },
  onDefaults: function (s) { s.qa = {}; s.dt = {}; m6xSet(s, 'a'); },
  tEnd: function (s) { return s.sc === 'c' ? 3 : s.sc === 'd' ? +x4Back(s.v.k).toFixed(6) : 5; },
  tFmt: function (t) { return fmt(t / X4.T, 1) + ' 周期'; },
  geo: function (s, W) { return m6xGeo(W, X4V[s.sc]); },
  height: function (s, W) { return this.geo(s, W).h; },
  afterBuild: function (s) {
    m6xBuild(s, [['a', 'intb', '〔A〕(3)(4)', '反射波との<br>干渉', 'n'], ['b', 'refr', '〔A〕(5)', '屈折した<br>波面', 'n'], ['c', 'upb', '〔B〕(1)', '上へ動く<br>波源', 'f'], ['d', 'movb', '〔B〕(2)(3)', '横へ動く<br>波源', 'n']]);
    s.bRa = m3Chk(el('div'), s, 'ray', '入射角と屈折角'); m6xPanel(s, '点 R', '仮想波源 P′', [['点 T での屈折', [s.bRa]]]); s.vpg[0].parentNode.insertBefore(s.vpg[0], s.vpg[2]); m6xBind(s); s.def.sync(s);
  },
  sync: function (s) {
    if (!s.bLw) return; var c = s.sc, sh = function (b, on) { b.style.display = on ? '' : 'none'; }; setChk(s.bRa, s.ray); sh(s.bRa, c === 'b'); m6xSync(s, { seg: true, mv: c === 'c' || c === 'd', vi: c === 'a' || c === 'd', pp: c === 'a' ? '経路差' : c === 'd' ? '反射波の道のり' : '', ov: c === 'a', ln: c === 'a' }); s.vpg[3].querySelector('.vpl').textContent = c === 'd' ? '波の道' : '点 R'; sh(s.sl.u.row, c === 'c'); sh(s.sl.w.row, c === 'c'); sh(s.sl.k.row, c === 'd'); s.varbox.style.display = c === 'c' || c === 'd' ? '' : 'none'; s.gbox.style.display = c === 'b' ? 'none' : '';
    s.gttl.textContent = c === 'a' ? '直線 y = d の上での経路差' : c === 'c' ? 'それぞれの場所で観測される振動（y-t 図）' : '波源の振動と、もどってきた反射波（y-t 図）'; s.gcv.setAttribute('aria-label', s.gttl.textContent);
    s.note.textContent = c === 'a' ? '※ 白い線は直接の波の山、黄色い線は反射波の山の波面。反射波の強さは、見やすい値にしている。屈折波は描いていない。' : c === 'b' ? '※ オレンジの線は、波源と同じ位相の波面。反射波は描いていない。' : c === 'c' ? '※ 白い線は入射波・屈折波の山、黄色い線は反射波の山の波面。波源も点も、ずっと前から同じ速さで動いているとする。' : '※ 太い白い線は、t = 0 に波源を出た山。太い黄色い線は、その反射波。屈折波は描いていない。';
  },
  grab: function (s, p) { return s.sc === 'a' && Math.hypot(p.x - s.pR[0], p.y - s.pR[1]) * p.S < 26; },
  drag: function (s, p) { var x = clamp(p.x, -3.1, 3.1), y = clamp(p.y, 0.1, 1.85), n; if (Math.abs(y - 1) < 0.12) { y = 1; for (n = 1; n < 4; n++) if (Math.abs(Math.abs(x) - x4X(n)) < 0.06) x = (x < 0 ? -1 : 1) * x4X(n); } s.pR = [x, y]; },
  draw: function (s, ctx, W) { m6xReveal(s); var g = this.geo(s, W); ctx.clearRect(0, 0, W, g.h); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip(); x4Draw(s, ctx, g); ctx.restore(); if (!s.rv) { m6xWait(s, s.sc === 'b' ? 0 : s.sc === 'a' ? 214 : s.sc === 'c' ? 230 : 156); return; } if (s.sc === 'a') x4GraphD(s); else if (s.sc !== 'b') x4GraphY(s); },
  right: function (s, R) { x4Right(s, R); },
  exam: { src: '2016 東京大（文章を書き直し、図は作り直しています）', prob: function () { return x4Prob(); }, ans: function () { return x4Ans(); }, fig: function (k, ctx, W, H) { x4Fig(k, ctx, W, H); } }
};
function x4Axes(ctx, g, sm) { var P = m6xXY(g), O = P([0, 0]); axisArrow(ctx, 0, O.y, g.W - 6, O.y, '#14171c'); axisArrow(ctx, O.x, g.h, O.x, 8, '#14171c'); sym(ctx, 'x', g.W - 10, O.y - 12, { size: sm ? 13 : 16 }); sym(ctx, 'y', O.x - 11, 13, { size: sm ? 13 : 16 }); label(ctx, 'O', O.x - 11, O.y + 12, { size: sm ? 11 : 13, bold: true }); }
/* 角の弧：点 p（図の単位）を中心に、真上（dn：真下）から右回りの角 a0 → a1〔rad〕 */
function x4Arc(ctx, g, p, r, a0, a1, col) { var q = m6xXY(g)(p); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(q.x, q.y, r, a0 - Math.PI / 2, a1 - Math.PI / 2); ctx.stroke(); ctx.restore(); }
function x4T(ctx, g, sm, angs) {      /* 点 T での屈折 */
  var P = m6xXY(g), T = [Math.sqrt(5) / 2, 0], i = Math.asin(Math.sqrt(5) / 3), th = Math.asin(Math.sqrt(5) / 6), e = [T[0] + 0.62 * Math.sin(th), -0.62 * Math.cos(th)], a = P(T), b = P(e);
  polyLine(ctx, [P([T[0], 0.62]), P([T[0], -0.7])], '#fff', 3.6); polyLine(ctx, [P([T[0], 0.62]), P([T[0], -0.7])], '#14171c', 1.4, [6, 4]); m6xLn(ctx, g, [0, 1], T, '#14171c', 2.6); var m = P([T[0] * 0.55, 0.45]), m0 = P([T[0] * 0.5, 0.5]); m2Go4(ctx, m0.x, m0.y, m.x + (m.x - m0.x) * 0.6, m.y + (m.y - m0.y) * 0.6, '#14171c', 2.6); m2Go4(ctx, a.x, a.y, b.x, b.y, '#fff', 6); m2Go4(ctx, a.x, a.y, b.x, b.y, '#14171c', 2.8);
  if (angs) { var r = sm ? 24 : 40; x4Arc(ctx, g, T, r, -i, 0, M3C.i); x4Arc(ctx, g, T, r + 4, Math.PI - th, Math.PI, M3C.r); sym(ctx, 'φ', a.x - (r + 13) * Math.sin(i / 2), a.y - (r + 13) * Math.cos(i / 2), { size: sm ? 14 : 18, color: M3C.i }); sym(ctx, 'θ', a.x + (r + 19) * Math.sin(th / 2), a.y + (r + 19) * Math.cos(th / 2), { size: sm ? 14 : 18, color: M3C.r }); }
}
function x4Draw(s, ctx, g) {
  var c = s.sc, t = s.t, P = m6xXY(g), sm = g.W < 480, fz = sm ? 10.5 : 12.5, x0 = -g.ox / g.S, x1 = (g.W - g.ox) / g.S, yB = g.oy, w = TAU * X4.f, R = X4.R, uu = c === 'c' ? s.v.u : c === 'd' ? s.v.k : 0, ln = function (a, b, col, wd, d) { m6xLn(ctx, g, a, b, col, wd, d); }, up = function (f) { m6xClip(ctx, 0, 0, g.W, yB, f); }, dn = function (f) { m6xClip(ctx, 0, yB, g.W, g.h - yB, f); }, S = c === 'c' ? [0, 1 + uu * t] : c === 'd' ? [uu * t, 1] : [0, 1];
  var fr = s.show === 'f' || s.show === 'b', ry = (c === 'a' || c === 'b') && (s.show === 'r' || s.show === 'b'), U = function (T) { return T > 0 ? Math.sin(w * T) : 0; }, wv = c === 'a' ? function (x, y, im) { return U(t - Math.hypot(x, im ? y + 1 : y - 1)); } : c === 'd' ? function (x, y, im) { return Math.cos(w * (t - m6xTau(x - uu * t, im ? y + 1 : y - 1, uu, 1))); } : function (x, y, im) { return Math.cos(w * (t - m6xTau((im ? -y : y) - S[1], x, uu, 1))); };
  if (c === 'b') { var st = 3, nx = Math.round(g.W / st), ny = Math.round(g.h / st), key = g.W + ',' + g.h, F = s._tau, i, j; if (!F || F.key !== key) { F = s._tau = { key: key, a: new Float32Array(nx * ny) }; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var x = ((i + 0.5) * g.W / nx - g.ox) / g.S, y = (g.oy - (j + 0.5) * g.h / ny) / g.S; F.a[j * nx + i] = y >= 0 ? Math.hypot(x, y - 1) : m6Tau(X4.q, 1, x, -y); } } var d = waterBuf(nx, ny), L = waterLUT(); for (i = 0; i < nx * ny; i++) d[i] = L[(256.5 + 225 * U(t - F.a[i])) | 0]; waterPut(ctx, 0, 0, g.W, g.h); }
  else {
    waterField(ctx, 0, 0, g.W, s.vi && c !== 'c' ? g.h : yB, function (a, b) { var x = (a - g.ox) / g.S, y = (g.oy - b) / g.S; return (b > yB ? 0 : wv(x, y)) + R * wv(x, y, 1); }, { step: 3, amp: 1.5 });
    if (c === 'c') { var hx = 2 * Math.round(g.W / 6), hy = Math.round((g.h - yB) / 2.5), D2 = waterBuf(hx, hy), L2 = waterLUT(), o = { u: 0 }, half = hx / 2; for (var jj = 0; jj < hy; jj++) { o.u = 0; for (var ii = 0; ii < half; ii++) { var v = L2[(256.5 + 200 * Math.cos(w * x4TeQ(uu, (ii + 0.5) * g.W / hx / g.S, (jj + 0.5) * (g.h - yB) / hy / g.S, t, o))) | 0]; D2[jj * hx + half + ii] = v; D2[jj * hx + half - 1 - ii] = v; } } waterPut(ctx, 0, yB, g.W, g.h - yB); }
  }
  ctx.fillStyle = c === 'a' || c === 'd' ? (s.vi ? 'rgba(228,233,242,.6)' : '#dfe4ee') : 'rgba(20,23,28,.16)'; ctx.fillRect(0, yB, g.W, g.h - yB);
  /* 波面 */
  if (fr) {
    var rings = [], n0; for (n0 = c === 'a' || c === 'b' ? 0 : -14; (n0 + (c === 'a' || c === 'b' ? 0.25 : 0)) * X4.T <= t + 1e-9; n0++) { var te = (n0 + (c === 'a' || c === 'b' ? 0.25 : 0)) * X4.T; if (c !== 'c' || 1 + uu * te > 0.05) rings.push([c === 'd' ? uu * te : 0, c === 'c' ? 1 + uu * te : 1, t - te]); }
    up(function () { rings.forEach(function (q) { m6xRing(ctx, g, q[0], q[1], q[2], M3C.front, 2.2); if (c !== 'b') m6xRing(ctx, g, q[0], -q[1], q[2], M3C.front2, 2.2); }); });
    dn(function () { rings.forEach(function (q) { if (c === 'b' || c === 'c') polyLine(ctx, m6Front(X4.q, q[1], q[2]).map(P), M3C.front, 2.2); else if (s.vi) m6xRing(ctx, g, q[0], -q[1], q[2], M3C.virt, 1.8, [6, 5]); }); });
  }
  polyLine(ctx, [{ x: 0, y: yB }, { x: g.W, y: yB }], '#fff', 5); polyLine(ctx, [{ x: 0, y: yB }, { x: g.W, y: yB }], '#14171c', 2.6);
  if (c === 'a') {
    [['ls', 0, '#0a8f45', null, 3], ['lw', 0.5, '#d2261f', [8, 6], 2.6]].forEach(function (q) { if (!s[q[0]]) return; up(function () { for (var m = 0; m < 5; m++) { var D = (m + q[1]) * X4.lam; if (D > 2) break; var a = m6xHyp(g, 0, 1, D, x0, x1).map(P); polyLine(ctx, a, 'rgba(255,255,255,.75)', q[4] + 2.4); polyLine(ctx, a, q[2], q[4], q[3]); } }); });
    if (ry) m6xRays(ctx, g, yB, 1, [-60, -45, -30, -15, 0, 15, 30, 45, 60], s.vi, null);
    polyLine(ctx, [P([x0, 1]), P([x1, 1])], '#14171c', 1.4, [7, 5]); x4Axes(ctx, g, sm);
    var p = s.pR, q = [p[0] / (1 + p[1]), 0]; if (s.pp) { ln([0, 1], p, M6C.l1, 3); ln([0, 1], q, M6C.l2, 3); ln(q, p, M6C.l2, 3); if (s.vi) ln([0, -1], q, M6C.l2, 2.6, [8, 5]); }
    var dot = s.rv || s.lw; if (dot) [-1, 1].forEach(function (k) { for (var n = 1; n < 4; n++) m6xDot(ctx, P([k * x4X(n), 1]), sm ? 4 : 5, '#d2261f'); }); if (!sm && dot) { m6xPill(ctx, g, '← x = −7.9d にも', 0, P([0, 1]).y - 42, 11, '#a01a14'); m6xPill(ctx, g, 'x = 7.9d にも →', g.W, P([0, 1]).y - 42, 11, '#a01a14'); }
    m6xPill(ctx, g, 'y = d', g.W * (sm ? 0.1 : 0.2), P([0, 1]).y + (sm ? -15 : 14), fz);
    if (s.ov) { var fake = { t: t, P: p }; m6Over(fake, ctx, { W: g.W, h: g.h, S: g.S, cx: g.ox, cy: g.oy }, { v1: 1, f: X4.f, R: R }, [[[0, 1], p]], s.vi ? [[[0, -1], p]] : [[[0, 1], q], [q, p]]); s._ov = fake._ov; m2Tag(ctx, 'R', '', P(p).x + (P(p).x > g.W - 52 ? -34 : 34), P(p).y + 16, g.W, g.h, 1); } else m6xP(ctx, P(p).x, P(p).y, 'R', 4, -21, g);
    if (s.pp) m2Tag(ctx, 'Q', '', P(q).x - 16, yB + 20, g.W, g.h);
  }
  if (c === 'b') {
    if (ry) m6xRays(ctx, g, yB, 1, [-60, -45, -30, -15, 0, 15, 30, 45, 60], false, X4.q);
    x4Axes(ctx, g, sm); if (s.rv || s.ray) { up(function () { [[0.5, 1.8, 3.4], [1, 1.8, 3.4], [1.5, 3.6, 6]].forEach(function (r) { m6xRing(ctx, g, 0, 1, r[0], '#fff', r[2]); m6xRing(ctx, g, 0, 1, r[0], '#e07b18', r[1]); }); });
    var ff = m6Front(X4.q, 1, 1.5).map(P); polyLine(ctx, ff, '#fff', 7); polyLine(ctx, ff, '#e07b18', 4.4); if (s.ray) x4T(ctx, g, sm, true);
    var T = P([Math.sqrt(5) / 2, 0]), Sp = P([0, -0.25]); m6xDot(ctx, T, 5.5, '#e07b18'); m6xPill(ctx, g, 'T', T.x + (s.ray ? 16 : 10), T.y - 13, fz + 2); m6xDot(ctx, Sp, 5.5, '#e07b18'); m6xPill(ctx, g, 'S', Sp.x + 15, Sp.y + 14, fz + 2);
    if (!sm) { m6xPill(ctx, g, '波源から 2 波長（O を通る）', P([-0.9, 0.35]).x, P([0, 0.28]).y, 11, '#8a4300'); m6xPill(ctx, g, 'その次の波面（3 波長）', P([-1.35, -0.14]).x, P([0, -0.2]).y, 11.5, '#8a4300'); } }
  }
  if (c === 'c') {
    x4Axes(ctx, g, sm); var a1 = P(S), y2 = -(X4.p0 + s.v.w * t), b1 = P([0, y2]); if (uu) { m2Go4(ctx, a1.x + 22, a1.y, a1.x + 22, a1.y - 26 - 60 * uu, '#d1352b', 4); m2Tag(ctx, 'u', '', a1.x + 40, a1.y - 24, g.W, g.h); } if (s.v.w) { m2Go4(ctx, b1.x + 13, b1.y, b1.x + 13, b1.y + 16 + 60 * s.v.w, '#0a7d46', 4); m2Tag(ctx, 'w', '', b1.x - 17, b1.y + 16, g.W, g.h); }
    m6xDot(ctx, b1, sm ? 6 : 7, '#0a7d46'); m6xPill(ctx, g, '動く点', b1.x + (sm ? 42 : 52), b1.y + 4, fz, '#0a7d46');
  }
  if (c === 'd') {
    var tb = x4Back(uu), M = [uu * tb / 2, 0], l = Math.min(t, tb), h = tb / 2, e1 = l < h ? [M[0] * l / h, 1 - l / h] : [M[0] + M[0] * (l - h) / h, (l - h) / h], end = t > tb - 1e-4;
    up(function () { m6xRing(ctx, g, 0, 1, t, M3C.front, 4.4); m6xRing(ctx, g, 0, -1, t, M3C.front2, 4.4); }); if (s.vi) dn(function () { m6xRing(ctx, g, 0, -1, t, M3C.virt, 2.4, [6, 5]); });
    x4Axes(ctx, g, sm); polyLine(ctx, [P([0, 1]), P([x1, 1])], '#14171c', 1.4, [7, 5]);
    if (s.pp && t > 0.02) { ln([0, 1], l < h ? e1 : M, M6C.l2, 3); if (l >= h) ln(M, e1, M6C.l2, 3); if (s.vi) ln([0, -1], l < h ? [e1[0], -e1[1]] : M, M6C.l2, 2.6, [8, 5]); }
    if (s.vi) { m6xDot(ctx, P([0, -1]), 4.4, '#5d6875'); srcTop(ctx, P([S[0], 0]).x, P([0, -1]).y, Math.cos(w * t), sm ? 0.55 : 0.7); m6xPill(ctx, g, '仮想波源', P([S[0], 0]).x + (sm ? 38 : 46), P([0, -1]).y, fz, '#6b5a12'); }
    var z = P(S); m6xDot(ctx, P([0, 1]), 4.4, '#5d6875'); if (uu && !end) m2Go4(ctx, z.x + 14, z.y - 17, z.x + 38 + 60 * uu, z.y - 17, '#d1352b', 4);
    if (end) { if (sm) m2Pill(ctx, '反射波が波源にもどった！', g.W / 2 + 40, 14, 11.5, '#8a5000'); else bubble(ctx, '反射波が波源にもどった！', z.x, z.y - 13, { size: 15 }); if (uu > 0.05 && !sm) { if (s.vi) { m6xPill(ctx, g, 'Vt′', P([M[0], 0]).x + 30, P([0, -0.16]).y, fz, '#a02b1f'); dotted(ctx, P([0, 1]).x, P([0, 1]).y, P([0, -1]).x, P([0, -1]).y, '#5d6875', [4, 4]); m6xPill(ctx, g, '2d', P([0, 0]).x - 20, P([0, 0.4]).y, fz); } m6xPill(ctx, g, 'ut′', (P([0, 1]).x + z.x) / 2, z.y + 13, fz, '#b3271e'); } }
  }
  if (s.vi && c === 'a') { var V = P([0, -1]); srcTop(ctx, V.x, V.y, U(t), sm ? 0.55 : 0.7); m6xPill(ctx, g, g.W < 330 ? 'P′' : '仮想波源 P′', V.x - (g.W < 330 ? 20 : sm ? 48 : 60), V.y, fz, '#6b5a12'); }
  var A = P(S), mv = c === 'c' || c === 'd'; srcTop(ctx, A.x, A.y, mv ? Math.cos(w * t) : U(t), sm ? 0.65 : 0.9); if (!(c === 'd' && t > x4Back(uu) - 1e-4)) m6xPill(ctx, g, mv ? '波源' : sm ? 'P' : '波源 P', A.x - (c === 'd' ? 0 : c === 'c' ? 34 : sm ? 19 : 42), A.y + (c === 'd' ? 22 : c === 'c' ? 0 : sm ? -12 : -14), fz + (sm ? 1 : 0));
  m6xPill(ctx, g, sm ? '領域 A' : '領域 A（速さ V）', 0, yB - 15, fz); m6xPill(ctx, g, sm ? '領域 B' : '領域 B（速さ V/2）', 0, g.h - 15, fz);
  if (!t && !s.playing) m2Pill(ctx, c === 'd' ? '▶ スタートで、波源を出た山を追いかける' : c === 'c' ? '▶ スタートで、波源と点が動く' : '▶ スタートで、波源から波が出る', g.W / 2 + (sm ? 0 : c === 'd' ? 60 : 110), 17, sm ? 10.5 : 13, '#a8560a');
}
function x4GraphD(s) {
  var q = m6xCv(s, 214); if (!q) return; var c = q.c, X = function (x) { return q.W / 2 + x / 8.6 * (q.W / 2 - 22); }, y0 = 184, Y = function (D) { return y0 - D / 2.15 * 154; }, n;
  for (n = 0; n < 4; n++) { var D = (2 * n + 1) / 4; polyLine(c, [{ x: 12, y: Y(D) }, { x: q.W - 16, y: Y(D) }], 'rgba(210,38,31,.28)', 1.2, [5, 4]); label(c, 'n = ' + n, 14, Y(D) - 8, { size: 10, align: 'left', color: '#a01a14' }); [-1, 1].forEach(function (k) { }); }
  axisArrow(c, 8, y0, q.W - 6, y0, '#14171c'); axisArrow(c, X(0), y0 + 4, X(0), 10, '#14171c'); sym(c, 'x', q.W - 12, y0 - 12, { size: 15 }); label(c, '経路差', X(0) + 9, 12, { size: 11, align: 'left' });
  [-8, -6, -4, -2, 2, 4, 6, 8].forEach(function (x) { polyLine(c, [{ x: X(x), y: y0 - 3 }, { x: X(x), y: y0 + 3 }], '#14171c', 1.2); if (!q.sm || x % 4 === 0) label(c, (x < 0 ? '−' : '') + Math.abs(x) + 'd', X(x), y0 + 14, { size: 10 }); }); label(c, '2d', X(0) - 6, Y(2) - 4, { size: 10, align: 'right' });
  plotD(c, function (u) { return Y(x4D((u - q.W / 2) / (q.W / 2 - 22) * 8.6, 1)); }, X(-8.6), X(8.6), '#14171c', 2.4); for (n = 0; n < 4; n++) [-1, 1].forEach(function (k) { m6xDot(c, { x: X(k * x4X(n)), y: Y((2 * n + 1) / 4) }, 4.8, '#d2261f'); });
  if (s.pR[1] === 1) { var z = s.pR[0]; polyLine(c, [{ x: X(z), y: y0 }, { x: X(z), y: Y(x4D(z, 1)) }], '#d1352b', 1.4, [4, 3]); m6xRd(c, X(z), Y(x4D(z, 1))); } label(c, q.sm ? '赤い点は 8 個' : '赤い点（弱めあう）は、全部で 8 個', q.W - 14, 30, { size: 11, align: 'right', color: '#a01a14' });
}
function x4GraphY(s) {
  var d = s.sc === 'd', u = d ? s.v.k : s.v.u, w = TAU * X4.f, T = d ? 2.32 : 3, tb = x4Back(u), rows = d ? [['波源の振動', '#14171c', function (t) { return Math.cos(w * t); }], ['もどってきた反射波', M6C.l2, function (t) { return Math.cos(w * (t - tb)); }]] : [['波源の振動', '#14171c', function (t) { return Math.cos(w * t); }, 1], ['波源の位置で観測される反射波', M6C.l2, function (t) { return Math.cos(w * x4TeR(u, t)); }, (1 - u) / (1 + u)], ['領域 B の動く点', '#0a7d46', function (t) { return Math.cos(w * x4TeB(u, s.v.w, t)); }, (1 - 2 * s.v.w) / (1 + u)]];
  var q = m6xCv(s, rows.length * 74 + 8); if (!q) return; var c = q.c, x0 = 12, x1 = q.W - 18, X = function (t) { return x0 + t / T * (x1 - x0 - 8); }, inv = function (z) { return (z - x0) / (x1 - x0 - 8) * T; };
  rows.forEach(function (r, i) { var my = 50 + i * 74, A = 20, f = function (z) { return my - A * r[2](inv(z)); }; axisArrow(c, x0, my, x1 + 8, my, '#8d9097'); sym(c, 't', x1 + 6, my + 13, { size: 13 }); c.save(); c.globalAlpha = 0.22; plotD(c, f, X(0), X(T), r[1], 2); c.restore(); plotD(c, f, X(0), X(s.t), r[1], 3); bead(c, X(s.t), f(X(s.t)), 5, r[1]); label(c, r[0] + (d ? '' : '　振動数 ' + (r[3] === 1 ? 'f' : fmt(r[3], 2) + 'f')), x0 + 4, my - A - 13, { size: q.sm ? 11 : 12, bold: true, color: r[1], align: 'left' }); });
  if (d) { polyLine(c, [{ x: X(tb), y: 24 }, { x: X(tb), y: 150 }], '#e07b18', 1.6, [5, 4]); var N = 4 / Math.sqrt(1 - u * u), k = Math.abs(N - 4.5) < 1e-6; label(c, k ? '逆位相！' : N < 4.0001 ? '同位相' : '', x1, 86, { size: 13, bold: true, align: 'right', color: k ? '#d2261f' : '#0a6b3c' }); }
}
function x4Right(s, R) {
  var c = s.sc, h, now = '', n2 = function (x) { return fmt(x, 2); };
  if (c === 'a') {
    var p = s.pR, D = x4D(p[0], p[1]), k = Math.round(D / 0.5 * 2) / 2, on = Math.abs(D / 0.5 - k) < 0.02, S = on && k === Math.round(k);
    now = '<p class="qnow m2now"><span class="qtag now">点 R</span><span class="nw">$x=' + n2(p[0]) + 'd$</span>、<span class="nw">$y=' + n2(p[1]) + 'd$</span>、<span class="nw">経路差 $=' + n2(D) + 'd=' + n2(D * 2) + '\\lambda_\\mathrm{A}$</span> → <b class="jg ' + (on ? (S ? 'S' : 'W') : 'N') + '">' + (on ? (S ? '強めあう' : '弱めあう') : 'その間') + '</b></p>';
    h = '<div class="qcard"><p class="qt">〔A〕(3) 反射波の道のり</p><p>$x$ 軸について P と対称な点を P′ $(0,\\,-d)$ とすると、P′ と R を結ぶ直線と $x$ 軸の交点が Q。PQ ＝ P′Q なので</p><div class="qeq key">$$\\mathrm{PQ}+\\mathrm{QR}=\\mathrm{P\'R}=\\sqrt{x^2+(y+d)^2}$$</div></div><div class="qcard"><p class="qt">〔A〕(4) 直線 $y=d$ の上で弱めあう条件</p><p>点 $(x,\\,d)$ への反射波の道のりは、(3) で $y=d$ とした $\\sqrt{x^2+(2d)^2}$。直接の波の道のりは $|x|$。領域 A の波長は $\\lambda_\\mathrm{A}=\\dfrac d2$ なので</p><div class="qeq key">$$\\sqrt{x^2+4d^2}-|x|=\\left(n+\\frac12\\right)\\frac d2$$</div>' + '</div>' +
      m6StCard({ k: 'x4', src: 'P', im: 'P′', wall: '境界', note: '<p><b>〔A〕(4) の個数</b>　$y$ 軸の上で、O は腹。腹は $\\dfrac{\\lambda_\\mathrm{A}}{2}=\\dfrac d4$ おきに $y=0,\\ \\dfrac d4,\\ \\dfrac d2,\\ \\dfrac{3d}{4},\\ d$。節はそのまん中の $y=\\dfrac d8,\\ \\dfrac{3d}{8},\\ \\dfrac{5d}{8},\\ \\dfrac{7d}{8}$ の 4 つ。</p><p>4 本の節線が、直線 $y=d$ と左右で 1 回ずつ交わるので、<b>8 個</b>。</p>' });
  } else if (c === 'b') {
    h = '<div class="qcard"><p class="qt">〔A〕(5) 波源と同じ位相の波面</p><p>P からの道のりが<b>波長の整数倍</b>だけ違う点は、P と同じ位相。領域 A では、P から $\\lambda_\\mathrm{A}=\\dfrac d2$ おき。</p><p>PO $=d$ は 2 波長分なので、O は P と同じ位相。領域 B でいちばん内側にあるのは、<b>P から 3 波長分</b>の波面。</p><table class="reltab grid1 m2tab"><tbody><tr><th>S</th><td class="l">O から領域 B の 1 波長 $\\lambda_\\mathrm{B}=\\dfrac d4$ 先<br>S $\\left(0,\\,-\\dfrac d4\\right)$</td></tr><tr><th>T</th><td class="l">$\\mathrm{PT}=3\\lambda_\\mathrm{A}$、$\\mathrm{PO}=2\\lambda_\\mathrm{A}$ より<br>$\\mathrm{OT}=\\sqrt5\\,\\lambda_\\mathrm{A}=\\dfrac{\\sqrt5}{2}d$<br>T $\\left(\\dfrac{\\sqrt5}{2}d,\\,0\\right)$</td></tr></tbody></table></div>' +
      '<div class="qcard"><p class="qt">〔A〕(5) 点 T での屈折角 $\\theta$</p><p>入射角を $\\phi$ とすると、屈折の法則から</p><div class="qeq key">$$\\frac{\\sin\\phi}{\\sin\\theta}=\\frac{V}{V/2}=2$$</div><p>図から $\\sin\\phi=\\dfrac{\\mathrm{OT}}{\\mathrm{PT}}=\\dfrac{\\sqrt5}{3}$ なので</p><div class="qeq key">$$\\sin\\theta=\\frac12\\sin\\phi=\\frac{\\sqrt5}{6}$$</div></div>';
  } else if (c === 'c') {
    var u = s.v.u, w = s.v.w; h = '<div class="qcard"><p class="qt">〔B〕(1) まず、O で観測される直接の波</p><p>波源から O への向きを正とすると、波源の速度は $-u$。</p><div class="qeq key">$$f_\\mathrm{O}=\\frac{V-0}{V-(-u)}f=\\frac{V}{V+u}\\cdot\\frac{2V}{d}$$</div></div><div class="qcard"><p class="qt">〔B〕(1) 波源の位置で観測される反射波</p><p>反射波は、<b>O を波源とする振動数 $f_\\mathrm{O}$ の波</b>と考える。観測者（もとの波源）は、速さ $u$ で遠ざかる。</p><div class="qeq key">$$f_\\mathrm{A}=\\frac{V-u}{V-0}f_\\mathrm{O}=\\frac{V-u}{V+u}\\cdot\\frac{2V}{d}$$</div></div><div class="qcard"><p class="qt">〔B〕(1) 領域 B を動く点</p><p>領域 B にも、O から振動数 $f_\\mathrm{O}$ の波が、速さ $\\dfrac V2$ で出ると考える。点は、速さ $w$ で遠ざかる。</p><div class="qeq key">$$f_\\mathrm{B}=\\frac{\\frac V2-w}{\\frac V2-0}f_\\mathrm{O}=\\frac{V-2w}{V+u}\\cdot\\frac{2V}{d}$$</div>' + m3Now('<span class="nw">$u=' + fmt(u, 1) + 'V$</span>、<span class="nw">$w=' + fmt(w, 1) + 'V$</span> → <span class="nw">$f_\\mathrm{A}=' + n2((1 - u) / (1 + u)) + 'f$、</span><span class="nw">$f_\\mathrm{B}=' + n2((1 - 2 * w) / (1 + u)) + 'f$</span>') + '</div>';
  } else {
    var U = s.v.k, N = 4 / Math.sqrt(1 - U * U), ok = Math.abs(N - 4.5) < 1e-6;
    h = '<div class="qcard"><p class="qt">〔B〕(2) もどるまでの時間 $t\'$</p><p>波が出てから、反射してもどるまでの間に、波源は右へ $ut\'$ 進む。波の道のりは、〔A〕(3) の式で $x=ut\'$、$y=d$ としたもの。これが $Vt\'$ に等しい。</p><div class="qeq">$$\\sqrt{(ut\')^2+(2d)^2}=Vt\'$$</div><div class="qeq key">$$t\'=\\frac{2d}{\\sqrt{V^2-u^2}}$$</div></div>' +
      '<div class="qcard"><p class="qt">〔B〕(3) 逆位相になる条件</p><p>時間のずれが周期 $T$ の整数倍なら同位相。だから、逆位相になるのは $t\'=\\left(m+\\dfrac12\\right)T$ のとき。$T=\\dfrac1f=\\dfrac{d}{2V}$ なので</p><div class="qeq key">$$\\frac{4V}{\\sqrt{V^2-u^2}}=m+\\frac12$$</div><p class="qnow m2now"><span class="qtag now">この図</span><span class="nw">$u=' + (U === X4.u0 ? '0.458' : fmt(U, U > 0.45 ? 2 : 1)) + 'V$</span>、<span class="nw">$\\dfrac{t\'}{T}=' + n2(N) + '$</span> → ' + (ok ? '<b class="jg W">逆位相</b>' : U === 0 ? '<b class="jg S">同位相</b>' : '<b class="jg N">その間</b>') + '</p><p>$0\\lt u\\lt\\dfrac V2$ のとき、左辺は 4 より大きく約 4.6 より小さい。あてはまるのは $m=4$ だけ。</p><div class="qeq key">$$u=\\frac{\\sqrt{17}}{9}V$$</div></div>';
  }
  h += m6xPoints(['反射波の道のりは、<b>対称な点 P′ からの直線</b>で考える。', '弱めあう点の数は、<b>$y$ 軸の上の定在波の節</b>の数から求める。', '動く波源の反射波は、<b>境界の点 O を新しい波源</b>と考えて、ドップラー効果を 2 回使う。']); m6xRight(s, R, now, h);
}
/* 問題・解答の図 */
function x4Fig(k, ctx, W, H) {
  var tri = k === 'tri', v = tri ? [-1.1, 2.2, -1.35, 1.45] : [-1.7, 1.9, -1.35, 1.7]; if (k === 'st') { m6St(ctx, W, H, 'x4'); return; } if (k === 'dp') { x4FigD(ctx, W, H); return; }
  var S = Math.min(W / (v[1] - v[0]), H / (v[3] - v[2])), g = { W: W, h: H, S: S, ox: W / 2 - (v[0] + v[1]) / 2 * S, oy: H / 2 + (v[2] + v[3]) / 2 * S }, P = m6xXY(g), sm = true, ln = function (a, b, c, w, d) { m6xLn(ctx, g, a, b, c, w, d); };
  ctx.fillStyle = '#e4eef8'; ctx.fillRect(0, 0, W, g.oy); ctx.fillStyle = '#b9c8dc'; ctx.fillRect(0, g.oy, W, H - g.oy); 
  if (k === 'f1') { m6xClip(ctx, 0, 0, W, g.oy, function () { [0.5, 1].forEach(function (r) { m6xRing(ctx, g, 0, 1, r, '#1663b5', 1.4); }); }); }
  if (k === 'f3') { var f = m6Front(X4.q, 1, 1.5).map(P); polyLine(ctx, f, '#c9670c', 3); }
  x4Axes(ctx, g, true);
  if (k === 'f2' || k === 'im') { var q = [0.6, 0], r = [1.32, 1.2]; ln([0, 1], q, M6C.l2, 2.2, k === 'f2' ? [6, 4] : null); ln(q, r, M6C.l2, 2.2, k === 'f2' ? [6, 4] : null); m6xDot(ctx, P(q), 3.6, '#14171c'); label(ctx, 'Q', P(q).x + 4, P(q).y + 13, { size: 12, bold: true }); m6xDot(ctx, P(r), 4.4, '#7a4fb8'); label(ctx, 'R (x, y)', P(r).x + 2, P(r).y - 14, { size: 12, bold: true }); if (k === 'im') { ln([0, -1], q, M6C.l2, 1.8, [6, 4]); m6xDot(ctx, P([0, -1]), 4.4, '#8a5a00'); label(ctx, 'P′ (0, −d)', P([0, -1]).x + 9, P([0, -1]).y + 3, { size: 12, bold: true, align: 'left' }); } }
  if (k === 'f3' || k === 'f3a') { if (k === 'f3a') { m6xClip(ctx, 0, 0, W, g.oy, function () { [0.5, 1, 1.5].forEach(function (r) { m6xRing(ctx, g, 0, 1, r, '#c9670c', r > 1.2 ? 2.6 : 1.4); }); }); polyLine(ctx, m6Front(X4.q, 1, 1.5).map(P), '#c9670c', 3); x4T(ctx, g, true, true); } else { var T = [Math.sqrt(5) / 2, 0], th = Math.asin(Math.sqrt(5) / 6), e = P([T[0] + 0.75 * Math.sin(th), -0.75 * Math.cos(th)]), a = P(T); polyLine(ctx, [P([T[0], 0.7]), P([T[0], -0.95])], '#14171c', 1.2, [5, 4]); m2Go4(ctx, a.x, a.y, e.x, e.y, '#14171c', 2.6); x4Arc(ctx, g, T, 34, Math.PI - th, Math.PI, M3C.r); sym(ctx, 'θ', a.x + 47 * Math.sin(th / 2), a.y + 47 * Math.cos(th / 2) + 4, { size: 15, color: M3C.r }); }
    label(ctx, 'T', P([Math.sqrt(5) / 2, 0]).x + 11, g.oy - 11, { size: 13, bold: true }); m6xDot(ctx, P([Math.sqrt(5) / 2, 0]), 4, '#c9670c'); m6xDot(ctx, P([0, -0.25]), 4, '#c9670c'); label(ctx, 'S', P([0, -0.25]).x + 11, P([0, -0.25]).y + 12, { size: 13, bold: true }); }
  if (tri) {      /* 〔B〕(2)：P₁ を出た波が、境界で反射して P₂ の波源にもどる。道のりは P₁′P₂ */
    ln([0, 1], [0.7, 0], M6C.l2, 2.4); ln([0.7, 0], [1.4, 1], M6C.l2, 2.4); ln([0, -1], [0.7, 0], M6C.l2, 2, [6, 4]); ln([0, 1], [1.4, 1], '#1663b5', 2, null); m6xDot(ctx, P([0, -1]), 4.4, '#8a5a00'); m6xDot(ctx, P([1.4, 1]), 5, '#d1352b'); dimV(ctx, P([-0.32, 0]).x, P([0, 1]).y, P([0, -1]).y, '#5d6875', '', 1); m2Pill(ctx, '2d', P([-0.32, 0]).x, P([0, 0.3]).y, 12, '#14171c');
    label(ctx, 'P₁′', P([0, -1]).x + 15, P([0, -1]).y + 6, { size: 12, bold: true }); label(ctx, 'P₂（もどったとき）', P([1.4, 1]).x + 2, P([0, 1]).y - 14, { size: 12, bold: true }); m2Pill(ctx, 'ut′', P([0.7, 1]).x, P([0, 0.88]).y + 4, 12, '#1663b5'); m2Pill(ctx, 'Vt′', P([0.35, 0]).x + 22, P([0, -0.55]).y, 12, '#a02b1f');
  }
  m6xDot(ctx, P([0, 1]), 4.6, '#14171c'); label(ctx, tri ? 'P₁（出たとき）' : 'P (0, d)', tri ? P([-0.6, 1]).x : P([0, 1]).x - 9, tri ? P([0, 1]).y - 14 : P([0, 1]).y + (k === 'f1' || k === 'f3a' ? -12 : 0), { size: 12, bold: true, align: tri ? 'center' : 'right' });
  label(ctx, '領域 A', 8, g.oy - 13, { size: 12, align: 'left' }); label(ctx, '領域 B', 8, H - 13, { size: 12, align: 'left' });
}
/* 〔B〕(1)：3 つの場面。波源・観測者の動きと、正の向き（波源 → 観測者） */
function x4FigD(ctx, W, H) {
  var w = W / 3, sm = W < 420, fz = sm ? 10 : 11.5, yO = H * 0.62; ctx.fillStyle = '#e4eef8'; ctx.fillRect(0, 0, W, yO); ctx.fillStyle = '#b9c8dc'; ctx.fillRect(0, yO, W, H - yO); polyLine(ctx, [{ x: 0, y: yO }, { x: W, y: yO }], '#14171c', 2);
  [['直接の波（O で観測）', 0.25, 1, 0, '波源', '観測者 O'], ['反射波（波源で観測）', 0.25, 1, 1, '観測者', '波源 O（f_O）'], ['領域 B に入る波', 0.84, 0, 1, '観測者', '波源 O（f_O）']].forEach(function (q, i) {
    var x = w * (i + 0.42), y = H * q[1], a = q[3] ? yO : y, b = q[3] ? y : yO, dir = b > a ? 1 : -1, xr = x + w * 0.4; if (i) polyLine(ctx, [{ x: w * i, y: 0 }, { x: w * i, y: H }], '#fff', 3); label(ctx, q[0], w * (i + 0.5), 13, { size: fz, bold: true }); polyLine(ctx, [{ x: x, y: y }, { x: x, y: yO }], '#5d6875', 1.4, [4, 3]);
    m6xDot(ctx, { x: x, y: y }, 5.5, q[4] === '波源' ? '#14171c' : '#0a7d46'); m6xDot(ctx, { x: x, y: yO }, 5.5, q[4] === '波源' ? '#0a7d46' : '#14171c'); label(ctx, q[4], x - 9, y + (q[2] ? 3 : -1), { size: fz, align: 'right', bold: true }); m2Pill(ctx, q[5].replace('（f_O）', ''), x - (sm ? 6 : 26), yO + (q[2] ? 17 : -16), fz, '#14171c');
    m2Go4(ctx, x + 11, y, x + 11, y + (q[2] ? -26 : 26), q[2] ? '#d1352b' : '#0a7d46', 3.4); sym(ctx, q[2] ? 'u' : 'w', x + 23, y + (q[2] ? -16 : 18), { size: 15, color: q[2] ? '#d1352b' : '#0a7d46' });
    m2Go4(ctx, xr, a + dir * 14, xr, b - dir * 12, '#1663b5', 2.6); label(ctx, '正の', xr - 4, (a + b) / 2 - 7, { size: fz, align: 'right', color: '#1663b5' }); label(ctx, '向き', xr - 4, (a + b) / 2 + 7, { size: fz, align: 'right', color: '#1663b5' });
  });
}
function x4Prob() {
  return '<h4 class="exh">問題の設定</h4><div class="exbox"><p>水面を $xy$ 平面とする。$x$ 軸を境に水深が変わり、領域 A（$y\\gt0$）では波の速さが $V$、領域 B（$y\\lt0$）では $\\dfrac V2$ である。波の反射と屈折は境界だけで起こり、反射で波の位相は変わらないとする。</p></div><div class="ex3">' + exFig('f1', 0.85, '図 1　領域と波源') + exFig('f2', 0.85, '図 2　反射して R に届く波') + exFig('f3', 0.85, '図 3　領域 B の波面') + '</div>' +
    '<h4 class="exh">〔A〕波源が止まっている場合</h4><p>領域 A の点 P $(0,\\,d)$ に波源を置き、一定の周期で振動させて、円形の波を広げる（図 1）。</p><ol class="exol"><li>領域 A での波長は $\\dfrac d2$ であった。波源の振動数を $V$、$d$ で表せ。また、同じ波源を領域 B に置いたとき、出る波の波長を求めよ。</li><li>波長に比べて水深がとても浅いとき、波の速さ $v$ は、重力加速度の大きさ $g$ と水深 $h$ を使って $v=g^ah^b$ と書ける。両辺の単位を比べて、定数 $a$、$b$ を求めよ。また、領域 A の水深は、領域 B の水深の何倍か。</li><li>P を出た波が、境界の点 Q で反射して、点 R $(x,\\,y)$ に届く（図 2）。Q の位置は反射の法則で決まる。道のり PQ ＋ QR を、$x$、$y$、$d$ で表せ。</li><li>直線 $y=d$ の上の点 $(x,\\,d)$ で、直接届く波と反射波が弱めあう条件を、$x$、$d$ と整数 $n$ で表せ。また、このような点は、直線 $y=d$ の上に何個あるか。</li><li>領域 B の中で、波源と同じ位相になっている波面のうち、O に最も近いものを考える。この波面と $x$ 軸（$x\\gt0$）の交点を T、$y$ 軸との交点を S、T での屈折角を $\\theta$ とする（図 3）。S と T の座標、$\\sin\\theta$ を求めよ。</li></ol>' +
    '<h4 class="exh">〔B〕波源が動いている場合</h4><p>〔A〕と同じ振動数の波源が、一定の速さ $u$ で動いている。ただし $u\\lt\\dfrac V2$ とする。</p><ol class="exol"><li>波源が、領域 A の $y$ 軸の上を、正の向きに動いている。波源の位置で観測される反射波の振動数を、$V$、$u$、$d$ で表せ。また、領域 B の $y$ 軸の上を、負の向きに一定の速さ $w$ で動く点で観測される波の振動数を、$V$、$u$、$w$、$d$ で表せ。</li><li>次に、波源が、領域 A の直線 $y=d$ の上を右向きに動いている。波源を出た波が境界で反射し、波源にもどるまでの時間を、$V$、$u$、$d$ で表せ。</li><li>(2) のとき、波源の振動と、反射して波源にもどった波が逆位相になる条件を、$u$、$V$ と整数 $m$ で表せ。また、この条件を満たす $u$ をすべて求めよ。</li></ol>';
}
function x4Ans() {
  return '<h4 class="exh">〔A〕波源が止まっている場合</h4>' + exQA('〔A〕(1) 振動数と、領域 B での波長', '振動数 $\\dfrac{2V}{d}$、波長 $\\dfrac d4$', '<p>波源の振動数を $f$ とすると、領域 A では $V=f\\cdot\\dfrac d2$。よって $f=\\dfrac{2V}{d}$。</p><p>領域 B に置いたときの波長を $\\lambda_\\mathrm{B}$ とすると、波の速さは $\\dfrac V2$ なので $\\dfrac V2=f\\lambda_\\mathrm{B}$。よって $\\lambda_\\mathrm{B}=\\dfrac{V}{2f}=\\dfrac d4$。</p>') +
    exQA('〔A〕(2) $a$、$b$ と水深の比', '$a=\\dfrac12$、$b=\\dfrac12$、4 倍', '<p>速さの単位は m·s⁻¹、重力加速度は m·s⁻²、水深は m なので、両辺の単位は $[\\mathrm{m\\cdot s^{-1}}]=[\\mathrm{m\\cdot s^{-2}}]^a\\times[\\mathrm{m}]^b$。</p><p>m について $1=a+b$、s について $-1=-2a$。よって $a=b=\\dfrac12$、つまり $v=\\sqrt{gh}$。</p><p>領域 A と B の速さの比は $\\dfrac{v_\\mathrm{A}}{v_\\mathrm{B}}=\\sqrt{\\dfrac{h_\\mathrm{A}}{h_\\mathrm{B}}}=2$ なので、$\\dfrac{h_\\mathrm{A}}{h_\\mathrm{B}}=4$ 倍。</p>') +
    exQA('〔A〕(3) 反射波の道のり', '$\\sqrt{x^2+(y+d)^2}$', exFig('im', 0.8, '図 a　$x$ 軸について P と対称な点 P′', 380) + '<p>入射角と反射角が等しいので、$x$ 軸について P と対称な点を P′ $(0,\\,-d)$ とすると、P′ と R を結ぶ直線が $x$ 軸と交わる点が Q である。</p><p style="text-align:center">PQ ＋ QR ＝ P′Q ＋ QR ＝ P′R $=\\sqrt{x^2+(y+d)^2}$</p>') +
    exQA('〔A〕(4) 弱めあう条件と個数', '$\\sqrt{x^2+4d^2}-|x|=\\left(n+\\dfrac12\\right)\\dfrac d2$（$n=0,1,2,3$）、8 個', '<p>点 $(x,\\,d)$ に直接届く波の道のりは $|x|$、反射波の道のりは (3) で $y=d$ とした $\\sqrt{x^2+(2d)^2}$。反射で位相は変わらないので、経路差が半波長の奇数倍のときに弱めあう。領域 A の波長は $\\lambda_\\mathrm{A}=\\dfrac d2$ だから、条件は上の式になる。</p><p><b>個数は、$y$ 軸の上の干渉から考える。</b>P と O の間では、直接の波と反射波が逆向きに進み、定在波ができる。</p>' + exFig('st', 0.63, '図 b　P と O の間の腹（○）と節（×）、節から出る節線（赤い破線）', 480) + '<p>反射で位相が変わらない（自由端）ので、O は腹。そこから $\\dfrac{\\lambda_\\mathrm{A}}{2}=\\dfrac d4$ おきに腹が並び、$y=0,\\ \\dfrac d4,\\ \\dfrac d2,\\ \\dfrac{3d}{4},\\ d$（$y=d$ は波源 P）。節は、隣りあう腹のまん中なので $y=\\dfrac d8,\\ \\dfrac{3d}{8},\\ \\dfrac{5d}{8},\\ \\dfrac{7d}{8}$ の 4 個。</p><p>それぞれの節を節線が 1 本ずつ通り、直線 $y=d$ と左右で 1 回ずつ交わる。よって $4\\times2=8$ 個。</p><p class="exalt"><b>別の解き方</b>　$x\\gt0$ のとき、経路差は $x=0$ で $2d$、$x$ が大きくなると 0 に近づく。$0\\lt\\left(\\dfrac12+n\\right)\\dfrac d2\\lt2d$ より $0\\lt1+2n\\lt8$ なので、$n=0,1,2,3$ の 4 個。$x\\lt0$ でも 4 個あるので、合わせて 8 個。</p>') +
    exQA('〔A〕(5) S、T の座標と $\\sin\\theta$', 'S $\\left(0,\\,-\\dfrac d4\\right)$、T $\\left(\\dfrac{\\sqrt5}{2}d,\\,0\\right)$、$\\sin\\theta=\\dfrac{\\sqrt5}{6}$', '<p>P からの道のりが波長の整数倍だけ違う点は、P と同じ位相になる。</p>' + exFig('f3a', 0.8, '図 c　P と同じ位相の波面と、T での入射角 $\\phi$・屈折角 $\\theta$', 380) + '<p><b>S</b>：領域 A では、P から $\\lambda_\\mathrm{A}=\\dfrac d2$ おきに同じ位相の点がある。PO $=d$ は 2 波長分なので、O も同じ位相。S は、O からさらに領域 B の 1 波長 $\\lambda_\\mathrm{B}=\\dfrac d4$ だけ進んだ点で、P から 3 波長分にあたる。</p><p><b>T</b>：S と同じ波面の上にあるので、P から 3 波長分。$\\mathrm{PT}=3\\lambda_\\mathrm{A}$、$\\mathrm{PO}=2\\lambda_\\mathrm{A}$ より $\\mathrm{OT}=\\sqrt{(3\\lambda_\\mathrm{A})^2-(2\\lambda_\\mathrm{A})^2}=\\sqrt5\\,\\lambda_\\mathrm{A}=\\dfrac{\\sqrt5}{2}d$。</p><p><b>屈折角</b>：T での入射角を $\\phi$ とすると、屈折の法則から $\\dfrac{\\sin\\phi}{\\sin\\theta}=\\dfrac{V}{V/2}=2$。図 c から $\\sin\\phi=\\dfrac{\\mathrm{OT}}{\\mathrm{PT}}=\\dfrac{\\sqrt5}{3}$ なので、$\\sin\\theta=\\dfrac12\\sin\\phi=\\dfrac{\\sqrt5}{6}$。</p>') +
    '<h4 class="exh">〔B〕波源が動いている場合</h4>' + exQA('〔B〕(1) 観測される振動数', '反射波 $\\dfrac{V-u}{V+u}\\cdot\\dfrac{2V}{d}$、領域 B の点 $\\dfrac{V-2w}{V+u}\\cdot\\dfrac{2V}{d}$', exFig('dp', 0.52, '図 d　3 つの場面での、波源・観測者の動きと正の向き', 520) + '<p><b>O で観測される直接の波</b>：波源から O への向きを正とすると、波源の速度は $-u$。その振動数は $f_\\mathrm{O}=\\dfrac{V-0}{V-(-u)}f=\\dfrac{V}{V+u}\\cdot\\dfrac{2V}{d}$。</p><p><b>反射波</b>：O を波源とする振動数 $f_\\mathrm{O}$ の波を、速さ $u$ で遠ざかる観測者（もとの波源）が観測すると考える。$f_\\mathrm{A}=\\dfrac{V-u}{V-0}f_\\mathrm{O}=\\dfrac{V-u}{V+u}\\cdot\\dfrac{2V}{d}$。</p><p><b>領域 B の点</b>：O から振動数 $f_\\mathrm{O}$ の波が、領域 B を速さ $\\dfrac V2$ で進む。それを、速さ $w$ で遠ざかる観測者が観測するので、$f_\\mathrm{B}=\\dfrac{\\frac V2-w}{\\frac V2-0}f_\\mathrm{O}=\\dfrac{V-2w}{V+u}\\cdot\\dfrac{2V}{d}$。</p>') +
    exQA('〔B〕(2) もどるまでの時間', '$\\dfrac{2d}{\\sqrt{V^2-u^2}}$', '<p>求める時間を $t\'$ とする。その間に、波源は右へ $ut\'$ 進む。</p>' + exFig('tri', 0.72, '図 e　P₁ で出た波が、境界で反射して、P₂ まで動いた波源にもどる', 420) + '<p>波の道のりは、〔A〕(3) の式で $x=ut\'$、$y=d$ とした $\\sqrt{(ut\')^2+(2d)^2}$。これが、波の進んだ距離 $Vt\'$ に等しい。</p><p style="text-align:center">$\\sqrt{(ut\')^2+(2d)^2}=Vt\'$　より　$t\'=\\dfrac{2d}{\\sqrt{V^2-u^2}}$</p>') +
    exQA('〔B〕(3) 逆位相になる条件と $u$', '$\\dfrac{4V}{\\sqrt{V^2-u^2}}=m+\\dfrac12$（$m=0,1,2,\\cdots$）、$u=\\dfrac{\\sqrt{17}}{9}V$', '<p>波源の振動の周期を $T$ とする。もどった波は $t\'$ だけ前の波源の振動を伝えるので、$t\'$ が $T$ の整数倍なら同位相、<b>$t\'=\\left(m+\\dfrac12\\right)T$ なら逆位相</b>。</p><p>$T=\\dfrac1f=\\dfrac{d}{2V}$ と (2) の $t\'$ を入れると、$\\dfrac{4V}{\\sqrt{V^2-u^2}}=m+\\dfrac12$　…①</p><p>$0\\lt u\\lt\\dfrac V2$ のとき $\\dfrac{\\sqrt3}{2}V\\lt\\sqrt{V^2-u^2}\\lt V$ なので、$4\\lt\\dfrac{4V}{\\sqrt{V^2-u^2}}\\lt\\dfrac{8}{\\sqrt3}\\fallingdotseq4.6$。①の右辺がこの間に入るのは $m=4$ だけ。</p><p style="text-align:center">$\\dfrac{4V}{\\sqrt{V^2-u^2}}=\\dfrac92$　より　$u=\\dfrac{\\sqrt{17}}{9}V$</p>');
}
