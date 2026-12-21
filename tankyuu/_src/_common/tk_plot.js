/* =========================================================================
   探究ページ共通：グラフを描く（ヒストグラム・箱ひげ図・散布図）（2026-12-20）
   どれも、TK.canvas() で用意した ctx（CSS の px で描く）に描く。
   目もりはきりのよい数（TK.nice.range）。
   ========================================================================= */
(function (TK) {
  'use strict';
  var C = { axis: '#8a929c', grid: '#ece8df', ink: '#14171c', ink2: '#3a424d', ink3: '#6a7380' };
  TK.COL = C;
  function f(px, b) { return TK.font(px, b); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  TK.rgba = rgba;

  /* 目もりと軸。area = 描く四角（軸の線が乗る四角）。xr・yr = {lo,hi,ticks,step} */
  function frame(ctx, area, xr, yr, o) {
    o = o || {};
    var X = function (v) { return area.x + (v - xr.lo) / (xr.hi - xr.lo) * area.w; };
    var Y = function (v) { return area.y + area.h - (v - yr.lo) / (yr.hi - yr.lo) * area.h; };
    ctx.save(); ctx.lineWidth = 1;
    ctx.font = f(o.tickPx || 12); ctx.fillStyle = C.ink3;
    if (o.ygrid !== false) yr.ticks.forEach(function (v) {
      var y = Math.round(Y(v)) + .5; ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(area.x, y); ctx.lineTo(area.x + area.w, y); ctx.stroke();
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(o.yfmt ? o.yfmt(v) : TK.nice.tick(v, yr.step), area.x - 6, y);
    });
    if (o.xticks !== false) xr.ticks.forEach(function (v) {
      var x = Math.round(X(v)) + .5;
      if (o.xgrid) { ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(x, area.y); ctx.lineTo(x, area.y + area.h); ctx.stroke(); }
      ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(x, area.y + area.h); ctx.lineTo(x, area.y + area.h + 4); ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(o.xfmt ? o.xfmt(v) : TK.nice.tick(v, xr.step), x, area.y + area.h + 6);
    });
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(area.x + .5, area.y); ctx.lineTo(area.x + .5, area.y + area.h + .5); ctx.lineTo(area.x + area.w, area.y + area.h + .5); ctx.stroke();
    ctx.fillStyle = C.ink2; ctx.font = f(o.labelPx || 13, true);
    if (o.xlabel) { ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.xlabel, area.x + area.w / 2, area.y + area.h + (o.xlabelGap || 38)); }
    if (o.ylabel) { ctx.save(); ctx.translate(area.x - (o.ylabelGap || 44), area.y + area.h / 2); ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.ylabel, 0, 0); ctx.restore(); }
    ctx.restore();
    return { X: X, Y: Y };
  }

  /* 階級を決める：start（左はし）・width（階級幅）・bins（本数） */
  function bins(values, o) {
    o = o || {};
    var v = values.filter(function (x) { return isFinite(x); });
    var lo = o.lo != null ? o.lo : Math.min.apply(null, v), hi = o.hi != null ? o.hi : Math.max.apply(null, v);
    if (!v.length && (o.lo == null || o.hi == null)) { lo = 0; hi = 10; }
    var width = o.width || TK.nice.step(Math.max(hi - lo, 1e-9), o.count || 8);
    var start = o.start != null ? o.start : Math.floor(lo / width + 1e-9) * width;
    var n = o.bins || Math.max(1, Math.ceil((hi - start) / width + 1e-9));
    if (o.bins == null && start + n * width <= hi + 1e-9) n++;          /* 最大値がちょうど境目なら 1 本足す（右はしを含む） */
    var counts = new Array(n).fill(0);
    v.forEach(function (x) { var i = Math.floor((x - start) / width + 1e-9); if (o.clamp !== false) i = Math.max(0, Math.min(n - 1, i)); if (i >= 0 && i < n) counts[i]++; });
    return { start: start, width: width, n: n, counts: counts, end: start + n * width };
  }

  /* ヒストグラム（柱どうしはすきまなく並べる。目もりは階級の境目） */
  function hist(ctx, area, b, o) {
    o = o || {};
    var cmax = Math.max.apply(null, b.counts.concat([1]));
    var top = o.ymax || Math.max(cmax, 4);
    if (o.counts !== false && cmax > 0.9 * TK.nice.range(0, top, 4).hi) top = Math.max(top, cmax * 1.15);   /* 柱の上の数が、上の文字とぶつからないように余白をとる */
    var yr = TK.nice.range(0, top, 4);
    var xr = { lo: b.start, hi: b.end, ticks: [], step: b.width };
    var every = Math.max(1, Math.ceil(b.n / Math.max(2, Math.floor(area.w / (o.minTickPx || 34)))));
    for (var i = 0; i <= b.n; i += every) xr.ticks.push(b.start + i * b.width);
    var g = frame(ctx, area, xr, yr, { xlabel: o.xlabel, ylabel: o.ylabel || '度数（人数）', yfmt: function (v) { return String(Math.round(v)); },
      xfmt: o.xfmt, tickPx: o.tickPx, labelPx: o.labelPx, ylabelGap: o.ylabelGap, xlabelGap: o.xlabelGap, xticks: !o.centerLabels });
    if (o.centerLabels) {                                    /* 目もりを柱の真ん中に（例：0, 1, …, 12時間以上） */
      ctx.save(); ctx.font = f(o.tickPx || 12); ctx.fillStyle = C.ink3; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      var bw = area.w / b.n, ev = Math.max(1, Math.ceil(30 / bw));
      for (var k = 0; k < b.n; k++) { var lab = o.centerLabels(k); if (!lab) continue; var lines = String(lab).split('\n');
        if (k % ev && lines.length < 2 && k !== b.n - 1) continue;
        var cxk = area.x + bw * (k + .5); lines.forEach(function (t, li) { ctx.fillText(t, cxk, area.y + area.h + 6 + li * 14); }); }
      ctx.restore();
    }
    var col = o.color || TK.COLORS[0];
    ctx.save();
    var cnt = [];                                            /* 柱の上の数の場所（平均値などの名前とぶつからないようにするため） */
    b.counts.forEach(function (n, i) {
      var x0 = g.X(b.start + i * b.width), x1 = g.X(b.start + (i + 1) * b.width), y = g.Y(n), y0 = g.Y(0);
      if (n > 0) { ctx.fillStyle = rgba(col, .28); ctx.fillRect(x0, y, x1 - x0, y0 - y); ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.strokeRect(x0 + .5, y + .5, x1 - x0 - 1, y0 - y - .5);
        if (o.counts !== false && x1 - x0 >= 12) { ctx.fillStyle = C.ink; ctx.font = f(o.countPx || 12, true); ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(String(n), (x0 + x1) / 2, y - 2);
          var cw = ctx.measureText(String(n)).width; cnt.push({ x: (x0 + x1) / 2 - cw / 2 - 2, y: y - 16, w: cw + 4, h: 15 }); } }
    });
    if (o.marks) o.marks.forEach(function (m) {            /* 平均値・中央値などの縦線 */
      if (!isFinite(m.v)) return; var x = g.X(m.v); ctx.strokeStyle = m.color; ctx.lineWidth = 2; ctx.setLineDash(m.dash || []);
      ctx.beginPath(); ctx.moveTo(x, area.y); ctx.lineTo(x, area.y + area.h); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = f(11.5, true); ctx.textBaseline = 'top';
      var tw = ctx.measureText(m.label).width, al = m.align || 'left', dy = m.dy || 0, tx, bx0;
      var box = function () { tx = x + (al === 'right' ? -4 : 4); bx0 = al === 'right' ? tx - tw - 3 : tx - 3; return { x: bx0, y: area.y + dy - 1, w: tw + 6, h: 15 }; };
      var clash = function (r) { return r.x < area.x || r.x + r.w > area.x + area.w + 2 || cnt.some(function (q) { return r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h; }); };
      for (var tries = 0; tries < 8 && clash(box()); tries++) { if (tries % 2 === 0) al = al === 'right' ? 'left' : 'right'; else dy += 15; }   /* 左右を入れかえ、だめなら下へずらす */
      box(); ctx.textAlign = al;
      ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillRect(bx0, area.y + dy - 1, tw + 6, 15);
      ctx.fillStyle = m.color; ctx.fillText(m.label, tx, area.y + dy);
      cnt.push({ x: bx0, y: area.y + dy - 1, w: tw + 6, h: 15 });
    });
    if (o.curve) {                                           /* 正規分布の曲線（度数にそろえる） */
      var mu = o.curve.mean, s = o.curve.sd, N = o.curve.n;
      if (s > 0) { ctx.strokeStyle = o.curve.color || C.ink2; ctx.lineWidth = 2; ctx.beginPath();
        for (var k = 0; k <= 120; k++) { var xv = b.start + (b.end - b.start) * k / 120, dens = Math.exp(-.5 * Math.pow((xv - mu) / s, 2)) / (s * Math.sqrt(2 * Math.PI));
          var yy = g.Y(Math.min(yr.hi, dens * N * b.width)); if (k) ctx.lineTo(g.X(xv), yy); else ctx.moveTo(g.X(xv), yy); } ctx.stroke(); }
    }
    ctx.restore();
    return g;
  }

  /* 箱ひげ図（たて向き）＋ 1 つ 1 つの値の点 ＋ 平均値（×） */
  function boxes(ctx, area, groups, o) {
    o = o || {};
    var all = []; groups.forEach(function (gp) { all = all.concat(gp.values); });
    var yr = o.yr || TK.nice.range(Math.min.apply(null, all.length ? all : [0]), Math.max.apply(null, all.length ? all : [1]), 5);
    var n = groups.length, slot = area.w / n;
    var xr = { lo: 0, hi: n, ticks: [], step: 1 };
    var g = frame(ctx, area, xr, yr, { xticks: false, ylabel: o.ylabel, tickPx: o.tickPx, ylabelGap: o.ylabelGap });
    ctx.save();
    groups.forEach(function (gp, i) {
      var cx = area.x + slot * (i + .5), bw = Math.min(90, slot * .42), q = TK.stat.quartiles(gp.values), col = gp.color || TK.COLORS[i % 2];
      ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      var fs = 13; ctx.font = f(fs, true); while (fs > 10 && ctx.measureText(gp.name).width > slot - 8) { fs -= 0.5; ctx.font = f(fs, true); }   /* 名前が長いときは字を小さく */
      var two = ctx.measureText(gp.name).width > slot - 8 && gp.name.indexOf('（') > 0;
      if (two) {                                                       /* それでも入らなければ「（」の前で 2 行に */
        var k2 = gp.name.indexOf('（'); ctx.fillText(gp.name.slice(0, k2), cx, area.y + area.h + 4); ctx.fillText(gp.name.slice(k2), cx, area.y + area.h + 4 + fs + 1);
      } else ctx.fillText(gp.name, cx, area.y + area.h + 8);
      if (o.sub) { ctx.font = f(11.5); ctx.fillStyle = C.ink3; ctx.fillText(o.sub(gp), cx, area.y + area.h + (two ? 34 : 26)); }
      if (!q) return;
      if (o.dots !== false) {                                /* 点：同じ値が重ならないよう、左右に少しずらす（決まったずらし方） */
        var seen = {};
        gp.values.forEach(function (v) { var k = String(v); seen[k] = (seen[k] || 0) + 1; var j = seen[k] - 1, dx = (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 7;
          ctx.beginPath(); ctx.arc(cx + bw * .9 + 12 + dx, g.Y(v), 3.6, 0, Math.PI * 2); ctx.fillStyle = rgba(col, .55); ctx.fill(); });
      }
      ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, g.Y(q.max)); ctx.lineTo(cx, g.Y(q.q3)); ctx.moveTo(cx, g.Y(q.q1)); ctx.lineTo(cx, g.Y(q.min));
      ctx.moveTo(cx - bw * .3, g.Y(q.max)); ctx.lineTo(cx + bw * .3, g.Y(q.max)); ctx.moveTo(cx - bw * .3, g.Y(q.min)); ctx.lineTo(cx + bw * .3, g.Y(q.min)); ctx.stroke();
      ctx.fillStyle = rgba(col, .14); ctx.fillRect(cx - bw / 2, g.Y(q.q3), bw, g.Y(q.q1) - g.Y(q.q3));
      ctx.strokeRect(cx - bw / 2, g.Y(q.q3), bw, g.Y(q.q1) - g.Y(q.q3));
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - bw / 2, g.Y(q.q2)); ctx.lineTo(cx + bw / 2, g.Y(q.q2)); ctx.stroke();
      if (o.mean !== false) { var m = TK.stat.mean(gp.values), y = g.Y(m); ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 6, y - 6); ctx.lineTo(cx + 6, y + 6); ctx.moveTo(cx + 6, y - 6); ctx.lineTo(cx - 6, y + 6); ctx.stroke(); }
      ctx.font = f(11);
      var needW = ctx.measureText('第3四分位数 ' + TK.nice.fmt(q.max, o.digits == null ? 1 : o.digits)).width;
      if (o.labels && cx - bw / 2 - 8 - needW >= area.x + 4) {    /* 5 つの数の名前（箱の左。入りきらないときは出さない） */
        ctx.fillStyle = C.ink3; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        var lx = cx - bw / 2 - 8, items = [['最大値', q.max], ['第3四分位数', q.q3], ['中央値', q.q2], ['第1四分位数', q.q1], ['最小値', q.min]], lastY = -1e9;
        items.forEach(function (it) { var yy = g.Y(it[1]); if (Math.abs(yy - lastY) < 13) yy = lastY + 13; lastY = yy; ctx.fillText(it[0] + ' ' + TK.nice.fmt(it[1], o.digits == null ? 1 : o.digits), lx, yy); });
      }
    });
    ctx.restore();
    return g;
  }

  /* 散布図（回帰直線・名前・選んだ点） */
  function scatter(ctx, area, pts, o) {
    o = o || {};
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    function padRange(v, cnt) { var lo = Math.min.apply(null, v.length ? v : [0]), hi = Math.max.apply(null, v.length ? v : [1]), m = (hi - lo) * 0.05 || 1; return TK.nice.range(lo - m, hi + m, cnt); }
    var xr = o.xr || padRange(xs, 6);
    var yr = o.yr || padRange(ys, 5);
    var g = frame(ctx, area, xr, yr, { xlabel: o.xlabel, ylabel: o.ylabel, xgrid: true, tickPx: o.tickPx, ylabelGap: o.ylabelGap });
    ctx.save(); ctx.beginPath(); ctx.rect(area.x, area.y - 2, area.w + 2, area.h + 4); ctx.clip();
    if (o.reg) { var r = o.reg; ctx.strokeStyle = TK.COLORS[3]; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(g.X(xr.lo), g.Y(r.a * xr.lo + r.b)); ctx.lineTo(g.X(xr.hi), g.Y(r.a * xr.hi + r.b)); ctx.stroke(); }
    var col = o.color || TK.COLORS[0];
    pts.forEach(function (p, i) { var sel = o.sel === i; ctx.beginPath(); ctx.arc(g.X(p.x), g.Y(p.y), sel ? 8 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = sel ? (o.selColor || TK.COLORS[2]) : rgba(p.color || col, .85); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); });
    if (o.names) {                                           /* 名前：右・左・上・下の順に、ほかの名前や点と重ならない場所を探す */
      ctx.font = f(11); ctx.fillStyle = C.ink2; ctx.textBaseline = 'middle';
      var placed = [], dots = pts.map(function (p) { return { x: g.X(p.x) - 5, y: g.Y(p.y) - 5, w: 10, h: 10 }; });
      var hit = function (r) { if (r.x < area.x + 2 || r.x + r.w > area.x + area.w - 1 || r.y < area.y || r.y + r.h > area.y + area.h) return true;
        return placed.concat(dots).some(function (q) { return r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h; }); };
      pts.map(function (p, i) { return i; }).sort(function (a, b) { return (b === o.sel) - (a === o.sel) || pts[a].y - pts[b].y; }).forEach(function (i) {   /* 選んだ点の名前を先に置く */
        var p = pts[i]; if (!p.name) return; var px = g.X(p.x), py = g.Y(p.y), w = ctx.measureText(p.name).width, hh = 13;
        var cand = [[px + 8, py - hh / 2], [px - 8 - w, py - hh / 2], [px - w / 2, py - 8 - hh], [px - w / 2, py + 8], [px + 6, py - 16], [px - 6 - w, py - 16], [px + 6, py + 3], [px - 6 - w, py + 3]];
        for (var k = 0; k < cand.length; k++) { var r = { x: cand[k][0], y: cand[k][1], w: w, h: hh }; if (!hit(r)) { placed.push(r); ctx.textAlign = 'left'; ctx.fillText(p.name, r.x, r.y + hh / 2); return; } }
        /* どこにも入らないときは、名前を出さない（点の色は変えない） */
      });
    }
    ctx.restore();
    g.xr = xr; g.yr = yr;
    return g;
  }
  /* 散布図を、x と y の平均の線で 4 つに分ける（r の符号のしくみ。2026-12-21）
     g は scatter() の戻り値、pts は [{x,y}]。右上・左下（＋）と左上・右下（−）の点の数を返す。 */
  function quadrants(ctx, area, g, pts) {
    var mx = TK.stat.mean(pts.map(function (p) { return p.x; })), my = TK.stat.mean(pts.map(function (p) { return p.y; }));
    var X = Math.max(area.x, Math.min(area.x + area.w, g.X(mx))), Y = Math.max(area.y, Math.min(area.y + area.h, g.Y(my))), pos = 0, neg = 0;
    pts.forEach(function (p) { var s = (p.x - mx) * (p.y - my); if (s > 0) pos++; else if (s < 0) neg++; });
    ctx.save();
    ctx.fillStyle = 'rgba(22,99,181,.09)'; ctx.fillRect(X, area.y, area.x + area.w - X, Y - area.y); ctx.fillRect(area.x, Y, X - area.x, area.y + area.h - Y);
    ctx.fillStyle = 'rgba(209,53,43,.08)'; ctx.fillRect(area.x, area.y, X - area.x, Y - area.y); ctx.fillRect(X, Y, area.x + area.w - X, area.y + area.h - Y);
    ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.3; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(X, area.y); ctx.lineTo(X, area.y + area.h); ctx.moveTo(area.x, Y); ctx.lineTo(area.x + area.w, Y); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = f(12, true); ctx.textBaseline = 'top';
    var lab = function (t, x, y, al, col) { ctx.textAlign = al; var w = ctx.measureText(t).width; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(al === 'right' ? x - w - 3 : x - 3, y - 1, w + 6, 16); ctx.fillStyle = col; ctx.fillText(t, x, y); };
    lab('＋', area.x + area.w - 6, area.y + 4, 'right', TK.COLORS[0]); lab('＋', area.x + 6, area.y + area.h - 20, 'left', TK.COLORS[0]);
    lab('−', area.x + 6, area.y + 4, 'left', TK.COLORS[1]); lab('−', area.x + area.w - 6, area.y + area.h - 20, 'right', TK.COLORS[1]);
    ctx.font = f(11); ctx.fillStyle = C.ink2; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    if (X + 4 < area.x + area.w - 60) ctx.fillText('x の平均', X + 4, area.y + area.h - 4);
    ctx.textBaseline = 'bottom'; ctx.fillText('y の平均', area.x + 26, Y - 3);
    ctx.restore();
    return { pos: pos, neg: neg, mx: mx, my: my };
  }
  TK.COLORS = ['#1663b5', '#d1352b', '#e07b18', '#1c8f4a'];
  TK.plot = { frame: frame, bins: bins, hist: hist, boxes: boxes, scatter: scatter, quadrants: quadrants };
})(window.TK || (window.TK = {}));
