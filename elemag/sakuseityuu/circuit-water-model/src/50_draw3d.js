/* 50_draw3d.js  ── 水路モデル（等角投影・回転可）
 *  ・地面には回路図（フラットな配線）を描く
 *  ・その上に「電位＝高さ」で水位が持ち上がり、素子をつなぐ水路を流れる
 *  電流＝水の流れ（矢印の太さ）/ 電荷＝±記号
 *  ポンプ=電源, 水車=抵抗, タンク=コンデンサー, バネ=コイル, 水門=スイッチ
 */
(function (global) {
  'use strict';
  var CFG = global.CFG;
  var COS30 = Math.cos(Math.PI / 6);

  var V = null;

  function proj(gx, gy, z) {
    var dx = gx - V.cx, dy = gy - V.cy;
    var rx = dx * V.ca - dy * V.sa;
    var ry = dx * V.sa + dy * V.ca;
    return [V.ox + (rx - ry) * COS30 * V.tile,
            V.oy + (rx + ry) * V.tilt * V.tile - z];
  }

  function fit(canvas, st) {
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = canvas.clientWidth || 480;
    var ch = Math.max(300, Math.round(cw * 0.74));
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.height = ch + 'px';
    var cols = st.grid.cols, rows = st.grid.rows;
    var vw = st.view3 || { az: -0.35, tilt: 0.5 };
    V = {
      dpr: dpr, cw: cw, ch: ch, cols: cols, rows: rows,
      cx: cols / 2, cy: rows / 2, ca: Math.cos(vw.az), sa: Math.sin(vw.az),
      tilt: vw.tilt, tile: 1, ox: 0, oy: 0
    };
    // 回転後の四隅で水平・垂直範囲を求める（zは上方向の余白を別に確保）
    var pts = [[0, 0], [cols, 0], [cols, rows], [0, rows]];
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    pts.forEach(function (c) {
      var dx = c[0] - V.cx, dy = c[1] - V.cy;
      var rx = dx * V.ca - dy * V.sa, ry = dx * V.sa + dy * V.ca;
      var X = (rx - ry) * COS30, Y = (rx + ry) * V.tilt;
      if (X < minX) minX = X; if (X > maxX) maxX = X;
      if (Y < minY) minY = Y; if (Y > maxY) maxY = Y;
    });
    // 地面（水平面）だけを収める。高さ方向は上に固定の余白を確保し、
    // 電位スケール（ピンチ/ホイール）で水位が伸び縮みできるようにする。
    var padX = cw * 0.07, padTop = ch * 0.34, padBot = ch * 0.09;
    var tileW = (cw - 2 * padX) / (maxX - minX);
    var tileH = (ch - padTop - padBot) / (maxY - minY);
    V.tile = Math.min(tileW, tileH);
    V.ox = padX + (cw - 2 * padX) / 2 - ((minX + maxX) / 2) * V.tile;
    // 真横に近いほど、電位0（地面）を図の中央の高さに置く。斜め視点では従来どおり上に余白。
    // 交流は電位が上下に振れるので、常に電位0を中央の高さにする。
    var normalOy = padTop - minY * V.tile;
    var k = Math.max(0, Math.min(1, (V.tilt - 0.06) / 0.14)); // tilt 0.06→0.20 で side→通常
    V.oy = (st.mode === 'ac') ? (ch * 0.5) : ((ch * 0.5) * (1 - k) + normalOy * k);
  }

  function endpoints(p) {
    var x2 = p.dir === 'h' ? p.x + 1 : p.x, y2 = p.dir === 'v' ? p.y + 1 : p.y;
    return [p.x, p.y, x2, y2];
  }

  function render(canvas, st) {
    fit(canvas, st); // 回転・スケール・解のどれが変わっても正しく収まるよう毎回フィット
    var ctx = canvas.getContext('2d');
    ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    ctx.clearRect(0, 0, V.cw, V.ch);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    drawGround(ctx, st);

    var parts = st.circuits[st.mode].parts;

    // 回転後の実際の奥行き（rx+ry が大きいほど手前）で並べ、奥→手前に描く
    function depthOf(p) {
      var e = endpoints(p);
      var dx = (e[0] + e[2]) / 2 - V.cx, dy = (e[1] + e[3]) / 2 - V.cy;
      return (dx * V.ca - dy * V.sa) + (dx * V.sa + dy * V.ca); // rx + ry
    }
    var order = parts.slice().sort(function (a, b) { return depthOf(a) - depthOf(b); });
    order.forEach(function (p) { var e = endpoints(p); drawGroundSymbol(ctx, p, e, st.numbering ? st.numbering[p.id] : null); });

    if (!st.solved || !st.solved.ok) {
      // 変換前の案内。下の操作ヒントと重ならないよう、地面のすぐ下（中央）に置く。
      ctx.fillStyle = '#41505f'; ctx.font = '13px ' + CFG.FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('左のオレンジの「立体図に変換」を押すと電源がポンプとなり、水の流れが始まります。', V.cw / 2, V.ch * 0.9);
      return; // 変換前は操作ヒント(hint)を出さない（文字の重なりを防ぐ）
    }

    var s = st.solved, vscale = heightScale(st), t = st.anim.t;
    var maxVv = s.maxV || 1;
    function zOfPid(pid) { var name = s.net.netName(s.net.netOfPoint[pid]); return (s.res.nodeV[name] || 0) * vscale; }
    function zOfXY(x, y) { return zOfPid(x + '_' + y); }
    function vOfXY(x, y) { return s.res.nodeV[s.net.netName(s.net.netOfPoint[x + '_' + y])] || 0; }

    // 水柱・水路・電位矢印を「回転後の奥行き」でまとめて並べ、奥→手前に描く。
    // これで電位矢印が常に手前に描かれてしまう問題を解消する。
    function depthXY(x, y) {
      var dx = x - V.cx, dy = y - V.cy;
      return (dx * V.ca - dy * V.sa) + (dx * V.sa + dy * V.ca);
    }
    var items = [];
    var seen = {};
    order.forEach(function (p) {
      var e = endpoints(p);
      // 両端の水柱（ノードごとに1回）
      [[e[0], e[1]], [e[2], e[3]]].forEach(function (pt) {
        var key = pt[0] + '_' + pt[1]; if (seen[key]) return; seen[key] = 1;
        var x = pt[0], y = pt[1];
        items.push({ d: depthXY(x, y), fn: function () { drawColumn(ctx, x, y, zOfXY(x, y)); } });
      });
      // 水路（素子）と流れ
      var I = (s.branchI && s.branchI[p.id] !== undefined) ? s.branchI[p.id] : (s.res.elemI[p.id] || 0);
      var dw = (depthXY(e[0], e[1]) + depthXY(e[2], e[3])) / 2;
      items.push({ d: dw, fn: function () { drawWater(ctx, st, p, e, zOfXY(e[0], e[1]), zOfXY(e[2], e[3]), I, t, s); } });
    });
    // 電位を表す片側矢印は「表示ノード（右上の結節点）」の1本だけ
    if (st.probe) {
      var px = st.probe.x, py = st.probe.y;
      items.push({ d: depthXY(px, py) + 1e-3, fn: function () { drawPotentialArrow(ctx, px, py, vOfXY(px, py), zOfXY(px, py)); } });
    }
    items.sort(function (a, b) { return a.d - b.d; });
    items.forEach(function (it) { it.fn(); });
    // 2D のアースと同じ位置に「アース＝0V」を立体図にも表示
    if (st.ground) {
      var gp = proj(st.ground.x, st.ground.y, 0);
      ctx.font = '11px ' + CFG.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      label(ctx, 'アース＝0V', gp[0], gp[1] + 5, '#33414f');
    }
    drawColorbar(ctx, s);
    hint(ctx);
  }

  function hint(ctx) {
    ctx.fillStyle = 'rgba(70,90,110,.6)'; ctx.font = '11px ' + CFG.FONT;
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText('ドラッグで回転／ピンチで高さを拡大縮小', V.cw - 8, V.ch - 6);
  }

  // 電位カラーバー（縦。上＝赤＝この回路の最高電位、下＝青＝最低電位。マイナスもあり得る）
  function drawColorbar(ctx, s) {
    var vmin = (s.vmin !== undefined ? s.vmin : 0), vmax = (s.vmax !== undefined ? s.vmax : (s.maxV || 1));
    if (vmax - vmin < 1e-6) vmax = vmin + 1;
    var x = 14, w = 13, top = Math.round(V.ch * 0.30), bot = Math.round(V.ch * 0.80), h = bot - top;
    var steps = 48;
    for (var i = 0; i < steps; i++) {
      var t = 1 - i / (steps - 1);               // 上が t=1（高電位＝赤）
      ctx.fillStyle = potentialColor(vmin + t * (vmax - vmin), vmin, vmax, 1);
      ctx.fillRect(x, top + Math.floor(i * h / steps), w, Math.ceil(h / steps) + 1);
    }
    ctx.strokeStyle = 'rgba(40,50,60,.55)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, top + 0.5, w, h);
    ctx.font = '11px ' + CFG.FONT; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    label(ctx, '高 ' + fmt2sig(vmax) + ' V', x + w + 5, top + 6, '#b23b2e');
    label(ctx, '低 ' + fmt2sig(vmin) + ' V', x + w + 5, bot - 6, '#1663b5');
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    label(ctx, '導線の電位', x, top - 4, '#33414f');
  }
  function label(ctx, txt, x, y, col) {
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineJoin = 'round';
    ctx.strokeText(txt, x, y); ctx.fillStyle = col || '#333'; ctx.fillText(txt, x, y);
  }

  function heightScale(st) {
    var hpv = (st.view3 && st.view3.hPerV) || 1;
    return V.tile * hpv * (st.scale ? st.scale.volt : 1); // px/V（tile 基準）
  }
  function currentWidth(st, I) {
    var base = 90 * (st.scale ? st.scale.current : 1);
    return Math.max(1.5, Math.min(16, Math.abs(I) * base));
  }
  // 電位→色（最低電位vmin＝青、最高電位vmax＝赤のグラデーション）。マイナスもあり得る。
  function potentialColor(v, vmin, vmax, alpha) {
    var range = vmax - vmin;
    var t = range > 1e-9 ? (v - vmin) / range : 0.5;
    t = Math.max(0, Math.min(1, t));
    var hue = 220 * (1 - t); // 220(青)→0(赤)、途中は水色・緑・黄
    return 'hsla(' + hue.toFixed(0) + ',75%,50%,' + (alpha === undefined ? 1 : alpha) + ')';
  }

  function drawGround(ctx, st) {
    var cols = V.cols, rows = V.rows;
    var p00 = proj(0, 0, 0), p10 = proj(cols, 0, 0), p11 = proj(cols, rows, 0), p01 = proj(0, rows, 0);
    ctx.beginPath();
    ctx.moveTo(p00[0], p00[1]); ctx.lineTo(p10[0], p10[1]); ctx.lineTo(p11[0], p11[1]); ctx.lineTo(p01[0], p01[1]); ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
    ctx.strokeStyle = 'rgba(120,140,160,.30)'; ctx.lineWidth = 1;
    for (var x = 0; x <= cols; x++) { var a = proj(x, 0, 0), b = proj(x, rows, 0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (var y = 0; y <= rows; y++) { var c = proj(0, y, 0), d = proj(cols, y, 0); ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke(); }
  }

  // ---- 地面のフラット回路図 ----
  function drawGroundSymbol(ctx, p, e, num) {
    var meta = CFG.PARTS[p.type] || { color: '#333' };
    var x1 = e[0], y1 = e[1], x2 = e[2], y2 = e[3];
    var ux = x2 - x1, uy = y2 - y1;      // 単位（隣接格子なので長さ1）
    var nx = -uy, ny = ux;               // 直交
    function gp(t, s) { return proj(x1 + ux * t + nx * s, y1 + uy * t + ny * s, 0); }
    function seg(t0, s0, t1, s1) { var a = gp(t0, s0), b = gp(t1, s1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.strokeStyle = meta.color; ctx.fillStyle = meta.color; ctx.lineWidth = 2;

    if (p.type === 'WIRE') { ctx.strokeStyle = '#39434e'; seg(0, 0, 1, 0); dot(ctx, gp(0, 0)); dot(ctx, gp(1, 0)); return; }

    var g0 = 0.30, g1 = 0.70;
    if (p.type === 'R') {
      seg(0, 0, g0, 0); seg(g1, 0, 1, 0);
      quad(ctx, gp(g0, -0.16), gp(g1, -0.16), gp(g1, 0.16), gp(g0, 0.16), '#fff', meta.color);
    } else if (p.type === 'BULB') {
      seg(0, 0, g0, 0); seg(g1, 0, 1, 0);
      isoCircle(ctx, gp, 0.5, 0.20, '#fff6cc', meta.color);
      // 豆電球は「丸に×」。2本の対角線を描く
      var xa = gp(0.5 - 0.14, -0.14), xb = gp(0.5 + 0.14, 0.14), xc = gp(0.5 - 0.14, 0.14), xd = gp(0.5 + 0.14, -0.14);
      ctx.beginPath(); ctx.moveTo(xa[0], xa[1]); ctx.lineTo(xb[0], xb[1]); ctx.moveTo(xc[0], xc[1]); ctx.lineTo(xd[0], xd[1]); ctx.stroke();
    } else if (p.type === 'DIODE' || p.type === 'IDEALDIODE') {
      seg(0, 0, g0, 0); seg(g1, 0, 1, 0);
      var sgn = p.rev ? -1 : 1, c = 0.5;
      var t1 = gp(c - 0.16 * sgn, 0.18), t2 = gp(c - 0.16 * sgn, -0.18), tip = gp(c + 0.16 * sgn, 0);
      ctx.beginPath(); ctx.moveTo(t1[0], t1[1]); ctx.lineTo(t2[0], t2[1]); ctx.lineTo(tip[0], tip[1]); ctx.closePath(); ctx.fill();
      seg(c + 0.16 * sgn, 0.2, c + 0.16 * sgn, -0.2);
    } else if (p.type === 'V') {
      seg(0, 0, 0.42, 0); seg(0.58, 0, 1, 0);
      var plusP2 = (p.plus || 'p2') === 'p2';
      ctx.lineWidth = 2; seg(plusP2 ? 0.56 : 0.44, -0.24, plusP2 ? 0.56 : 0.44, 0.24); // 長い板(+)
      ctx.lineWidth = 4; seg(plusP2 ? 0.44 : 0.56, -0.13, plusP2 ? 0.44 : 0.56, 0.13); // 短い板(-)
      ctx.lineWidth = 2;
    } else if (p.type === 'VAC') {
      seg(0, 0, g0, 0); seg(g1, 0, 1, 0); isoCircle(ctx, gp, 0.5, 0.2, '#fff', meta.color);
      // 丸の中に正弦波（〜）：交流電源の記号
      ctx.strokeStyle = meta.color; ctx.lineWidth = 1.8; ctx.beginPath(); var fW = true;
      for (var tw = 0.36; tw <= 0.64 + 1e-6; tw += 0.02) {
        var sw = 0.11 * Math.sin((tw - 0.36) / 0.28 * Math.PI * 2);
        var pw = gp(tw, sw); if (fW) { ctx.moveTo(pw[0], pw[1]); fW = false; } else ctx.lineTo(pw[0], pw[1]);
      }
      ctx.stroke();
    } else if (p.type === 'C') {
      seg(0, 0, 0.42, 0); seg(0.58, 0, 1, 0);
      ctx.lineWidth = 3; seg(0.42, -0.22, 0.42, 0.22); seg(0.58, -0.22, 0.58, 0.22); ctx.lineWidth = 2;
    } else if (p.type === 'L') {
      seg(0, 0, g0, 0); seg(g1, 0, 1, 0);
      ctx.beginPath(); var first = true;
      for (var tt = g0; tt <= g1 + 1e-6; tt += 0.03) {
        var ss = 0.12 * Math.sin((tt - g0) / (g1 - g0) * Math.PI * 4);
        var pp = gp(tt, ss); if (first) { ctx.moveTo(pp[0], pp[1]); first = false; } else ctx.lineTo(pp[0], pp[1]);
      }
      ctx.stroke();
    } else if (p.type === 'SW') {
      knifeSwitch(ctx, gp, p.closed);
    }

    // 値ラベル
    var label = labelOf(p);
    if (label) {
      var lp = gp(0.5, -0.5);
      ctx.fillStyle = '#33414f'; ctx.font = '11px ' + CFG.FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, lp[0], lp[1]);
    }
    // 番号（左の回路図と対応）
    if (num) {
      var np = gp(0.5, 0.46);
      ctx.beginPath(); ctx.arc(np[0], np[1], 8, 0, 7);
      ctx.fillStyle = '#eaf1fb'; ctx.fill();
      ctx.strokeStyle = '#1663b5'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#1663b5'; ctx.font = 'bold 10px ' + CFG.FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(num, np[0], np[1]);
    }
  }

  function knifeSwitch(ctx, gp, closed) {
    // ナイフスイッチ：ヒンジ(0.28)と受け(0.72)。閉=つながる／開=てこが持ち上がる
    var hinge = gp(0.28, 0), contact = gp(0.72, 0);
    ctx.strokeStyle = '#39434e'; ctx.lineWidth = 2;
    var a = gp(0, 0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(hinge[0], hinge[1]); ctx.stroke();
    var b = gp(1, 0); ctx.beginPath(); ctx.moveTo(contact[0], contact[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    // てこ
    var tip = closed ? gp(0.72, 0) : gp(0.60, 0.34);
    ctx.strokeStyle = closed ? '#1c8f4a' : '#c0392b'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(hinge[0], hinge[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
    // 端子の丸
    ctx.fillStyle = '#39434e'; dot(ctx, hinge); dot(ctx, contact);
  }

  function isoCircle(ctx, gp, center, r, fill, stroke) {
    ctx.beginPath();
    for (var a = 0; a <= 6.29; a += 0.35) {
      var pp = gp(center + r * Math.cos(a), r * Math.sin(a));
      if (a === 0) ctx.moveTo(pp[0], pp[1]); else ctx.lineTo(pp[0], pp[1]);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function quad(ctx, a, b, c, d, fill, stroke) {
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function dot(ctx, p, r) { ctx.beginPath(); ctx.arc(p[0], p[1], r || 2.4, 0, 7); ctx.fill(); }

  function labelOf(p) {
    if (p.type === 'R') return p.value + ' Ω';
    if (p.type === 'V') return p.value + ' V';
    if (p.type === 'C') return p.value + ' F';
    if (p.type === 'L') return p.value + ' H';
    if (p.type === 'VAC') return p.value + 'V ' + p.freq + 'Hz';
    if (p.type === 'BULB') return ['標準', '明るい', '暗い'][p.variant || 0] || '標準';
    if (p.type === 'DIODE') return 'ダイオード';
    if (p.type === 'IDEALDIODE') return '整流ダイオード';
    if (p.type === 'SW') return p.closed ? 'スイッチ(閉)' : 'スイッチ(開)';
    return '';
  }

  // ---- 水位（電位の高さ）を示す水柱 ----
  function fmt2sig(v) { if (Math.abs(v) < 1e-4) return '0.0'; return (v).toPrecision(2); } // 0.0001V以下は0Vと表示
  // 電位を高さ方向の片側矢印＋数値で示す（矢じり＝電位の高い側＝上）
  function drawPotentialArrow(ctx, gx, gy, v, z) {
    var base = proj(gx, gy, 0);
    // 電位がほぼ0（|V|<0.1mV＝表で0Vとみなす基準）なら、矢印は描かず「0 V」とだけ表示
    if (Math.abs(v) < 1e-4) {
      ctx.font = 'bold 14px ' + CFG.FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round';
      ctx.strokeText('0 V', base[0] + 8, base[1]); ctx.fillStyle = '#111820'; ctx.fillText('0 V', base[0] + 8, base[1]);
      return;
    }
    var top = proj(gx, gy, z);
    ctx.lineCap = 'butt';
    // 二重線で強調（太い黒＋中央の白）
    ctx.strokeStyle = '#151a20'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
    ctx.lineCap = 'round';
    if (Math.abs(z) > 8) { // 大きい矢じり。電位が＋なら上向き、－なら下向き
      var s = z >= 0 ? -1 : 1;       // 画面Y：＋電位のtopは上（yが小）、－電位のtopは下（yが大）
      ctx.fillStyle = '#151a20';
      ctx.beginPath();
      ctx.moveTo(top[0], top[1] + s * 10);                       // 先端（電位の符号の向き）
      ctx.lineTo(top[0] - 13, top[1] - s * 5); ctx.lineTo(top[0] + 13, top[1] - s * 5);
      ctx.closePath(); ctx.fill();
    }
    var txt = fmt2sig(v) + ' V';
    var mx = (base[0] + top[0]) / 2, my = (base[1] + top[1]) / 2; // 矢印の真ん中の隣に
    ctx.font = 'bold 14px ' + CFG.FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round';
    ctx.strokeText(txt, mx + 8, my);        // 白フチで読みやすく
    ctx.fillStyle = '#111820'; ctx.fillText(txt, mx + 8, my);
  }
  function drawColumn(ctx, gx, gy, z, col) {
    var g = proj(gx, gy, 0), top = proj(gx, gy, z);
    if (Math.abs(z) > 1) {
      ctx.strokeStyle = col || 'rgba(70,120,170,.30)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
    }
    diamond(ctx, gx, gy, z, 0.15, col || 'rgba(90,165,215,.6)', 'rgba(40,60,80,.5)');
  }
  function diamond(ctx, gx, gy, z, r, fill, stroke) {
    var a = proj(gx + r, gy, z), b = proj(gx, gy + r, z), c = proj(gx - r, gy, z), d = proj(gx, gy - r, z);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }

  // ---- 水路（素子）と流れ ----
  function drawWater(ctx, st, p, e, z1, z2, I, t, s) {
    // 開いたスイッチは水路を持ち上げず、地面（フラットな記号）に伏せたままにする
    if (p.type === 'SW' && !p.closed) return;
    var meta = CFG.PARTS[p.type] || { color: '#333' };
    var A = proj(e[0], e[1], z1), B = proj(e[2], e[3], z2);
    // 両端の電位。導線／閉スイッチ／「両端の電位差0」の素子は、導線と同様に電位色で塗る。
    var v1 = s.res.nodeV[s.net.netName(s.net.netOfPoint[e[0] + '_' + e[1]])] || 0;
    var v2 = s.res.nodeV[s.net.netName(s.net.netOfPoint[e[2] + '_' + e[3]])] || 0;
    var isCond = (p.type === 'WIRE' || (p.type === 'SW' && p.closed));
    var samePot = (p.type !== 'V' && p.type !== 'VAC' && Math.abs(v1 - v2) < 1e-4);
    var showPot = isCond || samePot;
    // 水路の太さは一定（電流の大きさでは変えない）。電流の大小・向きは水の流れ（矢印）で表す。
    var w = Math.max(5, V.tile * 0.12);
    // 外枠：等電位の素子は導線と同じ暗い縁にして「導線のように」見せる。ほかは素子の色。
    ctx.strokeStyle = showPot ? '#2b3038' : meta.color; ctx.lineWidth = w + 3;
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
    var innerCol = 'rgba(120,200,235,.92)';
    if (showPot) {
      innerCol = potentialColor(v1, s.vmin || 0, s.vmax || 1, 0.95);
    }
    ctx.strokeStyle = innerCol; ctx.lineWidth = Math.max(1, w);
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();

    if (p.type !== 'SW' || p.closed) {
      // 流れの位相は「速さを時間で積分した累積値」を使う（UI側で毎フレーム加算）。
      // t×speed だと電流が変わった瞬間に位相が飛び、流れが一瞬止まる・逆流するのを防ぐ。
      var fphase = (st.flowPhase && st.flowPhase[p.id] != null)
        ? st.flowPhase[p.id]
        : t * Math.max(12, Math.min(260, Math.abs(I) * 200));
      drawFlow(ctx, A, B, I, fphase, w);
    }

    var mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    if (p.type === 'V') draw3dBattery(ctx, e, z1, z2, p);            // 直流電源：立つ電池記号（長い＋板・短い−板）
    else if (p.type === 'VAC') draw3dAC(ctx, e, z1, z2, meta.color); // 交流電源：立つパネルに正弦波（〜）
    else if (p.type === 'C') draw3dCap(ctx, e, z1, z2, v1, v2);      // コンデンサー：2枚の極板（＋赤・−青）
    else if (p.type === 'L') draw3dCoil(ctx, e, z1, z2);             // コイル：立つ緑のばね
    else if (p.type === 'DIODE' || p.type === 'IDEALDIODE') draw3dDiode(ctx, e, z1, z2, p, meta.color); // ダイオード：立つ記号
    else if (p.type === 'SW') { if (!p.closed) drawGateClosedMark(ctx, mid); }
  }

  function drawFlow(ctx, A, B, I, phase, w) {
    if (Math.abs(I) < 1e-4) return; // |I|<0.1mA は「電流なし」とみなす（表・矢印と同基準）
    var dir = I >= 0 ? 1 : -1;
    var dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1;
    var ux = dx / len, uy = dy / len;
    var gap = 22, n = Math.max(1, Math.floor(len / gap));
    var ph = ((phase % gap) + gap) % gap; // 0..gap に正規化（累積位相・負でも安全）
    ctx.fillStyle = '#0b3d66';
    var size = Math.max(3, w * 0.7);
    for (var i = 0; i <= n; i++) {
      var d = (i * gap + (dir > 0 ? ph : gap - ph));
      if (d < 4 || d > len - 4) continue;
      var cx = A[0] + ux * d, cy = A[1] + uy * d, fx = ux * dir, fy = uy * dir;
      ctx.beginPath();
      ctx.moveTo(cx + fx * size, cy + fy * size);
      ctx.lineTo(cx - fx * size - fy * size * 0.6, cy - fy * size + fx * size * 0.6);
      ctx.lineTo(cx - fx * size + fy * size * 0.6, cy - fy * size - fx * size * 0.6);
      ctx.closePath(); ctx.fill();
    }
  }
  function drawPumpBadge(ctx, A, B, p, color) {
    var plusAtP2 = (p.plus || 'p2') === 'p2';
    var hi = plusAtP2 ? B : A, lo = plusAtP2 ? A : B;
    ctx.font = 'bold 15px ' + CFG.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c0392b'; ctx.fillText('＋', hi[0] + 10, hi[1] - 6);
    ctx.fillStyle = '#2b5c8a'; ctx.fillText('−', lo[0] + 10, lo[1] - 6);
  }
  // 交流電源の記号：白丸に正弦波（〜）。極性(±)は付けない。
  function drawACBadge(ctx, mid, color) {
    var r = 12;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = color; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(mid[0], mid[1], r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
    for (var i = -7; i <= 7; i++) {
      var x = mid[0] + i, y = mid[1] - Math.sin(i / 7 * Math.PI) * 5.5;
      if (i === -7) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  function drawTank(ctx, mid, color) {
    ctx.fillStyle = 'rgba(18,163,163,.25)'; ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(mid[0] - 9, mid[1] - 14, 18, 20); ctx.fill(); ctx.stroke();
    ctx.font = '10px ' + CFG.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c0392b'; ctx.fillText('＋', mid[0] - 4, mid[1] - 8);
    ctx.fillStyle = '#2b5c8a'; ctx.fillText('−', mid[0] + 4, mid[1] + 2);
  }
  function drawGateClosedMark(ctx, mid) {
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(mid[0] - 7, mid[1] - 9); ctx.lineTo(mid[0] + 7, mid[1] + 9); ctx.stroke();
  }

  // ---- 立体図（水路モデル）の中に立体的に描く素子記号 ----
  // 持ち上がった水路上の点。t=素子に沿った位置(0..1)、s=水路に直交する横ずれ(格子)、dzPx=水路からの高さ(px)
  function wptFn(e, z1, z2, t, s, dzPx) {
    var x1 = e[0], y1 = e[1], ux = e[2] - e[0], uy = e[3] - e[1];
    var nx = -uy, ny = ux, zc = z1 + (z2 - z1) * t;
    return proj(x1 + ux * t + nx * s, y1 + uy * t + ny * s, zc + dzPx);
  }
  // 縦に立つ板（コンデンサー極板・電池の壁）。水路に直交し、上へ立ち上がる四角形。
  function draw3dPlate(ctx, e, z1, z2, t, lat, h0, h1, fill, stroke) {
    var a = wptFn(e, z1, z2, t, -lat, h0), b = wptFn(e, z1, z2, t, lat, h0),
        c = wptFn(e, z1, z2, t, lat, h1), d = wptFn(e, z1, z2, t, -lat, h1);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke(); }
  }
  // コイル：緑のばね（helix）を垂直に立てて描く。高さ＝両端の電位差（＝コイルにかかる電圧）。
  function draw3dCoil(ctx, e, z1, z2) {
    var mx = (e[0] + e[2]) / 2, my = (e[1] + e[3]) / 2;
    var zlo = Math.min(z1, z2), H = Math.abs(z2 - z1); // 高さは両端の電位差（zはすでに電位×スケール）
    var turns = 5, r = 0.16;
    ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); var first = true;
    for (var u = 0; u <= 1 + 1e-6; u += 0.02) {
      var th = u * turns * 2 * Math.PI;
      var pt = proj(mx + r * Math.cos(th), my + r * Math.sin(th), zlo + u * H); // 下の端の電位から上の端の電位まで
      if (first) { ctx.moveTo(pt[0], pt[1]); first = false; } else ctx.lineTo(pt[0], pt[1]);
    }
    ctx.stroke();
  }
  // コンデンサー：2枚の極板。正電荷がたまる板＝赤、負電荷＝青
  function draw3dCap(ctx, e, z1, z2, v1, v2) {
    var tile = V.tile, lat = 0.24, h0 = -0.10 * tile, h1 = 0.28 * tile;
    var aPlus = v1 >= v2; // 端点A（t小）側が高電位か
    var RED = 'rgba(200,60,50,.88)', BLUE = 'rgba(45,95,150,.88)';
    draw3dPlate(ctx, e, z1, z2, 0.40, lat, h0, h1, aPlus ? RED : BLUE, '#222');
    draw3dPlate(ctx, e, z1, z2, 0.60, lat, h0, h1, aPlus ? BLUE : RED, '#222');
  }
  // 直流電源：電池の記号＝「横向きの2本の板だけ」（縦棒・枠は描かない）。長い板＝＋、短く太い板＝−。
  function draw3dBattery(ctx, e, z1, z2, p) {
    var mx = (e[0] + e[2]) / 2, my = (e[1] + e[3]) / 2, mz = (z1 + z2) / 2;
    var ux = e[2] - e[0], uy = e[3] - e[1], nx = -uy, ny = ux; // 板は水路に直交する横方向にのばす
    var col = CFG.PARTS.V.color, tile = V.tile;
    var zLong = mz + 0.30 * tile, zShort = mz + 0.10 * tile; // 長い板を上、短い板を下に
    var longW = 0.34, shortW = 0.16;
    ctx.lineCap = 'round'; ctx.strokeStyle = col;
    var l1 = proj(mx - nx * longW, my - ny * longW, zLong), l2 = proj(mx + nx * longW, my + ny * longW, zLong);
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(l1[0], l1[1]); ctx.lineTo(l2[0], l2[1]); ctx.stroke();          // 長い板（＋）
    var s1 = proj(mx - nx * shortW, my - ny * shortW, zShort), s2 = proj(mx + nx * shortW, my + ny * shortW, zShort);
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.stroke();            // 短く太い板（−）
    var pL = proj(mx, my, zLong + 0.16 * tile), mL = proj(mx, my, zShort - 0.12 * tile);
    ctx.font = 'bold 15px ' + CFG.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c0392b'; ctx.fillText('＋', pL[0], pL[1]);
    ctx.fillStyle = '#2b5c8a'; ctx.fillText('−', mL[0], mL[1]);
  }
  // ダイオード：水路の中点から立ち上がる記号（三角＋バー）。三角が導通方向を指す。
  function draw3dDiode(ctx, e, z1, z2, p, color) {
    var mx = (e[0] + e[2]) / 2, my = (e[1] + e[3]) / 2, mz = (z1 + z2) / 2, tile = V.tile;
    var ux = e[2] - e[0], uy = e[3] - e[1]; // 水路方向（＝導通方向の基準）
    var sgn = p.rev ? -1 : 1, s = 0.2, midZ = mz + 0.34 * tile, vh = 0.17 * tile;
    var st = proj(mx, my, mz), tp = proj(mx, my, midZ); // 支柱
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(st[0], st[1]); ctx.lineTo(tp[0], tp[1]); ctx.stroke();
    // 三角（導通方向 sgn を指す）。底辺は縦（z方向）。
    var tip = proj(mx + ux * s * sgn, my + uy * s * sgn, midZ);
    var b1 = proj(mx - ux * s * sgn, my - uy * s * sgn, midZ + vh);
    var b2 = proj(mx - ux * s * sgn, my - uy * s * sgn, midZ - vh);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(b1[0], b1[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(tip[0], tip[1]); ctx.closePath(); ctx.fill();
    // 先端のバー（カソード）：縦線
    var k1 = proj(mx + ux * s * sgn, my + uy * s * sgn, midZ + vh * 1.15), k2 = proj(mx + ux * s * sgn, my + uy * s * sgn, midZ - vh * 1.15);
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(k1[0], k1[1]); ctx.lineTo(k2[0], k2[1]); ctx.stroke();
  }
  // 交流電源：水路の中点から鉛直に立つ「交流マーク」（丸の中に正弦波〜）
  function draw3dAC(ctx, e, z1, z2, color) {
    var mx = (e[0] + e[2]) / 2, my = (e[1] + e[3]) / 2, mz = (z1 + z2) / 2;
    var ux = e[2] - e[0], uy = e[3] - e[1], nx = -uy, ny = ux; // 円は「横方向×鉛直」の面に立てる
    var tile = V.tile, rG = 0.26, rP = rG * tile, cz = mz + 0.5 * tile;
    // 支柱：水路 → 円の下
    var st = proj(mx, my, mz), cbot = proj(mx, my, cz - rP);
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(st[0], st[1]); ctx.lineTo(cbot[0], cbot[1]); ctx.stroke();
    // 円（鉛直に立つ）
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = color; ctx.lineWidth = 2.2;
    ctx.beginPath(); var first = true;
    for (var a = 0; a <= Math.PI * 2 + 0.001; a += 0.2) {
      var pt = proj(mx + nx * rG * Math.cos(a), my + ny * rG * Math.cos(a), cz + rP * Math.sin(a));
      if (first) { ctx.moveTo(pt[0], pt[1]); first = false; } else ctx.lineTo(pt[0], pt[1]);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // 中の正弦波（〜）：横方向に1周期
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); first = true;
    for (var s = -0.72; s <= 0.72 + 0.001; s += 0.08) {
      var pt2 = proj(mx + nx * rG * s, my + ny * rG * s, cz - rP * 0.5 * Math.sin(s / 0.72 * Math.PI)); // 上下逆さ（−sin）
      if (first) { ctx.moveTo(pt2[0], pt2[1]); first = false; } else ctx.lineTo(pt2[0], pt2[1]);
    }
    ctx.stroke();
  }

  global.Draw3D = { render: render, fit: fit, potentialColor: potentialColor };
})(typeof window !== 'undefined' ? window : this);
