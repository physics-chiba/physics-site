/* ===== 30_dsp.js … 計算だけ（画面にはさわらない） ===== */
'use strict';
/* 実数の FFT（2 のべき乗）。plan を作って使い回す */
var FFTS = {};
function fftPlan(N) {
  if (FFTS[N]) return FFTS[N];
  var p = { N: N, cos: new Float64Array(N / 2), sin: new Float64Array(N / 2), rev: new Uint32Array(N), re: new Float64Array(N), im: new Float64Array(N), win: new Float64Array(N) };
  var bits = Math.round(Math.log2(N)), i, j, r;
  for (i = 0; i < N / 2; i++) { p.cos[i] = Math.cos(2 * Math.PI * i / N); p.sin[i] = Math.sin(2 * Math.PI * i / N); }
  for (i = 0; i < N; i++) { r = 0; for (j = 0; j < bits; j++) if (i & (1 << j)) r |= 1 << (bits - 1 - j); p.rev[i] = r >>> 0; }
  for (i = 0; i < N; i++) p.win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);   /* Hann 窓 */
  return (FFTS[N] = p);
}
function fftRun(p) {
  var N = p.N, re = p.re, im = p.im, i, j, k, t;
  for (i = 0; i < N; i++) { j = p.rev[i]; if (j > i) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (var half = 1; half < N; half *= 2) {
    var step = N / (half * 2);
    for (i = 0; i < N; i += half * 2) for (j = i, k = 0; j < i + half; j++, k += step) {
      var c = p.cos[k], s = p.sin[k], b = j + half, tr = re[b] * c + im[b] * s, ti = im[b] * c - re[b] * s;
      re[b] = re[j] - tr; im[b] = im[j] - ti; re[j] += tr; im[j] += ti;
    }
  }
}
/* 振幅のスペクトル：get(i) の i＝start から N 個。正弦波の振幅 A が、そのまま A と出る大きさにする。out に nb 個入れる。
   pad＝2・4 のときは、後ろに 0 を足して 2 倍・4 倍の細かさで曲線をなぞる（使うデータの数は N のまま。山の高さが、刻みの間に落ちて低く出るのを防ぐ） */
function ampSpectrum(get, start, N, out, nb, pad) {
  var p = fftPlan(N * (pad || 1)), win = fftPlan(N).win, i;
  for (i = 0; i < p.N; i++) { p.re[i] = i < N ? get(start + i) * win[i] : 0; p.im[i] = 0; }
  fftRun(p);
  for (i = 0; i < nb; i++) out[i] = Math.sqrt(p.re[i] * p.re[i] + p.im[i] * p.im[i]) * 4 / N;
  return out;
}
function pow2near(x) { return Math.pow(2, Math.max(8, Math.round(Math.log2(x)))); }
function dB(a) { return 20 * Math.log10(Math.max(a, 1e-9)); }

/* 描き始めの位置：0 を下から上に横切る所をさがす。
   候補がいくつもあるときは、前の画面の波形といちばん似た所（なければ、すぐ後の山がいちばん高い所）を選ぶ。小数の位置で返す */
function findTrigger(get, total, fs, span, prev) {
  var len = Math.ceil(span * fs), sr = Math.ceil(0.04 * fs), s0 = total - len - sr - 2, end = total - len - 1;
  var cs = [], i, j, mx = 0, lim = Math.ceil(0.02 * fs);
  for (i = s0; i < end; i++) {
    if (!(get(i) < 0 && get(i + 1) >= 0)) continue;
    var pk = 0; for (j = i + 1; j < i + lim && j < total; j++) { var v = get(j); if (v < 0) break; if (v > pk) pk = v; }
    cs.push([i, pk]); if (pk > mx) mx = pk;
  }
  if (!cs.length || mx <= 0) return { pos: total - len - 1, ok: false };
  cs = cs.filter(function (c) { return c[1] >= mx * 0.6; });
  var best = null;
  if (prev && prev.length) {
    var bs = 0.8;
    cs.forEach(function (c) {
      var ab = 0, aa = 0, bb = 0; for (var q = 0; q < prev.length; q++) { var a = get(c[0] + 1 + q), b = prev[q]; ab += a * b; aa += a * a; bb += b * b; }
      var r = aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0; if (r > bs + 1e-3) { bs = r; best = c; }
    });
  }
  if (!best) cs.forEach(function (c) { if (!best || c[1] > best[1] * 1.02) best = c; });
  var y0 = get(best[0]), y1 = get(best[0] + 1);
  return { pos: best[0] + (y1 > y0 ? -y0 / (y1 - y0) : 0), ok: true };
}
/* クリックした所の近くの山：lo〜hi 番目の中で、いちばん高い山の番号（なければ null） */
function peakNear(sp, lo, hi) {
  var b = -1; lo = Math.max(1, lo); hi = Math.min(sp.length - 2, hi);
  for (var i = lo; i <= hi; i++) if (sp[i] >= sp[i - 1] && sp[i] >= sp[i + 1] && (b < 0 || sp[i] > sp[b])) b = i;
  return b < 0 ? null : b;
}
