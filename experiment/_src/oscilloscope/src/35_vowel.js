/* ===== 35_vowel.js … 母音の判定（計算だけ） =====
   0.01 秒ごとに、約 0.03 秒分のスペクトルのなだらかな形（包絡）を数値 12 個にし、見本といちばん近い母音にする。
   大きさ（0 番目の数値）は使わない。帯の幅を広くとるので、声の高さ（倍音の間隔）の影響を受けにくい。 */
var VOWELS = ['あ', 'い', 'う', 'え', 'お'];
var VQ = { NF: 22, NC: 12, F0: 120, F1: 5000, HOP: 0.01, WIN: 0.032, MINHZ: 210 };
function mel(f) { return 2595 * Math.log10(1 + f / 700); }
function imel(m) { return 700 * (Math.pow(10, m / 2595) - 1); }
var VBANK = {};
function vbank(fs) {
  if (VBANK[fs]) return VBANK[fs];
  var N = Math.pow(2, Math.ceil(Math.log2(VQ.WIN * fs))), f1 = Math.min(VQ.F1, fs * 0.45), a = mel(VQ.F0), b = mel(f1), fl = [], k, i;
  for (k = 0; k < VQ.NF; k++) {
    var fc = imel(a + (b - a) * (k + 1) / (VQ.NF + 1)), lo = Math.min(imel(a + (b - a) * k / (VQ.NF + 1)), fc - VQ.MINHZ), hi = Math.max(imel(a + (b - a) * (k + 2) / (VQ.NF + 1)), fc + VQ.MINHZ), w = [], sum = 0;
    var i0 = Math.max(1, Math.ceil(lo * N / fs)), i1 = Math.floor(hi * N / fs);
    for (i = i0; i <= i1; i++) { var f = i * fs / N, g = f < fc ? (f - lo) / (fc - lo) : (hi - f) / (hi - fc); g = Math.max(0, g); w.push(g); sum += g; }
    fl.push({ i0: i0, w: w.map(function (x) { return x / sum; }) });
  }
  return (VBANK[fs] = { N: N, L: Math.round(VQ.WIN * fs), fl: fl, amp: new Float64Array(N / 2) });
}
/* get(i) の中心 c のまわりの特徴（12 個） */
function vfeature(get, c, fs) {
  var B = vbank(fs), p = fftPlan(B.N), i, k, n, s = Math.round(c - B.L / 2);
  for (i = 0; i < B.N; i++) { p.re[i] = i < B.L ? get(s + i) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / B.L)) : 0; p.im[i] = 0; }
  fftRun(p);
  var e = [], mx = 0;
  B.fl.forEach(function (F) {
    var sum = 0; for (var q = 0; q < F.w.length; q++) { var b = F.i0 + q, f = b * fs / B.N, pw = p.re[b] * p.re[b] + p.im[b] * p.im[b]; sum += F.w[q] * pw * (1 + f * f / 250000); }   /* 高い所を持ち上げる */
    e.push(sum); if (sum > mx) mx = sum;
  });
  if (mx <= 0) return null;
  /* 音叉や口笛のように成分が 1 つだけの音は、声ではない（いちばん強い成分のまわり以外が、全体の 0.6 % より少ない） */
  var P = 0, pk = 0, pi = 0, near = 0, hz = fs / B.N; for (i = 2; i * hz < 5000; i++) { var q2 = (p.re[i] * p.re[i] + p.im[i] * p.im[i]) * (1 + i * hz * i * hz / 250000); P += q2; if (q2 > pk) { pk = q2; pi = i; } }
  for (i = Math.max(2, pi - Math.ceil(90 / hz)); i <= pi + Math.ceil(90 / hz); i++) near += (p.re[i] * p.re[i] + p.im[i] * p.im[i]) * (1 + i * hz * i * hz / 250000);
  e = e.map(function (x) { return Math.log(Math.max(x, mx * 1e-5)); });
  var out = [];
  for (n = 1; n <= VQ.NC; n++) { var v = 0; for (k = 0; k < VQ.NF; k++) v += e[k] * Math.cos(Math.PI * n * (k + 0.5) / VQ.NF); out.push(v * 2 / VQ.NF); }
  out.pure = 1 - near / P < 0.006;
  return out;
}
/* 声かどうか：くり返しの強さ（自己相関。70〜500 Hz）。1 に近いほど、はっきりくり返している */
function voicing(get, c, fs) {
  var dec = Math.max(1, Math.floor(fs / 8000)), f = fs / dec, L = Math.round(0.03 * f), kmin = Math.floor(f / 500), kmax = Math.ceil(f / 70), s = Math.round(c - (L + kmax) / 2 * dec), x = [], i, k;
  for (i = 0; i < L + kmax; i++) { var v = 0; for (k = 0; k < dec; k++) v += get(s + i * dec + k); x.push(v / dec); }
  /* 高い成分をへらす（ずらす間隔がとびとびなので、残すと高い声で一致が悪くなる） */
  for (var ps = 0; ps < 2; ps++) for (i = x.length - 1; i >= 3; i--) x[i] = (x[i] + x[i - 1] + x[i - 2] + x[i - 3]) / 4;
  var best = 0;
  for (k = kmin; k <= kmax; k++) { var ab = 0, aa = 0, bb = 0; for (i = 0; i < L; i++) { ab += x[i] * x[i + k]; aa += x[i] * x[i]; bb += x[i + k] * x[i + k]; } var r = ab / Math.sqrt(aa * bb + 1e-20); if (r > best) best = r; }
  return best;
}
function rmsAt(get, c, L) { var s = Math.round(c - L / 2), a = 0; for (var i = 0; i < L; i++) { var v = get(s + i); a += v * v; } return Math.sqrt(a / L); }
/* 一般的な声の見本：共鳴の振動数（男声・女声の代表的な値）から、計算で作る。声道の長さのちがいを 5 段階とる */
var FORM = {   /* [男声, 女声] の F1・F2・F3〔Hz〕 */
  'あ': [[730, 1180, 2550], [900, 1450, 2950]], 'い': [[290, 2250, 3050], [340, 2800, 3500]], 'う': [[330, 1250, 2300], [390, 1500, 2800]],
  'え': [[480, 1880, 2550], [580, 2300, 3000]], 'お': [[470, 800, 2550], [560, 950, 2950]]
};
var GEN = null;
function generalTemplates() {
  if (GEN) return GEN; GEN = [];
  var fs = 16000, bw = [80, 100, 140, 220];
  [[-0.25, 105], [0.1, 130], [0.5, 180], [0.9, 230], [1.2, 280]].forEach(function (g) {
    VOWELS.forEach(function (v, vi) {
      var A = FORM[v][0], B = FORM[v][1], F = [0, 1, 2].map(function (i) { return A[i] + (B[i] - A[i]) * g[0]; }); F.push(3600 + 500 * g[0]);
      var hs = []; for (var h = 1; h * g[1] < 6500; h++) { var f = h * g[1], a = 1 / h;   /* 声帯の音の傾き（口から出るときの分をふくむ） */
        F.forEach(function (fc, i) { var x = fc * fc - f * f, y = bw[i] * f; a *= fc * fc / Math.sqrt(x * x + y * y); }); hs.push([2 * Math.PI * f / fs, a, h * h * 0.7]); }
      var x = new Float64Array(1200); for (var i = 0; i < 1200; i++) { var s = 0; for (var q = 0; q < hs.length; q++) s += hs[q][1] * Math.cos(hs[q][0] * i + hs[q][2]); x[i] = s; }
      var c = vfeature(function (k) { return x[k] || 0; }, 600, fs); c[0] += VQ.OFF1; c[1] += VQ.OFF2; GEN.push({ v: vi, c: c });
    });
  });
  return GEN;
}
/* 1 番目・2 番目の数値はマイクの性質で変わりやすいので、一般的な値とくらべるときは軽く見る（w） */
function vdist(a, b, w) { var s = 0; for (var i = 0; i < a.length; i++) { var d = (a[i] - b[i]) * (w ? w[i] : 1); s += d * d; } return Math.sqrt(s); }
/* 録音全体を見て { segs:[{t0,t1,ch}], voiced } を返す。user＝登録した声（5 つそろったときだけ使う） */
function judgeVowels(get, n, fs, user) {
  var tm = user || generalTemplates(), rej = user ? VQ.REJU : VQ.REJG, M = Math.floor(n / fs / VQ.HOP), L = Math.round(0.025 * fs), i, j, rm = [], mx = 0;
  for (i = 0; i < M; i++) { rm.push(rmsAt(get, (i + 0.5) * VQ.HOP * fs, L)); if (rm[i] > mx) mx = rm[i]; }
  var srt = rm.slice().sort(function (a, b) { return a - b; }), noise = srt[Math.floor(M * 0.1)] || 0, th = Math.max(0.0012, mx * 0.07, Math.min(noise * 2.5, mx * 0.3)), lab = [], dbg = [];
  for (i = 0; i < M; i++) {
    var c = (i + 0.5) * VQ.HOP * fs;
    if (rm[i] < th || voicing(get, c, fs) < 0.55) { lab.push(-1); continue; }          /* −1：声がない */
    var ft = vfeature(get, c, fs), d = [9e9, 9e9, 9e9, 9e9, 9e9]; if (!ft) { lab.push(-1); continue; }
    tm.forEach(function (T) { var q = vdist(ft, T.c, user ? null : VQ.WG); if (q < d[T.v]) d[T.v] = q; });
    var b = 0; for (j = 1; j < 5; j++) if (d[j] < d[b]) b = j;
    dbg.push(d[b]); lab.push(d[b] > rej || ft.pure ? 5 : b);                                        /* 5：どれにも近くない */
  }
  /* 前後 0.03 秒の多数決で、1 コマだけのまちがいを消す */
  var sm = lab.map(function (v, i) { if (v < 0) return -1; var ct = [0, 0, 0, 0, 0, 0]; for (var k = -3; k <= 3; k++) { var u = lab[i + k]; if (u >= 0) ct[u]++; } var b = v; for (var q = 0; q < 6; q++) if (ct[q] > ct[b]) b = q; return b; });
  var runs = [], cur = null;
  sm.forEach(function (v, i) { if (cur && cur.v === v) cur.b = i + 1; else { cur = { v: v, a: i, b: i + 1 }; runs.push(cur); } });
  runs = runs.filter(function (r) { return r.v >= 0 && (r.b - r.a) * VQ.HOP >= (r.v === 5 ? 0.149 : 0.0499); });
  var out = [];
  runs.forEach(function (r) { var p = out[out.length - 1]; if (p && p.v === r.v && (r.a - p.b) * VQ.HOP < 0.08) p.b = r.b; else out.push({ v: r.v, a: r.a, b: r.b }); });
  out = out.filter(function (r) { return (r.b - r.a) * VQ.HOP >= 0.0999; });             /* 0.1 秒より短い区間は出さない */
  var res = []; out.forEach(function (r) { var p = res[res.length - 1]; if (p && p.v === r.v && (r.a - p.b) * VQ.HOP < 0.08) p.b = r.b; else res.push(r); });
  return { segs: res.map(function (r) { return { t0: r.a * VQ.HOP, t1: r.b * VQ.HOP, ch: r.v === 5 ? '？' : VOWELS[r.v] }; }), voiced: lab.filter(function (v) { return v >= 0; }).length * VQ.HOP, dist: dbg };
}
/* 特徴 12 個から、なだらかな形にもどす。f〔Hz〕での強さ〔dB〕（判定では高い所を持ち上げてあるので、もとにもどす。+6 は図のまん中に置くため） */
function envAt(c, f) { var a = mel(VQ.F0), b = mel(VQ.F1), k = (mel(f) - a) / (b - a) * (VQ.NF + 1) - 0.5, s = 0; for (var n = 1; n <= VQ.NC; n++) s += c[n - 1] * Math.cos(Math.PI * n * Math.max(0, Math.min(VQ.NF, k)) / VQ.NF); return (s - Math.log(1 + f * f / 250000)) * 10 / Math.LN10 + 6; }
/* 1 区間の特徴の平均と、いちばん近い見本（「？」は、5 つの中でいちばん近いもの） */
function segShape(get, s, fs, user) {
  var tm = user || generalTemplates(), d = (s.t1 - s.t0) * 0.2, sum = null, m = 0, best = null, bd = 9e9, v = VOWELS.indexOf(s.ch);
  for (var t = s.t0 + d; t <= s.t1 - d + 1e-9; t += VQ.HOP) { var f = vfeature(get, t * fs, fs); if (f) { m++; sum = sum ? sum.map(function (x, i) { return x + f[i]; }) : f.slice(); } }
  if (!m) return null; sum = sum.map(function (x) { return x / m; });
  tm.forEach(function (T) { if (v >= 0 && T.v !== v) return; var q = vdist(sum, T.c, user ? null : VQ.WG); if (q < bd) { bd = q; best = T; } });
  return { c: sum, tm: best.c, v: best.v };
}
/* 登録：録音から、声のある所のまん中 6 割の特徴の平均。声が 0.3 秒より短ければ null */
function vowelTemplate(get, n, fs) {
  var M = Math.floor(n / fs / VQ.HOP), L = Math.round(0.025 * fs), rm = [], mx = 0, i, id = [];
  for (i = 0; i < M; i++) { rm.push(rmsAt(get, (i + 0.5) * VQ.HOP * fs, L)); mx = Math.max(mx, rm[i]); }
  if (mx < 0.0015) return null;
  for (i = 0; i < M; i++) if (rm[i] > mx * 0.2 && voicing(get, (i + 0.5) * VQ.HOP * fs, fs) > 0.6) id.push(i);
  if (id.length * VQ.HOP < 0.3) return null;
  id = id.slice(Math.floor(id.length * 0.2), Math.ceil(id.length * 0.8));
  var s = null; id.forEach(function (i) { var f = vfeature(get, (i + 0.5) * VQ.HOP * fs, fs); s = s ? s.map(function (x, k) { return x + f[k]; }) : f; });
  return s.map(function (x) { return +(x / id.length).toFixed(4); });
}
VQ.OFF1 = -2.5; VQ.OFF2 = 1.2;                    /* 計算の見本と声とのちがいの補正（合成音声の平均から決めた） */
VQ.WG = [0.6, 0.8, 1, 1, 0.8, 0.8, 0.6, 0.6, 0.5, 0.5, 0.4, 0.4];
VQ.REJG = 3.2; VQ.REJU = 3.0;
