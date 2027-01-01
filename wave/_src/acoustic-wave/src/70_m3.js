/* ===== 70_m3.js ===== */
/* =========================================================================
   70_m3.js … モード③ ドップラー効果　③-1 音源が動く（a3s1）／③-2 観測者が動く（a3s2）／③-3 両方動く（a3s3）
   ・3 列：左＝左の観測者の式、中央＝1 次元（y-x 図。大きく）と 2 次元（横から見た波面。地面つき）、右＝右の観測者の式。下に公式と解説。3 次元はやめた（2027-01-01 千葉さん）
   ・④-3 風の影響（a4s3、kind ＝ 'W'）も、この部品で作る。風 q.wd〔m/s、右向き＋〕。空気といっしょに動く立場で考える
   ・★ 速度は「右向きの成分」S・L・R で持ち、式に入れるときに「音源 → 観測者」を正とする値（右の人は そのまま、左の人は符号が逆）に直す
   ・図の長さは m（横 6.6 m）、時間は実際の 1/K。初めの 4 周期は全員静止、そのあと同時に動き出す。音は、ずっと前から出ている
   ・場所 (x, y) の変位 ＝ sin 2πf·te。te：いま着いた音が音源を出た時刻（近似なし。距離による弱まりは描かない）
   ========================================================================= */
'use strict';
var A3 = { V: 340, f: 680, K: 500, L: 6.6, z: 0.66, VOL: 0.35, C: { S: '#d1352b', L: '#1663b5', R: '#0a7d46', W: '#0b7f9c' } }; A3.fs = A3.f / A3.K; A3.h = 4 / A3.fs;
function a3Vel(s) { var d = s.dir, v = s.v, k = s.def.kind; return k === 'S' ? { S: d.vS * v.vS, L: 0, R: 0 } : k === 'O' ? { S: 0, L: d.vO * v.vO, R: d.vO * v.vO } : { S: d.vS * v.vS, L: d.vL * v.vL, R: d.vR * v.vR }; }
/* w：図の中の速度〔m/s〕、x0：初めの位置。動く向きの側に、動く場所をあけておく */
function a3Q(s) {
  var v = a3Vel(s), k = s.def.kind, g = function (x) { return x > 0 ? 1 : x < 0 ? -1 : 0; }, K = A3.K, q = { v: v, w: { S: v.S / K, L: v.L / K, R: v.R / K } };
  q.x0 = k === 'S' ? { S: -2.2 * g(v.S), L: -4.3, R: 4.3 } : k === 'O' ? { S: 0, L: [-1.8, -3, -4.1][g(v.L) + 1], R: [4.1, 3, 1.8][g(v.R) + 1] } : { S: -1.3 * g(v.S), L: [-3.3, -4.2, -4.5][g(v.L) + 1], R: [4.5, 4.2, 3.3][g(v.R) + 1] };
  ['S', 'L', 'R'].forEach(function (c) { q.x0[c] *= A3.z; }); q.wd = k === 'W' ? s.dir.w * s.v.w : 0; q.wk = q.wd / K; return q;
}
function a3X(q, k, t) { return q.x0[k] + q.w[k] * Math.max(0, t - A3.h); }
function a3End(q) { var T = 12, m = function (a, w) { if (w > 0 && a > 0) T = Math.min(T, a / w); }; m(q.x0.R - q.x0.S - 0.7, q.w.S - q.w.R); m(q.x0.S - q.x0.L - 0.7, q.w.L - q.w.S); ['S', 'L', 'R'].forEach(function (k) { m(3.1 - q.x0[k], q.w[k]); m(3.1 + q.x0[k], -q.w[k]); }); return Math.floor((A3.h + T) * 10) / 10; }
/* いま (x, y) に着いた音が、音源を出た時刻 */
function a3Te(q, x, y, t) { var Vs = A3.V / A3.K; if (t > A3.h) { var te = t - DOP.tau(x - a3X(q, 'S', t), y, (q.w.S - q.wk) / Vs) / Vs; if (te >= A3.h) return te; } return t - DOP.tau(x - q.x0.S, y, -q.wk / Vs) / Vs; }
function a3U(q, x, y, t) { return Math.sin(TAU * A3.fs * a3Te(q, x, y, t)); }
function a3Crest(q, t, rmax) { var o = [], n = Math.floor(A3.fs * t - 0.25 + 1e-9), te, r; for (; o.length < 80; n--) { te = (n + 0.25) / A3.fs; r = A3.V / A3.K * (t - te); if (r > rmax) break; o.push({ x: a3X(q, 'S', te) + q.wk * (t - te), r: r, te: te }); } return o; }
/* 観測者 k が、いま聞いている音の振動数。音を出したときの音源の速度と、いまの観測者の速度で決まる */
function a3Now(q, k, t) { var sg = k === 'R' ? 1 : -1, te = a3Te(q, a3X(q, k, t), 0, t); return DOP.f(A3.f, A3.V + sg * q.wd, te >= A3.h ? sg * q.v.S : 0, t >= A3.h ? sg * q.v[k] : 0); }
function a3F(q, k) { var sg = k === 'R' ? 1 : -1; return DOP.f(A3.f, A3.V + sg * q.wd, sg * q.v.S, sg * q.v[k]); }
/* 動き出してから、観測者が受け取った波の数（1 周期ぶんで 1 個） */
function a3N(q, k, t) { var c = function (t) { return A3.fs * a3Te(q, a3X(q, k, t), 0, t); }; return t <= A3.h ? 0 : Math.floor(c(t) - c(A3.h) + 1e-6); }

/* ---------- 節の定義（3 つ共通）---------- */
var A3V = [10, 20, 34, 68, 102, 136, 170], A3VF = function (x) { return x + ' m/s' + (x % 34 ? '' : '（' + fmt(x / 340, 1) + '$V$）'); };
function a3Def(o) {
  return Object.assign({
    mode: 'mode3', strobe: false, noReal: true,
    onChanged: function (s) { a3Snd(s, true); return 'keepT'; },
    onDefaults: function (s) { a3Sync(s); s.resize(); a3Snd(s, true); },
    tEnd: function (s) { return a3End(a3Q(s)); }, tFmt: function (t) { return fmt(t / A3.K * 1000, 1) + ' ms'; }, height: function () { return 8; }, buttons: [],
    afterBuild: a3Build, draw: a3Draw,
    right: function (s) { if (s.colL) a3Cols(s); }
  }, o, { init: function (s) { s.dir = Object.assign({}, o.dir0); s.one = o.kind !== 'W'; s.pred = null; } });
}
DEFS.a3s1 = a3Def({
  id: 'a3s1', num: 1, kind: 'S', title: '音源が動くとき', short: '音源が動くとき', dir0: { vS: 1 },
  desc: '音源が動きながら音を出すと、前と後ろで<b>波長</b>が変わる。<span class="todo">スタートを押して、左と右の波長と振動数を比べよう。次に、音源の動く向きを変えてみよう。</span>',
  varCols: [['vS']], names: { vS: ['音源（救急車）', 'S'] },
  vars: [{ k: 'vS', label: '音源の速さ', aria: '音源の速さ', stops: [20, 34, 68, 102, 136, 170, 204, 238, 272, 306], prop: true, ticks: [[20, '20'], [102, '102'], [306, '306']], tu: 'm/s', def: 102, fmt: A3VF }]
});
DEFS.a3s2 = a3Def({
  id: 'a3s2', num: 2, kind: 'O', title: '観測者が動くとき', short: '観測者が動くとき', dir0: { vO: 1 },
  desc: '音源は止まっているので、波長は変わらない。観測者が動くと、<b>1 秒間に受け取る波の数</b>が変わる。<span class="todo">スタートを押して、警報機に近づく人と遠ざかる人の「受け取った波の数」を比べよう。</span>',
  varCols: [['vO']], names: { vO: ['左右の電車（観測者）', 'L'] },
  vars: [{ k: 'vO', label: '電車の速さ', aria: '電車の速さ', stops: A3V, prop: true, ticks: [[10, '10'], [68, '68'], [170, '170']], tu: 'm/s', def: 68, fmt: A3VF }]
});
DEFS.a3s3 = a3Def({
  id: 'a3s3', num: 3, kind: 'B', title: '両方動くとき', short: '両方動くとき', dir0: { vL: -1, vS: 1, vR: -1 },
  desc: '音源が動くと波長が変わり、観測者が動くと受け取る波の数が変わる。両方動くときは、この 2 つを 1 つの式にまとめる。<span class="todo">3 つの向きと速さを変えて、式の符号と、音の高さがどう変わるか確かめよう。</span>',
  varCols: [['vL'], ['vS'], ['vR']], names: { vL: ['左の観測者', 'L'], vS: ['音源（救急車）', 'S'], vR: ['右の観測者', 'R'] },
  vars: [['vL', '左の観測者の速さ', 34], ['vS', '音源の速さ', 68], ['vR', '右の観測者の速さ', 34]].map(function (p) { return { k: p[0], label: '速さ', aria: p[1], stops: A3V, prop: true, ticks: [[10, '10'], [p[2], String(p[2])], [170, '170']], tu: 'm/s', def: p[2], fmt: A3VF }; })
});
function a3Build(s) {
  var art = document.getElementById(s.def.id), d = s.def, n = d.varCols.length; art.classList.add('wide1', 'dop'); s.cv.style.display = 'none'; s.cw.classList.add('bare'); s.varbox.classList.add('dopv', 'n' + n); defAtEnd(s);
  s.segs = d.varCols.map(function (c, i) {
    var k = c[0], h = el('div', 'dophd'), nm = d.names[k]; h.appendChild(el('b', '', nm[0])); h.firstChild.style.color = A3.C[nm[1]]; s.varbox.querySelector('.vcol' + i).insertAdjacentElement('afterbegin', h);
    return segBtns(h, nm[0] + 'の動く向き', [[-1, '← 左へ'], [0, '静止'], [1, '右へ →']], function () { return s.dir[k]; }, function (x) { s.dir[k] = x; a3Sync(s); a3Snd(s, true); s.resetT(); a3Draw(s); a3Cols(s); });
  });
  if (d.kind === 'S') { var b = el('button', 'b viewbtn', '救急車の速さ 20 m/s にする'); b.type = 'button'; b.addEventListener('click', function () { s.v.vS = 20; s.syncSliders(true); s.changed('vS'); }); s.varbox.querySelector('.dophd').appendChild(b); }
  /* 🔊：もとの音（音源のそば）。左右の人の音は、それぞれの列のボタン */
  var sr = el('div', 'spkrow'), btn = function (k, name) { var b = el('button', 'b spk', name); b.type = 'button'; b.dataset.n = name; b.addEventListener('click', function () { b.classList.remove('pushme'); if (AUDIO.owner() === d.id && s.hear === k) AUDIO.stop(); else { s.hear = k; a3Snd(s, false); } a3SpkSync(s); }); return b; };
  s.spk = btn('S', '🔊 もとの音（680 Hz）'); s.spL = btn('L', '🔊 左の人が聞く音'); s.spR = btn('R', '🔊 右の人が聞く音'); s.spL.classList.add('pushme'); s.spR.classList.add('pushme'); sr.appendChild(s.spk); spkVol(s.spk, d.id); s.L.querySelector('.playbar').insertBefore(sr, s.bDef); AUDIO.onChange(function () { a3SpkSync(s); });
  /* 3 列 */
  var g = el('div', 'dop3'), col = function (k, name) { var c = el('div', 'dopcol dc' + k), t = el('div', 'dopf'); c.appendChild(el('p', 'dopn', name)); c.appendChild(t); c.appendChild(k === 'L' ? s.spL : s.spR); if (d.kind !== 'S') { var p = el('p', 'dopcnt', '動き出してから<wbr>受け取った波<br><b>0</b> 個'); c.appendChild(p); s['cnt' + k] = p.querySelector('b'); } s['col' + k] = t; return c; };
  var mid = el('div', 'dopmid'); s.c1 = el('canvas', 'dopc1'); s.c1.setAttribute('aria-label', '音源と観測者を結ぶ直線の上の y-x 図'); s.c2 = el('canvas', 'dopc2'); s.c2.setAttribute('aria-label', '波面を横から見た図'); mid.appendChild(s.c1); mid.appendChild(s.c2);
  g.appendChild(col('L', '左の観測者')); g.appendChild(mid); g.appendChild(col('R', '右の観測者')); s.cw.appendChild(g); s.g3 = g;
  if (d.kind === 'W') a43Build(s);
  s.exp = el('div', 'dopexp', mathify(A3EXP[d.kind])); var nt = slowNote(s, '※ 実際の約 1/' + A3.K + ' の速さで描いている。音が遠くで弱まる様子と、地面での反射は描いていない。吹き出しは、いま届いている音の振動数。'); nt.insertAdjacentElement('afterend', s.exp); s.wcv = s.exp.querySelector('.whycv'); if (d.kind === 'S') { a3Shock(s.exp.querySelector('.shockcv')); }
  a3Sync(s); a3SpkSync(s);
}
function a3Sync(s) { if (!s.segs) return; s.segs.forEach(function (g) { g.sync(); }); s.c1.style.display = s.one ? '' : 'none'; if (s.def.kind === 'W') a43Sync(s); }
function a3Snd(s, re) { if (re && AUDIO.owner() !== s.def.id) return; var q = a3Q(s); AUDIO.play(s.def.id, [{ f: s.hear === 'S' ? A3.f : a3F(q, s.hear) }], A3.VOL); }
function a3SpkSync(s) { [['S', s.spk], ['L', s.spL], ['R', s.spR]].forEach(function (p) { if (!p[1]) return; var on = AUDIO.owner() === s.def.id && s.hear === p[0]; p[1].textContent = on ? '■ 音を止める' : p[1].dataset.n; p[1].classList.toggle('on', on); }); }
/* ---------- 左右の列の式 ---------- */
function a3Sg(x) { return x === 0 ? '0' : (x > 0 ? '+' : '-') + Math.abs(x); }
function a3Neg(x) { return x < 0 ? '(-' + Math.abs(x) + ')' : String(x); }      /* 負の値は、かっこを付けて代入した形を見せる（2027-01-01 千葉さん） */
function a3Num(x, w) { return '340' + (w ? '+' + a3Neg(w) : '') + (x ? '-' + a3Neg(x) : ''); }      /* V ＋ w − v に代入した形 */
function a3Cols(s) {
  var q = a3Q(s), k0 = s.def.kind, hide = k0 === 'W' && s.pred === null;
  ['L', 'R'].forEach(function (k) {
    var sg = k === 'R' ? 1 : -1, vS = sg * q.v.S + 0, vO = sg * q.v[k] + 0, wd = sg * q.wd + 0, lam = (A3.V + wd - vS) / A3.f, f = a3F(q, k), c = A3.C[k], ar = '<span class="dopar" aria-hidden="true">' + (sg > 0 ? '<i class="ln"></i><i class="hd r"></i><i class="pl">＋</i>' : '<i class="pl">＋</i><i class="hd l"></i><i class="ln"></i>') + '</span>';
    var vr = function (n, v, who) { return '<p class="dopv1"><span>$' + n + '=' + a3Sg(v) + '$ m/s</span><small>' + (v === 0 ? who : '正の向きと' + (v > 0 ? '同じ' : '反対')) + '</small></p>'; }, VV = k0 === 'W' ? 'V+w' : 'V';
    var same = Math.abs(f - A3.f) < 1e-6, h = '<div class="doppos">' + ar + '<small>正の向き<wbr>（音源 → 観測者）は<b>' + (sg > 0 ? '右' : '左') + '</b></small></div><div class="dopb">' + (k0 === 'W' ? vr('w', wd, '風はない') : '') + (k0 !== 'O' ? vr('v_\\mathrm{S}', vS, '音源は静止') : '') + (k0 !== 'S' ? vr('v_\\mathrm{O}', vO, '観測者は静止') : '') + '</div>' +
      '<div class="dopb"><small>波長</small><p class="dopeq">$\\lambda\'=\\dfrac{' + (k0 === 'O' ? 'V' : VV + '-v_\\mathrm{S}') + '}{f}$<span class="nw">$=\\dfrac{' + a3Num(vS, wd) + '}{680}$</span></p><p class="dopvr"><b class="dopval" style="color:' + c + '">' + sig(lam * (1 + 1e-9), 2) + ' m</b><small>' + (Math.abs(lam - 0.5) < 1e-9 ? 'もとの 0.50 m と同じ' : 'もとの 0.50 m より<b>' + (lam < 0.5 ? '短い' : '長い') + '</b>') + '</small></p></div>' +
      '<div class="dopb"><small>振動数</small><p class="dopeq">$f\'=\\dfrac{' + (k0 === 'S' ? 'V' : VV + '-v_\\mathrm{O}') + '}{' + (k0 === 'O' ? 'V' : VV + '-v_\\mathrm{S}') + '}f$<span class="nw">$=\\dfrac{' + a3Num(vO, wd) + '}{' + a3Num(vS, wd) + '}\\times 680$</span></p><p class="dopvr"><b class="dopval" style="color:' + c + '">' + (hide ? '？' : Math.round(f)) + ' Hz</b><small>' + (hide ? '上で予想すると出る' : same ? 'もとの 680 Hz と同じ' : 'もとの 680 Hz より<b>' + (f > A3.f ? '高い' : '低い') + '</b>') + '</small></p></div>';
    s['col' + k].innerHTML = mathify(h);
  });
}
/* ---------- 絵の部品 ---------- */
/* 救急車。(x, y)：車体の中心、d：向き */
function a3Car(ctx, x, y, k, d) { ctx.save(); ctx.translate(x, y); ctx.scale(k * (d < 0 ? -1 : 1), k); ctx.fillStyle = '#d1352b'; ctx.fillRect(-6, -18, 12, 5); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#14171c'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-26, -13); ctx.lineTo(14, -13); ctx.lineTo(25, -1); ctx.lineTo(25, 11); ctx.lineTo(-26, 11); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d1352b'; ctx.fillRect(-25, 0, 49, 4.5); ctx.fillStyle = '#bfe0f5'; ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(13, -10); ctx.lineTo(20, -2); ctx.lineTo(8, -2); ctx.fill(); ctx.fillStyle = '#14171c'; [-15, 14].forEach(function (a) { ctx.beginPath(); ctx.arc(a, 12, 5, 0, TAU); ctx.fill(); }); ctx.restore(); }
/* 踏切の警報機 */
function a3Bell(ctx, x, y, k, t) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.fillRect(-4, -30, 8, 54); ctx.fillStyle = '#14171c'; [-22, -6, 10].forEach(function (a) { ctx.fillRect(-3, a, 6, 8); }); ctx.strokeStyle = '#14171c'; ctx.lineWidth = 7; [1, -1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(-13 * d, -38); ctx.lineTo(13 * d, -22); ctx.stroke(); }); ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4; [1, -1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(-12 * d, -37.4); ctx.lineTo(12 * d, -22.6); ctx.stroke(); }); ctx.fillStyle = '#14171c'; rrect(ctx, -17, -14, 34, 13, 5); ctx.fill(); [-9, 9].forEach(function (a, i) { ctx.beginPath(); ctx.arc(a, -7.5, 5, 0, TAU); ctx.fillStyle = (Math.floor(t * 1.6) + i) % 2 ? '#ff4b3a' : '#6b2a24'; ctx.fill(); }); ctx.restore(); }
/* 電車（1 両）と、窓から見える人 */
function a3Train(ctx, x, y, k, d, col) { ctx.save(); ctx.translate(x, y); ctx.scale(k * (d < 0 ? -1 : 1), k); ctx.fillStyle = '#f6f2e9'; ctx.strokeStyle = '#14171c'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-28, -18); ctx.lineTo(20, -18); ctx.quadraticCurveTo(28, -16, 29, 10); ctx.lineTo(-28, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-27, 3, 55, 4.5); ctx.fillStyle = '#d6ecf9'; ctx.fillRect(-12, -14, 24, 15); ctx.fillStyle = '#14171c'; [-17, 17].forEach(function (a) { ctx.beginPath(); ctx.arc(a, 12, 4.5, 0, TAU); ctx.fill(); }); ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, -8, 4.2, 0, TAU); ctx.moveTo(0, -3.6); ctx.lineTo(0, 1); ctx.moveTo(-6, 0.5); ctx.lineTo(6, 0.5); ctx.stroke(); ctx.restore(); }
function a3Man(ctx, x, y, k, col) { person(ctx, x, y - 14 * k, k * 0.8, col); }
/* うすい地面。gy：地面の高さ */
function a3Ground(ctx, W, gy, H) { ctx.fillStyle = '#ece5d2'; ctx.fillRect(0, gy, W, H - gy); polyLine(ctx, [{ x: 0, y: gy }, { x: W, y: gy }], '#b9ab84', 1.4); }
/* 3 人（音源・左右の人）。y0：音源と耳の高さ（波を描く高さ）、gy：地面。two：2 次元の図（速度の矢印・吹き出しつき） */
function a3Cast(s, ctx, q, t, X, y0, gy, W, two) {
  var go = t >= A3.h, B = s.def.kind, h = gy - y0, sm = W < 420, cap = clamp(W / 320, 0.9, 1.6), hide = B === 'W' && s.pred === null;
  ['L', 'R', 'S'].forEach(function (c) {
    var x = X(a3X(q, c, t)), v = q.v[c], d = v < 0 ? -1 : 1, top, k;
    if (c === 'S' && B === 'O') { k = h / 31.5; a3Bell(ctx, x, gy - 24 * k, k, t); top = gy - 66 * k; } else if (c === 'S') { k = Math.min(cap, h / 32.5); a3Car(ctx, x, gy - 17 * k, k, d); top = gy - 36 * k; }
    else if (B === 'O') { k = Math.min(cap, h / 24.5); a3Train(ctx, x, gy - 16.5 * k, k, d, A3.C[c]); top = gy - 35 * k; } else { k = h / 40; person(ctx, x, y0, k, A3.C[c]); top = y0 - 9 * k; }
    if (!two) return; var yv = top - 9;
    if (go && v) { var L = (26 + Math.abs(v) * 0.2) * (sm ? 0.8 : 1), x0 = clamp(x - d * L / 2, 4 + (d < 0 ? L : 0), W - 4 - (d > 0 ? L : 0)); polyLine(ctx, [{ x: x0, y: yv }, { x: x0 + d * (L - 5), y: yv }], 'rgba(255,255,255,.95)', 7.5); arrow3(ctx, x0, yv, x0 + d * L, yv, A3.C[c], 4); var vx = clamp(x0 + d * L / 2, 20, W - 20), vy = yv - 15; ctx.fillStyle = 'rgba(255,255,255,.92)'; rrect(ctx, vx - 14, vy - 10, 28, 19, 6); ctx.fill(); sym(ctx, 'v', vx, vy, { size: 16, sub: c === 'S' ? 'S' : 'O', color: A3.C[c], halo: false }); }
    if (c !== 'S') bubble(ctx, (hide ? '？' : Math.round(a3Now(q, c, t))) + ' Hzが聞こえるな', x, go && v ? yv - 27 : top - 3, { size: sm ? 10 : 13, bg: '#fff', border: A3.C[c], color: A3.C[c] }); else m2Pill(ctx, '音源 680 Hz', x, gy + 12, sm ? 10 : 12, '#14171c');
  });
}
function arrow3(ctx, x0, y0, x1, y1, col, w) { var L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return; var k = Math.min(12, L * 0.6), u = (x1 - x0) / L, v = (y1 - y0) / L; ctx.save(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - u * k * 0.8, y1 - v * k * 0.8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - u * k - v * k * 0.55, y1 - v * k + u * k * 0.55); ctx.lineTo(x1 - u * k + v * k * 0.55, y1 - v * k - u * k * 0.55); ctx.closePath(); ctx.fill(); ctx.restore(); }
/* 1 次元の図の上の札：動いているときは「音源 vS の大きさ 〇 m/s →」。k：S・L・R、lo〜hi：札を置く範囲 */
function a3Spd(ctx, k, name, v, x, lo, hi, sm) {
  var z = sm ? 10.5 : 13, c = A3.C[k], big = ' の大きさ ', tx = Math.abs(v) + ' m/s', w0, wt, w; ctx.save(); ctx.font = '700 ' + z + 'px ' + FONT;
  if (!v) { ctx.restore(); m2Pill(ctx, name + '：静止', clamp(x, lo + 32, hi - 32), 16, z, '#14171c'); return; }
  w0 = ctx.measureText(name + ' ').width; wt = ctx.measureText(big + tx).width; w = w0 + 20 + wt + 34; if (w + 18 > hi - lo) { big = ' '; wt = ctx.measureText(big + tx).width; w = w0 + 20 + wt + 34; } if (w + 18 > hi - lo) { name = ''; w0 = 0; w = 20 + wt + 34; } ctx.restore();
  x = clamp(x, lo + w / 2 + 9, hi - w / 2 - 9) - w / 2; ctx.fillStyle = 'rgba(255,255,255,.95)'; rrect(ctx, x - 6, 4, w + 12, 25, 7); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.stroke(); var y = 16.5, o = v < 0 ? 32 : 0, d = v < 0 ? -1 : 1, ax = v < 0 ? x : x + w - 28;
  arrow3(ctx, d > 0 ? ax : ax + 28, y, d > 0 ? ax + 28 : ax, y, c, 3.6); if (name) label(ctx, name, x + o, y, { size: z, bold: true, color: c, align: 'left', halo: false }); sym(ctx, 'v', x + o + w0 + 9, y - 1, { size: z + 4, sub: k === 'S' ? 'S' : 'O', color: c, halo: false }); label(ctx, big + tx, x + o + w0 + 20, y, { size: z, bold: true, color: c, align: 'left', halo: false });
}
/* ---------- 図 ---------- */
function a3Draw(s) {
  if (!s.c1) return; var W = Math.max(240, Math.floor(s.c2.parentNode.clientWidth)), q = a3Q(s), t = s.t, S = W / A3.L, sm = W < 420, lo = window.innerHeight < 560, X = function (x) { return W / 2 + x * S; }, H1 = lo ? 170 : sm ? 200 : 224;
  if (s.one) a3One(s, prep(s.c1, W, H1), W, H1, q, t, X, S, sm);
  var H = lo ? 220 : (sm ? 218 : 240) + (s.one ? 0 : sm ? 40 : 130); a3Top(s, prep(s.c2, W, H), q, t, W, H, S, X, sm);
  ['L', 'R'].forEach(function (c) { var e = s['cnt' + c], n = s.def.kind === 'W' && s.pred === null ? '？' : String(a3N(q, c, t)); if (e && e.textContent !== n) e.textContent = n; });
  if (s.wcv && s.wcv.offsetParent) { var w = Math.max(240, Math.floor(s.wcv.parentNode.clientWidth)); if (s._ww !== w) { s._ww = w; a3Why(prep(s.wcv, w, 206), w, s.def.kind); } }
}
/* 2 次元：横から見た波面。地面より下には波を描かない */
function a3Top(s, ctx, q, t, W, H, S, X, sm) {
  var gy = H - 44, cy = gy - (sm ? 32 : 44), st = 3, nx = Math.round(W / st), ny = Math.round(gy / st), d = waterBuf(nx, ny), L = waterLUT(), n = 0, f = A3.fs; ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, H, 12); ctx.clip();
  if (!_a3s) { _a3s = new Float32Array(1025); for (var i = 0; i <= 1024; i++) _a3s[i] = Math.sin(TAU * i / 1024); }
  for (var b = 0; b < ny; b++) { var y = ((b + 0.5) * gy / ny - cy) / S; for (var a = 0; a < nx; a++) { var p = f * a3Te(q, ((a + 0.5) * W / nx - W / 2) / S, y, t); d[n++] = L[256.5 + 235 * _a3s[(p - Math.floor(p)) * 1024 | 0] | 0]; } } waterPut(ctx, 0, 0, W, gy);
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.7; a3Crest(q, t, 7.5).forEach(function (c) { if (c.r * S < 2) return; ctx.beginPath(); ctx.arc(X(c.x), cy, c.r * S, 0, TAU); ctx.stroke(); });
  if (q.wd) a43Wind(ctx, q, t, W, gy, S); a3Ground(ctx, W, gy, H); a3Cast(s, ctx, q, t, X, cy, gy, W, true);
  m2Pill(ctx, '2 次元（横から見た波面）', sm ? 76 : 88, 15, sm ? 10 : 12, '#14171c'); if (!t && !s.playing) m2Pill(ctx, s.def.kind === 'W' && !q.v.S && !q.v.L && !q.v.R ? '▶ スタートを押そう' : '▶ スタートで、4 周期たつと動き出す', W / 2, H - 12, sm ? 10.5 : 12.5, '#a8560a'); ctx.restore();
}
var _a3s = null;
function a3One(s, ctx, W, H, q, t, X, S, sm) {
  var lo = H < 190, A = lo ? 20 : sm ? 24 : 38, gy = H - (lo ? 36 : 42), my = gy - (sm || lo ? 32 : 44), go = t >= A3.h, k0 = s.def.kind; ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, W, H); a3Ground(ctx, W, gy, H);
  /* 速さの札。動く物の真上に、たがいに重ならない範囲で置く */
  var it = k0 === 'S' ? [['S', '音源']] : k0 === 'O' ? [['L', '左の人'], ['R', '右の人']] : [['L', '左の人'], ['S', '音源'], ['R', '右の人']];
  it.forEach(function (p, i) { a3Spd(ctx, p[0], p[1], go ? q.v[p[0]] : 0, X(a3X(q, p[0], t)), W * i / it.length, W * (i + 1) / it.length, sm); });
  a3Cast(s, ctx, q, t, X, my, gy, W, false);
  axisArrow(ctx, 4, my, W - 4, my); plotF(ctx, function (u) { return a3U(q, (u - W / 2) / S, 0, t); }, 2, W - 10, function (v) { return my - A * v; }, 'rgba(255,255,255,.8)', 5.5, 1); plotF(ctx, function (u) { return a3U(q, (u - W / 2) / S, 0, t); }, 2, W - 10, function (v) { return my - A * v; }, M2C.sum, 3, Math.max(0.4, Math.min(2, (340 - Math.abs(q.v.S)) / 680 * S / 14)));
  ['L', 'R'].forEach(function (c) { var x = a3X(q, c, t); bead(ctx, X(x), my - A * a3U(q, x, 0, t), sm ? 5 : 6, A3.C[c]); });
  /* 波長：人の近くで測る。止めているときは、山と山に合わせる */
  var xs = a3X(q, 'S', t), C = a3Crest(q, t, 7.5), y = gy + 9;
  ['L', 'R'].forEach(function (c) {
    var sg = c === 'R' ? 1 : -1, xo = a3X(q, c, t), m = xs + (xo - xs) * 0.6, dop = a3Te(q, m, 0, t) >= A3.h, l0 = A3.V + sg * q.wd, lam = (dop ? l0 - sg * q.v.S : l0) / A3.f, a = m - lam / 2, b = m + lam / 2, best = 9; if (Math.abs(xo - xs) < 0.9) return;
    if (!s.playing) for (var i = 0; i + 1 < C.length; i++) { var u = C[i].x + sg * C[i].r, w = C[i + 1].x + sg * C[i + 1].r; if (Math.abs((u + w) / 2 - m) < best && Math.abs(Math.abs(u - w) - lam) < 1e-3) { best = Math.abs((u + w) / 2 - m); a = Math.min(u, w); b = Math.max(u, w); } }
    dimH(ctx, X(a), X(b), y, A3.C[c], '', {}); m2Pill(ctx, (Math.abs(lam - 0.5) > 1e-9 ? 'λ′ = ' : 'λ = ') + sig(lam * (1 + 1e-9), 2) + ' m', clamp(X((a + b) / 2), 50, W - 50), y + 16, sm ? 11 : 13, A3.C[c]);
  });
  label(ctx, '1 次元（y-x 図）', 8, 44, { size: sm ? 9.5 : 11.5, bold: true, color: '#3a414c', align: 'left' });
}
/* ---------- 下：公式と解説 ---------- */
var A3EXP = {
  S: '<div class="qcard"><p class="qt">なぜ波長が変わるのか</p><canvas class="whycv" role="img" aria-label="1 秒間に進む音の長さと、音源の動いた長さ"></canvas><p>1 秒間に、音は $V$〔m〕、音源は $v_\\mathrm{S}$〔m〕進む。その間に出した <b>$f$ 個の波</b>が、長さ <b>$V-v_\\mathrm{S}$</b> の中に入る。音の速さ $V$ は、音源が動いても変わらない。</p></div>' +
    '<div class="qcard"><p class="qt">音源が動くときの公式</p><div class="qeq">$$\\lambda\'=\\frac{V-v_\\mathrm{S}}{f}$$</div><div class="qeq key">$$f\'=\\frac{V}{\\lambda\'}=\\frac{V}{V-v_\\mathrm{S}}f$$</div><p>$v_\\mathrm{S}$ は、<b>音源 → 観測者の向きを正</b>とする。近づくとき $v_\\mathrm{S}>0$ で音は高く、遠ざかるとき $v_\\mathrm{S}<0$ で音は低い。</p>' +
    '<details class="qfold vifold"><summary class="qt">（発展）音源が音より速いとき（衝撃波）<small>（クリックで開く）</small></summary><canvas class="shockcv" role="img" aria-label="音より速く進む音源と、円すいの面に重なる波面"></canvas><p>$v_\\mathrm{S}>V$ では、音源が自分の出した波面を追いこし、波面が<b>円すい</b>の面の上に重なって強い波になる。これを<b>衝撃波</b>という。</p><div class="qeq">$$\\sin\\theta=\\frac{V}{v_\\mathrm{S}}$$</div><p>超音速で飛ぶ飛行機から聞こえる大きな音は、この衝撃波である。</p></details></div>',
  O: '<div class="qcard"><p class="qt">なぜ受け取る波の数が変わるのか</p><canvas class="whycv" role="img" aria-label="1 秒間に進む音の長さと、観測者の動いた長さ"></canvas><p>1 秒間に、観測者がいた所を長さ $V$ の波が通る。その間に観測者も $v_\\mathrm{O}$〔m〕進むので、観測者を通りすぎた波は、長さ <b>$V-v_\\mathrm{O}$</b> の中の波だけになる。</p></div>' +
    '<div class="qcard"><p class="qt">観測者が動くときの公式</p><div class="qeq">$$\\lambda\'=\\lambda=\\frac{V}{f}\\quad\\text{（変わらない）}$$</div><div class="qeq key">$$f\'=\\frac{V-v_\\mathrm{O}}{\\lambda}=\\frac{V-v_\\mathrm{O}}{V}f$$</div><p>$v_\\mathrm{O}$ は、<b>音源 → 観測者の向きを正</b>とする。遠ざかるとき $v_\\mathrm{O}>0$ で音は低く、近づくとき $v_\\mathrm{O}<0$ で音は高い。</p></div>',
  B: '<div class="qcard"><p class="qt">ドップラー効果の公式（まとめ）</p><div class="qeq key big">$$f\'=\\frac{V-v_\\mathrm{O}}{V-v_\\mathrm{S}}f$$</div><ol class="dopst"><li><b>正の向き</b>を決める（いつも「音源 → 観測者」）</li><li>$v_\\mathrm{S}$ と $v_\\mathrm{O}$ に<b>符号</b>を付ける</li><li>公式に<b>代入</b>する</li><li>高くなるか低くなるか、<b>動きと合うか</b>を確かめる</li></ol></div>' +
    '<div class="qcard"><p class="qt">符号の 4 つの組</p><p>音源は左、観測者は右（正の向きは右）。どちらも 20 m/s、$f=680$ Hz のとき</p><table class="reltab dop4"><thead><tr><th>音源</th><th>観測者</th><th>代入した式</th><th>$f\'$</th></tr></thead><tbody>' + [[20, -20, '近づきあう'], [20, 20, '音源が追う'], [-20, -20, '観測者が追う'], [-20, 20, '遠ざかりあう']].map(function (p) { return '<tr><td>' + (p[0] > 0 ? '→' : '←') + '<br>$' + a3Sg(p[0]) + '$</td><td>' + (p[1] > 0 ? '→' : '←') + '<br>$' + a3Sg(p[1]) + '$</td><td><small>' + p[2] + '</small><br>$\\dfrac{' + a3Num(p[1]) + '}{' + a3Num(p[0]) + '}\\times 680$</td><td><b>' + Math.round(DOP.f(680, 340, p[0], p[1])) + ' Hz</b></td></tr>'; }).join('') + '</tbody></table></div>'
};
/* 1 秒間の図。S：音源が動く、O：観測者が動く。左を「1 秒前にいた所」とする（v ＝ 0.3V で描いた） */
function a3Why(ctx, W, kind) {
  var x0 = 40, L = W - 84, d = 0.3 * L, x1 = x0 + d, x2 = x0 + L, my = 104, S = kind === 'S', c = S ? A3.C.S : A3.C.R, n = 6, A = 13; ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, W, 206);
  [x0, x1, x2].forEach(function (x) { dotted(ctx, x, 26, x, 182, 'rgba(20,23,28,.4)'); }); polyLine(ctx, [{ x: 8, y: my }, { x: W - 6, y: my }], '#9aa1ab', 1);
  if (!S) plotF(ctx, function (u) { return Math.sin(TAU * n * (x2 - u) / (L - d)); }, x0, x1, function (v) { return my - A * v; }, 'rgba(28,143,74,.3)', 2); plotF(ctx, function (u) { return Math.sin(TAU * n * (x2 - u) / (L - d)); }, x1, x2, function (v) { return my - A * v; }, M2C.sum, 2.6, 1);
  ctx.save(); ctx.globalAlpha = 0.35; if (S) a3Car(ctx, x0, my - 4, 0.72, 1); else a3Man(ctx, x0, my, 0.8, c); ctx.restore(); if (S) { a3Car(ctx, x1, my - 4, 0.72, 1); a3Man(ctx, x2 + 14, my, 0.8, A3.C.R); } else a3Man(ctx, x1, my, 0.8, c);
  dimH(ctx, x0, x2, 28, '#14171c', '', { ticks: false }); m2Pill(ctx, '1 秒間に音が進む長さ V', (x0 + x2) / 2, 14, 12.5, '#14171c'); dimH(ctx, x0, x1, 56, c, '', { ticks: false }); sym(ctx, 'v', (x0 + x1) / 2, 43, { size: 17, sub: S ? 'S' : 'O', color: c });
  dimH(ctx, x1, x2, 148, '#0a6b3a', '', { ticks: false }); m2Pill(ctx, S ? 'この中に、f 個の波が入る' : 'この中の波だけを受け取った', (x1 + x2) / 2, 165, W < 330 ? 11 : 13, '#0a6b3a'); label(ctx, S ? '1 秒前の音源' : '1 秒前の人', x0, 194, { size: 10.5, bold: true, color: '#69717d' }); label(ctx, S ? 'いまの音源' : 'いまの人', x1 + 6, 194, { size: 10.5, bold: true, color: c }); label(ctx, '音の先頭', x2, 194, { size: 10.5, bold: true, color: '#3a414c' });
}
/* （発展）衝撃波。vS ＝ 2V（θ ＝ 30°）。円すいの底を楕円で描く */
function a3Shock(cv) {
  if (!cv) return; var W = 340, H = 180, d = Math.min(3, (window.devicePixelRatio || 1) * 1.5), th = 30 * RAD, y = H / 2, R = 76, D = R / Math.sin(th), x0 = 112, xs = x0 + D, ctx, i, Y = '#e0a800'; cv.width = W * d; cv.height = H * d; ctx = cv.getContext('2d'); ctx.scale(d, d); ctx.fillStyle = '#eaf4fc'; ctx.beginPath(); ctx.roundRect(0, 0, W, H, 10); ctx.fill();
  for (i = 0; i < 4; i++) { var u = i / 4; ctx.strokeStyle = '#1663b5'; ctx.lineWidth = i ? 1.4 : 2; ctx.beginPath(); ctx.arc(x0 + D * u, y, R * (1 - u), 0, TAU); ctx.stroke(); ctx.fillStyle = '#1663b5'; ctx.beginPath(); ctx.arc(x0 + D * u, y, 2.4, 0, TAU); ctx.fill(); }
  var tx = x0 + R * Math.sin(th), ty = R * Math.cos(th); [1, -1].forEach(function (g) { polyLine(ctx, [{ x: xs, y: y }, { x: tx, y: y + g * ty }], Y, 3.6); }); ctx.strokeStyle = Y; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tx, y, 13, ty, 0, 0, TAU); ctx.stroke();
  polyLine(ctx, [{ x: x0, y: y }, { x: xs, y: y }], '#14171c', 1.4); arrow3(ctx, x0, y, tx, y - ty, '#c0392b', 2.4); arrow3(ctx, xs + 6, y, xs + 48, y, '#d1352b', 3.6); ctx.beginPath(); ctx.arc(xs, y, 5, 0, TAU); ctx.fillStyle = '#d1352b'; ctx.fill();
  ctx.strokeStyle = '#a8560a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(xs, y, 38, Math.PI, Math.PI + th); ctx.stroke(); sym(ctx, 'θ', xs - 50, y - 13, { size: 15 }); sym(ctx, 'V', x0 + 6, y - 38, { size: 15, color: '#c0392b' }); sym(ctx, 'v', x0 + D * 0.5, y + 14, { size: 15, sub: 'S' }); label(ctx, '音源', xs + 12, y + 18, { size: 12, bold: true }); label(ctx, '衝撃波', xs - 34, y - 52, { size: 12.5, bold: true, color: '#a8560a' });
}
