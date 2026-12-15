/* 60_graph.js  ── 電流–時間 / 電圧–時間グラフ（ステージ2/3で本格化） */
(function (global) {
  'use strict';
  var CFG = global.CFG;

  function setupCanvas(cvs) {
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = cvs.clientWidth || 400, ch = Math.round(cw * 0.42);
    cvs.width = Math.round(cw * dpr); cvs.height = Math.round(ch * dpr);
    cvs.style.height = ch + 'px';
    var ctx = cvs.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: cw, h: ch };
  }

  function placeholder(cvs, note) {
    var c = setupCanvas(cvs), ctx = c.ctx;
    ctx.clearRect(0, 0, c.w, c.h);
    ctx.fillStyle = '#0d2417'; ctx.fillRect(0, 0, c.w, c.h);
    ctx.strokeStyle = 'rgba(120,200,150,.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, c.h / 2); ctx.lineTo(c.w, c.h / 2); ctx.stroke();
    ctx.fillStyle = 'rgba(190,230,205,.8)'; ctx.font = '12px ' + CFG.FONT;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(note || '（変換すると時間変化がここに出ます）', c.w / 2, c.h / 2 - 12);
  }

  function setup() {
    var gi = document.getElementById('graph-i'), gv = document.getElementById('graph-v');
    if (gi) placeholder(gi, '直流では時間変化はありません（交流・過渡でグラフが動きます）');
    if (gv) placeholder(gv, '');
  }

  // 素子の I-V グラフ。op={V,I} があれば現在の動作点を明示する。
  function currentOfV(part, V) {
    var S = global.CircuitSolver;
    if (part.type === 'R') return V / Math.max(part.value, 1e-6);
    if (part.type === 'BULB') return S.bulbIV(V, part).I;
    if (part.type === 'DIODE' || part.type === 'IDEALDIODE') return S.diodeIV(V, part).I;
    return 0;
  }
  function drawIV(canvas, part, op) {
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = canvas.clientWidth || 240, ch = Math.round(cw * 0.66);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.height = ch + 'px';
    var ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);

    // 0Ω（に近い）抵抗は導線と同じ「短絡」。I-Vは電圧0の縦線になり、電流は理想では無限大。
    // 巨大な数値でグラフが壊れるので、専用の表示にする。
    if (part.type === 'R' && part.value < 0.5) {
      ctx.strokeStyle = '#9aa5af'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cw / 2, 8); ctx.lineTo(cw / 2, ch - 20); ctx.stroke();      // I 軸（V=0 の縦線）
      ctx.beginPath(); ctx.moveTo(10, ch / 2); ctx.lineTo(cw - 10, ch / 2); ctx.stroke();     // V 軸
      ctx.strokeStyle = CFG.PARTS.R.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cw / 2, 10); ctx.lineTo(cw / 2, ch - 22); ctx.stroke();      // 特性＝V=0 の縦線
      ctx.fillStyle = '#5b6672'; ctx.font = '11px ' + CFG.FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText('0 Ω（導線と同じ・短絡）', cw / 2, ch - 16);
      ctx.textAlign = 'right'; ctx.fillText('V [V]', cw - 10, ch / 2 + 3);
      return;
    }

    var oV = op && isFinite(op.V) ? op.V : 0, oI = op && isFinite(op.I) ? op.I : 0;
    // 目盛りは連続で伸縮せず「飛び飛び」で段階的に。動作点（赤い点）が枠から飛び出したときだけ次の段へ。
    function stepUp(val, steps) {
      for (var k = 0; k < steps.length; k++) if (steps[k] >= val) return steps[k];
      return steps[steps.length - 1];
    }
    var Ysteps = [0.001, 0.01, 0.1, 0.5, 1, 5, 10, 100, 1000, 10000]; // 縦軸 [A]：とびとび（0.5Aもあり）
    var isDiode = (part.type === 'DIODE' || part.type === 'IDEALDIODE');
    var Vhi, Vlo, Imax, Imin;
    if (isDiode) {
      var von = (part.Von != null) ? part.Von : 0.65;
      Vhi = stepUp(Math.max(von + 0.4, Math.abs(oV) * 1.1), [1, 2, 5, 10, 20]); Vlo = -0.8;
    } else {
      Vhi = stepUp(Math.abs(oV) * 1.1, [5, 10, 50, 100, 500]); Vlo = -Vhi; // 横軸 [V]：5がデフォルト
    }
    // 特性曲線のサンプル（先に取り、曲線が枠に収まるよう縦軸を決める）
    var N = 100, xs = [], curveMaxI = 0;
    for (var i = 0; i <= N; i++) {
      var V = Vlo + (Vhi - Vlo) * i / N, I = currentOfV(part, V);
      if (!isFinite(I)) I = 0;
      xs.push([V, I]);
      curveMaxI = Math.max(curveMaxI, Math.abs(I));
    }
    // 縦軸：動作点だけでなく「特性曲線の最大電流」も入るように決める（動作点0でも曲線が消えない）。
    // ダイオードは順方向電流が急増するので、曲線最大は使わず動作点＋既定値でスケール。
    var need = isDiode ? Math.max(Math.abs(oI), 0.12) : Math.max(Math.abs(oI), curveMaxI);
    Imax = stepUp(need * 1.1, Ysteps);
    Imin = isDiode ? -Imax * 0.12 : -Imax;
    var padL = 40, padB = 26, padT = 10, padR = 10;
    function sx(V) { return padL + (V - Vlo) / (Vhi - Vlo) * (cw - padL - padR); }
    function sy(I) { return ch - padB - (I - Imin) / (Imax - Imin) * (ch - padT - padB); }

    // 目盛り（グリッド線＋数字）
    var ya = sy(0), xa = sx(0);
    function niceStep(range, target) {
      var raw = range / target, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e;
      return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e;
    }
    function fmtTick(x) {
      if (Math.abs(x) < 1e-9) return '0';
      var a = Math.abs(x), d = a >= 10 ? 0 : a >= 1 ? (a % 1 ? 1 : 0) : a >= 0.1 ? 1 : 2;
      return x.toFixed(d);
    }
    ctx.font = '9px ' + CFG.FONT;
    var stepV = niceStep(Vhi - Vlo, 5), vt;
    for (vt = Math.ceil(Vlo / stepV) * stepV; vt <= Vhi + 1e-9; vt += stepV) {
      var Xt = sx(vt);
      ctx.strokeStyle = '#eef1f4'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(Xt, padT); ctx.lineTo(Xt, ch - padB); ctx.stroke();
      ctx.strokeStyle = '#b8c2cc'; ctx.beginPath(); ctx.moveTo(Xt, ya - 3); ctx.lineTo(Xt, ya + 3); ctx.stroke();
      if (Math.abs(vt) > 1e-9) {
        ctx.fillStyle = '#7a8590'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(fmtTick(vt), Xt, ch - padB + 3);
      }
    }
    var stepI = niceStep(Imax - Imin, 4), it;
    for (it = Math.ceil(Imin / stepI) * stepI; it <= Imax + 1e-9; it += stepI) {
      var Yt = sy(it);
      ctx.strokeStyle = '#eef1f4'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, Yt); ctx.lineTo(cw - padR, Yt); ctx.stroke();
      ctx.strokeStyle = '#b8c2cc'; ctx.beginPath(); ctx.moveTo(xa - 3, Yt); ctx.lineTo(xa + 3, Yt); ctx.stroke();
      ctx.fillStyle = '#7a8590'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(fmtTick(it), padL - 4, Yt);
    }

    // 軸（0 の線）
    ctx.strokeStyle = '#9aa5af'; ctx.lineWidth = 1.2;
    var y0 = sy(0), x0 = sx(0);
    ctx.beginPath(); ctx.moveTo(padL, y0); ctx.lineTo(cw - padR, y0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0, padT); ctx.lineTo(x0, ch - padB); ctx.stroke();
    ctx.fillStyle = '#5b6672'; ctx.font = '10px ' + CFG.FONT;
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText('I [A]', x0 - 3, padT + 10);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillText('V [V]', cw - padR, y0 + 3);

    // 特性曲線（枠内にクリップして、段階スケールで飛び出しても枠外へはみ出さない）
    var col = CFG.PARTS[part.type].color;
    ctx.save();
    ctx.beginPath(); ctx.rect(padL, padT, cw - padL - padR, ch - padT - padB); ctx.clip();
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
    for (var j = 0; j < xs.length; j++) {
      var X = sx(xs[j][0]), Y = sy(xs[j][1]);
      if (j === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    ctx.stroke();
    ctx.restore();

    // 動作点
    if (op) {
      var px = sx(oV), py = sy(oI);
      ctx.strokeStyle = 'rgba(90,100,110,.5)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, y0); ctx.moveTo(px, py); ctx.lineTo(x0, py); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill();
      var lbl = 'V=' + CFG.fmtVal(oV, 'V') + ', I=' + CFG.fmtVal(oI, 'A');
      ctx.font = 'bold 10px ' + CFG.FONT; ctx.fillStyle = '#33414f';
      ctx.textBaseline = 'bottom'; ctx.textAlign = 'left';
      var lw = ctx.measureText(lbl).width;
      var tx = Math.max(padL + 2, Math.min(px + 6, cw - padR - lw)); // 右端で切れないよう収める
      ctx.fillText(lbl, tx, Math.max(py - 6, 12));
    }
  }

  // 素子ごとに小グラフを並べて、直流の一定値ライン(0〜10s)を描く。
  // entries: [{num, color, val}]  n>=3 は2段。
  function drawMulti(canvas, entries, unit) {
    if (!canvas) return;
    var n = entries.length;
    var cols = n <= 1 ? 1 : (n <= 2 ? 2 : Math.ceil(n / 2));
    var rows = n <= 2 ? 1 : 2;
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = canvas.clientWidth || 400, ch = Math.round(cw * (rows > 1 ? 0.5 : 0.4));
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.height = ch + 'px';
    var ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch); ctx.fillStyle = '#0d2417'; ctx.fillRect(0, 0, cw, ch);
    if (!n) return;
    var maxV = 1e-12; entries.forEach(function (e) { maxV = Math.max(maxV, Math.abs(e.val)); });
    var gap = 6, cellW = (cw - gap * (cols + 1)) / cols, cellH = (ch - gap * (rows + 1)) / rows;
    entries.forEach(function (e, i) {
      var cx = i % cols, cy = Math.floor(i / cols);
      subplot(ctx, gap + cx * (cellW + gap), gap + cy * (cellH + gap), cellW, cellH, e, maxV, unit);
    });
  }
  function subplot(ctx, x, y, w, h, e, maxV, unit) {
    var padL = 34, padB = 15, padT = 8, padR = 6, Tmax = 10, top = maxV * 1.25;
    var ax = x + padL, aw = w - padL - padR, ay = y + h - padB, ah = h - padT - padB;
    function sx(t) { return ax + t / Tmax * aw; }
    function sy(v) { return ay - Math.abs(v) / top * ah; }
    // 枠・軸
    ctx.strokeStyle = 'rgba(150,200,170,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + aw, ay); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax, y + padT); ctx.lineTo(ax, ay); ctx.stroke();
    ctx.fillStyle = 'rgba(190,230,205,.85)'; ctx.font = '9px ' + CFG.FONT;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText('0', sx(0), ay + 2); ctx.fillText('10', sx(10), ay + 2);
    ctx.textAlign = 'left'; ctx.fillText('t[s]', sx(10) - 14, ay + 2);
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(CFG.fmtVal(e.val, unit), ax - 3, sy(e.val));
    // 一定値ライン
    var ly = sy(e.val);
    ctx.strokeStyle = e.color; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(sx(0), ly); ctx.lineTo(sx(Tmax), ly); ctx.stroke();
    // 番号バッジ
    ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(ax + 9, y + padT + 6, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px ' + CFG.FONT;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(e.num), ax + 9, y + padT + 6);
  }
  function drawDCGraphs(iCanvas, vCanvas, entries) {
    drawMulti(iCanvas, entries.map(function (e) { return { num: e.num, color: e.color, val: e.I }; }), 'A');
    drawMulti(vCanvas, entries.map(function (e) { return { num: e.num, color: e.color, val: e.V }; }), 'V');
  }

  // 1素子ぶんの時間波形（I-t または V-t）を、I-Vグラフと同じ白背景・配色・目盛りで描く。
  // hist=[{t,I:{id},V:{id}}], entry={id,color,axis:'I'|'V'}
  function drawSeriesOne(canvas, hist, entry, key, unit, opts) {
    opts = opts || {};
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = canvas.clientWidth || 240, ch = Math.round(cw * 0.66);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.height = ch + 'px';
    var ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
    var padL = 40, padB = 26, padT = 10, padR = 10;
    var tFull0 = (hist && hist.length) ? hist[0].t : 0, tFull1 = (hist && hist.length) ? hist[hist.length - 1].t : 1;
    if (tFull1 - tFull0 < 1e-6) tFull1 = tFull0 + 1;
    // 表示範囲の最大：0.1→1→10 まで桁で、10 を超えたら 20s ずつ広げる（20→40→60…）。
    function decadeMax(t) {
      if (t <= 0.1) return 0.1;
      if (t <= 1) return 1;
      if (t <= 10) return 10;
      return Math.ceil((t - 1e-9) / 20) * 20;
    }
    var t0, t1;
    if (opts.tSpan > 0 || opts.tEnd != null) {
      // 手動ズーム（ドラッグ）：従来どおりの窓
      var span = (opts.tSpan > 0) ? opts.tSpan : (tFull1 - tFull0);
      if (span < 1e-6) span = 1e-6;
      var tEnd = (opts.tEnd != null) ? opts.tEnd : tFull1;
      tEnd = Math.max(tFull0 + span, Math.min(tFull1, tEnd));
      t1 = tEnd; t0 = tEnd - span;
      if (t1 - t0 < 1e-6) t0 = t1 - 1e-6;
    } else {
      // 既定：0 から、桁上げした最大まで（横軸は常に 0 始まり・どんどん広がる）
      t0 = 0; t1 = decadeMax(tFull1);
    }
    var vpeak = 1e-6; if (hist) hist.forEach(function (s) { vpeak = Math.max(vpeak, Math.abs(s[key][entry.id] || 0)); });
    var steps = [0.001, 0.01, 0.1, 1, 10, 100, 1000], vmax = steps[steps.length - 1];
    for (var si = 0; si < steps.length; si++) if (steps[si] >= vpeak * 1.1) { vmax = steps[si]; break; }
    vmax *= (opts.yMul || 1); // 縦軸：ドラッグで拡大縮小
    var yc = opts.yCenter || 0; // 縦軸：ドラッグでパン（中心値のずらし）
    yc = Math.max(-0.9 * vmax, Math.min(0.9 * vmax, yc)); // 0（＝横軸）が必ず見えるよう制限（I軸が消えるバグ対策）
    var Imax = yc + vmax, Imin = yc - vmax;
    if (opts.out) { opts.out.vmax = vmax; opts.out.tFull0 = tFull0; opts.out.tFull1 = tFull1; } // パン計算用に実効値を返す
    function sx(t) { return padL + (t - t0) / (t1 - t0) * (cw - padL - padR); }
    function sy(v) { return ch - padB - (v - Imin) / (Imax - Imin) * (ch - padT - padB); }
    function niceStep(range, target) { var raw = range / target, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e; }
    function fmtTick(x) { if (Math.abs(x) < 1e-9) return '0'; var a = Math.abs(x), d = a >= 10 ? 0 : a >= 1 ? (a % 1 ? 1 : 0) : a >= 0.1 ? 1 : 2; return x.toFixed(d); }
    var ya = sy(0);
    ctx.font = '9px ' + CFG.FONT;
    var stepT = niceStep(t1 - t0, 5), tt;
    for (tt = Math.ceil(t0 / stepT) * stepT; tt <= t1 + 1e-9; tt += stepT) {
      var Xt = sx(tt);
      ctx.strokeStyle = '#eef1f4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Xt, padT); ctx.lineTo(Xt, ch - padB); ctx.stroke();
      ctx.strokeStyle = '#b8c2cc'; ctx.beginPath(); ctx.moveTo(Xt, ya - 3); ctx.lineTo(Xt, ya + 3); ctx.stroke();
      ctx.fillStyle = '#7a8590'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(fmtTick(tt), Xt, ch - padB + 3);
    }
    var stepV = niceStep(Imax - Imin, 4), iv;
    for (iv = Math.ceil(Imin / stepV) * stepV; iv <= Imax + 1e-9; iv += stepV) {
      var Yt = sy(iv);
      ctx.strokeStyle = '#eef1f4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(padL, Yt); ctx.lineTo(cw - padR, Yt); ctx.stroke();
      ctx.strokeStyle = '#b8c2cc'; ctx.beginPath(); ctx.moveTo(padL - 3, Yt); ctx.lineTo(padL + 3, Yt); ctx.stroke();
      ctx.fillStyle = '#7a8590'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(fmtTick(iv), padL - 4, Yt);
    }
    // 軸（0 の線・縦軸）
    ctx.strokeStyle = '#9aa5af'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(padL, ya); ctx.lineTo(cw - padR, ya); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, ch - padB); ctx.stroke();
    ctx.fillStyle = '#5b6672'; ctx.font = '10px ' + CFG.FONT;
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText(entry.axis + ' [' + unit + ']', padL + 3, padT + 10);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('t [s]', cw - padR, ya + 3);
    // 波形
    ctx.save(); ctx.beginPath(); ctx.rect(padL, padT, cw - padL - padR, ch - padT - padB); ctx.clip();
    ctx.strokeStyle = entry.color; ctx.lineWidth = 2; ctx.beginPath(); var started = false;
    if (hist) hist.forEach(function (s) { var v = s[key][entry.id] || 0, X = sx(s.t), Y = sy(v); if (!started) { ctx.moveTo(X, Y); started = true; } else ctx.lineTo(X, Y); });
    ctx.stroke(); ctx.restore();
  }

  function circledNum(n) { return (n >= 1 && n <= 20) ? String.fromCharCode(0x245F + n) : ('' + n); }
  // 全素子を1枚に重ねて描くグラフ（交流用）。凡例（①②③の色つき番号）を枠内右上に描く。
  function drawCombined(canvas, hist, entries, key, unit, opts) {
    opts = opts || {};
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = canvas.clientWidth || 480, ch = Math.round(cw * 0.42);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.height = ch + 'px';
    var ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
    var padL = 44, padB = 26, padT = 10, padR = 12;
    var tFull0 = (hist && hist.length) ? hist[0].t : 0, tFull1 = (hist && hist.length) ? hist[hist.length - 1].t : 1;
    if (tFull1 - tFull0 < 1e-6) tFull1 = tFull0 + 1;
    function decadeMax(t) { if (t <= 0.1) return 0.1; if (t <= 1) return 1; if (t <= 10) return 10; return Math.ceil((t - 1e-9) / 20) * 20; }
    var t0, t1;
    if (opts.tSpan > 0 || opts.tEnd != null) {
      var span = (opts.tSpan > 0) ? opts.tSpan : (tFull1 - tFull0); if (span < 1e-6) span = 1e-6;
      var tEnd = (opts.tEnd != null) ? opts.tEnd : tFull1; tEnd = Math.max(tFull0 + span, Math.min(tFull1, tEnd));
      t1 = tEnd; t0 = tEnd - span; if (t1 - t0 < 1e-6) t0 = t1 - 1e-6;
    } else { t0 = 0; t1 = decadeMax(tFull1); }
    // 全素子・全時刻での最大値でスケール
    var vpeak = 1e-6;
    if (hist) hist.forEach(function (s) { entries.forEach(function (e) { vpeak = Math.max(vpeak, Math.abs(s[key][e.id] || 0)); }); });
    var steps = [0.001, 0.01, 0.1, 1, 10, 100, 1000], vmax = steps[steps.length - 1];
    for (var si = 0; si < steps.length; si++) if (steps[si] >= vpeak * 1.1) { vmax = steps[si]; break; }
    vmax *= (opts.yMul || 1);
    var yc = opts.yCenter || 0; yc = Math.max(-0.9 * vmax, Math.min(0.9 * vmax, yc));
    var Imax = yc + vmax, Imin = yc - vmax;
    if (opts.out) { opts.out.vmax = vmax; opts.out.tFull0 = tFull0; opts.out.tFull1 = tFull1; }
    function sx(t) { return padL + (t - t0) / (t1 - t0) * (cw - padL - padR); }
    function sy(v) { return ch - padB - (v - Imin) / (Imax - Imin) * (ch - padT - padB); }
    function niceStep(range, target) { var raw = range / target, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e; }
    function fmtTick(x) { if (Math.abs(x) < 1e-9) return '0'; var a = Math.abs(x), d = a >= 10 ? 0 : a >= 1 ? (a % 1 ? 1 : 0) : a >= 0.1 ? 1 : 2; return x.toFixed(d); }
    var ya = sy(0); ctx.font = '9px ' + CFG.FONT;
    var stepT = niceStep(t1 - t0, 6), tt;
    for (tt = Math.ceil(t0 / stepT) * stepT; tt <= t1 + 1e-9; tt += stepT) {
      var Xt = sx(tt); ctx.strokeStyle = '#eef1f4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Xt, padT); ctx.lineTo(Xt, ch - padB); ctx.stroke();
      ctx.fillStyle = '#7a8590'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(fmtTick(tt), Xt, ch - padB + 3);
    }
    var stepV = niceStep(Imax - Imin, 4), iv;
    for (iv = Math.ceil(Imin / stepV) * stepV; iv <= Imax + 1e-9; iv += stepV) {
      var Yt = sy(iv); ctx.strokeStyle = '#eef1f4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(padL, Yt); ctx.lineTo(cw - padR, Yt); ctx.stroke();
      ctx.fillStyle = '#7a8590'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(fmtTick(iv), padL - 4, Yt);
    }
    ctx.strokeStyle = '#9aa5af'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(padL, ya); ctx.lineTo(cw - padR, ya); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, ch - padB); ctx.stroke();
    ctx.fillStyle = '#5b6672'; ctx.font = '10px ' + CFG.FONT;
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText((key === 'I' ? 'I' : 'V') + ' [' + unit + ']', padL + 3, padT + 10);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('t [s]', cw - padR, ya + 3);
    // 各素子の波形（色分け）
    ctx.save(); ctx.beginPath(); ctx.rect(padL, padT, cw - padL - padR, ch - padT - padB); ctx.clip();
    entries.forEach(function (e) {
      ctx.strokeStyle = e.color; ctx.lineWidth = 2; ctx.beginPath(); var started = false;
      if (hist) hist.forEach(function (s) { var v = s[key][e.id] || 0, X = sx(s.t), Y = sy(v); if (!started) { ctx.moveTo(X, Y); started = true; } else ctx.lineTo(X, Y); });
      ctx.stroke();
    });
    ctx.restore();
    // 枠内右上に凡例（色つきの丸数字）
    ctx.font = 'bold 13px ' + CFG.FONT; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    entries.forEach(function (e, i) {
      ctx.fillStyle = e.color; ctx.fillText(circledNum(e.num), cw - padR - 3, padT + 2 + i * 15);
    });
  }
  // 共振グラフ：電流の最大値 Imax ― 周波数 f。pts=[{f,I}], cur={f,I}, fRes=共振周波数[Hz]
  function drawResonance(canvas, pts, cur, fRes, color) {
    if (!canvas) return;
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = canvas.clientWidth || 240, ch = Math.round(cw * 0.66);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.height = ch + 'px';
    var ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
    if (!pts || !pts.length) return;
    var fmax = pts[pts.length - 1].f, Imax = 1e-9;
    pts.forEach(function (p) { Imax = Math.max(Imax, p.I); });
    Imax *= 1.15;
    var padL = 44, padB = 26, padT = 12, padR = 10;
    function sx(f) { return padL + f / fmax * (cw - padL - padR); }
    function sy(I) { return ch - padB - I / Imax * (ch - padT - padB); }
    function niceStep(range, target) { var raw = range / target, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e; }
    function fmtTick(x) { if (Math.abs(x) < 1e-9) return '0'; var a = Math.abs(x), d = a >= 10 ? 0 : a >= 1 ? 1 : 2; return x.toFixed(d); }
    ctx.font = '9px ' + CFG.FONT;
    var stepF = niceStep(fmax, 5), ft;
    for (ft = 0; ft <= fmax + 1e-9; ft += stepF) {
      var Xt = sx(ft); ctx.strokeStyle = '#eef1f4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Xt, padT); ctx.lineTo(Xt, ch - padB); ctx.stroke();
      ctx.fillStyle = '#7a8590'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(fmtTick(ft), Xt, ch - padB + 3);
    }
    var stepI = niceStep(Imax, 4), it2;
    for (it2 = 0; it2 <= Imax + 1e-9; it2 += stepI) {
      var Yt = sy(it2); ctx.strokeStyle = '#eef1f4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(padL, Yt); ctx.lineTo(cw - padR, Yt); ctx.stroke();
      ctx.fillStyle = '#7a8590'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(fmtTick(it2), padL - 4, Yt);
    }
    // 軸
    ctx.strokeStyle = '#9aa5af'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(padL, ch - padB); ctx.lineTo(cw - padR, ch - padB); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, ch - padB); ctx.stroke();
    ctx.fillStyle = '#5b6672'; ctx.font = '10px ' + CFG.FONT;
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('Imax [A]', padL + 3, padT + 10);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('f [Hz]', cw - padR, ch - padB + 3);
    // 共振周波数の縦線
    if (fRes && fRes <= fmax) {
      var xr = sx(fRes); ctx.strokeStyle = 'rgba(192,57,43,.35)'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(xr, padT); ctx.lineTo(xr, ch - padB); ctx.stroke(); ctx.setLineDash([]);
    }
    // 曲線
    ctx.save(); ctx.beginPath(); ctx.rect(padL, padT, cw - padL - padR, ch - padT - padB); ctx.clip();
    ctx.strokeStyle = color || '#c2249a'; ctx.lineWidth = 2; ctx.beginPath();
    pts.forEach(function (p, i) { var X = sx(p.f), Y = sy(p.I); if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); });
    ctx.stroke(); ctx.restore();
    // 共振周波数の表示（右上）
    if (fRes) {
      var lbl = '共振 f₀ ≈ ' + (fRes >= 10 ? fRes.toFixed(1) : fRes.toFixed(2)) + ' Hz';
      ctx.font = 'bold 11px ' + CFG.FONT; ctx.fillStyle = '#c0392b';
      ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillText(lbl, cw - padR - 2, padT + 1);
    }
    // 現在の周波数の赤い点
    if (cur && isFinite(cur.f)) {
      var px = sx(Math.min(cur.f, fmax)), py = sy(Math.min(cur.I, Imax));
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill();
    }
  }

  global.Graph = { setup: setup, placeholder: placeholder, drawIV: drawIV, drawDCGraphs: drawDCGraphs, drawSeriesOne: drawSeriesOne, drawCombined: drawCombined, drawResonance: drawResonance };
})(typeof window !== 'undefined' ? window : this);
