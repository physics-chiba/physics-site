/* 45_draw2d.js  ── 回路ビルダー（グリッド）の描画と当たり判定 */
(function (global) {
  'use strict';
  var CFG = global.CFG;

  function endpoints(p) {
    var x2 = p.dir === 'h' ? p.x + 1 : p.x;
    var y2 = p.dir === 'v' ? p.y + 1 : p.y;
    return [p.x, p.y, x2, y2];
  }

  // グリッド幾何（キャンバス幅から毎回計算）。上に1行分の余白（topPad）を空ける。
  function geom(st, cw, ch) {
    var cols = st.grid.cols, rows = st.grid.rows;
    var cell = cw / (cols + 1.2);
    var margin = 0.6 * cell, topPad = cell; // 上に1行ぶんの空き（戻す等のボタンと回路が重ならない）
    return {
      cell: cell, margin: margin, topPad: topPad, cols: cols, rows: rows,
      px: function (gx, gy) { return [margin + gx * cell, topPad + margin + gy * cell]; }
    };
  }

  var view = null; // 直近の描画パラメータ（当たり判定に使う）

  function setup(canvas) {
    var st = global.ST;
    resize(canvas, st);
    return canvas;
  }

  function resize(canvas, st) {
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = canvas.clientWidth || 480;
    var g0 = geom(st, cw, 0);
    var ch = g0.topPad + g0.margin * 2 + st.grid.rows * g0.cell;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.height = ch + 'px';
    view = { dpr: dpr, cw: cw, ch: ch, g: geom(st, cw, ch) };
  }

  function render(canvas, st) {
    if (!view || view.cw !== canvas.clientWidth) resize(canvas, st);
    var ctx = canvas.getContext('2d');
    var dpr = view.dpr, g = view.g;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, view.cw, view.ch);

    // グリッドの点
    ctx.fillStyle = '#c9d2db';
    for (var x = 0; x <= g.cols; x++) {
      for (var y = 0; y <= g.rows; y++) {
        var q = g.px(x, y);
        ctx.beginPath(); ctx.arc(q[0], q[1], 1.6, 0, 7); ctx.fill();
      }
    }

    // 部品
    var parts = st.circuits[st.mode].parts;
    var ctr = circuitCentroid(st, g);
    var qref = capQref(st);   // 電荷記号の基準（満充電時の最大電荷）
    var chargedCaps = [];     // 両端に電位差があるコンデンサ＝「充電済みコンデンサ」（吹き出し用）
    var hasVAC = parts.some(function (p) { return p.type === 'VAC'; }); // 交流電源があるか（駆動された交流では吹き出さない）
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var e = endpoints(p);
      var a = g.px(e[0], e[1]), b = g.px(e[2], e[3]);
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var ddx = b[0] - a[0], ddy = b[1] - a[1], ll = Math.hypot(ddx, ddy) || 1;
      var onx = -ddy / ll, ony = ddx / ll;                 // 直交
      if ((mx - ctr.x) * onx + (my - ctr.y) * ony < 0) { onx = -onx; ony = -ony; } // 外向きに
      // 変換後は「電位の色」で塗る（右の立体図の導線と同じ色）。
      // 導線は常に、電流が流れず両端が同電位の素子（抵抗など）も同様に色塗り。
      var potColor = potentialColorOf(st, p, e);
      var cCharge = (p.type === 'C') ? capChargeInfo(st, p, e, qref) : null;
      // 「充電済みコンデンサ」＝両端に電位差(>0.1V)があり、かつ流れる電流がほぼ0（＝充電が終わって静止した状態）。
      // 交流電源で駆動された回路では出さない（＝!hasVAC）。LC振動は交流モードでも「最初の静止状態」で出る。
      // シンプル回路図でも出さない。
      if (!hasVAC && !st.simple && cCharge && Math.abs(cCharge.dv) > 0.1) {
        var Icap = (st.solved && st.solved.ok) ? Math.abs(st.solved.res.elemI[p.id] || 0) : 0;
        if (Icap < 1e-4) chargedCaps.push({ x: mx, y: my, ox: onx, oy: ony, dv: cCharge.dv }); // 電流<0.1mA（表の0表示と同基準）
      }
      drawSymbol(ctx, p, a[0], a[1], b[0], b[1], g.cell, {
        selected: st.sel === p.id,
        num: st.numbering ? st.numbering[p.id] : null,
        out: { x: onx, y: ony },
        simple: !!st.simple,
        potColor: potColor,
        capCharge: cCharge
      });
    }

    // 電流の向き矢印（太さ ∝ 電流値）。シンプル回路図では消す。
    if (st.solved && st.solved.ok && st.solved.branchI && !st.simple) drawCurrentArrows(ctx, st, view.g);

    // アース（電位0の基準点）と、立体図に表示するノード（吹き出し）。回路がある限り常に表示。
    if (st.ground) drawGroundSymbol(ctx, st.ground.x, st.ground.y, g);
    if (st.probe) drawProbeCallout(ctx, st.probe.x, st.probe.y, g);

    // 充電済みコンデンサ（両端に電位差がある）に吹き出し「充電済みコンデンサ」（重ならないよう段積み）
    var placedCallouts = [];
    chargedCaps.forEach(function (c) { drawChargedCapCallout(ctx, c, g.cell, placedCallouts); });

    // ⑧内部抵抗プリセットの注記（電池＋内部抵抗を点線で囲みふきだし）
    if (st.activePreset === 'internal_r') drawInternalRNote(ctx, st, view.g);

    // 立体図表示中は、スイッチを押せることに気づきやすいよう、全スイッチに常時オレンジの丸印を出す
    if (st.solved && st.solved.ok) {
      parts.forEach(function (pp) { if (pp.type === 'SW' && pp.id !== st.hoverSwitch) drawSwitchMarker(ctx, pp, g); });
    }
    // ホバー案内：スイッチ＝丸で「クリックで開閉」、それ以外の素子＝長方形で「クリックで値を変更」
    if (st.hoverSwitch) {
      var hp = parts.filter(function (pp) { return pp.id === st.hoverSwitch; })[0];
      if (hp && hp.type === 'SW') drawSwitchHover(ctx, hp, g);
      else if (hp) drawValueHover(ctx, hp, g);
    }

    // ドラッグ中のゴースト（新規配置のプレビュー）
    if (st.drag && st.drag.previewEdge) {
      var pe = st.drag.previewEdge;
      var pa = g.px(pe.x, pe.y);
      var pb = g.px(pe.dir === 'h' ? pe.x + 1 : pe.x, pe.dir === 'v' ? pe.y + 1 : pe.y);
      ctx.globalAlpha = 0.5;
      drawSymbol(ctx, { type: st.drag.type, dir: pe.dir, value: (CFG.PARTS[st.drag.type] || {}).def, closed: true, plus: 'p2', freq: 0.5 },
        pa[0], pa[1], pb[0], pb[1], g.cell, {});
      ctx.globalAlpha = 1;
    }
  }

  // その部品を「電位の色」で塗るべきなら色を返す（導線／電流0で両端同電位の素子）。ほかは null
  function potentialColorOf(st, p, e) {
    if (!(st.solved && st.solved.ok) || !global.Draw3D || !global.Draw3D.potentialColor) return null;
    var t = p.type;
    if (t === 'V' || t === 'VAC') return null; // 電源は対象外
    var b = st.solved.net, res = st.solved.res, vmin = st.solved.vmin || 0, vmax = st.solved.vmax || 1;
    var v1 = res.nodeV[b.netName(b.netOfPoint[e[0] + '_' + e[1]])] || 0;
    if (t === 'WIRE') return global.Draw3D.potentialColor(v1, vmin, vmax, 1);
    var v2 = res.nodeV[b.netName(b.netOfPoint[e[2] + '_' + e[3]])] || 0;
    // 抵抗・豆電球・ダイオード・コンデンサー・コイル・（閉）スイッチ：両端の電位差が0のときだけ電位色
    if (Math.abs(v1 - v2) < 1e-4) return global.Draw3D.potentialColor(v1, vmin, vmax, 1);
    return null;
  }

  // 電荷記号の基準：回路内で最も大きい「満充電時の電荷」＝(最大の容量C)×(電源電圧の大きさ)。
  // 電源が無い回路（LC振動など）では初期電荷 v0 か電位差の範囲で代用する。時間で変わらない定数。
  function capQref(st) {
    if (!(st.solved && st.solved.ok)) return 0;
    var ps = st.circuits[st.mode].parts, maxC = 0, vref = 0;
    ps.forEach(function (p) {
      if (p.type === 'V' || p.type === 'VAC') vref = Math.max(vref, Math.abs(p.value || 0));
      if (p.type === 'C') { maxC = Math.max(maxC, p.value || 0); vref = Math.max(vref, Math.abs(p.v0 || 0)); }
    });
    if (!vref) vref = Math.max(Math.abs(st.solved.vmax || 0), Math.abs(st.solved.vmin || 0));
    return maxC * vref;
  }
  // コンデンサーの電荷情報：a側極板が＋か（plusAtA）、記号の数 n（0〜10、電荷に比例）
  function capChargeInfo(st, p, e, qref) {
    if (!(st.solved && st.solved.ok)) return null;
    var b = st.solved.net, res = st.solved.res;
    var na = b.netOfPoint[e[0] + '_' + e[1]], nb = b.netOfPoint[e[2] + '_' + e[3]];
    if (na === undefined || nb === undefined) return null;
    var va = res.nodeV[b.netName(na)] || 0, vb = res.nodeV[b.netName(nb)] || 0;
    var dv = va - vb;                        // 両端の電位差（a側 − b側）
    var q = (p.value || 0) * dv;             // a側極板の電荷（正なら a が＋）
    var n = qref ? Math.max(0, Math.min(12, Math.round(12 * Math.abs(q) / qref))) : 0; // 記号は最大12個
    return { plusAtA: dv >= 0, n: n, dv: dv };
  }

  // 各部品に電流の向き矢印を描く（向きのみ）
  function drawCurrentArrows(ctx, st, g) {
    var parts = st.circuits[st.mode].parts, bI = st.solved.branchI;
    // 回路の重心（外向き判定用）
    var cxSum = 0, cySum = 0, n = 0;
    for (var k = 0; k < parts.length; k++) {
      var ek = endpoints(parts[k]), ak = g.px(ek[0], ek[1]), bk = g.px(ek[2], ek[3]);
      cxSum += (ak[0] + bk[0]) / 2; cySum += (ak[1] + bk[1]) / 2; n++;
    }
    var gcx = n ? cxSum / n : 0, gcy = n ? cySum / n : 0;
    ctx.save();
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], I = bI[p.id];
      if (I === undefined || Math.abs(I) < 1e-4) continue; // |I|<0.1mA は0とみなし矢印を描かない（表と同基準）
      var e = endpoints(p);
      var a = g.px(e[0], e[1]), b = g.px(e[2], e[3]);
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      var dir = I >= 0 ? 1 : -1;
      var mx0 = (a[0] + b[0]) / 2, my0 = (a[1] + b[1]) / 2;
      // 法線を回路の内向きに（重心へ寄せる。番号・値ラベルは外側なので重ならない）
      if ((mx0 - gcx) * nx + (my0 - gcy) * ny > 0) { nx = -nx; ny = -ny; }
      var off = g.cell * 0.24;                    // 回路の内側へ寄せる
      var cx = mx0 + nx * off, cy = my0 + ny * off;
      // 太さ ∝ 電流値。ただし「回路図をシンプルに」のときは一定の細線
      var tw = st.simple ? 2.4 : Math.max(1.2, Math.min(6, Math.abs(I) * 5));
      var half = g.cell * 0.24, hs = g.cell * (0.10 + 0.03 * tw);
      var fx = ux * dir, fy = uy * dir;
      var tipx = cx + fx * half, tipy = cy + fy * half;
      var tailx = cx - fx * half, taily = cy - fy * half;
      ctx.strokeStyle = '#0a7d3a'; ctx.fillStyle = '#0a7d3a'; ctx.lineWidth = tw;
      ctx.beginPath(); ctx.moveTo(tailx, taily); ctx.lineTo(tipx, tipy); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tipx, tipy);
      ctx.lineTo(tipx - fx * hs + nx * hs * 0.7, tipy - fy * hs + ny * hs * 0.7);
      ctx.lineTo(tipx - fx * hs - nx * hs * 0.7, tipy - fy * hs - ny * hs * 0.7);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // 内部抵抗プリセット：電池＋内部抵抗を点線で囲み、ふきだしで説明
  function drawInternalRNote(ctx, st, g) {
    var ps = st.circuits[st.mode].parts;
    var batt = ps.filter(function (p) { return p.type === 'V'; })[0];
    var ir = ps.filter(function (p) { return p.internal; })[0];
    if (!batt || !ir) return;
    var xs = [], ys = [];
    [batt, ir].forEach(function (p) {
      var e = endpoints(p), a = g.px(e[0], e[1]), b = g.px(e[2], e[3]);
      xs.push(a[0], b[0]); ys.push(a[1], b[1]);
    });
    var pminx = Math.min.apply(0, xs), pmaxx = Math.max.apply(0, xs);
    var pminy = Math.min.apply(0, ys), pmaxy = Math.max.apply(0, ys);
    var pcy = (pminy + pmaxy) / 2;
    ctx.save();
    ctx.strokeStyle = '#2b3644'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    // 横倒しの電池の形（大きい本体＋右に＋端子の小さい突起）で囲む
    var bl = pminx - g.cell * 0.35, br = pmaxx + g.cell * 0.35;
    var boxH = (br - bl) * 0.62;                             // 横長（電池を右倒し）
    var boxTop = pcy - boxH / 2, boxBottom = pcy + boxH / 2;
    var nubW = g.cell * 0.22, nubH = boxH * 0.42;            // ＋端子（右）
    var nubTop = pcy - nubH / 2, nubBot = pcy + nubH / 2;
    ctx.beginPath();
    ctx.moveTo(bl, boxTop);
    ctx.lineTo(br, boxTop);
    ctx.lineTo(br, nubTop); ctx.lineTo(br + nubW, nubTop);
    ctx.lineTo(br + nubW, nubBot); ctx.lineTo(br, nubBot);
    ctx.lineTo(br, boxBottom);
    ctx.lineTo(bl, boxBottom);
    ctx.closePath(); ctx.stroke();
    ctx.setLineDash([]);
    var minx = bl, miny = boxTop; // ふきだしはこの上に
    // ふきだし（枠の上）
    var text = '本来、電池はこのように内部抵抗をもっています';
    ctx.font = '11px ' + CFG.FONT;
    var tw = ctx.measureText(text).width, bw = tw + 16, bh = 22;
    var bx = Math.max(4, Math.min(minx, view.cw - bw - 4)), by = Math.max(2, miny - bh - 10);
    ctx.fillStyle = '#fff8e1'; ctx.strokeStyle = '#e0a800'; ctx.lineWidth = 1.5;
    roundRect(ctx, bx, by, bw, bh, 6); ctx.fill(); ctx.stroke();
    // しっぽ：内部抵抗 r の真上を指す
    var ire = endpoints(ir), ia = g.px(ire[0], ire[1]), ib = g.px(ire[2], ire[3]);
    var tgtx = (ia[0] + ib[0]) / 2, tgty = (ia[1] + ib[1]) / 2 - g.cell * 0.20;
    var baseX = Math.max(bx + 12, Math.min(bx + bw - 12, tgtx));
    ctx.beginPath();
    ctx.moveTo(baseX - 6, by + bh); ctx.lineTo(baseX + 6, by + bh); ctx.lineTo(tgtx, tgty); ctx.closePath();
    ctx.fillStyle = '#fff8e1'; ctx.fill(); ctx.strokeStyle = '#e0a800'; ctx.stroke();
    ctx.fillStyle = '#7a5a00'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 8, by + bh / 2);
    ctx.restore();
  }

  // 立体図表示中の常時マーカー：スイッチ位置にオレンジの丸を出し、「押せる」ことを一目で示す
  function drawSwitchMarker(ctx, p, g) {
    var e = endpoints(p);
    var a = g.px(e[0], e[1]), b = g.px(e[2], e[3]);
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, r = g.cell * 0.33;
    ctx.save();
    ctx.fillStyle = 'rgba(224,123,24,.12)'; ctx.strokeStyle = '#e07b18'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function drawSwitchHover(ctx, p, g) {
    var e = endpoints(p);
    var a = g.px(e[0], e[1]), b = g.px(e[2], e[3]);
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, cell = g.cell, r = cell * 0.3;
    ctx.save();
    ctx.fillStyle = 'rgba(255,243,214,.55)'; ctx.strokeStyle = 'rgba(224,168,0,.95)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.fill(); ctx.stroke();
    var label = 'クリックで開閉';
    ctx.font = '11px ' + CFG.FONT;
    var w = ctx.measureText(label).width + 12, bx = mx - w / 2, by = my - r - 21;
    ctx.fillStyle = '#33414f'; roundRect(ctx, bx, by, w, 18, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, mx, by + 9);
    ctx.restore();
  }
  // 素子（スイッチ以外）のホバー：長方形で囲み「クリックで値を変更」
  function drawValueHover(ctx, p, g) {
    var e = endpoints(p);
    var a = g.px(e[0], e[1]), b = g.px(e[2], e[3]);
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, cell = g.cell;
    var rw = cell * 0.42, rh = cell * 0.3;
    ctx.save();
    ctx.fillStyle = 'rgba(234,241,251,.5)'; ctx.strokeStyle = 'rgba(22,99,181,.9)'; ctx.lineWidth = 2;
    roundRect(ctx, mx - rw, my - rh, rw * 2, rh * 2, 6); ctx.fill(); ctx.stroke();
    var label = 'クリックで値を変更';
    ctx.font = '11px ' + CFG.FONT;
    var w = ctx.measureText(label).width + 12, bx = mx - w / 2, by = my - rh - 21;
    ctx.fillStyle = '#1663b5'; roundRect(ctx, bx, by, w, 18, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, mx, by + 9);
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // アース（接地）記号：そのノードから下へ、電位0の基準を表す
  function drawGroundSymbol(ctx, gx, gy, g) {
    var q = g.px(gx, gy), x = q[0], y = q[1], cell = g.cell;
    ctx.save();
    // ドラッグで動かせることを示す丸ハンドル（結節点上）
    ctx.beginPath(); ctx.arc(x, y, Math.max(6, cell * 0.17), 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(51,65,79,.08)'; ctx.fill();
    ctx.strokeStyle = 'rgba(51,65,79,.5)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#33414f'; ctx.lineWidth = Math.max(2, cell * 0.06); ctx.lineCap = 'round';
    var stub = cell * 0.30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + stub); ctx.stroke();
    [[0.30, 0], [0.19, 0.11], [0.09, 0.22]].forEach(function (a) {
      var w = cell * a[0], yb = y + stub + cell * a[1];
      ctx.beginPath(); ctx.moveTo(x - w, yb); ctx.lineTo(x + w, yb); ctx.stroke();
    });
    // ラベル「アース＝0V」（接地記号の左側・白フチで読みやすく。電池の値と重ならない）
    var lab = 'アース＝0V';
    ctx.font = '10px ' + CFG.FONT; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round';
    var lx = x - cell * 0.42, ly = y + stub + cell * 0.11;
    ctx.strokeText(lab, lx, ly); ctx.fillStyle = '#33414f'; ctx.fillText(lab, lx, ly);
    ctx.restore();
  }

  // 立体図に電位を表示するノードを丸で示し、吹き出しで案内
  function drawProbeCallout(ctx, gx, gy, g) {
    var q = g.px(gx, gy), x = q[0], y = q[1], cell = g.cell;
    ctx.save();
    // ノードを紫の丸で強調（スイッチのオレンジや電位色（青〜赤）とかぶらない色）
    ctx.strokeStyle = '#6a3fb5'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, cell * 0.19, 0, 7); ctx.stroke();
    var lines = ['この点の電位の', '値を立体図中に', '表示'];
    ctx.font = '11px ' + CFG.FONT;
    var tw = 0; lines.forEach(function (ln) { tw = Math.max(tw, ctx.measureText(ln).width); });
    var lh = 14, bw = tw + 14, bh = lines.length * lh + 8;
    var bx = x + cell * 0.28, by = y - bh - 12;           // ノードの右上に置く
    bx = Math.max(4, Math.min(bx, view.cw - bw - 4));
    by = Math.max(2, by);
    // しっぽ（吹き出し下辺の左寄り → ノードへ）
    var tailX = Math.max(bx + 10, Math.min(bx + 26, x));
    ctx.beginPath(); ctx.moveTo(tailX - 6, by + bh); ctx.lineTo(tailX + 6, by + bh); ctx.lineTo(x, y - cell * 0.19); ctx.closePath();
    ctx.fillStyle = '#f0ebfb'; ctx.fill(); ctx.strokeStyle = '#6a3fb5'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#f0ebfb'; ctx.strokeStyle = '#6a3fb5'; ctx.lineWidth = 1.5;
    roundRect(ctx, bx, by, bw, bh, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a2b8c'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    lines.forEach(function (ln, i) { ctx.fillText(ln, bx + 7, by + 4 + lh * (i + 0.5)); });
    ctx.restore();
  }

  // 「充電済みコンデンサ」の吹き出し。両端に電位差のあるコンデンサの上に表示する（確認用）。
  // placed には既に置いた吹き出しの矩形を渡す。重なるときは上へ段積み（上に入らなければ下へ）。
  function drawChargedCapCallout(ctx, c, cell, placed) {
    var label = '充電済みコンデンサ';
    ctx.save();
    ctx.font = 'bold 11px ' + CFG.FONT;
    var tw = ctx.measureText(label).width, bw = tw + 14, bh = 22;
    var bx = c.x - bw / 2;
    bx = Math.max(4, Math.min(bx, view.cw - bw - 4));
    function overlaps(by) { return placed.some(function (r) { return bx < r.x + r.w && bx + bw > r.x && by < r.y + r.h && by + bh > r.y; }); }
    var by = c.y - cell * 0.5 - bh - 8, guard = 0;         // まず真上
    while (overlaps(by) && guard++ < 12) by -= bh + 5;      // 重なれば上へ段積み
    if (by < 2) { by = c.y + cell * 0.5 + 8; guard = 0; while (overlaps(by) && guard++ < 12) by += bh + 5; } // 上がだめなら下へ
    placed.push({ x: bx, y: by, w: bw, h: bh });
    var cx0 = Math.max(bx + 12, Math.min(bx + bw - 12, c.x)); // しっぽの根元
    var below = by > c.y;                                    // 吹き出しがコンデンサの下側か
    var yNear = below ? by : by + bh;                        // コンデンサ側の辺
    // しっぽの先端：本来はコンデンサ近くまで伸ばすが、長さを1/10に（根元からわずかに出る短いしっぽ）
    var apexX0 = c.x, apexY0 = c.y + (below ? -1 : 1) * cell * 0.32;
    var apexX = cx0 + (apexX0 - cx0) * 0.1, apexY = yNear + (apexY0 - yNear) * 0.1;
    ctx.beginPath(); ctx.moveTo(cx0 - 6, yNear); ctx.lineTo(cx0 + 6, yNear); ctx.lineTo(apexX, apexY); ctx.closePath();
    ctx.fillStyle = '#fdeaea'; ctx.fill(); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fdeaea'; ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 1.5;
    roundRect(ctx, bx, by, bw, bh, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a3271b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + bw / 2, by + bh / 2 + 0.5);
    ctx.restore();
  }

  // 1 つの部品を線分 (x1,y1)-(x2,y2) に沿って描く。palette からも呼ぶ。
  function drawSymbol(ctx, p, x1, y1, x2, y2, cell, o) {
    o = o || {};
    var type = p.type;
    var meta = CFG.PARTS[type] || { color: '#333' };
    var col = meta.color;
    var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    var ux = dx / len, uy = dy / len;      // 軸方向
    var nx = -uy, ny = ux;                  // 直交方向
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var lw = Math.max(2, cell * 0.07);

    if (o.selected) {
      ctx.strokeStyle = 'rgba(22,99,181,.9)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 2]);
      var pad = cell * 0.14; // 素子の大きさくらいに小さく
      ctx.strokeRect(Math.min(x1, x2) - pad, Math.min(y1, y2) - pad,
        Math.abs(dx) + 2 * pad, Math.abs(dy) + 2 * pad);
      ctx.setLineDash([]);
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // 電位色が指定されていれば、その素子の描画色をまるごと電位色にする（導線・電流0の抵抗など）
    if (o.potColor) col = o.potColor;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw;

    function lineFromTo(t0, t1) { // 軸に沿って t0..t1（0..1）を線で結ぶ
      ctx.beginPath();
      ctx.moveTo(x1 + dx * t0, y1 + dy * t0);
      ctx.lineTo(x1 + dx * t1, y1 + dy * t1);
      ctx.stroke();
    }

    if (type === 'WIRE') {
      if (o.potColor) ctx.lineWidth = lw * 1.25; // 電位色のときは少し太く
      lineFromTo(0, 1);
      node(ctx, x1, y1, lw); node(ctx, x2, y2, lw);
      return;
    }

    // 端子リード線（中央の記号を除いて両側）
    var g0 = 0.32, g1 = 0.68;

    if (type === 'R') {
      if ((p.value || 0) < 0.5) {              // 0Ω付近＝導線と同じ細さ（箱を描かない）
        lineFromTo(0, 1);
        node(ctx, x1, y1, lw); node(ctx, x2, y2, lw);
      } else {
        lineFromTo(0, g0); lineFromTo(g1, 1);
        // 箱（抵抗）。抵抗が大きいほど太く（厚く）描く。「シンプル回路図」では一定の太さ。
        var w = cell * 0.30;
        var h = o.simple ? cell * 0.18 : cell * Math.max(0.10, Math.min(0.36, 0.08 + (p.value || 5) * 0.027));
        ctx.save();
        ctx.translate(mx, my); ctx.rotate(Math.atan2(dy, dx));
        ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.rect(-w, -h, 2 * w, 2 * h); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } else if (type === 'BULB') {
      lineFromTo(0, g0); lineFromTo(g1, 1);
      var r = cell * 0.22;
      ctx.fillStyle = '#fff3bf'; ctx.strokeStyle = col; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mx - r * 0.7, my - r * 0.7); ctx.lineTo(mx + r * 0.7, my + r * 0.7);
      ctx.moveTo(mx + r * 0.7, my - r * 0.7); ctx.lineTo(mx - r * 0.7, my + r * 0.7);
      ctx.stroke();
    } else if (type === 'DIODE' || type === 'IDEALDIODE') {
      lineFromTo(0, g0); lineFromTo(g1, 1);
      // a→b が順方向（三角形が b 側を指す）。rev なら逆
      var s = cell * 0.2;
      var sgn = p.rev ? -1 : 1;
      var uxv = ux * sgn, uyv = uy * sgn;
      ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = lw;
      var tipx = mx + uxv * s, tipy = my + uyv * s;
      var basx = mx - uxv * s, basy = my - uyv * s;
      ctx.beginPath();
      ctx.moveTo(basx + nx * s, basy + ny * s);
      ctx.lineTo(basx - nx * s, basy - ny * s);
      ctx.lineTo(tipx, tipy); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tipx + nx * s, tipy + ny * s);
      ctx.lineTo(tipx - nx * s, tipy - ny * s); ctx.stroke();
    } else if (type === 'V' || type === 'VAC') {
      if (type === 'V') {
        lineFromTo(0, 0.38); lineFromTo(0.62, 1);
        // 電池：長い線=+、短い線=-。plus 端子側に長い線。長短をはっきり付ける
        var plusAtP2 = (p.plus || 'p2') === 'p2';
        // + の長い板を +端子側へ、- の短い板を反対側へ（間隔もあける）
        var longT = plusAtP2 ? 0.58 : 0.42, shortT = plusAtP2 ? 0.42 : 0.58;
        // 電圧が大きいほど＋（長い板）をさらに長く（1〜10V で変化）
        var longHalf = cell * Math.max(0.24, Math.min(0.46, 0.20 + (p.value || 3) * 0.026));
        plate(ctx, x1, y1, dx, dy, nx, ny, longT, longHalf, lw);          // 長い板(+)
        plate(ctx, x1, y1, dx, dy, nx, ny, shortT, cell * 0.13, lw * 1.8); // 短い板(-)
        // + 記号
        var pp = plusAtP2 ? 0.74 : 0.26;
        ctx.fillStyle = col; ctx.font = (cell * 0.34 | 0) + 'px ' + CFG.FONT;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('＋', x1 + dx * pp + nx * cell * 0.32, y1 + dy * pp + ny * cell * 0.32);
      } else {
        lineFromTo(0, g0); lineFromTo(g1, 1);
        var rr = cell * 0.24;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(mx, my, rr, 0, 7); ctx.fill(); ctx.stroke();
        // 内部に正弦
        ctx.beginPath();
        for (var t = -1; t <= 1; t += 0.1) {
          var xx = mx + ux * t * rr * 0.8 + nx * Math.sin(t * Math.PI) * rr * 0.5;
          var yy = my + uy * t * rr * 0.8 + ny * Math.sin(t * Math.PI) * rr * 0.5;
          if (t === -1) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        ctx.stroke();
      }
    } else if (type === 'C') {
      lineFromTo(0, 0.42); lineFromTo(0.58, 1);
      // 容量が大きいほど極板を長く（0.01〜0.5F で変化）
      var cHalf = cell * Math.max(0.16, Math.min(0.42, 0.15 + (p.value || 0.05) * 0.55));
      plate(ctx, x1, y1, dx, dy, nx, ny, 0.42, cHalf, lw * 1.3);
      plate(ctx, x1, y1, dx, dy, nx, ny, 0.58, cHalf, lw * 1.3);
      // 極板にたまる電荷を＋（赤）／−（青）で、電荷に比例した数だけ極板の外側に描く
      if (o.capCharge && o.capCharge.n > 0) {
        var cc = o.capCharge, R = '#c0392b', Bl = '#2b5c8a';
        drawPlateCharges(ctx, x1, y1, dx, dy, nx, ny, cell, 0.42, -1, cc.n, cc.plusAtA ? '＋' : '−', cc.plusAtA ? R : Bl); // a側極板
        drawPlateCharges(ctx, x1, y1, dx, dy, nx, ny, cell, 0.58, 1, cc.n, cc.plusAtA ? '−' : '＋', cc.plusAtA ? Bl : R);  // b側極板
      }
    } else if (type === 'L') {
      // コイル：連なった半円（ばね）で「巻かれている」ことを見せる。線は細く、巻き数は自己インダクタンスで増やす。
      var gg0 = 0.14, gg1 = 0.86;                       // 本体を長めに（リードを短く）
      lineFromTo(0, gg0); lineFromTo(gg1, 1);
      var loops = Math.max(3, Math.min(7, Math.round(3 + (p.value || 1) * 0.4)));
      var span = gg1 - gg0, baseAng = Math.atan2(dy, dx);
      var r2 = span / loops / 2 * cell;                 // 半径＝ピッチの半分 → 半円がつながる
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.2, Math.min(2, lw * 0.55)); ctx.fillStyle = 'transparent';
      for (var k = 0; k < loops; k++) {
        var tc = gg0 + span * (k + 0.5) / loops;
        var cxp = x1 + dx * tc, cyp = y1 + dy * tc;
        ctx.beginPath();
        ctx.arc(cxp, cyp, r2, baseAng + Math.PI, baseAng, false);
        ctx.stroke();
      }
    } else if (type === 'SW') {
      // ナイフスイッチ：閉じているときは導線と同じ電位色、開いているときは赤で「切れている」を示す
      var swcol = o.potColor || '#39434e';           // 端子・リード線（電位色があれば導線と同色）
      lineFromTo(0, 0.30); lineFromTo(0.70, 1);
      var hingex = x1 + dx * 0.30, hingey = y1 + dy * 0.30;
      var contx = x1 + dx * 0.70, conty = y1 + dy * 0.70;
      ctx.strokeStyle = swcol; ctx.fillStyle = swcol; ctx.lineWidth = lw;
      node(ctx, hingex, hingey, lw); node(ctx, contx, conty, lw);
      var tipx, tipy;
      if (p.closed) { tipx = contx; tipy = conty; ctx.strokeStyle = o.potColor || '#1c8f4a'; }
      else {
        tipx = x1 + dx * 0.60 + nx * cell * 0.34;
        tipy = y1 + dy * 0.60 + ny * cell * 0.34;
        ctx.strokeStyle = '#c0392b';
      }
      ctx.lineWidth = lw * 1.4;
      ctx.beginPath(); ctx.moveTo(hingex, hingey); ctx.lineTo(tipx, tipy); ctx.stroke();
    }

    var ox = o.out ? o.out.x : -nx, oy = o.out ? o.out.y : -ny; // 回路の外向き
    var isSrc = (type === 'V' || type === 'VAC');
    // 番号（素子寄り・内側に近く）。結果表と対応。
    // 電池・電源は記号（長短の板）と番号が重なるので、＋端子側の外側（右下）へずらす
    if (o.num) {
      var bxp = isSrc ? mx + ox * cell * 0.30 + ux * cell * 0.60 : mx + ox * cell * 0.32;
      var byp = isSrc ? my + oy * cell * 0.30 + uy * cell * 0.60 : my + oy * cell * 0.32;
      ctx.beginPath(); ctx.fillStyle = '#eaf1fb'; ctx.arc(bxp, byp, cell * 0.16, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1663b5'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#1663b5'; ctx.font = 'bold ' + (cell * 0.26 | 0) + 'px ' + CFG.FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.num, bxp, byp);
    }
    // 値ラベル（番号よりさらに外側・中央）。各素子の物理量（10Ω など）。シンプル回路図でも表示する。
    if (o.showLabel !== false && CFG.PARTS[type] && CFG.PARTS[type].unit !== undefined) {
      var label = labelOf(p);
      if (label) {
        ctx.fillStyle = '#444'; ctx.font = (cell * 0.20 | 0) + 'px ' + CFG.FONT; // 物理量フォントを2段階小さく
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, mx + ox * cell * 0.72, my + oy * cell * 0.72);
      }
    }
  }
  function circuitCentroid(st, g) {
    var parts = st.circuits[st.mode].parts, sx = 0, sy = 0, n = 0;
    for (var i = 0; i < parts.length; i++) {
      var e = endpoints(parts[i]), a = g.px(e[0], e[1]), b = g.px(e[2], e[3]);
      sx += (a[0] + b[0]) / 2; sy += (a[1] + b[1]) / 2; n++;
    }
    return { x: n ? sx / n : 0, y: n ? sy / n : 0 };
  }

  function labelOf(p) {
    var m = CFG.PARTS[p.type];
    if (!m) return '';
    if (p.type === 'R') return p.value + ' Ω';
    if (p.type === 'V') return p.value + ' V';
    if (p.type === 'C') return p.value + ' F';
    if (p.type === 'L') return p.value + ' H';
    if (p.type === 'VAC') return p.value + 'V ' + p.freq + 'Hz';
    if (p.type === 'BULB') return ['標準', '明るい', '暗い'][p.variant || 0] || '標準'; // どの豆電球か（標準/明るい/暗い）
    if (p.type === 'DIODE') return 'ダイオード';
    if (p.type === 'IDEALDIODE') return '整流ダイオード';
    if (p.type === 'SW') return p.closed ? '閉' : '開';
    return '';
  }

  function plate(ctx, x1, y1, dx, dy, nx, ny, t, half, lw) {
    var cx = x1 + dx * t, cy = y1 + dy * t;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(cx + nx * half, cy + ny * half);
    ctx.lineTo(cx - nx * half, cy - ny * half);
    ctx.stroke();
  }
  // 極板の外側（軸方向に outDir だけずらした位置）に、記号 sym を n 個、極板方向(nx,ny)に縦積みで描く
  function drawPlateCharges(ctx, x1, y1, dx, dy, nx, ny, cell, tPlate, outDir, n, sym, color) {
    var tSym = tPlate + outDir * 0.17;
    var cx = x1 + dx * tSym, cy = y1 + dy * tSym;
    var fs = Math.max(8, Math.round(cell * 0.2));       // 記号の大きさ（読める最小 8px）
    var sp = Math.max(cell * 0.13, fs * 0.72);          // 縦の間隔（10個でも重ならず数えられる）
    ctx.fillStyle = color; ctx.font = 'bold ' + fs + 'px ' + CFG.FONT;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var start = -(n - 1) / 2;
    for (var i = 0; i < n; i++) {
      var s = (start + i) * sp;
      ctx.fillText(sym, cx + nx * s, cy + ny * s);
    }
  }
  function node(ctx, x, y, lw) {
    ctx.save(); ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath(); ctx.arc(x, y, lw * 0.9, 0, 7); ctx.fill(); ctx.restore();
  }

  // 画面座標→最寄りの格子辺 {x,y,dir}。onlyDir を渡すとその向きだけ探す（移動で向きを保つため）
  function edgeAtPixel(st, px, py, onlyDir) {
    var g = view.g, best = null, bd = 1e9;
    for (var x = 0; x <= g.cols; x++) for (var y = 0; y <= g.rows; y++) {
      if (x < g.cols && onlyDir !== 'v') { var c = g.px(x + 0.5, y); consider(x, y, 'h', c); }
      if (y < g.rows && onlyDir !== 'h') { var c2 = g.px(x, y + 0.5); consider(x, y, 'v', c2); }
    }
    function consider(x, y, dir, c) {
      var d = Math.hypot(px - c[0], py - c[1]);
      if (d < bd) { bd = d; best = { x: x, y: y, dir: dir }; }
    }
    if (bd > g.cell * 0.75) return null;
    return best;
  }

  // 画面座標にある部品（いちばん近いものを選ぶ）
  function partAtPixel(st, px, py) {
    var g = view.g, parts = st.circuits[st.mode].parts;
    var best = null, bd = g.cell * 0.30;
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i], e = endpoints(p);
      var a = g.px(e[0], e[1]), b = g.px(e[2], e[3]);
      var d = distToSeg(px, py, a[0], a[1], b[0], b[1]);
      if (d < bd) { bd = d; best = p.id; }
    }
    return best;
  }
  function distToSeg(px, py, x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    var t = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }

  function pointToGrid(px, py) {
    var g = view.g;
    return { gx: (px - g.margin) / g.cell, gy: (py - (g.topPad || 0) - g.margin) / g.cell };
  }

  global.Draw2D = {
    setup: setup, resize: resize, render: render, drawSymbol: drawSymbol,
    edgeAtPixel: edgeAtPixel, partAtPixel: partAtPixel, pointToGrid: pointToGrid,
    endpoints: endpoints, labelOf: labelOf
  };
})(typeof window !== 'undefined' ? window : this);
