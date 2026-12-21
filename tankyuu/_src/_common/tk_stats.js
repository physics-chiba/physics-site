/* =========================================================================
   探究ページ共通：統計の計算（2026-12-20）
   ・平均値・中央値・最頻値・四分位数（数学Ⅰの決め方）・分散と標準偏差（n で割る：数学Ⅰ）
   ・相関係数・回帰直線
   ・Welch の t 検定（p 値は正則化不完全ベータ関数で計算。自由度が整数でなくても正しい）
   ========================================================================= */
var TK = window.TK || (window.TK = {});
(function (TK) {
  'use strict';
  function nums(a) { return a.filter(function (v) { return typeof v === 'number' && isFinite(v); }); }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function mean(a) { return a.length ? sum(a) / a.length : NaN; }
  function sorted(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function medianSorted(s) {
    var n = s.length; if (!n) return NaN;
    return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
  }
  function median(a) { return medianSorted(sorted(a)); }
  /* 四分位数（数学Ⅰ）：データを小さい順に並べ、半分に分けて（個数が奇数なら中央値を除いて）それぞれの中央値 */
  function quartiles(a) {
    var s = sorted(a), n = s.length;
    if (!n) return null;
    var lower = s.slice(0, Math.floor(n / 2)), upper = s.slice(Math.ceil(n / 2));
    if (n === 1) { lower = s; upper = s; }
    return { min: s[0], q1: medianSorted(lower), q2: medianSorted(s), q3: medianSorted(upper), max: s[n - 1] };
  }
  function modes(a) {                 /* 最頻値（いちばん多く出る値。全部 1 回ずつなら空） */
    var m = {}, best = 0, out = [];
    a.forEach(function (v) { var k = String(v); m[k] = (m[k] || 0) + 1; if (m[k] > best) best = m[k]; });
    if (best <= 1) return [];
    Object.keys(m).forEach(function (k) { if (m[k] === best) out.push(Number(k)); });
    return out.sort(function (x, y) { return x - y; });
  }
  function variance(a) {              /* 分散（n で割る：数学Ⅰ） */
    var n = a.length; if (!n) return NaN;
    var m = mean(a), s = 0; a.forEach(function (v) { s += (v - m) * (v - m); }); return s / n;
  }
  function sd(a) { return Math.sqrt(variance(a)); }
  function uvar(a) {                  /* 不偏分散（n−1 で割る。t 検定の中で使う） */
    var n = a.length; if (n < 2) return NaN;
    var m = mean(a), s = 0; a.forEach(function (v) { s += (v - m) * (v - m); }); return s / (n - 1);
  }
  function describe(a) {
    a = nums(a); var q = quartiles(a);
    return { n: a.length, mean: mean(a), median: q ? q.q2 : NaN, sd: sd(a), min: q ? q.min : NaN, max: q ? q.max : NaN,
             q1: q ? q.q1 : NaN, q3: q ? q.q3 : NaN, modes: modes(a) };
  }
  function pairs(xs, ys) {            /* 両方に数がある組だけ */
    var out = []; for (var i = 0; i < Math.min(xs.length, ys.length); i++) {
      var x = xs[i], y = ys[i]; if (typeof x === 'number' && isFinite(x) && typeof y === 'number' && isFinite(y)) out.push([x, y]); }
    return out;
  }
  function corr(p) {
    var n = p.length; if (n < 2) return NaN;
    var mx = 0, my = 0; p.forEach(function (q) { mx += q[0]; my += q[1]; }); mx /= n; my /= n;
    var sxx = 0, syy = 0, sxy = 0;
    p.forEach(function (q) { var a = q[0] - mx, b = q[1] - my; sxx += a * a; syy += b * b; sxy += a * b; });
    return (sxx > 0 && syy > 0) ? sxy / Math.sqrt(sxx * syy) : NaN;
  }
  function regression(p) {            /* y = a x + b（最小二乗法） */
    var n = p.length; if (n < 2) return null;
    var mx = 0, my = 0; p.forEach(function (q) { mx += q[0]; my += q[1]; }); mx /= n; my /= n;
    var sxx = 0, sxy = 0; p.forEach(function (q) { sxx += (q[0] - mx) * (q[0] - mx); sxy += (q[0] - mx) * (q[1] - my); });
    if (!(sxx > 0)) return null;
    var a = sxy / sxx; return { a: a, b: my - a * mx };
  }
  /* --- 正則化不完全ベータ関数 I_x(a,b)（連分数。Numerical Recipes の betacf と同じ考え方） --- */
  function lgamma(z) {
    var g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
    z -= 1; var x = c[0]; for (var i = 1; i < g + 2; i++) x += c[i] / (z + i);
    var t = z + g + 0.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  function betacf(a, b, x) {
    var MAXIT = 300, EPS = 3e-16, FPMIN = 1e-300;
    var qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN; d = 1 / d; var h = d;
    for (var m = 1; m <= MAXIT; m++) {
      var m2 = 2 * m, aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d;
      var del = d * c; h *= del; if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }
  function betai(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return (x < (a + 1) / (a + b + 2)) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function tTwoSidedP(t, df) {        /* 両側 p 値 = I_{df/(df+t²)}(df/2, 1/2) */
    if (!isFinite(t) || !(df > 0)) return NaN;
    return Math.min(1, Math.max(0, betai(df / 2, 0.5, df / (df + t * t))));
  }
  function tpdf(x, df) {               /* t 分布の確率密度（図にかくため。2026-12-21） */
    return Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2) - 0.5 * Math.log(df * Math.PI) - (df + 1) / 2 * Math.log(1 + x * x / df));
  }
  function welch(a, b) {
    a = nums(a); b = nums(b); var n1 = a.length, n2 = b.length;
    if (n1 < 2 || n2 < 2) return null;
    var m1 = mean(a), m2 = mean(b), v1 = uvar(a) / n1, v2 = uvar(b) / n2;
    if (!(v1 + v2 > 0)) return null;
    var t = (m1 - m2) / Math.sqrt(v1 + v2);
    var df = (v1 + v2) * (v1 + v2) / (v1 * v1 / (n1 - 1) + v2 * v2 / (n2 - 1));
    return { t: t, df: df, p: tTwoSidedP(t, df), diff: m1 - m2, m1: m1, m2: m2, n1: n1, n2: n2 };
  }
  /* --- 目もり：きりのよい数（1・2・5 × 10^k）で、ほぼ count 本 --- */
  function niceStep(span, count) {
    if (!(span > 0)) return 1;
    var raw = span / Math.max(1, count), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function niceRange(lo, hi, count) {
    if (!isFinite(lo) || !isFinite(hi)) { lo = 0; hi = 1; }
    if (lo === hi) { lo -= 1; hi += 1; }
    var st = niceStep(hi - lo, count || 5), a = Math.floor(lo / st + 1e-9) * st, b = Math.ceil(hi / st - 1e-9) * st;
    var ticks = []; for (var v = a; v <= b + st * 1e-6; v += st) ticks.push(Math.round(v / st) * st);
    return { lo: a, hi: b, step: st, ticks: ticks };
  }
  function fmt(v, d) {                /* 小数 d けた。-0 を出さない */
    if (!isFinite(v)) return '—';
    var s = v.toFixed(d == null ? 2 : d); if (/^-0(\.0+)?$/.test(s)) s = s.slice(1); return s;
  }
  function fmtTick(v, step) {
    var d = step >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(step) - 1e-9));
    if (Math.abs(step * Math.pow(10, d) - Math.round(step * Math.pow(10, d))) > 1e-6) d++;
    return fmt(v, d);
  }
  TK.stat = { nums: nums, mean: mean, median: median, quartiles: quartiles, modes: modes, variance: variance, sd: sd, uvar: uvar,
    describe: describe, pairs: pairs, corr: corr, regression: regression, welch: welch, tTwoSidedP: tTwoSidedP, betai: betai, tpdf: tpdf };
  TK.nice = { step: niceStep, range: niceRange, fmt: fmt, tick: fmtTick };
  TK.corrWord = function (r) {        /* 相関の強さのめやす */
    if (!isFinite(r)) return '計算できません';
    var a = Math.abs(r), s = r > 0 ? '正の' : '負の';
    if (a < 0.2) return 'ほとんど相関がない';
    if (a < 0.4) return '弱い' + s + '相関';
    if (a < 0.7) return '中程度の' + s + '相関';
    return '強い' + s + '相関';
  };
})(TK);
