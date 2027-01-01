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
function vfeature(get, c, fs, ns) {
  var B = vbank(fs), p = fftPlan(B.N), i, k, n, s = Math.round(c - B.L / 2);
  for (i = 0; i < B.N; i++) { p.re[i] = i < B.L ? get(s + i) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / B.L)) : 0; p.im[i] = 0; }
  fftRun(p);
  var e = [], mx = 0;
  B.fl.forEach(function (F) {
    var sum = 0; for (var q = 0; q < F.w.length; q++) { var b = F.i0 + q, f = b * fs / B.N, pw = p.re[b] * p.re[b] + p.im[b] * p.im[b]; sum += F.w[q] * pw * (1 + f * f / 250000); }   /* 高い所を持ち上げる */
    e.push(sum); if (sum > mx) mx = sum;
  });
  if (mx <= 0) return null; var raw = e;
  if (ns) e = e.map(function (x, q) { return Math.max(x - ns[q], x * 0.1); });      /* 声のない所の強さ（雑音）を引く */
  /* 音叉や口笛のように成分が 1 つだけの音は、声ではない（いちばん強い成分のまわり以外が、全体の 0.6 % より少ない） */
  var P = 0, pk = 0, pi = 0, near = 0, hz = fs / B.N; for (i = 2; i * hz < 5000; i++) { var q2 = (p.re[i] * p.re[i] + p.im[i] * p.im[i]) * (1 + i * hz * i * hz / 250000); P += q2; if (q2 > pk) { pk = q2; pi = i; } }
  for (i = Math.max(2, pi - Math.ceil(90 / hz)); i <= pi + Math.ceil(90 / hz); i++) near += (p.re[i] * p.re[i] + p.im[i] * p.im[i]) * (1 + i * hz * i * hz / 250000);
  e = e.map(function (x) { return Math.log(Math.max(x, mx * 1e-5)); });
  var out = [];
  for (n = 1; n <= VQ.NC; n++) { var v = 0; for (k = 0; k < VQ.NF; k++) v += e[k] * Math.cos(Math.PI * n * (k + 0.5) / VQ.NF); out.push(v * 2 / VQ.NF); }
  out.pure = 1 - near / P < 0.006; out.e = raw;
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
/* サンプル音の「あいうえお」に使う、共鳴の振動数（男声・女声の代表的な値） */
var FORM = {   /* [男声, 女声] の F1・F2・F3〔Hz〕 */
  'あ': [[730, 1180, 2550], [900, 1450, 2950]], 'い': [[290, 2250, 3050], [340, 2800, 3500]], 'う': [[330, 1250, 2300], [390, 1500, 2800]],
  'え': [[480, 1880, 2550], [580, 2300, 3000]], 'お': [[470, 800, 2550], [560, 950, 2950]]
};
/* 一般的な声の見本：声の高さ・体格・声の質・マイク・雑音を変えた 520 人分の声を計算で作り、その特徴の平均をとったもの（男声 5 つ、女声 5 つ）。
   作り方は _src/oscilloscope/vowel_model/ にある */
var GENM = [[1.7,-2.142,-1.53,-1.126,0.615,0.181,-0.253,0.045,0.338,-0.256,-0.082,-0.04],[-0.556,0.968,1.48,-0.826,0.572,-0.222,0.021,-0.326,0.055,-0.05,-0.237,0.184],[1.846,-0.316,0.283,0.315,0.033,-0.359,-0.597,-0.179,0.294,-0.193,-0.189,0.129],[0.976,-0.784,1.085,-0.58,-0.956,-0.54,-0.06,-0.177,-0.058,-0.158,0.186,-0.049],[2.909,0.051,-1.237,-1.699,-0.389,0.099,-0.139,-0.163,-0.095,-0.173,0.154,0.097],[0.538,-2.142,-1.651,-0.173,0.747,-0.252,-0.112,0.364,-0.234,-0.189,0.051,-0.054],[-1.341,2.074,0.409,-0.679,0.521,-0.522,-0.06,-0.124,0.031,-0.184,0.181,-0.121],[0.925,0.036,0.702,0.062,-0.463,-0.624,-0.074,0.101,-0.428,0.025,0.235,-0.229],[-0.49,0.63,0.854,-1.558,-0.442,-0.18,-0.559,-0.002,0.076,-0.045,0.015,-0.072],[2.725,0.435,-1.183,-1.095,-0.068,-0.138,-0.335,-0.238,-0.294,0.054,0.138,-0.091]];
/* 同じ母音でも人やマイクでばらつきやすい数値は軽く、ばらつきにくい数値は重く見て距離を出すための表（ばらつきの逆数にあたる） */
var VW = [[1.365,0.132,0.374,0.277,0.517,0.108,0.79,0.517,0.058,0.481,0.439,-0.091],[0,1.675,-0.056,0.323,-0.059,0.642,-0.139,0.296,0.201,0.005,0.061,0.272],[0,0,1.999,0.088,0.253,0.04,0.199,0.356,-0.047,0.506,-0.004,0.073],[0,0,0,2.359,-0.049,0.027,-0.075,0.167,0.296,0.001,0.198,-0.577],[0,0,0,0,2.747,-0.053,0.357,-0.117,0.364,0.088,-0.295,0.106],[0,0,0,0,0,3.01,-0.011,0.432,-0.351,0.103,-0.136,0.344],[0,0,0,0,0,0,3.46,0.052,0.341,-0.249,0.55,-0.33],[0,0,0,0,0,0,0,3.526,0.535,0.64,-0.586,0.213],[0,0,0,0,0,0,0,0,3.862,0.69,0.317,-0.279],[0,0,0,0,0,0,0,0,0,3.866,1.339,0.784],[0,0,0,0,0,0,0,0,0,0,4.215,1.087],[0,0,0,0,0,0,0,0,0,0,0,4.274]];
var GEN = null;
function generalTemplates() { return GEN || (GEN = GENM.map(function (c, i) { return { v: i % 5, g: i < 5 ? 0 : 1, c: c }; })); }
function vwhite(a) { return VW.map(function (r, i) { var s = 0; for (var j = i; j < r.length; j++) s += r[j] * a[j]; return s; }); }
function wdist(p, q) { var s = 0; for (var i = 0; i < p.length; i++) s += (p[i] - q[i]) * (p[i] - q[i]); return Math.sqrt(s); }
function vdist(a, b) { return wdist(vwhite(a), vwhite(b)); }
/* 録音全体を見て { segs:[{t0,t1,ch}], voiced } を返す。user＝登録した声（5 つそろったときだけ使う） */
function judgeVowels(get, n, fs, user) {
  var tm = (user || generalTemplates()).map(function (T) { return { v: T.v, g: T.g || 0, w: vwhite(T.c) }; }), M = Math.floor(n / fs / VQ.HOP), L = Math.round(0.025 * fs), i, j, rm = [], mx = 0;
  for (i = 0; i < M; i++) { rm.push(rmsAt(get, (i + 0.5) * VQ.HOP * fs, L)); if (rm[i] > mx) mx = rm[i]; }
  var srt = rm.slice().sort(function (a, b) { return a - b; }), noise = srt[Math.floor(M * 0.1)] || 0, th = Math.max(0.0012, mx * 0.03, Math.min(noise * 1.4, mx * 0.3)), lab = [], dbg = [], ft = [], ns = null, nq = 0;
  /* 雑音：声がいちばん小さい 1 割の所の強さの平均。声がずっと続いているときは引かない */
  if (noise < mx * 0.25) for (i = 0; i < M; i++) if (rm[i] <= noise && rm[i] > 0) { var z = vfeature(get, (i + 0.5) * VQ.HOP * fs, fs); if (z) { nq++; ns = ns ? ns.map(function (x, k) { return x + z.e[k]; }) : z.e.slice(); } }
  if (ns) ns = ns.map(function (x) { return x / nq; });
  for (i = 0; i < M; i++) { var c = (i + 0.5) * VQ.HOP * fs, f = rm[i] < th || voicing(get, c, fs) < 0.4 ? null : vfeature(get, c, fs, ns); ft.push(f ? { w: vwhite(f), pure: f.pure } : null); }
  /* 男声の見本と女声の見本のうち、録音全体で合う方だけを使う（1 回の録音は 1 人の声とみる） */
  var sum = [0, 0]; ft.forEach(function (f) { if (f && !f.pure) [0, 1].forEach(function (g) { var b = 9; tm.forEach(function (T) { if (T.g === g) b = Math.min(b, wdist(f.w, T.w)); }); sum[g] += b * b; }); }); var gr = user || sum[0] <= sum[1] ? 0 : 1;
  for (i = 0; i < M; i++) {
    if (!ft[i]) { lab.push(-1); continue; }                                            /* −1：声がない */
    var d = [9e9, 9e9, 9e9, 9e9, 9e9]; tm.forEach(function (T) { if (T.g === gr) d[T.v] = Math.min(d[T.v], wdist(ft[i].w, T.w)); });
    var b = 0; for (j = 1; j < 5; j++) if (d[j] < d[b]) b = j;
    var p3 = ft[i - 3], n3 = ft[i + 3], mv = p3 && n3 ? wdist(p3.w, n3.w) : 0;
    dbg.push(d[b]); lab.push(ft[i].pure || d[b] > VQ.REJ ? 5 : mv > VQ.MOVE ? -2 : b);  /* 5：どれにも近くない、−2：となりの母音へ移っているとちゅう（0.06 秒の間に大きく変わる） */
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
  tm.forEach(function (T) { if (v >= 0 && T.v !== v) return; var q = vdist(sum, T.c, 0); if (q < bd) { bd = q; best = T; } });
  return { c: sum, tm: best.c, v: best.v };
}
/* 登録：録音から、声のある所のまん中 6 割の特徴の平均。声が 0.3 秒より短ければ null */
function vowelTemplate(get, n, fs) {
  var M = Math.floor(n / fs / VQ.HOP), L = Math.round(0.025 * fs), rm = [], mx = 0, i, id = [];
  for (i = 0; i < M; i++) { rm.push(rmsAt(get, (i + 0.5) * VQ.HOP * fs, L)); mx = Math.max(mx, rm[i]); }
  if (mx < 0.0015) return null;
  for (i = 0; i < M; i++) if (rm[i] > mx * 0.2 && voicing(get, (i + 0.5) * VQ.HOP * fs, fs) > 0.45) id.push(i);
  if (id.length * VQ.HOP < 0.3) return null;
  id = id.slice(Math.floor(id.length * 0.2), Math.ceil(id.length * 0.8));
  var s = null; id.forEach(function (i) { var f = vfeature(get, (i + 0.5) * VQ.HOP * fs, fs); s = s ? s.map(function (x, k) { return x + f[k]; }) : f; });
  return s.map(function (x) { return +(x / id.length).toFixed(4); });
}
VQ.REJ = 7.5; VQ.MOVE = 7;
