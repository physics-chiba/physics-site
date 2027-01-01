/* ===== 50_draw.js … 描画。screen＝画面（黒い地）、print＝保存する画像（白い地） ===== */
var FONT = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Noto Sans CJK JP",Meiryo,sans-serif';
var TH = {
  screen: { bg: '#0e1115', edge: '#0e1115', grid: 'rgba(200,215,235,.16)', zero: 'rgba(200,215,235,.38)', wave: '#62b0ff', cur: '#ff9d3c', sel: '#ff9d3c', text: '#14171c', rec: ['#5fe08a', '#ff86b4', '#ffe066'], play: '#ffffff', box: '#ffffff', boxf: 'rgba(255,255,255,.14)', tag: '#ffe3c2', halo: 'rgba(14,17,21,.95)', peak: '#ffffff', weak: '#a7b0bd' },
  print: { bg: '#ffffff', edge: '#3a414c', grid: '#d5d9de', zero: '#8d949d', wave: '#0f5fb0', cur: '#b85500', sel: '#b85500', text: '#14171c', rec: ['#157a3a', '#b8206a', '#7a6200'], play: '#14171c', box: '#14171c', boxf: 'rgba(20,23,28,.08)', tag: '#8a3d00', halo: 'rgba(255,255,255,.9)', peak: '#14171c', weak: '#7a828d' }
};
function ramp(st) { var o = new Uint8ClampedArray(256 * 3); for (var i = 0; i < 256; i++) { var u = i / 255, k = 1; while (k < st.length - 1 && u > st[k][0]) k++; var a = st[k - 1], b = st[k], q = (u - a[0]) / (b[0] - a[0]); for (var j = 0; j < 3; j++) o[i * 3 + j] = a[1 + j] + (b[1 + j] - a[1 + j]) * q; } return o; }
var CMAP = { screen: ramp([[0, 6, 8, 12], [0.3, 16, 52, 130], [0.55, 40, 130, 230], [0.78, 110, 220, 240], [1, 255, 238, 90]]), print: ramp([[0, 255, 255, 255], [0.3, 190, 220, 245], [0.6, 70, 140, 210], [0.8, 20, 70, 150], [1, 8, 18, 60]]) };
/* canvas を表示の大きさに合わせる */
function fit(cv) {
  var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return { c: c, w: w, h: h };
}
function txt(c, s, x, y, al, o) { o = o || {}; c.font = (o.w || 500) + ' ' + (o.s || 12) + 'px ' + FONT; c.textAlign = al || 'left'; c.textBaseline = o.b || 'alphabetic'; if (o.halo) { c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = o.halo; c.strokeText(s, x, y); } c.fillStyle = o.c || '#14171c'; c.fillText(s, x, y); }
function num(v) { var s = String(+v.toFixed(4)); return s.replace('-', '−'); }
/* グラフの枠：外に軸の文字、中に目盛り線。xt・yt は [位置 0〜1, 文字] */
function frame(c, B, th, xt, yt, xn, yn, o) {
  o = o || {}; c.fillStyle = th.bg; c.fillRect(B.x, B.y, B.w, B.h);
  c.lineWidth = 1; xt.forEach(function (t) { var x = Math.round(B.x + B.w * t[0]) + 0.5; if (t[0] > 0.001 && t[0] < 0.999) { c.strokeStyle = th.grid; c.beginPath(); c.moveTo(x, B.y); c.lineTo(x, B.y + B.h); c.stroke(); } if (t[1] !== '') txt(c, t[1], B.x + B.w * t[0], B.y + B.h + 15, t[0] > 0.999 && o.endR ? 'right' : 'center', { c: th.text }); });
  yt.forEach(function (t) { var y = Math.round(B.y + B.h * (1 - t[0])) + 0.5; if (t[0] > 0.001 && t[0] < 0.999) { c.strokeStyle = t[1] === '0' ? th.zero : th.grid; c.beginPath(); c.moveTo(B.x, y); c.lineTo(B.x + B.w, y); c.stroke(); } if (t[1] !== '') txt(c, t[1], B.x - 6, B.y + B.h * (1 - t[0]), 'right', { b: 'middle', c: th.text }); });
  if (th.edge !== th.bg) { c.strokeStyle = th.edge; c.strokeRect(B.x + 0.5, B.y + 0.5, B.w - 1, B.h - 1); }
  if (xn) txt(c, xn, B.x + B.w, B.y + B.h + 32, 'right', { c: th.text, w: 600 });
  if (yn) txt(c, yn, o.ynx === undefined ? 0 : o.ynx, B.y - 13, 'left', { c: th.text, w: 600 });
}
/* ① の左右のグラフは、同じ余白にする（枠の位置・大きさがそろう） */
function box1(x, y, w, h) { return { x: x + 46, y: y + 28, w: w - 62, h: h - 66 }; }
function lineOf(c, B, get, fs, pos, span, ymax, n0) {
  var spp = span * fs / B.w, Y = function (v) { return B.y + B.h / 2 - v / ymax * B.h / 2; }, i, p; c.beginPath();
  if (spp > 3) { for (p = 0; p < B.w; p++) { var a = Math.floor(pos + p * spp), b = Math.floor(pos + (p + 1) * spp), lo = 1e9, hi = -1e9; if (a >= n0) break; for (i = a; i <= b; i++) { var v = get(i); if (v < lo) lo = v; if (v > hi) hi = v; } if (p) c.lineTo(B.x + p, Y(hi)); else c.moveTo(B.x + p, Y(hi)); c.lineTo(B.x + p, Y(lo)); } }
  else { var s = Math.floor(pos), e = Math.min(n0 - 1, Math.ceil(pos + span * fs) + 1); for (i = s; i <= e; i++) { var x = B.x + (i - pos) / fs / span * B.w; if (i > s) c.lineTo(x, Y(get(i))); else c.moveTo(x, Y(get(i))); } }
  c.stroke();
}
function clipBox(c, B) { c.save(); c.beginPath(); c.rect(B.x, B.y, B.w, B.h); c.clip(); }
/* いま見えている横軸：はじめの時刻 a と幅 sp〔s〕。［オレンジの範囲を拡大］のときは S.z＝[はじめ, おわり] */
function wv(S) { return S.z ? { a: S.z[0], sp: S.z[1] - S.z[0] } : { a: 0, sp: S.span }; }
function tticks(S) {
  var o = [], i, q = wv(S), a = q.a * 1000, w = q.sp * 1000; if (!S.z) { var k = S.span === 0.02 ? 4 : 5; for (i = 0; i <= k; i++) o.push([i / k, num(w * i / k)]); return o; }
  var st = Math.pow(10, Math.floor(Math.log10(w / 2))); [1, 2, 5, 10].some(function (m) { if (w / (st * m) <= 6) { st *= m; return true; } });
  for (i = Math.ceil(a / st - 1e-6); i * st <= a + w + 1e-9; i++) o.push([(i * st - a) / w, num(+(i * st).toPrecision(6))]); return o;
}
/* V.get・V.fs・V.tot・V.col があるとき（記録した画面を 1 つだけかくとき）は、いまの音の代わりにそれを使う */
function drawWave(c, x, y, w, h, th, S, V) {
  var B = box1(x, y, w, h), q = wv(S), sp = q.sp, m = V.ymax, fs = V.fs || A.fs, wx = function (t) { return B.x + (t - q.a) / sp * B.w; };
  frame(c, B, th, tticks(S), [[1, num(m)], [0.75, num(m / 2)], [0.5, '0'], [0.25, num(-m / 2)], [0, num(-m)]], '時刻 t〔ms〕', 'y（相対値）', { ynx: x });
  clipBox(c, B); c.lineJoin = 'round';
  S.recs.forEach(function (r) { if (!r.show) return; c.strokeStyle = th.rec[r.col]; c.lineWidth = 1.6; lineOf(c, B, function (k) { return r.a[k] || 0; }, r.fs, r.off + q.a * r.fs, sp, m, r.n); });
  if (V.has) { c.strokeStyle = V.col === undefined ? th.wave : th.rec[V.col]; c.lineWidth = 2; lineOf(c, B, V.get || aget, fs, V.pos + q.a * fs, sp, m, V.tot || A.total); }
  c.setLineDash([5, 4]); c.lineWidth = 2; c.strokeStyle = th.cur; S.cur.forEach(function (t) { var X = wx(t); c.beginPath(); c.moveTo(X, B.y); c.lineTo(X, B.y + B.h); c.stroke(); }); c.setLineDash([]);
  if (th === TH.screen) S.cur.forEach(function (t) { var X = wx(t); c.fillStyle = th.cur; c.beginPath(); c.moveTo(X - 9, B.y + B.h); c.lineTo(X + 9, B.y + B.h); c.lineTo(X + 9, B.y + B.h - 10); c.lineTo(X, B.y + B.h - 19); c.lineTo(X - 9, B.y + B.h - 10); c.fill(); });
  c.restore(); return B;
}
/* 強さ：V.sp（振幅）を V.ref で割った値。対数は 20 log10。山の上に「〇 Hz」を書くので、枠の上に少し余白をとる */
function specLine(c, B, V, S, ref) {
  var df = V.sfs / V.N / V.pad, fm = S.fmax, Y = function (a) { var r = a / ref, q = S.log ? (80 + dB(r)) / 95 : r / 1.2; return B.y + B.h * (1 - Math.max(0, Math.min(1, q))); }, nb = Math.min(V.nb, Math.ceil(fm / df) + 1), per = df / fm * B.w, i;
  c.beginPath(); c.moveTo(B.x, B.y + B.h);
  if (per >= 0.7) for (i = 0; i < nb; i++) c.lineTo(B.x + i * per, Y(V.sp[i]));
  else for (var p = 0; p <= B.w; p++) { var a = Math.floor(p / per), b = Math.min(nb - 1, Math.max(a, Math.ceil((p + 1) / per) - 1)), mx = 0; for (i = a; i <= b; i++) if (V.sp[i] > mx) mx = V.sp[i]; c.lineTo(B.x + p, Y(mx)); }
  c.stroke(); return Y;
}
function specRef(V, fmax) { var df = V.sfs / V.N / V.pad, m = 5e-4, e = Math.min(V.nb, Math.floor(fmax / df) + 1); for (var j = Math.ceil(20 / df); j < e; j++) if (V.sp[j] > m) m = V.sp[j]; return m; }   /* 無音のとき、雑音を 1 まで引きのばさない */
/* 目立つ山：強い順。値は、なぞった曲線の山の位置（1 つの音なら、分解能より正確に合う） */
function peaksOf(V, S) {
  /* いちばん強い成分の 1/100 まで。強い山のすぐわきに出る、計算の都合の小さなこぶは除く */
  var df = V.sfs / V.N / V.pad, th = Math.max(0.0003, V.ref * 0.01), e = Math.min(V.nb - 1, Math.floor(S.fmax / df)), o = [], r = [];
  for (var i = Math.max(1, Math.ceil(30 / df)); i < e; i++) if (V.sp[i] >= th && V.sp[i] > V.sp[i - 1] && V.sp[i] >= V.sp[i + 1]) o.push(i);
  o.sort(function (a, b) { return V.sp[b] - V.sp[a]; }); if (!o.length || V.sp[o[0]] < 0.001) return [];
  for (i = 0; i < o.length && r.length < 30; i++) if (r.every(function (k) { return Math.abs(k - o[i]) > 5.5 * V.pad || V.sp[o[i]] > 0.05 * V.sp[k]; })) r.push(o[i]);
  return r.map(function (k) { return { k: k, f: topK(V.sp, k) * df, a: V.sp[k] }; });
}
/* となりの 2 点を使って、山の頂点の位置をくわしく求める（放物線） */
function topK(s, k) { var a = s[k - 1], b = s[k], c = s[k + 1], d = a - 2 * b + c; return k + (d < 0 ? Math.max(-0.5, Math.min(0.5, (a - c) / 2 / d)) : 0); }
/* 上が普通の縦軸、下が対数の縦軸。2 つの枠を合わせた高さは、左の波形の枠と同じ */
var LOGN = '強さ（相対値）〔dB〕（最大を 0 とする）', LOGR = '※縦軸は対数になっている';
function drawSpec(c, x, y, w, h, th, S, V) {
  c.font = '600 12px ' + FONT; var nw = c.measureText(LOGN).width + 10, two = nw + c.measureText(LOGR).width > w - 4;      /* 赤い字が横に入らないときは 2 行にする */
  var B = box1(x, y, w, h), g = two ? 82 : 68, k = (B.h - g) / 2, L = Object.assign({}, S, { log: true }), P = Object.assign({}, S, { log: false }), r = V.rsv, top = { x: B.x, y: B.y, w: B.w, h: k }, low = { x: B.x, y: B.y + k + g, w: B.w, h: k };
  V.rsv = 0; spec1(c, x, low, th, L, V, two ? 2 : 1); V.rsv = r; spec1(c, x, top, th, P, V, 0); V.BL = low;
  var ly = Math.round(B.y + k + 40) + 0.5; c.strokeStyle = '#d5cfc3'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, ly); c.lineTo(x + w, ly); c.stroke();      /* 上下のグラフの境の線 */
  txt(c, LOGR, two ? x : x + nw, low.y - 13, 'left', { c: '#c62828', w: 700 }); if (two) txt(c, LOGN, x, low.y - 28, 'left', { c: th.text, w: 600 });
  return top;
}
function spec1(c, x, B, th, S, V, last) {
  var fm = S.fmax, st = fm === 1000 ? 200 : fm === 3000 ? 500 : 2000, xt = [], i, yt = S.log ? [[80 / 95, '0'], [60 / 95, '−20'], [40 / 95, '−40'], [20 / 95, '−60'], [0, '−80']] : [[1 / 1.2, '1'], [0.75 / 1.2, '0.75'], [0.5 / 1.2, '0.5'], [0.25 / 1.2, '0.25'], [0, '0']];
  if (B.h < 84) yt = yt.map(function (t, i) { return [t[0], i % 2 ? '' : t[1]]; });
  for (i = 0; i <= fm; i += st) xt.push([i / fm, String(i)]);
  frame(c, B, th, xt, yt, '振動数 f〔Hz〕', S.log ? (last === 2 ? '' : LOGN) : '強さ（相対値）', { ynx: x });
  clipBox(c, B);
  S.recs.forEach(function (r) { if (!r.show || !r.sp) return; c.strokeStyle = th.rec[r.col]; c.lineWidth = 1.5; specLine(c, B, r.sp, S, specRef(r.sp, fm)); });
  if (V.has && V.sp) {
    var col = V.col === undefined ? th.wave : th.rec[V.col]; c.strokeStyle = col; c.lineWidth = 1.7; c.lineJoin = 'round'; var Y = specLine(c, B, V, S, V.ref); c.lineTo(B.x + B.w, B.y + B.h); c.closePath(); c.globalAlpha = 0.25; c.fillStyle = col; c.fill(); c.globalAlpha = 1;
    if (!V.nomark) specMarks(c, B, th, S, V, Y);
  }
  c.restore();
}
/* 山の振動数と、クリックした点の振動数（大きく）。山は強い順に V.top 個（動いている間は 1、静止したら 10）。文字は重ならない所に置き、離れたら細い線でつなぐ */
function specMarks(c, B, th, S, V, Y) {
  var fm = S.fmax, df = V.sfs / V.N / V.pad, put = V.rsv ? [[B.x + B.w - V.rsv, B.y, B.x + B.w, B.y + 30]] : [], hit = function (r) { return put.some(function (q) { return r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]; }); }, sx = null, pk = peaksOf(V, S).slice(0, V.top || 1);
  if (S.sel !== null && S.sel <= fm) {
    var k = S.sel / df, k0 = Math.min(V.nb - 2, Math.floor(k)), am = Math.max(V.sp[k0] * (1 - k + k0) + V.sp[k0 + 1] * (k - k0), Math.abs(k - Math.round(k)) < 0.51 ? V.sp[Math.min(V.nb - 1, Math.round(k))] : 0), X = B.x + S.sel / fm * B.w, yy = Math.max(B.y, Math.min(B.y + B.h, Y(am))), rt = X < B.x + B.w - 110;
    sx = S.sel; c.fillStyle = th.sel; c.beginPath(); c.arc(X, yy, 4.5, 0, 7); c.fill();
    var ty = Math.max(B.y + 24, yy - 4); txt(c, fTxt(S.sel, S.selD), X + (rt ? 9 : -9), ty, rt ? 'left' : 'right', { s: 24, w: 800, c: th.sel, halo: th.halo }); put.push(rt ? [X + 4, ty - 23, X + 112, ty + 5] : [X - 112, ty - 23, X - 4, ty + 5]);
  }
  var tip = pk.map(function (p) { return [B.x + p.f / fm * B.w, Y(p.a)]; }), n = 0;
  pk.forEach(function (p, i) {
    if (sx !== null && Math.abs(p.f - sx) < df * 1.5) { n++; return; }
    var s = Math.round(p.f) + ' Hz', w = s.length * 6.6 + 4, best = null, bc = 1e9;
    for (var j = -14; j <= 14; j++) for (var q = -4; q <= 4; q++) {
      var x = tip[i][0] + q * 15, y = tip[i][1] - 6 - j * 13; if (x - w / 2 < B.x + 1) x = B.x + 1 + w / 2; if (x + w / 2 > B.x + B.w - 1) x = B.x + B.w - 1 - w / 2;
      var r4 = [x - w / 2, y - 11, x + w / 2, y + 3]; if (r4[1] < B.y + 1 || r4[3] > B.y + B.h || hit(r4)) continue;
      var co = Math.abs(x - tip[i][0]) + (j >= 0 ? j * 13 : -j * 20); tip.forEach(function (t, u) { if (u !== i && t[0] > r4[0] - 2 && t[0] < r4[2] + 2 && t[1] < r4[3] + 2) co += 14; });
      if (co < bc) { bc = co; best = [x, y, r4, j]; }
    }
    if (!best) return; n++; put.push(best[2]); var weak = p.a < 0.3 * V.ref;
    if (Math.abs(best[0] - tip[i][0]) > w / 2 || Math.abs(best[3]) > 0) { c.strokeStyle = weak ? th.weak : th.peak; c.globalAlpha = 0.6; c.lineWidth = 1; c.beginPath(); c.moveTo(tip[i][0], tip[i][1]); c.lineTo(Math.max(best[2][0] + 3, Math.min(best[2][2] - 3, tip[i][0])), best[3] >= 0 ? best[1] + 3 : best[1] - 10); c.stroke(); c.globalAlpha = 1; }
    txt(c, s, best[0], best[1], 'center', { s: 12, w: 700, c: weak ? th.weak : th.peak, halo: th.halo });
  });
  V.put = n;
}
/* スペクトログラムの列の入れもの。列 c の中心は c×hop 番目のデータ。NC 列分を順に上書きする */
var NCOL = 600, ROWS = 320;
function Sgram(fs, N, span) { this.fs = fs; this.N = N; this.span = span; this.hop = span * fs / NCOL; this.nb = Math.min(N / 2, Math.ceil(8000 * N / fs) + 2); this.db = new Float32Array(NCOL * this.nb).fill(-180); this.idx = new Float64Array(NCOL).fill(-1e9); this.lo = new Float32Array(NCOL); this.hi = new Float32Array(NCOL); this.tmp = new Float64Array(this.nb); this.cv = document.createElement('canvas'); this.cv.width = NCOL; this.cv.height = ROWS; this.key = ''; }
/* first〜last の列のうち、まだ計算していないものを計算する（1 回に max 列まで）。残りがあれば true */
Sgram.prototype.fill = function (get, total, first, last, max, force) {
  var done = 0, h = this.hop;
  for (var c = last; c >= first; c--) {
    var s = ((c % NCOL) + NCOL) % NCOL; if (this.idx[s] === c) continue;
    var ct = Math.round(c * h); if (!force && ct + this.N / 2 > total) continue;
    if (done++ >= max) return true;
    ampSpectrum(get, ct - this.N / 2, this.N, this.tmp, this.nb);
    for (var i = 0, o = s * this.nb; i < this.nb; i++) this.db[o + i] = dB(this.tmp[i]);
    var lo = 0, hi = 0; for (i = Math.round(ct - h / 2); i < ct + h / 2; i++) { var v = get(i); if (v < lo) lo = v; if (v > hi) hi = v; }
    this.lo[s] = lo; this.hi[s] = hi; this.idx[s] = c; if (this.key) this.paint(this.cv.getContext('2d'), s, s, this.fmax, this.depth, CMAP.screen);
  }
  return false;
};
Sgram.prototype.at = function (s, f0, f1) {          /* 列 s の、振動数 f0〜f1 の強さ〔dB〕 */
  var df = this.fs / this.N, a = f0 / df, b = f1 / df, o = s * this.nb;
  if (b - a >= 1.5) { var m = -200; for (var i = Math.ceil(a); i < b; i++) if (i < this.nb && this.db[o + i] > m) m = this.db[o + i]; return m; }
  var q = (a + b) / 2, k = Math.min(this.nb - 2, Math.floor(q)), r = q - k; return this.db[o + k] * (1 - r) + this.db[o + k + 1] * r;
};
Sgram.prototype.paint = function (g, s, x, fm, depth, map) {
  var im = this.im || (this.im = g.createImageData(1, ROWS)), d = im.data, top = -5 - 0.7 * depth, rg = 55;
  for (var r = 0; r < ROWS; r++) { var v = this.at(s, fm * (ROWS - 1 - r) / ROWS, fm * (ROWS - r) / ROWS), k = Math.max(0, Math.min(255, Math.round((v - top + rg) / rg * 255))) * 3, q = r * 4; d[q] = map[k]; d[q + 1] = map[k + 1]; d[q + 2] = map[k + 2]; d[q + 3] = 255; }
  g.putImageData(im, x, 0);
};
Sgram.prototype.image = function (fm, depth) { var k = fm + '/' + depth; if (this.key !== k) { this.key = k; this.fmax = fm; this.depth = depth; var g = this.cv.getContext('2d'); for (var s = 0; s < NCOL; s++) this.paint(g, s, s, fm, depth, CMAP.screen); } return this.cv; };
Sgram.prototype.draw = function (c, B, last, fm, depth, th) {
  var cv, g, s; c.imageSmoothingEnabled = true;
  if (th === TH.print) {
    cv = document.createElement('canvas'); cv.width = NCOL; cv.height = ROWS; g = cv.getContext('2d');
    for (var k = 0; k < NCOL; k++) { s = (((last - NCOL + 1 + k) % NCOL) + NCOL) % NCOL; this.paint(g, s, k, fm, depth, CMAP.print); }
    c.drawImage(cv, B.x, B.y, B.w, B.h); return;
  }
  cv = this.image(fm, depth); var st = (((last + 1) % NCOL) + NCOL) % NCOL, w1 = NCOL - st, u = B.w / NCOL;
  c.drawImage(cv, st, 0, w1, ROWS, B.x, B.y, w1 * u, B.h); if (st) c.drawImage(cv, 0, 0, st, ROWS, B.x + w1 * u, B.y, st * u, B.h);
};
function fticks(fm) { var st = fm === 1000 ? 200 : fm === 4000 ? 1000 : 2000, o = []; for (var f = 0; f <= fm; f += st) o.push([f / fm, String(f)]); return o; }
function box2(x, y, w, h) {
  var small = w < 620, rw = small ? Math.max(56, w * 0.17) : Math.min(230, w * 0.2), gap = small ? 14 : 58, L = 46, wh = Math.max(40, Math.min(76, h * 0.15)), gw = w - L - gap - rw - 8;
  return { small: small, W: { x: x + L, y: y + 26, w: gw, h: wh }, G: { x: x + L, y: y + 26 + wh + 30, w: gw, h: h - wh - 96 }, R: { x: x + L + gw + gap, y: y + 26 + wh + 30, w: rw, h: h - wh - 96 } };
}
/* ② の図。S＝設定、G＝列の入れもの、last＝右はしの列 */
function drawGram(c, x, y, w, h, th, S, G, last, playT) {
  var L = box2(x, y, w, h), W = L.W, B = L.G, R = L.R, i, s, tt = [], k; for (i = 0; i <= 5; i++) tt.push([i / 5, num(S.span * i / 5)]);
  frame(c, W, th, tt.map(function (t) { return [t[0], '']; }), [[0.5, '0']], '', '波形（y-t グラフ）', { ynx: x });
  clipBox(c, W); var mx = 0.02; for (i = 0; i < NCOL; i++) mx = Math.max(mx, G.hi[i], -G.lo[i]);
  c.fillStyle = th.wave; for (k = 0; k < NCOL; k++) { s = (((last - NCOL + 1 + k) % NCOL) + NCOL) % NCOL; if (G.idx[s] !== last - NCOL + 1 + k) continue; var y1 = W.y + W.h / 2 - G.hi[s] / mx * W.h * 0.46, y2 = W.y + W.h / 2 - G.lo[s] / mx * W.h * 0.46; c.fillRect(W.x + k * W.w / NCOL, y1, Math.max(1, W.w / NCOL), Math.max(1, y2 - y1)); }
  c.restore();
  frame(c, B, th, tt, fticks(S.fmax), '時刻 t〔s〕', '振動数 f〔Hz〕', { ynx: x }); G.draw(c, B, last, S.fmax, S.depth, th);
  c.strokeStyle = th.grid; c.lineWidth = 1; for (i = 1; i < 5; i++) { c.beginPath(); c.moveTo(B.x + B.w * i / 5, B.y); c.lineTo(B.x + B.w * i / 5, B.y + B.h); c.stroke(); } fticks(S.fmax).forEach(function (t) { if (t[0] > 0 && t[0] < 1) { var yy = B.y + B.h * (1 - t[0]); c.beginPath(); c.moveTo(B.x, yy); c.lineTo(B.x + B.w, yy); c.stroke(); } });
  if (th.edge !== th.bg) { c.strokeStyle = th.edge; c.strokeRect(B.x + 0.5, B.y + 0.5, B.w - 1, B.h - 1); }
  /* 右：線の時刻のスペクトル（縦の軸は左の図と同じ） */
  var t = playT !== null && playT !== undefined ? playT : S.t;
  frame(c, R, th, [[0, '0'], [1, '1']], L.small ? fticks(S.fmax).map(function (q) { return [q[0], '']; }) : fticks(S.fmax), L.small ? '強さ' : '強さ（相対値）', L.small ? 'スペクトル' : 'オレンジの線の時刻のスペクトル', { ynx: L.small ? R.x - 6 : R.x - 40 });
  clipBox(c, R);
  if (t !== null) { k = Math.max(0, Math.min(NCOL - 1, Math.round(t / S.span * NCOL - 0.5))); s = (((last - NCOL + 1 + k) % NCOL) + NCOL) % NCOL;
    if (G.idx[s] === last - NCOL + 1 + k) { var df = G.fs / G.N, n = Math.min(G.nb, Math.ceil(S.fmax / df) + 1), o = s * G.nb, m = 5e-4; for (i = Math.ceil(30 / df); i < n; i++) m = Math.max(m, Math.pow(10, G.db[o + i] / 20)); c.beginPath(); for (i = 0; i < n; i++) { var X = R.x + Math.pow(10, G.db[o + i] / 20) / m * R.w * 0.97, Yy = R.y + R.h * (1 - i * df / S.fmax); if (i) c.lineTo(X, Yy); else c.moveTo(X, Yy); } c.strokeStyle = th.wave; c.lineWidth = 1.6; c.stroke(); } }
  c.restore();
  /* 線と倍音の目盛り */
  if (S.t !== null) {
    var lx = B.x + S.t / S.span * B.w; c.strokeStyle = th.cur; c.lineWidth = 1.8; c.beginPath(); c.moveTo(lx, W.y); c.lineTo(lx, W.y + W.h); c.moveTo(lx, B.y); c.lineTo(lx, B.y + B.h); c.stroke();
    var nmax = S.har ? Math.floor(S.fmax / S.f) : 1, px = S.f / S.fmax * B.h, ev = Math.max(1, Math.ceil(14 / px)), side = lx > B.x + B.w - 46 ? -1 : 1;
    if (px >= 2 || nmax === 1) for (i = 1; i <= nmax; i++) { var fy = B.y + B.h * (1 - i * S.f / S.fmax), hw = i === 1 ? 13 : 9; c.strokeStyle = th.cur; c.lineWidth = i === 1 ? 2.6 : 1.8; c.beginPath(); c.moveTo(lx - hw, fy); c.lineTo(lx + hw, fy); c.moveTo(R.x, fy); c.lineTo(R.x + 8, fy); c.stroke(); if (i === 1 || i % ev === 0) txt(c, i === 1 ? 'f' : i + 'f', lx + side * 17, Math.max(B.y + 7, Math.min(B.y + B.h - 7, fy)), side > 0 ? 'left' : 'right', { b: 'middle', s: 12, w: 700, c: th.tag, halo: th.halo }); }
  }
  if (S.box) { var a = S.box, bx = B.x + Math.min(a.t0, a.t1) / S.span * B.w, by = B.y + B.h * (1 - Math.max(a.f0, a.f1) / S.fmax), bw = Math.abs(a.t1 - a.t0) / S.span * B.w, bh = Math.abs(a.f1 - a.f0) / S.fmax * B.h; c.fillStyle = th.boxf; c.fillRect(bx, by, bw, bh); c.strokeStyle = th.box; c.lineWidth = 1.6; c.strokeRect(bx, by, bw, bh); txt(c, 'Δt ＝ ' + Math.abs(a.t1 - a.t0).toFixed(2) + ' s　Δf ＝ ' + Math.round(Math.abs(a.f1 - a.f0)) + ' Hz', Math.max(B.x + 4, Math.min(B.x + B.w - 180, bx)), by > B.y + 20 ? by - 7 : by + 16, 'left', { s: 13, w: 700, c: th.peak, halo: th.halo }); }
  if (playT !== null && playT !== undefined) { var qx = B.x + playT / S.span * B.w; c.strokeStyle = th.play; c.lineWidth = 2; c.beginPath(); c.moveTo(qx, W.y); c.lineTo(qx, W.y + W.h); c.moveTo(qx, B.y); c.lineTo(qx, B.y + B.h); c.stroke(); }
  return L;
}
/* ③ の図。R＝{ G, segs }、msg＝まん中の大きな文字 */
function drawVowel(c, x, y, w, h, th, V, playT) {
  var top = Math.max(70, Math.min(120, h * 0.24)), B = { x: x + 46, y: y + top + 28, w: w - 62, h: h - top - 68 }, tt = [], i; for (i = 0; i <= 5; i++) tt.push([i / 5, String(i)]);
  frame(c, B, th, tt, fticks(4000), '時刻 t〔s〕', '振動数 f〔Hz〕', { ynx: x });
  if (V.G) { V.G.draw(c, B, NCOL - 1, 4000, 50, th); if (th.edge !== th.bg) { c.strokeStyle = th.edge; c.lineWidth = 1; c.strokeRect(B.x + 0.5, B.y + 0.5, B.w - 1, B.h - 1); } }
  if (V.segs) {
    /* 文字の大きさは、となりとの間隔で決める（重ならないように） */
    var gap = 90; V.segs.forEach(function (s, k) { var p = V.segs[k - 1]; if (p) gap = Math.min(gap, (s.t0 + s.t1 - p.t0 - p.t1) / 2 / 5 * B.w); });
    var fs = Math.max(13, Math.min(top * 0.72, gap * 0.95));
    V.segs.forEach(function (s) { var xa = B.x + s.t0 / 5 * B.w, xb = B.x + s.t1 / 5 * B.w, cx = (xa + xb) / 2; txt(c, s.ch, cx, y + top * 0.52, 'center', { s: fs, w: 800, b: 'middle', c: s.ch === '？' ? '#69717d' : th.text });
      c.strokeStyle = th.cur; c.lineWidth = 3; c.beginPath(); c.moveTo(xa + 1, B.y - 4); c.lineTo(xb - 1, B.y - 4); c.stroke(); c.lineWidth = 1.2; c.setLineDash([4, 4]); c.beginPath(); [xa, xb].forEach(function (q) { c.moveTo(q, B.y); c.lineTo(q, B.y + B.h); }); c.stroke(); c.setLineDash([]); });
  }
  if (V.recT !== null && V.recT !== undefined) { c.strokeStyle = th.cur; c.lineWidth = 2; var rx = B.x + V.recT / 5 * B.w; c.beginPath(); c.moveTo(rx, B.y); c.lineTo(rx, B.y + B.h); c.stroke(); }
  if (playT !== null && playT !== undefined) { c.strokeStyle = th.play; c.lineWidth = 2; var px = B.x + playT / 5 * B.w; c.beginPath(); c.moveTo(px, B.y); c.lineTo(px, B.y + B.h); c.stroke(); }
  if (V.big) txt(c, V.big, x + w / 2, y + top * 0.5, 'center', { s: Math.min(top * 0.8, w / (V.big.length * 1.1)), w: 800, b: 'middle', c: V.big === '録音中' ? '#c0392b' : '#9c4e06' });
}

/* ③ の 1 文字分：上に波形（20 ms）、まん中に文字、下にスペクトル（0〜4000 Hz、最大を 1 とする） */
function miniData(buf, fs, s) {
  var g = function (i) { return buf[i] || 0; }, c = (s.t0 + s.t1) / 2 * fs, T = findTrigger(g, Math.round(c + 0.02 * fs), fs, 0.02, null), N = pow2near(0.08 * fs), pad = 4, V = { sfs: fs, N: N, pad: pad, nb: Math.ceil(4000 * N * pad / fs) + 2, pos: T.pos, ch: s.ch, get: g, n: buf.length, t: (s.t0 + s.t1) / 2 }, m = 0.005;
  V.sp = ampSpectrum(g, Math.round(c) - N / 2, N, new Float64Array(V.nb), V.nb, pad); V.ref = specRef(V, 4000);
  for (var i = 0; i < 0.02 * fs; i++) m = Math.max(m, Math.abs(g(Math.round(T.pos) + i))); V.m = m * 1.1; return V;
}
function drawMini(c, x, y, w, h, th, V) {
  var gh = (h - 194) / 3, W = { x: x + 10, y: y + 24, w: w - 20, h: gh }, R = { x: x + 10, y: y + 24 + gh + 78, w: w - 20, h: gh };
  txt(c, V.t.toFixed(1) + ' s のころの波形', x + 10, y + 16, 'left', { s: 11, w: 600, c: th.text });
  frame(c, W, th, [[0.5, '']], [[0.5, '']], '', '', {}); clipBox(c, W); c.strokeStyle = th.zero; c.lineWidth = 1; c.beginPath(); c.moveTo(W.x, W.y + gh / 2); c.lineTo(W.x + W.w, W.y + gh / 2); c.stroke(); c.strokeStyle = th.wave; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath(); for (var i = 0, n = Math.ceil(0.02 * V.sfs); i <= n; i++) c.lineTo(W.x + (Math.floor(V.pos) + i - V.pos) / (0.02 * V.sfs) * W.w, W.y + gh / 2 * (1 - V.get(Math.floor(V.pos) + i) / V.m)); c.stroke(); c.restore();
  txt(c, '0', W.x, W.y + gh + 13, 'left', { s: 11, c: th.text }); txt(c, '20 ms', W.x + W.w, W.y + gh + 13, 'right', { s: 11, c: th.text });
  txt(c, '判定', x + w / 2 - 30, W.y + gh + 38, 'right', { s: 13, w: 600, b: 'middle', c: th.text }); txt(c, V.ch, x + w / 2, W.y + gh + 38, 'center', { s: 38, w: 800, b: 'middle', c: th.text });
  txt(c, 'スペクトル', x + 10, R.y - 6, 'left', { s: 11, w: 600, c: th.text });
  frame(c, R, th, [[0.25, ''], [0.5, ''], [0.75, '']], [], '', '', {}); clipBox(c, R); c.strokeStyle = th.wave; c.lineWidth = 1.5; specLine(c, R, V, { fmax: 4000, log: false }, V.ref); c.restore();
  txt(c, '0', R.x, R.y + gh + 13, 'left', { s: 11, c: th.text }); txt(c, '2000', R.x + R.w / 2, R.y + gh + 13, 'center', { s: 11, c: th.text }); txt(c, '4000 Hz', R.x + R.w, R.y + gh + 13, 'right', { s: 11, c: th.text });
  if (V.shape) { var E = { x: R.x, y: R.y + gh + 56, w: R.w, h: gh }; txt(c, '縦軸を対数にしたスペクトル', E.x, E.y - 22, 'left', { s: 11, w: 600, c: th.text }); c.lineWidth = 2.4; c.strokeStyle = th.wave; c.beginPath(); c.moveTo(E.x, E.y - 10); c.lineTo(E.x + 18, E.y - 10); c.stroke(); txt(c, '録音した声', E.x + 22, E.y - 6, 'left', { s: 11, c: th.text }); c.strokeStyle = th.cur; c.setLineDash([5, 3]); c.beginPath(); c.moveTo(E.x + 80, E.y - 10); c.lineTo(E.x + 96, E.y - 10); c.stroke(); c.setLineDash([]); txt(c, '「' + VOWELS[V.shape.v] + '」の見本', E.x + 96, E.y - 6, 'left', { s: 11, c: th.text }); drawShape(c, E, th, V.shape.tm, V.shape.c, V); }
}
/* 縦軸を対数にして、細かい山をならしたスペクトル：見本＝オレンジ、声＝青。横軸はスペクトルと同じ 0〜4000 Hz、縦は 72 dB 分（目盛り線は 20 dB ごと） */
function drawShape(c, E, th, tm, voice, V) {
  var fine = function () {      /* そのままのスペクトル。上下の位置は、ならした曲線に平均をそろえる */
    var df = V.sfs / V.N / V.pad, r = Math.round(70 / df), s = 0, n = 0, i; for (var f = 200; f < 3900; f += 50) { var k = Math.round(f / df), m = 0; for (i = Math.max(1, k - r); i <= k + r; i++) m = Math.max(m, V.sp[i]); s += dB(m) - envAt(voice, f); n++; } s /= n;
    c.strokeStyle = th.wave; c.globalAlpha = 0.6; c.lineWidth = 1; c.beginPath(); for (i = Math.ceil(60 / df); i * df <= 4000; i++) c.lineTo(E.x + i * df / 4000 * E.w, E.y + E.h * (0.5 - (dB(V.sp[i]) - s) / 72)); c.stroke(); c.globalAlpha = 1; };
  var L = function (q) { c.beginPath(); for (var f = 120; f <= 4000; f += 20) c.lineTo(E.x + f / 4000 * E.w, E.y + E.h * (0.5 - envAt(q, f) / 72)); c.stroke(); };
  frame(c, E, th, [[0.25, ''], [0.5, ''], [0.75, '']], [[0.5 - 20 / 72, ''], [0.5, ''], [0.5 + 20 / 72, '']], '', '', {}); clipBox(c, E); c.lineJoin = 'round'; if (voice && V) fine(); if (voice) { c.strokeStyle = th.wave; c.lineWidth = 2; L(voice); c.setLineDash([5, 3]); } c.strokeStyle = th.cur; c.lineWidth = 2.2; L(tm); c.restore();
  txt(c, '0', E.x, E.y + E.h + 13, 'left', { s: 11, c: th.text }); txt(c, '2000', E.x + E.w / 2, E.y + E.h + 13, 'center', { s: 11, c: th.text }); txt(c, '4000 Hz', E.x + E.w, E.y + E.h + 13, 'right', { s: 11, c: th.text });
}
function drawTm(c, x, y, w, h, th, ch, tm) { txt(c, ch, x + 10, y + 24, 'left', { s: 22, w: 800, c: th.text }); drawShape(c, { x: x + 10, y: y + 32, w: w - 20, h: h - 52 }, th, tm, null); }
