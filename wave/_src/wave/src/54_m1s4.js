/* ===== 54_m1s4.js ===== */
/* =========================================================================
   ①-6 式からグラフを作ろう 〜クイズ〜（id：m1s4）：式の部品 5 つ（振幅の前の符号・t と x の間の符号・T・λ・式の形）を変えられる。
   向き・周期・波長を予想すると再生でき、再生するまで図と読み取り方を隠す。
   ========================================================================= */
'use strict';
var M1S4 = {
  T: [0.50, 1.0, 2.0], lam: [0.40, 0.80, 1.6], v: [0.40, 0.80, 1.6],
  def: { s: 1, g: -1, T: 1.0, lam: 0.80, form: 'a' },
  forms: [['a', '周期の形 $2\\pi\\left(\\frac{t}{T}-\\frac{x}{\\lambda}\\right)$'], ['v', '速さの形 $\\frac{2\\pi}{T}\\left(t-\\frac{x}{v}\\right)$']]
};
function m1s4Ans(q) { return { dir: EQN.dir(q), T: q.T, lam: q.lam }; }
/* 選択肢は、正解と、その 2 倍・半分など。正解の場所は、式ごとに変える（いつも真ん中だと、式を読まなくても当たる） */
function m1s4Opts(q) {
  var a = Math.round(Math.log(q.T / 0.5) / Math.LN2), b = Math.round(Math.log(q.lam / 0.1) / Math.LN2), c = (q.s > 0 ? 0 : 1) + (q.g > 0 ? 1 : 0), m = function (n) { return ((n % 3) + 3) % 3; }, o = function (v, p) { return [0, 1, 2].map(function (i) { return v * Math.pow(2, i - p); }); };
  return { T: o(q.T, m(a + 2 * b + c + 1)), lam: o(q.lam, m(2 * a + b + 2 * c + (q.form === 'v' ? 1 : 0))) };
}
/* 式が変わった：予想を消して、図をまた隠す */
function m1s4New(s) { s.pred = { dir: 0, T: 0, lam: 0 }; s.shown = false; if (s.fbox) { s.resetT(); if (s.wg) { s.wg.reset(); s.wg0.reset(); s.wgO.reset(); } m1s4Sync(s); } }
function m1s4Ready(s) { return !!(s.pred.dir && s.pred.T && s.pred.lam); }
DEFS.m1s4 = {
  id: 'm1s4', mode: 'mode1', num: 6,
  title: '式からグラフを作ろう　〜クイズ〜', short: '式からグラフを作ろう 〜クイズ〜',
  desc: '<a class="xlink" href="#1-2">①-2</a> の逆に、式から波のようすを読み取る。この式は、どんな波を表しているだろうか。<span class="todo">向き・周期・波長を予想してから、再生して確かめよう。</span>',
  strobe: false, baseRate: 0.5,
  init: function (s) { s.q = Object.assign({}, M1S4.def); s.pred = { dir: 0, T: 0, lam: 0 }; s.shown = false; },
  onDefaults: function (s) { if (s.wg) { s.wg.reset(); s.wg0.reset(); s.wgO.reset(); } m1s4Sync(s); },
  tEnd: function (s) { return Math.max(2.0, 2 * s.q.T); },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function () { return 8; },
  afterBuild: function (s) {
    s.cv.style.display = 'none'; s.cw.classList.add('bare');
    var ctr = s.L.querySelector('.ctrls');
    /* 式 */
    s.fbox = el('div', 'eqpick'); s.L.insertBefore(s.fbox, ctr);
    var fr = el('div', 'eqform'); fr.appendChild(el('span', 'seglbl', '式の形')); s.L.insertBefore(fr, ctr);
    s.formSeg = segBtns(fr, '式の形', M1S4.forms, function () { return s.q.form; }, function (f) {
      if (f === s.q.form) return;
      s.q.form = f; s.q.T = M1S4.def.T; s.q.lam = M1S4.def.lam;      /* はじめは同じ波を、2 つの形で書く */
      m1s4New(s);
    });
    fr.appendChild(s.bDef); s.row1b.hidden = true;
    /* 予想 */
    s.pbox = el('div', 'predbox'); s.L.insertBefore(s.pbox, ctr);
    /* 図 */
    var g2 = el('div', 'g2 one'); s.cw.appendChild(g2); s.g2 = g2;
    s.wg = new WGraph({
      host: g2, key: 'yx4', title: '$y$-$x$ 図（波形）', xKey: 'm1s4-x', xsym: 'x', xunit: 'm', ysym: 'y', yunit: 'm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: Math.max(2.0, 1.2 * s.q.lam) }; }, yDef: function () { return { lo: -0.3, hi: 0.3 }; }, H: function () { return 250; }, N: 600,
      series: function () { return [{ color: WCOL.wave, width: 2.6, f: function (x) { return EQN.y(s.q, x, s.t); } }]; },
      front: function (ctx, g) {
        var d = EQN.dir(s.q), a = g.R.x1 - 64, y = g.R.y1 - 6; label(ctx, '波の進む向き', a - 8, y, { size: 11, color: COL.vel, align: 'right' }); arrow(ctx, d > 0 ? a : a + 54, y, d > 0 ? a + 54 : a, y, 'vel', COL.vel);
      }
    });
    /* スタートを押すと、図の右上に、いまの式を大きく出す（2026-12-29 千葉さん）。場所は先に空けておくので、図は上下しない */
    s.eqb = el('div', 'eqbig'); s.wg.box.querySelector('.ghead').appendChild(s.eqb);
    s.cover = el('div', 'gcover', '<b>？</b><span>予想して再生すると、ここに波が出る</span>'); g2.appendChild(s.cover);
    /* 右の列：答え合わせ → t = 0 の波形と、x = 0 の y-t 図 → 読み取り方（2026-12-29 千葉さん）。再生するまでは出さない */
    s.R.innerHTML = ''; s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn); s.gh = el('div', 'ghost'); s.R.appendChild(s.gh); s.Rlow = el('div', 'rdyn'); s.R.appendChild(s.Rlow);
    var o = { host: s.gh, ysym: 'y', yunit: 'm', noReset: true, lockY: true, yDef: function () { return { lo: -0.3, hi: 0.3 }; }, H: function () { return 160; }, N: 500 };
    s.wg0 = new WGraph(Object.assign({}, o, {
      key: 'yx40', title: '$t=0$ の $y$-$x$ 図（波形）', xKey: 'm1s4-x0', xsym: 'x', xunit: 'm', xDef: function () { return { lo: 0, hi: Math.max(2.0, 1.2 * s.q.lam) }; },
      series: function () { return [{ color: WCOL.wave, width: 2.6, f: function (x) { return EQN.y(s.q, x, 0); } }]; },
      front: function (ctx, g) { var d = EQN.dir(s.q), a = g.R.x1 - 44, y = g.R.y0 - 9; label(ctx, '波の進む向き', a - 7, y, { size: 11, color: COL.vel, align: 'right' }); arrow(ctx, d > 0 ? a : a + 40, y, d > 0 ? a + 40 : a, y, 'vel', COL.vel); srcDot(ctx, g.X(0), g.Y(EQN.y(s.q, 0, 0))); }
    }));
    s.wgO = new WGraph(Object.assign({}, o, {
      key: 'yt4o', title: '$x=0$ の $y$-$t$ 図（振動の様子）', xKey: 'm1s4-t', xsym: 't', xunit: 's', xDef: function () { return { lo: 0, hi: s.def.tEnd(s) }; },
      series: function () { return [{ color: WCOL.A, width: 2.6, f: function (t) { return EQN.y(s.q, 0, t); } }]; },
      now: function () { return s.t; }, front: function (ctx, g) { srcDot(ctx, g.X(s.t), g.Y(EQN.y(s.q, 0, s.t))); }
    }));
    slowNote(s, '※ 実際の約 1/2 の速さで描いている。');
    var tp = s.togglePlay; s.togglePlay = function () { if (!s.shown) { if (!m1s4Ready(s)) return; s.shown = true; m1s4Sync(s); s.renderRight(); } tp.call(s); };
    m1s4Sync(s);
  },
  draw: function (s) { if (s.wg && s.shown) { s.wg.draw(); s.wg0.draw(); s.wgO.draw(); } },
  right: function (s, R) { rightM1S4(s, R); }
};
function m1s4Sync(s) {
  if (!s.fbox || !s.pbox) return;
  var q = s.q, n = EQN.num(q), vf = q.form === 'v';
  /* 式：押すと変わる部品（枠つき） */
  s.fbox.innerHTML = ''; var eq = el('span', 'eqline'); s.fbox.appendChild(eq);
  var put = function (t) { eq.appendChild(el('span', 'eqt', tex(t))); };
  var part = function (t, name, fn) { var b = el('button', 'eqp', tex(t)); b.type = 'button'; b.setAttribute('aria-label', name + '（押すと変わる）'); b.title = name + '（押すと変わる）'; b.addEventListener('click', function () { fn(); m1s4New(s); }); eq.appendChild(b); };
  var nxt = function (a, x) { var i = 0; a.forEach(function (y, k) { if (Math.abs(y - x) < 1e-9) i = k; }); return a[(i + 1) % a.length]; };
  var cycT = function () { var v = EQN.v(q); q.T = nxt(M1S4.T, q.T); if (vf) q.lam = +(v * q.T).toFixed(6); };      /* 速さの形では、式に書いた v はそのまま（λ = vT が変わる） */
  var cycX = function () { if (vf) q.lam = +(nxt(M1S4.v, EQN.v(q)) * q.T).toFixed(6); else q.lam = nxt(M1S4.lam, q.lam); };
  put('y='); part(q.s > 0 ? '+' : '-', '振幅の前の符号', function () { q.s = -q.s; });
  put('0.30\\sin' + (vf ? '' : '2\\pi\\Bigl('));
  if (vf) { part('\\dfrac{2\\pi}{' + num2(n.t) + '}', '2π の分母', cycT); put('\\Bigl(t'); } else part('\\dfrac{t}{' + num2(n.t) + '}', 't の分母', cycT);
  part(q.g > 0 ? '+' : '-', 't と x の間の符号', function () { q.g = -q.g; });
  part('\\dfrac{x}{' + num2(n.x) + '}', 'x の分母', cycX);
  put('\\Bigr)'); s.fbox.appendChild(el('span', 'eqh', '枠の所を押すと式が変わる'));
  s.formSeg.sync();
  /* 予想 */
  var o = m1s4Opts(q), ans = m1s4Ans(q); s.pbox.innerHTML = ''; s.pbox.appendChild(el('b', 'pt', '予想'));
  var grp = function (name, k, items) {
    var g = el('div', 'pg'); g.appendChild(el('span', 'seglbl', name)); var sg = segBtns(g, name, items, function () { return s.pred[k]; }, function (x) { s.pred[k] = x; m1s4Sync(s); });
    sg.querySelectorAll('button').forEach(function (b) { b.disabled = s.shown; b.dataset.why = '「もう一度数式を作る」を押すか、式を変えると選び直せる'; });
    /* 答え合わせ：選んだ選択肢に大きな 〇・× を重ねる（2026-12-27 千葉さん） */
    if (s.shown) { var ok = s.pred[k] === ans[k], sel = sg.querySelector('button.on'), m = el('span', 'oxbig ' + (ok ? 'ok' : 'ng'), ok ? '〇' : '×'); m.setAttribute('aria-label', ok ? '正解' : '不正解'); sel.appendChild(m); sel.classList.add('hasox'); } s.pbox.appendChild(g);
  };
  grp('進む向き', 'dir', [[1, '$x$ 軸の正の向き'], [-1, '$x$ 軸の負の向き']]);
  grp('周期', 'T', o.T.map(function (x) { return [x, num2(x) + ' s']; }));
  grp('波長', 'lam', o.lam.map(function (x) { return [x, num2(x) + ' m']; }));
  var again = el('button', 'b again', 'もう一度数式を作る'); again.type = 'button'; again.style.visibility = s.shown ? 'visible' : 'hidden'; again.addEventListener('click', function () { m1s4New(s); }); s.pbox.appendChild(again);
  s.eqb.innerHTML = tex('y=' + (q.s > 0 ? '' : '-') + '0.30\\sin' + (vf ? '\\dfrac{2\\pi}{' + num2(n.t) + '}\\left(t' : '2\\pi\\left(\\dfrac{t}{' + num2(n.t) + '}') + (q.g > 0 ? '+' : '-') + '\\dfrac{x}{' + num2(n.x) + '}\\right)');
  /* 再生のボタン・図のかくし */
  var ok = s.shown || m1s4Ready(s), why = '向き・周期・波長の 3 つを予想すると、再生できる';
  [s.bPlay, s.bSlow, s.bReset].forEach(function (b) { b.disabled = !ok; if (ok) delete b.dataset.why; else b.dataset.why = why; });
  s.tsl.disabled = s.tdn.disabled = s.tup.disabled = !s.shown; s.bPlay.classList.toggle('pushme', ok && !s.shown);
  s.g2.classList.toggle('hid', !s.shown); s.gh.style.display = s.shown ? '' : 'none';
  if (s.shown) s.draw();
}
function rightM1S4(s, R) {
  var q = s.q, n = EQN.num(q), vf = q.form === 'v';
  if (!s.shown) { s.Rlow.innerHTML = '';
    R.innerHTML = mathify('<div class="qcard"><p class="qt">読み取り方</p><p class="hidnote">？　予想して再生すると、ここに答えと読み取り方が出る</p>' +
      '<p>ヒント：下の式と、数の位置を比べる。' + (vf ? '波長は $\\lambda=vT$ で求める。' : '') + '</p><div class="qeq">$$' + (vf ? 'y=A\\sin\\frac{2\\pi}{T}\\left(t-\\frac{x}{v}\\right)' : 'y=A\\sin2\\pi\\left(\\frac{t}{T}-\\frac{x}{\\lambda}\\right)') + '$$</div></div>'); return;
  }
  var a = m1s4Ans(q), p = s.pred, dn = function (d) { return d > 0 ? '正の向き' : '負の向き'; }, ox = function (ok) { return ok ? '<b class="okm">○</b>' : '<b class="ngm">×</b>'; };
  var T = num2(q.T), L = num2(q.lam), V = num2(n.x);
  R.innerHTML = mathify('<div class="qcard"><p class="qt">答え合わせ</p><table class="reltab anstab"><thead><tr><th></th><th>予想</th><th>答え</th><th></th></tr></thead><tbody>' +
    '<tr><th>進む向き</th><td>' + dn(p.dir) + '</td><td>' + dn(a.dir) + '</td><td>' + ox(p.dir === a.dir) + '</td></tr>' +
    '<tr><th>周期 $T$</th><td>' + num2(p.T) + ' s</td><td>' + T + ' s</td><td>' + ox(p.T === a.T) + '</td></tr>' +
    '<tr><th>波長 $\\lambda$</th><td>' + num2(p.lam) + ' m</td><td>' + L + ' m</td><td>' + ox(p.lam === a.lam) + '</td></tr></tbody></table></div>');
  s.Rlow.innerHTML = mathify('<div class="qcard"><p class="qt">読み取り方</p>' +
    (vf ? '<p><b>周期・速さ</b>：$2\\pi$ の分母が $T=' + T + '$ s、$x$ の分母が $v=' + V + '$ m/s。</p>' +
      '<p><b>波長</b>：$\\lambda=vT=' + V + '\\times' + T + '=' + L + '$ m</p>'
      : '<p><b>周期・波長</b>：$t$ の分母が $T=' + T + '$ s、$x$ の分母が $\\lambda=' + L + '$ m。</p>' +
      '<p><b>速さ</b>：$v=\\dfrac{\\lambda}{T}=\\dfrac{' + L + '}{' + T + '}=' + sig(EQN.v(q), 2) + '$ m/s</p>') +
    '<p><b>向き</b>：$t$ と $x$ の間が $' + (q.g < 0 ? '-' : '+') + '$ なので、$x$ 軸の' + dn(a.dir) + '。' + (q.g < 0 ? '波源より $x/v$ 遅れて振動する。' : '$x$ が大きい所ほど先に振動する。') + '</p>' +
    '<p><b>振幅</b>：$0.30$ m。前の符号が $' + (q.s > 0 ? '+' : '-') + '$ なので、原点の媒質は $t=0$ のあと ' + (q.s > 0 ? '$y$ 軸の正の向き' : '$y$ 軸の負の向き') + 'に動き始める。</p></div>');
}
