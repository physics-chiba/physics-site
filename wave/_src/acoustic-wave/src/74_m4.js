/* ===== 74_m4.js ===== */
/* =========================================================================
   74_m4.js … モード④ ドップラー効果の応用　④-1 動く反射板（a4s1）／④-2 確認テスト「動く反射板」（a4s2）／④-3 風の影響（a4s3。70_m3.js の部品を使う）／④-4 斜め方向（a4s4）
   ・V ＝ 340 m/s、f ＝ 680 Hz。速度は右向きの成分で持ち、式に入れるときに「音源 → 観測者」を正に直す
   ========================================================================= */
'use strict';
var A4C = { S: '#d1352b', O: '#0a7d46', R: '#3a414c', go: '#1663b5', back: '#7a3fb0', pos: '#e07b18' };
var A4V = [1, 2, 5, 10, 20, 34, 68];

/* =====================================================================
   ④-1 動く反射板。左から 観測者（静止）・音源・板。どれも、前からずっと同じ速度で動いている途中から始まる
   ・反射した音の波面：動く平らな板での反射は、速さ V を光速のように扱うローレンツ変換で「板が止まって見える座標」に移すと、ふつうの鏡の像になる。
     波の方程式の形は変わらないので、波面は正確な円（出た時刻と場所がずれた、像の音源からの円）になる
   ===================================================================== */
var A41 = { V: 340, f: 680, K: 500, L: 6.6, xO: -2.85, VOL: 0.3 };
function a41Q(s) {
  var u = s.dir.vR * s.v.vR, w = s.dir.vS * s.v.vS, K = A41.K;
  return { u: u, w: w, ku: u / K, kw: w / K, X0: u < 0 ? 2.8 : u > 0 ? 1.0 : 1.9, S0: w < 0 ? -0.5 : w > 0 ? -1.9 : -1.2, V: A41.V / K, fs: A41.f / K };
}
function a41XR(q, t) { return q.X0 + q.ku * t; }
function a41XS(q, t) { return q.S0 + q.kw * t; }
function a41End(q) { var T = 12, m = function (a, w) { if (w > 1e-9) T = Math.min(T, a / w); }; m(q.X0 - q.S0 - 0.8, q.kw - q.ku); m(3.05 - q.X0, q.ku); m(q.S0 - A41.xO - 0.75, -q.kw); return Math.floor(T * 10) / 10; }
/* 1 次元：場所 x に時刻 t に着いた音が、音源を出た時刻。行き（音源 → 板・直接の音）と、帰り（板 → 左） */
function a41Go(q, x, t) { return t - DOP.tau(x - a41XS(q, t), 0, q.kw / q.V) / q.V; }
function a41Hit(q, x, t) { return (x - q.X0 + q.V * t) / (q.V + q.ku); }      /* 板で反射した時刻 */
function a41Back(q, x, t) { var tr = a41Hit(q, x, t); return a41Go(q, a41XR(q, tr), tr); }
/* te に出た音の、反射した波面の円（中心 x と、出た時刻） */
function a41Img(q, te) { var b = q.ku / q.V, g2 = 1 / (1 - b * b), x = a41XS(q, te) - q.X0, a = x - q.ku * te, c = te - b * x / q.V; return { x: q.X0 + g2 * (-a + q.ku * c), t: g2 * (c - b * a / q.V) }; }
/* f1：板が受け取る音、f2：反射した音、fd：直接の音（観測者が聞く） */
function a41F(q, f) { f = f || A41.f; var f1 = DOP.f(f, 340, q.w, q.u), f2 = DOP.f(f1, 340, -q.u, 0), fd = DOP.f(f, 340, -q.w, 0); return { f1: f1, f2: f2, fd: fd, N: Math.abs(f2 - fd) }; }
DEFS.a4s1 = {
  id: 'a4s1', mode: 'mode4', num: 1, title: '動く反射板', short: '動く反射板', strobe: false, noReal: true,
  desc: '板が動くと、はね返った音の高さが変わる。板を<b>まず観測者、次に音源</b>と考えれば、いままでの式で解ける。<span class="todo">スタートを押して、上の図と下の図で「正の向き」が反対になることと、板の役が変わることを確かめよう。</span>',
  varCols: [['vS'], ['vR']],
  vars: [{ k: 'vS', label: '音源の速さ', aria: '音源の速さ', stops: A4V, prop: true, ticks: [[1, '1'], [20, '20'], [68, '68']], tu: 'm/s', def: 20, fmt: function (x) { return x + ' m/s'; } },
    { k: 'vR', label: '板の速さ $v_\\mathrm{R}$', aria: '板の速さ', stops: A4V, prop: true, ticks: [[1, '1'], [34, '34'], [68, '68']], tu: 'm/s', def: 34, fmt: function (x) { return x + ' m/s'; } }],
  init: function (s) { s.dir = { vS: 0, vR: -1 }; s.one = true; },
  onDefaults: function (s) { a41Sync(s); s.resize(); a41Snd(s, true); }, onChanged: function (s) { a41Snd(s, true); return 'keepT'; },
  tEnd: function (s) { return a41End(a41Q(s)); }, tFmt: function (t) { return fmt(t / A41.K * 1000, 1) + ' ms'; }, buttons: [],
  height: function () { return 8; },
  afterBuild: function (s) {
    var kr = el('div', 'kindrow'); s.L.insertBefore(kr, s.L.querySelector('.ctrls'));
    s.exSeg = segBtns(kr, '例', [['0,-1', '板が近づく'], ['0,1', '板が遠ざかる'], ['1,1', '音源も板も右へ動く']], function () { return s.dir.vS + ',' + s.dir.vR; }, function (x) { x = x.split(','); s.dir = { vS: +x[0], vR: +x[1] }; a41Set(s); }); s.exSeg.classList.add('dim', 'st5');
    s.segs = [['vS', '音源', A4C.S, [[-1, '← 左へ'], [0, '静止'], [1, '右へ →']]], ['vR', '板', A4C.R, [[-1, '← 左へ'], [0, '静止'], [1, '右へ →']]]].map(function (p, i) { var h = el('div', 'dophd'); h.appendChild(el('b', '', p[1])); h.firstChild.style.color = p[2]; s.varbox.querySelector('.vcol' + i).insertAdjacentElement('afterbegin', h); return segBtns(h, p[1] + 'の動く向き', p[3], function () { return s.dir[p[0]]; }, function (x) { s.dir[p[0]] = x; a41Set(s); }); });
    var sr = el('div', 'spkrow a4spk'), list = [['d', '🔊 直接の音'], ['r', '🔊 反射した音'], ['b', '🔊 両方（うなり）']]; s.spks = list.map(function (p) { var b = el('button', 'b spk', p[1]); b.type = 'button'; b.addEventListener('click', function () { b.classList.remove('pushme'); if (AUDIO.owner() === 'a4s1' && s.hear === p[0]) AUDIO.stop(); else { s.hear = p[0]; a41Snd(s, false); } s.spkSync(); }); sr.appendChild(b); return b; });
    s.spks[2].classList.add('pushme'); spkVol(s.spks[2], 'a4s1'); s.spkSync = function () { list.forEach(function (p, i) { var on = AUDIO.owner() === 'a4s1' && s.hear === p[0]; s.spks[i].textContent = on ? '■ 音を止める' : p[1]; s.spks[i].classList.toggle('on', on); }); }; AUDIO.onChange(s.spkSync); s.spk = s.spks[2];
    var bb = el('button', 'b viewbtn', 'うなりが聞こえる速さ（板 1 m/s）にする'); bb.type = 'button'; bb.addEventListener('click', function () { s.v.vR = 1; if (!s.dir.vR) s.dir.vR = -1; s.syncSliders(true); a41Sync(s); s.changed('vR'); s.renderRight(); }); sr.appendChild(bb);
    s.bOne = a4OneBtn(s); viewPanel(s, [['', [s.bOne]]]).insertAdjacentElement('beforebegin', sr);
    /* 組みかえ（6 回目）：上 ＝ 操作｜うなり・まとめ、下 ＝ step ごとに 図｜式 のカード（図のすぐ右） */
    document.getElementById('a4s1').classList.add('wide1'); s.cv.style.display = 'none'; s.cw.classList.add('bare'); var ct = s.L.querySelector('.ctrls'), pb = s.L.querySelector('.playbar'), tp = el('div', 'a41top'), lf = el('div'), rt = el('div', 'a41c'), pw = el('div', 'ctrls'); s.L.insertBefore(tp, kr); lf.appendChild(kr); lf.appendChild(ct); tp.appendChild(lf); tp.appendChild(rt); pw.appendChild(pb); tp.insertAdjacentElement('afterend', pw);
    s.kN = el('div', 'qcard'); s.kM = el('div', 'qcard'); rt.appendChild(s.kN); rt.appendChild(s.kM); s.pcv = []; s.kS = []; ['step① 音源から板へ進む音の図', 'step② 板から観測者へもどる音の図'].forEach(function (n) { var r = el('div', 'a41r'), c = el('canvas'), k = el('div', 'qcard'), h = el('div'); c.setAttribute('aria-label', n); h.appendChild(c); r.appendChild(h); r.appendChild(k); s.cw.appendChild(r); s.pcv.push(c); s.kS.push(k); }); s.c2 = s.pcv[1];
    slowNote(s, '※ 実際の約 1/' + A41.K + ' の速さで描いている。上と下は同じ瞬間の図。音が遠くで弱まる様子と、地面での反射は描いていない。'); a41Sync(s);
  },
  draw: drawA41, right: rightA41
};
/* 図 1 つの高さ p ＝ 波面の図 a ＋ 1 次元の帯 b。広い画面では、右のカードと同じ高さにそろえる */
function a41H(s, w) { var lo = window.innerHeight < 560, sm = w < 480, b = s.one ? (lo ? 62 : sm ? 76 : 88) : 0, p = lo ? 250 : sm ? 276 : 300; return { a: p - b, b: b, p: p }; }
function a41Set(s) { a41Sync(s); a41Snd(s, true); s.resetT(); s.renderRight(); s.draw(); }
function a4OneBtn(s) { var b = el('button', 'b chkb', '1 次元で見る（射線上の波の進み方）'); b.type = 'button'; b.addEventListener('click', function () { s.one = !s.one; setChk(b, s.one); s.resize(); s.draw(); }); return b; }
function a41Sync(s) { if (!s.segs) return; s.exSeg.sync(); s.segs.forEach(function (g) { g.sync(); }); if (s.bOne) setChk(s.bOne, s.one); }
function a41Snd(s, re) { if (re && AUDIO.owner() !== 'a4s1') return; var F = a41F(a41Q(s)), v = s.hear === 'd' ? [{ f: F.fd }] : s.hear === 'r' ? [{ f: F.f2 }] : [{ f: F.fd }, { f: F.f2 }]; AUDIO.play('a4s1', v, A41.VOL); }
function a4Role(ctx, tx, x, y, col, sm) { ctx.save(); var z = sm ? 11 : 14; ctx.font = '700 ' + z + 'px ' + FONT; var w = ctx.measureText(tx).width + 16; x = clamp(x, w / 2 + 3, ctx.canvas.clientWidth - w / 2 - 3); ctx.fillStyle = col; rrect(ctx, x - w / 2, y - z * 0.9, w, z * 1.8, 6); ctx.fill(); ctx.restore(); label(ctx, tx, x, y, { size: z, bold: true, color: '#fff', halo: false }); }
function a4Board(ctx, x, gy, h) { ctx.fillStyle = '#8a929c'; ctx.strokeStyle = '#14171c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.rect(x, gy - h, 9, h - 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5b6470'; ctx.fillRect(x - 3, gy - 11, 34, 6); ctx.beginPath(); ctx.moveTo(x + 9, gy - h * 0.6); ctx.lineTo(x + 27, gy - 10); ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#14171c'; [3, 25].forEach(function (a) { ctx.beginPath(); ctx.arc(x + a, gy - 4, 4, 0, TAU); ctx.fill(); }); }
/* 速度の矢印と記号 */
function a4Vel(ctx, x, y, v, sub, col, W) { if (!v) return; var d = v > 0 ? 1 : -1, L = 30 + Math.abs(v) * 0.25, x0 = clamp(x - d * L / 2, 4 + (d < 0 ? L : 0), W - 4 - (d > 0 ? L : 0)); polyLine(ctx, [{ x: x0, y: y }, { x: x0 + d * (L - 5), y: y }], 'rgba(255,255,255,.95)', 7.5); arrow3(ctx, x0, y, x0 + d * L, y, col, 4); var vx = x0 + d * L / 2; ctx.fillStyle = 'rgba(255,255,255,.92)'; rrect(ctx, vx - 14, y - 26, 28, 19, 6); ctx.fill(); sym(ctx, 'v', vx, y - 16, { size: 16, sub: sub, color: col, halo: false }); }
var h0 = function (x) { return fmt(x + 1e-9, 0); };
/* 図は縦に 2 つ（canvas も 2 枚）：上 ＝ step①（音源 → 板。青い波面）、下 ＝ step②（板 → 観測者。紫の波面）。それぞれ 横から見た波面 ＋ 1 次元の帯 */
function drawA41(s) {
  if (!s.pcv) return; var W = Math.max(240, Math.floor(s.pcv[0].parentNode.clientWidth));
  var q = a41Q(s), t = s.t, S = W / A41.L, sm = W < 480, X = function (x) { return W / 2 + x * S; }, G = a41H(s, W), F = a41F(q), xs = X(a41XS(q, t)), xr = X(a41XR(q, t)), xo = X(A41.xO), lo = false;
  [0, 1].forEach(function (two) {
    var ctx = prep(s.pcv[two], W, G.p), Y = 0, gy = Y + G.a - 30, y0 = gy - (lo ? 30 : sm ? 36 : 42), n, c, col = two ? A4C.back : A4C.go, k = (gy - y0) / 32.5; ctx.fillStyle = two ? '#f5f0fb' : '#eef5fb'; ctx.fillRect(0, Y, W, G.a);
    /* 波面（山）。板より右へは進まない */
    ctx.save(); ctx.beginPath(); ctx.rect(0, Y, xr, gy - Y); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 2;
    for (n = Math.floor(q.fs * t - 0.25); n > q.fs * t - 30; n--) { var te = (n + 0.25) / q.fs, r; if (two) { c = a41Img(q, te); r = q.V * (t - c.t); } else { c = { x: a41XS(q, te) }; r = q.V * (t - te); } if (r <= 0 || (two && c.x - r >= a41XR(q, t))) continue; ctx.beginPath(); ctx.arc(X(c.x), y0, r * S, 0, TAU); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = '#ece5d2'; ctx.fillRect(0, gy, W, 30); polyLine(ctx, [{ x: 0, y: gy }, { x: W, y: gy }], '#b9ab84', 1.4);
    ctx.save(); ctx.globalAlpha = two ? 1 : 0.3; person(ctx, xo, y0, (gy - y0) / 40, A4C.O); ctx.globalAlpha = two ? 0.3 : 1; a3Car(ctx, xs, gy - 17 * k, k, q.w < 0 ? -1 : 1); ctx.restore(); var bh = lo ? 43 : sm ? 64 : 76; a4Board(ctx, xr, gy, bh);
    if (!two) a4Vel(ctx, xs, y0 - (lo ? 16 : sm ? 20 : 24), q.w, 'S', A4C.S, W); a4Vel(ctx, xr + 6, gy - bh - 11, q.u, 'R', A4C.R, W);
    a4Role(ctx, two ? '板＝音源' : '板＝観測者', xr + 8, gy + 15, two ? A4C.S : A4C.O, sm); if (two) a4Role(ctx, '観測者', xo, gy + 15, A4C.O, sm); else a4Role(ctx, '音源', xs, gy + 15, A4C.S, sm);
    /* 題と、正の向き */
    m2Pill(ctx, two ? 'step② 板 → 観測者' : 'step① 音源 → 板', sm ? 62 : 84, Y + 15, sm ? 11 : 14, '#14171c'); var d = two ? -1 : 1, L = sm ? 34 : 58, cx = sm ? L + 32 : 270, tp = sm ? 30 : 4, cy = tp + 29; ctx.fillStyle = 'rgba(255,255,255,.92)'; rrect(ctx, cx - L - 24, tp, 2 * L + 48, 43, 12); ctx.fill(); label(ctx, '正の向き', cx, tp + 11, { size: sm ? 10.5 : 12.5, bold: true, color: '#a8560a' }); arrow3(ctx, cx - d * L, cy, cx + d * (L - 8), cy, A4C.pos, 7); ctx.beginPath(); ctx.arc(cx + d * (L + 5), cy, 10, 0, TAU); ctx.fillStyle = A4C.pos; ctx.fill(); label(ctx, '＋', cx + d * (L + 5), cy + 0.5, { size: 14, bold: true, color: '#fff', halo: false });
    /* 1 次元の帯 */
    if (s.one) {
      var y1 = Y + G.a, A = G.b * 0.25, y = y1 + G.b * 0.42, w = function (u) { var x = (u - W / 2) / S; return Math.sin(TAU * q.fs * (two ? a41Back(q, x, t) : a41Go(q, x, t))); }, py = function (v) { return y - A * v; }, xa = two ? xo : xs, lam = two ? (340 + q.u) / F.f1 : (340 - q.w) / 680, m = (xa + xr) / 2; ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, y1, W, G.b);
      polyLine(ctx, [{ x: 6, y: y }, { x: xr, y: y }], '#9aa1ab', 1); if (!two) plotF(ctx, w, 6, xs, py, 'rgba(22,99,181,.35)', 1.8, 1); else plotF(ctx, w, 6, xo, py, 'rgba(122,63,176,.35)', 1.8, 1); plotF(ctx, w, xa, xr, py, col, 3, 1); bead(ctx, xa, two ? py(w(xo)) : y, 7, two ? A4C.O : A4C.S); bead(ctx, xr, py(w(xr)), 7, two ? A4C.S : A4C.O); polyLine(ctx, [{ x: xr, y: y - A - 8 }, { x: xr, y: y + A + 8 }], '#3a414c', 5);
      dimH(ctx, m - lam * S / 2, m + lam * S / 2, y + A + 9, col, '', {}); m2Pill(ctx, '波長 ' + fmt(lam, 2) + ' m', m + lam * S / 2 + (sm ? 42 : 52), y + A + 11, sm ? 10.5 : 12.5, col); label(ctx, '1 次元', 8, y1 + G.b - 10, { size: sm ? 10 : 12, bold: true, align: 'left' });
    }
    /* 吹き出し：その段の観測者が受け取る音 */
    if (two) bubble(ctx, h0(F.f2) + ' Hzだな', xo, y0 - 9 * (gy - y0) / 40 - 3, { size: sm ? 12 : 14, bg: '#fff', border: A4C.O, color: A4C.O }); else bubble(ctx, h0(F.f1) + ' Hzだな', xr + 4, gy - bh - (q.u ? 40 : 6), { size: sm ? 12 : 14, bg: '#fff', border: A4C.O, color: A4C.O });
    if (!two && !t && !s.playing) m2Pill(ctx, '▶ スタートを押そう', W - (sm ? 60 : 78), 15, sm ? 10 : 13, '#a8560a');
  });
}
function a4N(v) { return '340' + (v ? '-' + a3Neg(v) : ''); }
function rightA41(s) {
  if (!s.kS) return; var q = a41Q(s), F = a41F(q), near = q.u < 0, V1 = '<p class="qnow"><span class="qtag now" style="background:#e07b18">正の向き</span>';
  s.kS[0].innerHTML = mathify('<p class="qt">step① 板を<b style="color:' + A4C.O + '">観測者</b>と考える</p>' + V1 + '音源 → 板 なので<b>右</b></p><p>$v_\\mathrm{S}=' + a3Sg(q.w + 0) + '$ m/s、$v_\\mathrm{O}=' + a3Sg(q.u + 0) + '$ m/s</p><p class="a4eq">$f_1=\\dfrac{V-v_\\mathrm{O}}{V-v_\\mathrm{S}}f$</p><p class="a4eq">$\\phantom{f_1}=\\dfrac{' + a4N(q.u) + '}{' + a4N(q.w) + '}\\times 680=$ <b>' + h0(F.f1) + ' Hz</b></p>');
  s.kS[1].innerHTML = mathify('<p class="qt">step② 板を<b style="color:' + A4C.S + '">音源</b>と考える</p>' + V1 + '板 → 観測者 なので<b>左</b>（反対！）</p><p>$v_\\mathrm{S}=' + a3Sg(-q.u + 0) + '$ m/s、$v_\\mathrm{O}=0$</p><p class="a4eq">$f\'=\\dfrac{V}{V-v_\\mathrm{S}}f_1$</p><p class="a4eq">$\\phantom{f\'}=\\dfrac{340}{' + a4N(-q.u) + '}\\times ' + h0(F.f1) + '=$ <b>' + h0(F.f2) + ' Hz</b></p><p><small>板は、受け取った $f_1$ の音をそのまま出す音源と考える。</small></p>');
  s.kN.innerHTML = mathify('<p class="qt">うなり</p><p>観測者には、音源から直接届く音も聞こえる。' + (q.w ? '$f_\\text{直接}=\\dfrac{340}{' + a4N(-q.w) + '}\\times 680=' + h0(F.fd) + '$ Hz' : '直接の音は 680 Hz のまま。') + '</p><p class="a4eq">$N=|f\'-' + (q.w ? 'f_\\text{直接}' : 'f') + '|=$ 1 秒間に <b>' + (F.N < 20 ? fmt(F.N + 1e-9, 1) : h0(F.N)) + ' 回</b></p><p class="qnote">' + (F.N > 20 ? '速すぎて、うなりには聞こえない。板を 1 m/s にすると聞こえる。' : F.N < 0.05 ? '2 つの音の高さが同じなので、うなりはない。' : 'うなりが聞こえる。🔊 両方 で確かめよう。') + '<br>うなりについて詳しくは → <a class="xlink" href="https://physics-chiba.github.io/physics-site/wave/wave-basics.html#3-2">「波の基礎」③-2</a></p>');
  s.kM.innerHTML = mathify('<p class="qt">まとめ</p>' + (q.w === 0 && q.u ? '<p>板が速さ $v_\\mathrm{R}$ で' + (near ? '近づく' : '遠ざかる') + 'とき　$f\'=\\dfrac{V' + (near ? '+' : '-') + 'v_\\mathrm{R}}{V' + (near ? '-' : '+') + 'v_\\mathrm{R}}f$</p><p>これは、この状況のときだけの式なので、<b>暗記するものではない</b>。</p>' : '') + '<p>状況に応じて <b>2 段階</b>で考え、最終的に観測者が受け取る振動数 $f\'$ を求めよう。公式に代入するときは、<b>正の向き</b>に気をつけること。</p>');
}

/* =====================================================================
   ④-2 確認テスト「動く反射板」。2 問 × 2 行（上：板に届くまで、下：板から観測者まで）。上に正解すると f₁ が下の式に入る
   ===================================================================== */
var A42 = [{ t: '板が近づく', f: 680, u: -20 }, { t: '板が遠ざかる', f: 765, u: 20 }], A42S = [];
function a42Ans(p) { var F = a41F({ w: 0, u: p.u }, p.f); return [{ dir: 1, role: 'O', sg: Math.sign(p.u), f: F.f1 }, { dir: -1, role: 'S', sg: -Math.sign(p.u), f: F.f2 }]; }
var A42Q = [['dir', '正の向き', [[-1, '← 左'], [1, '右 →']]], ['role', '板の役', [['O', '観測者'], ['S', '音源']]]];
DEFS.a4s2 = {
  id: 'a4s2', mode: 'mode4', num: 2, custom: true, title: '確認テスト「動く反射板」', short: '確認テスト「動く反射板」',
  html: function () {
    return '<p class="secdesc">音の速さは 340 m/s。音源と観測者は静止し、板だけが 20 m/s で動く。<span class="todo">上の段で「板に届くまで」を答えて正解すると、$f_1$ が下の段の式に入る。</span></p><div class="tri3 q34 q42">' + A42.map(function (p, i) {
      return '<div class="tribox q34b" data-i="' + i + '"><p class="triname">問 ' + (i + 1) + '　' + p.t + '（$f=' + p.f + '$ Hz）</p>' + [0, 1].map(function (r) {
        return '<div class="q42r" data-r="' + r + '"><p class="q42h">' + (r ? '下の段：板 → 観測者' : '上の段：音源 → 板') + '</p><canvas role="img" aria-label="問 ' + (i + 1) + ' の図"></canvas><div class="q34r"></div><div class="q34f"></div><p class="q34m" role="status"></p><div class="q34go"><button type="button" class="b primary q34a">答え合わせ</button><button type="button" class="b q34n">もう一度</button></div><div class="q34x"></div></div>'; }).join('') + '</div>'; }).map(mathify).join('') + '</div>';
  },
  build: function (art) {
    [].forEach.call(art.querySelectorAll('.q34b'), function (bx, i) {
      A42S[i] = [].map.call(bx.querySelectorAll('.q42r'), function (rb, r) {
        var p = A42[i], st = { bx: rb, a: {}, sg: 0, done: false, ok: false }, host = rb.querySelector('.q34r'), F = rb.querySelector('.q34f');
        A42Q.forEach(function (g) { var d = el('div', 'q34l'); d.appendChild(el('span', 'seglbl', g[1])); g[2].forEach(function (o) { var b = el('button', 'b q34o', o[1]); b.type = 'button'; b.dataset.k = g[0]; b.dataset.v = o[0]; b.addEventListener('click', function () { if (st.done) return; st.a[g[0]] = o[0]; a42Sync(i); }); d.appendChild(b); }); d.appendChild(el('span', 'q34ox')); host.appendChild(d); });
        var hole = '<span class="q34h">340 − ( <button type="button" class="b q34s" aria-label="符号（押すと変わる）">？</button> 20 )</span>';
        F.innerHTML = mathify(r ? '$f\'=$' : '$f_1=$') + '<span class="q34fr"><span>' + (r ? '340' : hole) + '</span><span>' + (r ? hole : '340') + '</span></span><span>× <b class="q42f">' + (r ? mathify('$f_1$') : p.f) + '</b></span><span class="q34ox"></span>';
        F.querySelector('.q34s').addEventListener('click', function () { if (st.done) return; st.sg = st.sg === 1 ? -1 : 1; a42Sync(i); });
        rb.querySelector('.q34a').addEventListener('click', function () { if (st.done) return; var n = A42Q.filter(function (g) { return st.a[g[0]] === undefined; }).length + (st.sg ? 0 : 1); if (n) { rb.querySelector('.q34m').textContent = 'まだ選んでいない所が ' + n + ' つある。'; return; } st.done = true; a42Sync(i); });
        rb.querySelector('.q34n').addEventListener('click', function () { st.a = {}; st.sg = 0; st.done = false; if (!r) { var z = A42S[i][1]; z.a = {}; z.sg = 0; z.done = false; } a42Sync(i); });
        return st;
      }); a42Sync(i);
    });
    window.addEventListener('resize', function () { setTimeout(a42Draw, 120); });
  }
};
function a42Sync(i) {
  var p = A42[i], An = a42Ans(p);
  A42S[i].forEach(function (s, r) {
    var A = An[r], bx = s.bx, q = function (c) { return bx.querySelector(c); }, ok = {}, ox = function (e, y) { e.textContent = s.done ? (y ? '○' : '×') : ''; e.className = 'q34ox ' + (y ? 'ok' : 'ng'); }, lock = r === 1 && !A42S[i][0].ok;
    A42Q.forEach(function (g, n) { ok[g[0]] = s.a[g[0]] === A[g[0]]; [].forEach.call(bx.querySelectorAll('.q34o[data-k=' + g[0] + ']'), function (b) { var v = g[0] === 'dir' ? +b.dataset.v : b.dataset.v, on = s.a[g[0]] === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('ans', s.done && v === A[g[0]]); b.classList.toggle('bad', s.done && on && v !== A[g[0]]); b.disabled = lock; }); ox(bx.querySelectorAll('.q34l .q34ox')[n], ok[g[0]]); });
    ok.f = s.sg === A.sg; var b = q('.q34s'); b.textContent = s.sg ? (s.sg > 0 ? '＋' : '−') : '？'; b.classList.toggle('on', !!s.sg); b.classList.toggle('bad', s.done && !ok.f); b.disabled = lock; ox(q('.q34f .q34ox'), ok.f);
    s.ok = s.done && ok.dir && ok.role && ok.f; if (r) q('.q42f').innerHTML = lock ? mathify('$f_1$') : Math.round(An[0].f); bx.classList.toggle('lock', lock); q('.q34a').disabled = lock; q('.q34m').textContent = lock ? '上の段に正解すると、答えられる。' : ''; q('.q34a').style.display = s.done ? 'none' : ''; q('.q34n').style.display = s.done ? '' : 'none';
    var x = q('.q34x'), vn = r ? 'S' : 'O', f0 = r ? Math.round(An[0].f) : p.f, sgn = A.sg > 0 ? '+' : '-'; x.classList.toggle('show', s.done);
    x.innerHTML = !s.done ? '' : mathify('<p class="q34big ' + (s.ok ? 'ok' : 'ng') + '">' + (s.ok ? '〇' : '×') + '<small>' + (s.ok ? '正解！' : 'おしい。赤い所を見直そう。') + '</small></p><p>' + (r ? '板は音を出す側なので<b>音源</b>。正の向きは「板 → 観測者」で<b>左</b>。' : '板は音を受け取る側なので<b>観測者</b>。正の向きは「音源 → 板」で<b>右</b>。') + '板は' + (p.u < 0 ? '左' : '右') + 'へ動くので $v_\\mathrm{' + vn + '}=' + sgn + '20$ m/s。</p><p class="q34e">$' + (r ? 'f\'' : 'f_1') + '=' + (r ? '\\dfrac{V}{V-v_\\mathrm{S}}f_1' : '\\dfrac{V-v_\\mathrm{O}}{V}f') + '$</p><p class="q34e">$=' + (r ? '\\dfrac{340}{' + a4N(A.sg * 20) + '}' : '\\dfrac{' + a4N(A.sg * 20) + '}{340}') + '\\times ' + f0 + '=$ <b>' + Math.round(A.f) + ' Hz</b></p>');
  });
  a42Draw(i);
}
function a42Draw(only) {
  A42.forEach(function (p, i) { if (typeof only === 'number' && only !== i) return; (A42S[i] || []).forEach(function (s, r) {
    var c = s.bx.querySelector('canvas'); if (!c || !c.offsetParent) return; var W = Math.max(200, Math.floor(c.clientWidth)), H = 128, x = prep(c, W, H), gy = 98, xo = W * 0.13, xs = W * 0.42, xr = W * 0.8, k = 0.9; x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, W, H); a3Ground(x, W, gy, H);
    x.save(); x.globalAlpha = r ? 1 : 0.35; a3Man(x, xo, gy - 17 * k, k, A4C.O); x.restore(); x.save(); x.globalAlpha = r ? 0.35 : 1; a3Car(x, xs, gy - 17 * k, k, 1); x.restore(); a4Board(x, xr, gy, 62); var d = p.u > 0 ? 1 : -1; arrow3(x, xr + 4 - d * 26, 27, xr + 4 + d * 26, 27, A4C.R, 4); label(x, '20 m/s', xr + 4, 12, { size: 13, bold: true });
    label(x, '観測者', xo, gy + 15, { size: 12, bold: true }); label(x, '音源', xs, gy + 15, { size: 12, bold: true }); label(x, '板', xr + 8, gy + 15, { size: 12, bold: true });
    var a = r ? xr - 8 : xs + 30, b = r ? xo + 20 : xr - 6, L = Math.abs(b - a), sg = b > a ? 1 : -1; plotF(x, function (u) { return Math.sin((u - a) / 4.2) * Math.min(1, Math.abs(b - u) / 24); }, Math.min(a, b), Math.max(a, b), function (v) { return (r ? 42 : 58) - 6 * v; }, r ? A4C.back : A4C.go, 2); arrow3(x, b - sg * 16, r ? 42 : 58, b, r ? 42 : 58, r ? A4C.back : A4C.go, 2);
    if (s.done) { var m = Math.min((a + b) / 2, xr - 78); arrow3(x, m - sg * 34, 20, m + sg * 26, 20, '#e07b18', 5); x.beginPath(); x.arc(m + sg * 37, 20, 9, 0, TAU); x.fillStyle = '#e07b18'; x.fill(); label(x, '＋', m + sg * 37, 20.5, { size: 13, bold: true, color: '#fff', halo: false }); }
  }); });
}

/* =====================================================================
   ④-3 風の影響。③ の 3 列の画面（70_m3.js）に、風 w（右向き＋）を足す。最初に予想させ、答えるまで振動数を出さない
   ===================================================================== */
DEFS.a4s3 = a3Def({
  id: 'a4s3', mode: 'mode4', num: 3, kind: 'W', title: '風の影響', short: '風の影響', dir0: { vL: 0, vS: 0, vR: 0, w: 1 },
  desc: '風が吹くと、音を伝える空気ごと流される。風下へは速さ $V+w$、風上へは $V-w$ で伝わり、波面の円の中心も風下へ動く。<span class="todo">まず下の問いに予想を立て、スタートを押して確かめよう。</span>',
  varCols: [['vL'], ['vS'], ['vR'], ['w']], names: { vL: ['左の観測者', 'L'], vS: ['音源', 'S'], vR: ['右の観測者', 'R'], w: ['風', 'W'] },
  vars: [['vL', '左の観測者の速さ', 20], ['vS', '音源の速さ', 20], ['vR', '右の観測者の速さ', 20], ['w', '風の速さ', 68]].map(function (p) { return { k: p[0], label: p[0] === 'w' ? '速さ $w$' : '速さ', aria: p[1], stops: p[0] === 'w' ? [0, 2, 5, 10, 20, 34, 68] : [5, 10, 20, 34, 68, 102], prop: true, ticks: p[0] === 'w' ? [[0, '0'], [34, '34'], [68, '68']] : [[5, '5'], [20, '20'], [102, '102']], tu: 'm/s', def: p[2], fmt: function (x) { return x + ' m/s'; } }; })
});
function a43Build(s) {
  var q = el('div', 'a43q', '<p class="qt">予想しよう</p><p>音源も観測者も<b>静止</b>している。右向きの風が吹くと、<b>右の人（風下）</b>に聞こえる音の高さは、風がないときとくらべて…</p>'), r = el('div', 'a43b'); q.appendChild(r);
  s.pbs = [[1, '高くなる'], [-1, '低くなる'], [0, '変わらない']].map(function (p) { var b = el('button', 'b q34o', p[1]); b.type = 'button'; b.addEventListener('click', function () { s.pred = p[0]; a3Sync(s); a3Draw(s); a3Cols(s); }); r.appendChild(b); return [p[0], b]; }); s.pans = el('div', 'a43a'); q.appendChild(s.pans); s.L.insertBefore(q, s.L.querySelector('.ctrls'));
  s.bOne = el('button', 'b chkb', '1 次元で見る（射線上の波の進み方）'); s.bOne.type = 'button'; s.bOne.addEventListener('click', function () { s.one = !s.one; a3Sync(s); a3Draw(s); }); var k = el('div', 'kindrow a43o'); k.appendChild(s.bOne); s.cw.insertAdjacentElement('beforebegin', k);
}
function a43Sync(s) {
  if (!s.pbs) return; setChk(s.bOne, s.one); var d = s.pred !== null; s.q3 = d; s.pbs.forEach(function (p) { p[1].classList.toggle('on', s.pred === p[0]); p[1].classList.toggle('ans', d && p[0] === 0); p[1].classList.toggle('bad', d && s.pred === p[0] && p[0] !== 0); }); [s.spL, s.spR].forEach(function (b) { b.style.visibility = d ? '' : 'hidden'; });
  var tb = s.exp && s.exp.children[1]; if (tb) tb.style.visibility = d ? '' : 'hidden';      /* 答えが書いてある表は、予想のあとに出す */
  s.pans.innerHTML = !d ? '' : mathify('<b class="' + (s.pred === 0 ? 'ok' : 'ng') + '">' + (s.pred === 0 ? '〇 正解！' : '× 答えは「変わらない」。') + '</b>　風下では音の速さが $V+w$ にふえるが、波長も同じ割合で長くなる。だから $f\'=\\dfrac{V+w}{\\lambda\'}=f$ のまま。');
}
/* 風：空気といっしょに流れる短い矢印 */
function a43Wind(ctx, q, t, W, gy, S) { var d = q.wd > 0 ? 1 : -1, L = 16 + Math.abs(q.wd) * 0.3, sp = 150, o = ((q.wk * t * S) % sp + sp) % sp; for (var r = 0, y = 40; y < gy - 14; y += 46, r++) for (var x = -sp + o + (r % 2) * sp / 2; x < W + sp; x += sp) { polyLine(ctx, [{ x: x, y: y }, { x: x + d * (L - 5), y: y }], 'rgba(255,255,255,.75)', 6); arrow3(ctx, x, y, x + d * L, y, 'rgba(11,127,156,.9)', 2.6); } m2Pill(ctx, (d > 0 ? '風 ' + Math.abs(q.wd) + ' m/s →' : '← 風 ' + Math.abs(q.wd) + ' m/s'), W - 62, 15, 12.5, A3.C.W); }
A3EXP.W = '<div class="qcard"><p class="qt">風があるときの公式</p><div class="qeq key">$$f\'=\\frac{(V+w)-v_\\mathrm{O}}{(V+w)-v_\\mathrm{S}}f$$</div><p class="wkey">いままでの式の $V$ を $V+w$ に置きかえるだけ。</p><p>$w$ も、<b>音源 → 観測者の向きを正</b>とする。風上の人では $w\\lt 0$ なので、音の速さは $V-|w|$ になる。</p></div>' +
  '<div class="qcard"><p class="qt">風で変わるもの・変わらないもの</p><table class="reltab"><thead><tr><th></th><th>風上</th><th>風下</th></tr></thead><tbody><tr><th>音の速さ</th><td>おそい</td><td>はやい</td></tr><tr><th>波長</th><td>短い</td><td>長い</td></tr><tr><th>振動数（静止どうし）</th><td colspan="2"><b>どちらも変わらない</b></td></tr></tbody></table><p>音源か観測者が動くと振動数は変わる。そのとき、変わり方の大きさに風がきいてくる。</p></div>';

/* =====================================================================
   ④-4 斜め方向。音源が、観測者から d だけ離れた直線の上を通りすぎる。いま聞こえている音は、少し前の音源（場所 E）が出した音。θ は E で測る
   2 次元：真上から見た道路。3 次元：頭の上を通りすぎる鳥（高さ d。6 回目に飛行機から変えた）
   ===================================================================== */
var A44 = { V: 340, f: 680, K: 250, L: 9.6, VOL: 0.3 }; A44.Vs = A44.V / A44.K; A44.fs = A44.f / A44.K;
function a44Q(s) { var w = s.v.vS / A44.K, k = s.v.vS / A44.V, xs0 = -4.1 + k * Math.hypot(4.1, s.v.d), tm = Math.min(-xs0 / w, 18), T = Math.min(tm + 4.4 / w, 40); return { tm: tm, v: s.v.vS, d: s.v.d, w: w, T: Math.round(T * 10) / 10, k: s.v.vS / A44.V }; }
function a44X(q, t) { return q.w * (t - q.tm); }      /* tm：真横を通る時刻。初めに聞こえる音を出した場所も、図の中に入るように決める */
function a44Te(q, x, y, t) { return t - DOP.tau(x - a44X(q, t), y, q.k) / A44.Vs; }      /* y：道からの距離 */
function a44Now(q, t) { var te = a44Te(q, 0, q.d, t), xe = a44X(q, te), r = Math.hypot(xe, q.d), c = -xe / r; return { te: te, xe: xe, r: r, cos: c, f: DOP.f(A44.f, A44.V, q.v * c, 0) }; }
function a44Side(q) { return q.tm + q.d / A44.Vs; }      /* 真横で出した音が届く時刻 */
DEFS.a4s4 = {
  id: 'a4s4', mode: 'mode4', num: 4, title: '斜め方向のドップラー効果', short: '斜め方向', strobe: false, noReal: true,
  desc: '音源が、観測者から離れた直線の上を通りすぎる。きくのは、音源の速度のうち<b>音源と観測者を結ぶ方向の成分 $v_\\mathrm{S}\\cos\\theta$</b> だけである。<span class="todo">スタートを押して、もとの 680 Hz の音が聞こえるのがいつか見つけよう。</span>',
  vars: [{ k: 'vS', label: '音源の速さ $v_\\mathrm{S}$', aria: '音源の速さ', stops: [20, 34, 68, 102, 136, 170], prop: true, ticks: [[20, '20'], [102, '102'], [170, '170']], tu: 'm/s', def: 102, fmt: function (x) { return x + ' m/s'; } },
    { k: 'd', label: '道までの距離 $d$', aria: '道までの距離', min: 1, max: 3, step: 0.5, def: 2, tu: 'm', fmt: function (x) { return fmt(x, 1) + ' m'; } }],
  init: function (s) { s.one = false; s.dim = 2; s.cam = Object.assign(s.cam || {}, { az: 24, el: 14 }); }, onDefaults: function (s) { a44Sync(s); s.resize(); a44Snd(s); }, onChanged: function (s) { return 'reset'; },
  tEnd: function (s) { return a44Q(s).T; }, tFmt: function (t) { return fmt(t / A44.K * 1000, 1) + ' ms'; }, buttons: [],
  height: function (s, w) { return Math.round(window.innerHeight < 560 ? 230 : clamp(w * 0.58, 230, 390)) ; },
  afterBuild: function (s) {
    s.dSeg = segBtns(el('div'), '2・3 次元の切りかえ', [[2, '2 次元（救急車）'], [3, '3 次元（鳥）']], function () { return s.dim; }, function (d) { s.dim = d; a44Sync(s); s.draw(); }); s.dSeg.classList.add('dim'); s.bOne = a4OneBtn(s);
    s.bSide = el('button', 'b viewbtn', '真横で出した音が届く瞬間へ'); s.bSide.type = 'button'; s.bSide.addEventListener('click', function () { if (s.playing) s.togglePlay(); s.setT(a44Side(a44Q(s))); });
    viewPanel(s, [['見る向き', [s.dSeg]], ['', [s.bOne]]]); var sr = el('div', 'spkrow'); s.spk = el('button', 'b spk pushme', '🔊 聞こえる音'); s.spk.type = 'button'; sr.appendChild(s.spk); sr.appendChild(s.bSide); spkVol(s.spk, 'a4s4'); s.L.querySelector('.vpanel').insertAdjacentElement('beforebegin', sr);
    s.spk.addEventListener('click', function () { s.spk.classList.remove('pushme'); if (AUDIO.owner() === 'a4s4') AUDIO.stop(); else AUDIO.play('a4s4', [{ f: a44Now(a44Q(s), s.t).f }], A44.VOL); }); AUDIO.onChange(function (o) { s.spk.textContent = o === 'a4s4' ? '■ 音を止める' : '🔊 聞こえる音'; s.spk.classList.toggle('on', o === 'a4s4'); });
    slowNote(s, '※ 実際の約 1/' + A44.K + ' の速さで描いている。音が遠くで弱まる様子は描いていない。');
    s.R.innerHTML = ''; s.Rtop = el('div', 'qcard', mathify('<p class="qt">斜め方向の公式</p><div class="qeq key">$$f\'=\\frac{V}{V-v_\\mathrm{S}\\cos\\theta}f$$</div><p>$\\theta$ は、<b>いま聞こえている音を出した場所</b>で、$v_\\mathrm{S}$ の向きと「音源 → 観測者」の向きがつくる角。</p>')); s.R.appendChild(s.Rtop); s.gbox = el('div', 'qcard', '<p class="qt">聞こえる振動数の変化</p>'); s.gcv = el('canvas', 'a44g'); s.gcv.setAttribute('aria-label', '時間と聞こえる振動数のグラフ'); s.gbox.appendChild(s.gcv); s.R.appendChild(s.gbox); s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    attachCam(s.cv, s.cam, function () { if (s.dim === 3) s.draw(); }, 0); a44Sync(s);
  },
  draw: drawA44, right: rightA44
};
function a44Sync(s) { if (!s.dSeg) return; s.dSeg.sync(); setChk(s.bOne, s.one); s.cv.style.touchAction = s.dim === 3 ? 'none' : 'pan-y'; s.cv.style.cursor = s.dim === 3 ? 'grab' : 'default'; }
function a44Snd(s) { if (AUDIO.owner() === 'a4s4') AUDIO.tone('a4s4', a44Now(a44Q(s), s.t).f, [[1, 1]]); }
function drawA44(s, ctx, W, H) {
  var q = a44Q(s), t = s.t, N = a44Now(q, t), S = W / A44.L, sm = W < 480, h2 = H, pE, pO, pS, pX, i; a44Snd(s);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, h2); ctx.clip();
  if (s.dim === 2) {
    var ry = Math.round(h2 / 2 - q.d * S / 2), st = 3, nx = Math.round(W / st), ny = Math.round(h2 / st), d = waterBuf(nx, ny), L = waterLUT(), n = 0; pX = function (x, y) { return { x: W / 2 + x * S, y: ry + y * S }; };
    for (var b = 0; b < ny; b++) { var y = ((b + 0.5) * h2 / ny - ry) / S; for (var a = 0; a < nx; a++) d[n++] = L[256.5 + 225 * Math.sin(TAU * A44.fs * a44Te(q, ((a + 0.5) * W / nx - W / 2) / S, y, t)) | 0]; } waterPut(ctx, 0, 0, W, h2);
    ctx.fillStyle = 'rgba(236,229,210,.62)'; ctx.fillRect(0, ry - 15, W, 30); ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(W, ry); ctx.stroke(); ctx.restore();
  } else {
    var az = s.cam.az * RAD, el0 = s.cam.el * RAD, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el0), se = Math.sin(el0), S3 = S * 0.94, gy = h2 * (0.5 + 0.28 * ce), P3 = function (x, y, z) { var v = x * sa - y * ca; return { x: W / 2 + (x * ca + y * sa) * S3, y: gy + (v * se - z * ce) * S3 }; }; pX = function (x, y) { return P3(x, 0, q.d - y); };
    ctx.fillStyle = '#dcebf7'; ctx.fillRect(0, 0, W, h2); var G = [[-9, -6], [9, -6], [9, 6], [-9, 6]].map(function (p) { return P3(p[0], p[1], 0); }); ctx.beginPath(); G.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.fillStyle = '#e3dcc6'; ctx.fill(); if (se < 0.02) ctx.fillRect(0, gy, W, h2 - gy);
    ctx.strokeStyle = 'rgba(110,90,50,.22)'; ctx.lineWidth = 1; ctx.beginPath(); for (i = -9; i <= 9; i++) { var g1 = P3(i, -6, 0), g2 = P3(i, 6, 0); ctx.moveTo(g1.x, g1.y); ctx.lineTo(g2.x, g2.y); if (Math.abs(i) <= 6) { g1 = P3(-9, i, 0); g2 = P3(9, i, 0); ctx.moveTo(g1.x, g1.y); ctx.lineTo(g2.x, g2.y); } } ctx.stroke();
    /* 球の波面：見える輪郭（地面より上だけ）と、地面に当たった所の円 */
    for (var m = Math.floor(A44.fs * t - 0.25), c = 0; c < 22; c++, m--) { var te = (m + 0.25) / A44.fs, r = A44.Vs * (t - te), xc = a44X(q, te), o = P3(xc, 0, q.d), al = clamp(1.05 - r / 9, 0.12, 0.9), on = false, j; ctx.strokeStyle = 'rgba(22,99,181,' + al + ')'; ctx.lineWidth = 1.7; ctx.beginPath(); for (j = 0; j <= 120; j++) { var ph = j / 120 * TAU, z = q.d + r * Math.sin(ph) * ce; if (z < 0) { on = false; continue; } var X = o.x + r * S3 * Math.cos(ph), Y = o.y - r * S3 * Math.sin(ph); if (on) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); on = true; } ctx.stroke(); if (r < 7) { ctx.fillStyle = 'rgba(22,99,181,.05)'; if (r < q.d) { ctx.beginPath(); ctx.arc(o.x, o.y, r * S3, 0, TAU); ctx.fill(); } }
      if (r > q.d) { var rg = Math.sqrt(r * r - q.d * q.d); ctx.strokeStyle = 'rgba(22,99,181,' + al * 0.75 + ')'; ctx.lineWidth = 1.4; ctx.beginPath(); for (j = 0; j <= 90; j++) { var p = P3(xc + rg * Math.cos(j / 90 * TAU), rg * Math.sin(j / 90 * TAU), 0); if (j) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); } ctx.stroke(); } }
    var l0 = pX(-9, 0), l1 = pX(9, 0); dotted(ctx, l0.x, l0.y, l1.x, l1.y, 'rgba(20,23,28,.45)', [6, 5]);
  }
  pO = pX(0, q.d); pS = pX(a44X(q, t), 0); pE = pX(N.xe, 0);
  /* 音を出した場所 E → 観測者 */
  polyLine(ctx, [pE, pO], 'rgba(255,255,255,.95)', 6); polyLine(ctx, [pE, pO], '#e07b18', s.one ? 1.6 : 3); if (s.one) a44Ray(ctx, q, t, N, pE, pO, sm); var q0 = pX(0, 0); dotted(ctx, q0.x, q0.y, pO.x, pO.y, 'rgba(20,23,28,.55)', [4, 4]);
  if (s.dim === 2) { ctx.save(); ctx.globalAlpha = 0.4; a3Car(ctx, pE.x, pE.y, sm ? 0.7 : 0.95, 1); ctx.restore(); a3Car(ctx, pS.x, pS.y, sm ? 0.7 : 0.95, 1); } else { a44Bird(ctx, 0.35, P3, N.xe, q.d, N.te); a44Bird(ctx, 1, P3, a44X(q, t), q.d, t); }
  var pa = pX(N.xe + 1.15, 0), ux = (pO.x - pE.x), uy = (pO.y - pE.y), ul = Math.hypot(ux, uy) || 1, cl = 1.15 * N.cos * Math.hypot(pa.x - pE.x, pa.y - pE.y) / 1.15; polyLine(ctx, [pE, pa], 'rgba(255,255,255,.95)', 7); arrow3(ctx, pE.x, pE.y, pa.x, pa.y, A4C.S, 4); sym(ctx, 'v', pa.x + 14, pa.y - 12, { size: 17, sub: 'S', color: A4C.S });
  if (s.dim === 2) { var a1 = Math.atan2(uy, ux); ctx.strokeStyle = '#14171c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pE.x, pE.y, 24, 0, a1); ctx.stroke(); sym(ctx, 'θ', pE.x + 38 * Math.cos(a1 / 2), pE.y + 38 * Math.sin(a1 / 2), { size: 17 }); if (Math.abs(cl) > 9) { var ex = pE.x + ux / ul * cl, ey = pE.y + uy / ul * cl; polyLine(ctx, [pE, { x: ex, y: ey }], 'rgba(255,255,255,.95)', 8); arrow3(ctx, pE.x, pE.y, ex, ey, '#7a3fb0', 5); dotted(ctx, pa.x, pa.y, ex, ey, 'rgba(20,23,28,.7)', [3, 3]); var vx = ex + (cl > 0 ? 36 : -36), vy = ey + (cl > 0 ? 14 : -14); ctx.fillStyle = 'rgba(255,255,255,.92)'; rrect(ctx, vx - 34, vy - 11, 68, 22, 7); ctx.fill(); sym(ctx, 'v', vx - 20, vy, { size: 16, sub: 'S', color: '#7a3fb0', halo: false }); label(ctx, 'cosθ', vx + 12, vy, { size: 14, bold: true, color: '#7a3fb0', halo: false }); } }
  bead(ctx, pE.x, pE.y, 6, '#e07b18'); m2Pill(ctx, 'いま聞こえている音を出した場所', clamp(pE.x, sm ? 84 : 104, W - (sm ? 84 : 104)), pE.y - (sm ? 27 : 33), sm ? 10 : 12.5, '#a8560a');
  var kp = sm ? 0.62 : 0.8; person(ctx, pO.x, s.dim === 3 ? pO.y - 40 * kp : pO.y, kp, A4C.O); bubble(ctx, Math.round(N.f) + ' Hzが聞こえるな', pO.x + (sm ? 12 : 16), pO.y + (s.dim === 3 ? 4 : 32 * kp + 2), { side: 'up', size: sm ? 11.5 : 14, bg: '#fff', border: A4C.O, color: A4C.O });
  m2Pill(ctx, s.dim === 2 ? '2 次元（真上から見た図）' : '3 次元（頭の上を通りすぎる鳥）', s.dim === 2 ? (sm ? 76 : 88) : (sm ? 106 : 124), 15, sm ? 10 : 12, '#14171c'); if (s.dim === 3) m2DragTag(ctx, W, h2 - 12); if (!t && !s.playing) m2Pill(ctx, '▶ スタートを押そう', W - (sm ? 62 : 76), 15, sm ? 10.5 : 13, '#a8560a'); ctx.restore();
  a44Graph(s, q, t); if (s.Rdyn) rightA44(s, s.Rdyn);
}
/* 1 次元：音を出した場所 → 観測者 の線の上に、いまの波形を重ねる（図の中に描く。6 回目） */
function a44Ray(ctx, q, t, N, a, b, sm) {
  var L = Math.hypot(b.x - a.x, b.y - a.y), A = sm ? 10 : 15, P = [], i, n = Math.max(20, Math.round(L / 1.5)); if (L < 8) return; var nx = (b.y - a.y) / L, ny = -(b.x - a.x) / L; for (i = 0; i <= n; i++) { var z = i / n, u = A * Math.sin(TAU * A44.fs * a44Te(q, N.xe * (1 - z), q.d * z, t)); P.push({ x: a.x + (b.x - a.x) * z + nx * u, y: a.y + (b.y - a.y) * z + ny * u }); }
  polyLine(ctx, P, 'rgba(255,255,255,.95)', 7); polyLine(ctx, P, '#e07b18', 3.4); var mx = a.x + (b.x - a.x) * 0.66, my = a.y + (b.y - a.y) * 0.66, d = nx >= 0 ? 1 : -1; m2Pill(ctx, '観測者のそばの波長 ' + fmt(A44.V / N.f, 2) + ' m', clamp(mx + A + (sm ? 74 : 96), 80, ctx.canvas.clientWidth - 84), my + d * ny * (A + 4), sm ? 10 : 12.5, '#a8560a');
}
/* 鳥（胴体・頭・くちばし・尾・はばたく翼を 3 次元の点でつなぐ） */
function a44Bird(ctx, al, P3, x, z, t) {
  var K = 1.6, w = 0.45 * Math.sin(t * 4.5) + 0.25, f = function (pts, c) { ctx.beginPath(); pts.forEach(function (a, i) { var b = P3(x + a[0] * K, a[1] * K, z + a[2] * K); if (i) ctx.lineTo(b.x, b.y); else ctx.moveTo(b.x, b.y); }); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); }, wing = function (g, c) { f([[0.2, 0, 0.05], [0.16, 0.38 * g, w * 0.55], [-0.02, 0.9 * g, w], [-0.1, 0.6 * g, w * 0.7], [-0.17, 0.36 * g, w * 0.45], [-0.2, 0, 0.05]], c); }, E = [], i; for (i = 0; i < 16; i++) E.push([0.02 + 0.36 * Math.cos(i / 16 * TAU), 0, 0.11 * Math.sin(i / 16 * TAU)]);
  ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = '#14171c'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; wing(1, '#8b6a45'); f([[-0.28, 0, 0.03], [-0.6, 0.1, 0.08], [-0.62, -0.1, 0.02]], '#8b6a45'); f([[0.49, 0, 0.13], [0.64, 0, 0.07], [0.49, 0, 0.05]], '#f0a020'); f(E, '#c79a66'); f(E.map(function (a) { return [0.41 + (a[0] - 0.02) * 0.33, 0, 0.1 + a[2] * 1.05]; }), '#c79a66'); var e = P3(x + 0.45 * K, 0, z + 0.13 * K); ctx.beginPath(); ctx.arc(e.x, e.y, 1.7, 0, TAU); ctx.fillStyle = '#14171c'; ctx.fill(); wing(-1, '#a88053'); ctx.restore();
}
/* 聞こえる振動数と時間。いままで聞こえた分だけ */
function a44Graph(s, q, t) {
  if (!s.gcv || !s.gcv.offsetParent) return; var W = Math.max(200, Math.floor(s.gbox.clientWidth - 2 * parseFloat(getComputedStyle(s.gbox).paddingLeft))), H = 196, ctx = prep(s.gcv, W, H), x0 = 42, x1 = W - 14, y0 = H - 30, y1 = 24, hi = DOP.f(680, 340, q.v, 0), lo = DOP.f(680, 340, -q.v, 0), p = (hi - lo) * 0.14, X = function (u) { return x0 + (x1 - x0) * u / q.T; }, Y = function (f) { return y0 - (y0 - y1) * (f - lo + p) / (hi - lo + 2 * p); }, P = [], ts = a44Side(q), i; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  [hi, 680, lo].forEach(function (f) { dotted(ctx, x0, Y(f), x1, Y(f), f === 680 ? 'rgba(20,23,28,.5)' : 'rgba(20,23,28,.18)', [4, 4]); label(ctx, String(Math.round(f)), x0 - 5, Y(f), { size: 11.5, bold: f === 680, align: 'right' }); }); axisArrow(ctx, x0, y0, x1 + 8, y0); axisArrow(ctx, x0, y0, x0, y1 - 14); label(ctx, '聞こえる振動数〔Hz〕', x0 + 8, 10, { size: 11.5, bold: true, align: 'left' }); label(ctx, '時間', x1 - 6, y0 + 13, { size: 11.5, bold: true });
  if (t >= q.tm) { dotted(ctx, X(q.tm), y1, X(q.tm), y0, A4C.S, [4, 3]); label(ctx, '真横を通過', X(q.tm) - 4, y0 - 10, { size: 11, bold: true, align: 'right', color: A4C.S }); } if (t >= ts - 1e-6) { dotted(ctx, X(ts), y1, X(ts), y0, '#a8560a', [4, 3]); label(ctx, '真横の音が届く', X(ts) + 4, y1 + 6, { size: 11, bold: true, align: 'left', color: '#a8560a' }); }
  if (t > 0) { for (i = 0; i <= 160; i++) P.push({ x: X(t * i / 160), y: Y(a44Now(q, t * i / 160).f) }); polyLine(ctx, P, A4C.O, 3); } bead(ctx, X(t), Y(a44Now(q, t).f), 6, A4C.O); if (t >= ts - 1e-6) { ctx.strokeStyle = '#a8560a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(X(ts), Y(680), 7, 0, TAU); ctx.stroke(); }
}
function rightA44(s, R) {
  var q = a44Q(s), N = a44Now(q, s.t), c = q.v * N.cos, n = Math.abs(c) < 0.5 ? 0 : Math.round(c); var h = '<div class="qcard"><p class="qt">いま聞こえている音</p><p>$\\theta=' + Math.round(Math.acos(clamp(N.cos, -1, 1)) / RAD) + '\\degree$、$v_\\mathrm{S}\\cos\\theta=' + q.v + '\\times(' + fmt(N.cos + (Math.abs(N.cos) < 0.005 ? -N.cos : 0), 2) + ')=' + n + '$ m/s</p><p class="a4eq">$f\'=\\dfrac{340}{' + a4N(n) + '}\\times 680=$ <b>' + Math.round(N.f) + ' Hz</b></p><p class="qnote">' + (n > 0 ? '近づく向きの成分があるので、もとの音より高い。' : n < 0 ? '遠ざかる向きの成分なので、もとの音より低い。' : '$\\cos 90\\degree=0$ なので、もとの音と同じ高さ。') + '</p></div><div class="qcard"><p class="qt">680 Hz が聞こえるのはいつ？</p><p>' + (s.t >= a44Side(q) - 1e-6 ? '音源が真横を通った瞬間ではない。<b>真横で出した音が届いたとき</b>である。そのとき音源は、もう先へ進んでいる。' : 'スタートして、聞こえる振動数が 680 Hz になる瞬間を見つけよう。') + '</p></div>';
  if (s._rh !== h) { s._rh = h; R.innerHTML = mathify(h); }
}
