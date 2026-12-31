/* ===== 77_m4h.js ===== */
/* =====================================================================
   ④-1 倍音と楽器ごとの音色 ～自由に音を作ろう～（2026-11-08 千葉さん 16 回目に新しく作った。id は m4h）
   ・千葉さんの「作音_電子オルガン」のように、倍音（1〜16 倍）の大きさを自分で決めて音を合成する
   ・左：倍音の大きさの棒（上下にドラッグ）と、合成した波（基本振動の 2 周期。うすい線はそれぞれの倍音）
   ・右：基本振動数のスライダー、その下に＜プリセット＞（このページで使った楽器・声の音、矩形波・三角波・ノコギリ波）、
         その下にオシロスコープとスペクトル（④-3 と同じ）
   ・音：y(t) = Σ aₙ sin(2π n f₁ t)。三角波は 3・7・11・15 倍の波が逆向き（aₙ < 0）
   ・音は「音を鳴らす」を押したときだけ。鳴らしている間に棒・振動数を変えると、鳴らしたまま音色が変わる（AUDIO.tone）
   ===================================================================== */
'use strict';
var M4H_N = 16;
/* プリセット：[キー, ボタンの名前, 倍音の表を返す関数（f₁ を受けとる）] */
function m4hOdd(fn) { var a = []; for (var n = 1; n <= M4H_N; n += 2) a.push([n, fn(n)]); return a; }
var M4H_PRE = [
  ['基本の波形', [
    ['sine', '正弦波（おんさ）', function () { return [[1, 1]]; }],
    ['square', '矩形波', function () { return m4hOdd(function (n) { return 1 / n; }); }],
    ['tri', '三角波', function () { return m4hOdd(function (n) { return (((n - 1) / 2) % 2 ? -1 : 1) / (n * n); }); }],
    ['saw', 'ノコギリ波', function () { var a = []; for (var n = 1; n <= M4H_N; n++) a.push([n, 1 / n]); return a; }]
  ]],
  /* 26 回目：声・管楽器・弦楽器（ピアノを含む）・鉄琴に分け、組ごとにボタンの色を変えた（M4H_GC） */
  ['声', [
    ['va', '声「あ」', function (f) { return m3Voice('a', f); }],
    ['vi', '声「い」', function (f) { return m3Voice('i', f); }],
    ['vu', '声「う」', function (f) { return m3Voice('u', f); }],
    ['vUv', 'オペラ歌手の「あ」（ビブラート）', function (f) { return m3Voice('U', f); }],   /* 鳴らす音だけビブラートつき（m3OperaBuf） */
    ['vC', '合唱の「あ」', function (f) { return m3Voice('C', f); }]   /* 31 回目。ビブラートなし */
  ]],
  ['管楽器', [
    ['recorder', 'リコーダー', function () { return M4_TIM.recorder; }],
    ['flute', 'フルート', function () { return M3_INST.flute; }],
    ['oboe', 'オーボエ', function () { return M4_TIM.oboe; }],
    ['clarinet', 'クラリネット', function () { return M3_INST.clarinet; }],
    ['trumpet', 'トランペット', function () { return M4_TIM.trumpet; }],
    ['organ', 'パイプオルガン', function () { return [[1, 1], [2, 0.8], [4, 0.6], [8, 0.4]]; }],
    ['tube', '試験管の笛', function () { return M4_TIM.tube; }]
  ]],
  ['弦楽器（ピアノを含む）', [
    ['violin', 'バイオリン', function () { return M3_INST.violin; }],
    ['guitar', 'ギター', function () { return M4_TIM.guitar; }],
    ['mono', 'モノコード（本物の音）', function () { return M3S4_PARTS; }],
    ['piano', 'ピアノ', function () { return M4_TIM.piano; }]
  ]],
  ['鉄琴', [
    ['glock', '鉄琴', function () { return M4_TIM.glock; }]
  ]],
  ['その他', [
    ['noise', 'ホワイトノイズ', function () { return []; }]   /* 19 回目：あらゆる振動数を同じ強さでふくむ音（倍音では作れない）。s.noise で別あつかい */
  ]]
];
/* 組ごとの色（ボタンのクラス） */
var M4H_GC = { '基本の波形': 'gw', '声': 'gv', '管楽器': 'gp', '弦楽器（ピアノを含む）': 'gs', '鉄琴': 'gm', 'その他': 'gn' };
var M4H_BY = {}; M4H_PRE.forEach(function (g) { g[1].forEach(function (p) { M4H_BY[p[0]] = p; }); });
/* プリセットを s.a（大きさ 0〜1）と s.sg（向き ±1）にする。いちばん大きい倍音を 1 にそろえる */
function m4hSet(s, key) {
  var p = M4H_BY[key], tab = p[2](s.v.f), mx = 0;
  s.a = []; s.sg = []; for (var n = 0; n < M4H_N; n++) { s.a.push(0); s.sg.push(1); }
  tab.forEach(function (q) { if (q[0] <= M4H_N) mx = Math.max(mx, Math.abs(q[1])); });
  tab.forEach(function (q) { if (q[0] <= M4H_N && mx > 0) { s.a[q[0] - 1] = Math.round(Math.abs(q[1]) / mx * 1000) / 1000; s.sg[q[0] - 1] = q[1] < 0 ? -1 : 1; } });
  s.pre = key; s.noise = key === 'noise';
}
function m4hParts(s) { var out = []; s.a.forEach(function (a, i) { if (a > 0.004) out.push([i + 1, s.sg[i] * a]); }); return out; }
/* 合成した波のいちばん大きい所（強さそのまま。正規化しない） */
function m4hPeak(s) { var p = m4hParts(s), mx = 0; if (!p.length) return 0; for (var u = 0; u < 1; u += 1 / 800) { var y = 0; p.forEach(function (q) { y += q[1] * Math.sin(TAU * q[0] * u); }); mx = Math.max(mx, Math.abs(y)); } return mx; }
/* 図の縦の目盛り：強さ 200（a = 2）で枠いっぱい。それより大きいときだけ縮める（18 回目：相対値ではなく絶対値で描く） */
function m4hScale(s) { return Math.max(2, m4hPeak(s)); }
/* 音の大きさも強さに合わせる（ブラウザは波形を正規化するので、音量で合わせる） */
function m4hVol(s) { return 0.85 * clamp(m4hPeak(s), 0.08, 1.5) / 1.5; }
/* はじいた・たたいたように減っていく鳴らし方をするプリセット：[長さ〔s〕, 時定数〔s〕]（④-2 などの m4Note と同じ値。27 回目）。つまみを動かすと鳴り続ける音にもどる */
var M4H_PLUCK = { guitar: [2.6, 0.8], piano: [1.8, 0.55], glock: [2.2, 0.6], mono: [3 * M3S4.tau + 0.5, M3S4.tau] };   /* モノコードは ③-4 と同じ減り方（26 回目） */
function m4hVoices(s) { var pl = M4H_PLUCK[s.pre]; if (pl) { s._wasPl = true; var pp = m4hParts(s); return { voices: pp.length ? [{ f: s.v.f, partials: pp, decay: pl }] : [], vol: m4hVol(s) }; } return m4hVoices0(s); }
function m4hVoices0(s) { if (s.noise) return { voices: [{ f: 1000, noise: true }], vol: 0.35 }; if (s.pre === 'vUv') return { voices: [m3VoiceV('U', s.v.f)], vol: 0.8 };   /* オペラ歌手は、プリセットのままならビブラートつきの声で鳴らす（22 回目） */ var p = m4hParts(s); return { voices: p.length ? [{ f: s.v.f, partials: p }] : [], vol: m4hVol(s) }; }
/* 倍音の色：基音はオレンジ、第 2 倍音からは色相を少しずつ変える（dark：暗い画面の上で使う明るい色） */
function m4hCol(n, dark) { return n === 1 ? (dark ? '#ffb469' : '#e07b18') : 'hsl(' + Math.round((190 + (n - 2) * 300 / 14) % 360) + ',' + (dark ? '85%,72%)' : '70%,42%)'); }
/* 音色が変わったら：鳴っていれば鳴らしたまま入れかえる。倍音が 1 つもなければ止める */
function m4hRetone(s) {
  if (AUDIO.owner() !== 'm4h') return;
  if (s.noise || s.pre === 'vUv' || s._wasOp || M4H_PLUCK[s.pre] || s._wasPl) { s._wasOp = s.pre === 'vUv'; s._wasPl = !!M4H_PLUCK[s.pre]; s.resound(); return; }   /* はじく音はもう一度はじき直す（27 回目） */
  var p = m4hParts(s);
  if (s._wasNoise) { s._wasNoise = false; if (p.length) { s.resound(); return; } }
  if (!p.length) { AUDIO.stop(); return; }
  if (!AUDIO.tone('m4h', s.v.f, p)) s.resound(); else AUDIO.setVol('m4h', m4hVol(s));
}
DEFS.m4h = {
  id: 'm4h', mode: 'mode4', num: 1,
  title: '倍音と楽器ごとの音色　～自由に音を作ろう～', short: '音色を作る',
  desc: '楽器や声の音は、基本振動数 $f_1$ の音（基音）に、その整数倍の振動数の音（倍音）が混ざってできている。混ざり方で<b>音色</b>が決まる。<span class="todo">つまみを上下に動かして倍音の大きさを変えたり、プリセットを選んだりして、自由に音を作ろう。</span>',
  strobe: false, stepDiv: 16,
  varCols: [['f']],
  vars: [
    { k: 'f', label: '基本振動数 $f_1$', aria: '基本振動数', min: 110, max: 880, step: 1, ticks: [[200, '200'], [400, '400'], [600, '600'], [800, '800']], tu: 'Hz', def: 262, fmt: function (x) { return Math.round(x) + ' Hz（' + MUS.jp(MUS.near(x).m) + '）'; } }
  ],
  init: function (s) { m4hSet(s, 'sine'); s.a[0] = 0.5; s.drag = null; },   /* 最初は基音だけ・強さ 50 */
  onDefaults: function (s) { m4hSet(s, 'sine'); s.a[0] = 0.5; m4hSync(s); m4hRetone(s); },
  onChanged: function (s) { s.keyM = null; if (s.pre && /^v/.test(s.pre)) m4hSet(s, s.pre); m4hSync(s); m4hRetone(s); return 'keepT'; },   /* 声は口の形（フォルマント）で決まるので、f₁ を変えたら倍音の表を作り直す */
  buttons: [],
  tEnd: function () { return M4_TEND; },
  tInfo: function () { return ''; },
  gT: function () { return 1; },
  height: function (s, w) { return w < 560 ? 570 : Math.round(clamp(w * 0.9, 520, 580)) + 34; },   /* 五線譜の分だけ高く（2026-12-13） */
  afterBuild: function (s) {
    /* 右：スライダー → プリセット → オシロスコープ・スペクトル → 説明 */
    s.R.innerHTML = ''; var sw = el('div', 'row2 sliders inR'); sw.appendChild(s.varbox); s.R.appendChild(sw); s.varbox.classList.add('inR');
    var pb = el('div', 'm4hpre'); pb.appendChild(el('p', 'm4hpt', '＜プリセット＞　押すと、その楽器の倍音構成になる'));
    s.preBtns = {};
    M4H_PRE.forEach(function (g) {
      var row = el('div', 'm4hgrp ' + (M4H_GC[g[0]] || '')); row.appendChild(el('span', 'm4hgl', g[0]));
      var bx = el('div', 'm4hbtns');
      g[1].forEach(function (p) {
        var b = el('button', 'b m4hb', p[1]); b.type = 'button';   /* 色は組（.m4hgrp の gw・gv・gp・gs・gm・gn）で決める */
        b.addEventListener('click', function () { if (s.noise && p[0] !== 'noise') s._wasNoise = true; m4hSet(s, p[0]); m4hSync(s); m4hRetone(s); s.draw(); });
        bx.appendChild(b); s.preBtns[p[0]] = b;
      });
      row.appendChild(bx); pb.appendChild(row);
    });
    s.R.appendChild(pb);
    s.scope = new Scope(s.R, 'オシロスコープ（作った音）');
    s.specCv = el('canvas', 'scopecv speccv'); s.scope.cap.insertAdjacentElement('beforebegin', s.specCv);
    m3SpecPick(s, s.specCv, function () { s._sk = null; s.draw(); });
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    /* 音を鳴らす（押している間ずっと鳴る。もう一度押すと止まる） */
    var sp = el('span', 'spkrow m4hsp'); s.row1b.appendChild(sp);
    m3SpkBtn(s, sp, function () { return m4hVoices(s); });
    m4hJoyBuild(s, sp);                                              /* 🔊 の右に「喜びの歌を聴く」、行の右はしに「すべて最初の設定に戻す」（2026-12-13 千葉さん） */
    m3TimeBar(s, false); m4NoPlay(s);
    s.tabBox = el('div', 'm4htab'); s.cw.insertAdjacentElement('afterend', s.tabBox);   /* 鍵盤の下：いまの音の aₙ・fₙ の表と式 */
    /* 説明文（つまみを上下に動かして…自由に音を作ろう。）のすぐ下：参考にしたソフトのクレジット（2026-12-07 千葉さんの指定の文と位置） */
    s.L.insertAdjacentElement('beforebegin', el('div', 'm4hcredit', '本教材の画面構成・機能は、北村俊樹氏開発のソフト「作音（つくね）」（『Windowsで知る音声と運動の実験室』森北出版・1996年／JST「理科ねっとわーく」・2005年）を参考に作成しました。'));
    /* つまみ（フェーダー）：▲▼ で 5 ずつ、溝を押す・ドラッグでその高さに。鍵盤：押すとその高さ（f₁）で鳴る */
    var pos = function (ev) { var r = s.cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
    var col = function (p) { var g = s._fd; if (!g) return -1; var i = Math.floor((p.x - g.x0) / g.cw); return i >= 0 && i < M4H_N ? i : -1; };
    var setA = function (i, a) { if (s.noise) { s.noise = false; s._wasNoise = true; } s.a[i] = Math.round(clamp(a, 0, 1) * 100) / 100; s.pre = null; s.hot = i; s._spHot = i + 1; m4hSync(s); m4hRetone(s); s.draw(); };
    var setAt = function (p) { var g = s._fd, i = col(p); if (i < 0) return; setA(i, (g.tb - p.y) / (g.tb - g.tt)); };
    var keyAt = function (p) { var hit = null; (s._keys || []).forEach(function (k) { if (p.x >= k.x && p.x < k.x + k.w && p.y >= k.y && p.y < k.y + k.h && (!hit || k.blk)) hit = k; }); return hit; };
    s.cv.addEventListener('pointerdown', function (ev) {
      var p = pos(ev), g = s._fd, i = col(p), k = keyAt(p);
      if (k) { s.keyM = k.m; s.v.f = MUS.fET(k.m); s.syncSliders && s.syncSliders(); if (s.pre && /^v/.test(s.pre)) m4hSet(s, s.pre); if (AUDIO.owner() === 'm4h') m4hRetone(s); else if (m4hParts(s).length) m3Sound(s, function () { return m4hVoices(s); }); m4hSync(s); s.draw(); ev.preventDefault(); return; }
      if (!g || i < 0) return;
      if (p.y >= g.ub && p.y < g.ub + g.bh) { setA(i, s.a[i] + 0.05); ev.preventDefault(); return; }
      if (p.y >= g.db && p.y < g.db + g.bh) { setA(i, s.a[i] - 0.05); ev.preventDefault(); return; }
      if (p.y >= g.tt - 10 && p.y <= g.tb + 10) { s.drag = true; try { s.cv.setPointerCapture(ev.pointerId); } catch (e) { } setAt(p); ev.preventDefault(); }
    });
    s.cv.addEventListener('pointermove', function (ev) {
      var p = pos(ev), g = s._fd;
      if (s.drag) { setAt(p); ev.preventDefault(); return; }
      var i = col(p), cur = 'default';
      if (keyAt(p)) cur = 'pointer'; else if (g && i >= 0) { if ((p.y >= g.ub && p.y < g.ub + g.bh) || (p.y >= g.db && p.y < g.db + g.bh)) cur = 'pointer'; else if (p.y >= g.tt - 10 && p.y <= g.tb + 10) cur = 'ns-resize'; }
      s.cv.style.cursor = cur;
    });
    ['pointerup', 'pointercancel'].forEach(function (k) { s.cv.addEventListener(k, function () { if (s.drag || s.hot !== null) { s.drag = null; s.hot = null; s._spHot = null; s.draw(); } }); });
    s.cv.style.touchAction = 'none';
    m4hSync(s);
  },
  draw: function (s, ctx, W, H) {
    drawM4H(s, ctx, W, H); m4hTab(s);
    if (s.noise) { m4hNoiseScope(s); return; }
    var p = m4hParts(s), FM = Math.ceil(M4H_N * s.v.f / 1000) * 1000;
    s._emptyMsg = '倍音が 1 つもない（つまみを上げよう）';
    s._absK = 2 * m4hPeak(s) / m4hScale(s); m4Scope(s, p.length ? (s.joyTok && s.joyF ? s.joyF : s.v.f) : 0, p, p.length ? '波形の形（音色）は倍音の混ざり方で決まる。縦は強さそのまま（つまみの強さを変えると、波の大きさも変わる）' : 'つまみを上げると、ここに波形が映る', FM);
  },
  right: function (s, R) { rightM4H(s, R); }
};
/* ---------------------------------------------------------------------
   喜びの歌（ベートーヴェン 交響曲第 9 番 第 4 楽章。1824 年の作品で、著作権の保護期間は終わっている）
   「ミ・ミ・ファ・ソ｜ソ・ファ・ミ・レ｜ド・ド・レ・ミ｜ミ・レ—レ」を、いまの倍音構成で鳴らす（2026-12-13 千葉さん）
   ・ド＝いまの基本振動数 f₁（五線譜で選んだ高さ）。平均律。[ドから半音いくつ上か, 拍]。1 拍 0.45 s
   ・はじく音のプリセット（ギター・ピアノ・鉄琴・モノコード）は、1 音ずつはじいたように減らす
   --------------------------------------------------------------------- */
/* 2026-12-13 千葉さん：4 小節 → 16 小節（主題の全体）。12 小節目の終わりの ソ は下のソ（ドから半音 5 つ下） */
var M4H_JOY = (function () {
  var A = [[4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 1], [0, 1], [2, 1], [4, 1]];   /* ミ・ミ・ファ・ソ｜ソ・ファ・ミ・レ｜ド・ド・レ・ミ｜ */
  var e1 = [[4, 1.5], [2, 0.5], [2, 2]], e2 = [[2, 1.5], [0, 0.5], [0, 2]];                                 /* ミ・レ—レ｜／レ・ド—ド｜ */
  var B = [[2, 1], [2, 1], [4, 1], [0, 1], [2, 1], [4, 0.5], [5, 0.5], [4, 1], [0, 1], [2, 1], [4, 0.5], [5, 0.5], [4, 1], [2, 1], [0, 1], [2, 1], [-5, 2]];   /* レ・レ・ミ・ド｜レ・ミファ・ミ・ド｜レ・ミファ・ミ・レ｜ド・レ・ソ—｜ */
  var N = A.concat(e1, A, e2, B, A, e2), cum = [0];
  N.forEach(function (q) { cum.push(cum[cum.length - 1] + q[1]); });
  return { notes: N, cum: cum, beat: 0.45 };                       /* cum[i]：i 番目の音の頭まで何拍 */
})();
function m4hJoyPhEnd(i) { var c = M4H_JOY.cum, j = i + 1; while (j < M4H_JOY.notes.length && c[j] % 16 !== 0) j++; return j; }   /* i を含むフレーズの次の頭 */
function m4hJoyPhrase(vw, f0, i) {                                 /* i 番目の音から、そのフレーズの終わりまでの歌った声 */
  var bt = M4H_JOY.beat, rest = M4H_JOY.notes.slice(i, m4hJoyPhEnd(i)).map(function (q) { return [f0 * Math.pow(2, q[0] / 12), q[1] * bt]; }), fm = 0;
  rest.forEach(function (q) { fm += q[0] / rest.length; });
  var o = m3SingSet(vw, fm); o.notes = rest; return m3SingPhrase(o);
}
function m4hJoyBuild(s, sp) {
  var b = el('button', 'b m4hjoy', ''); b.type = 'button';
  var vol = sp.querySelector('.spkvol'); (vol || s.spk).insertAdjacentElement('afterend', b);
  s.joyBtn = b; s.joyTok = null;
  b.addEventListener('click', function () { if (s.joyTok) m4hJoyStop(s); else m4hJoyPlay(s); });
  if (s.bDef) { s.bDef.classList.add('m4hdef'); sp.appendChild(s.bDef); }   /* 行の右はし */
  AUDIO.onChange(function (o) { if (s.joyTok && !s._joySw && o !== 'm4hj' && o !== null) m4hJoyStop(s, true); });   /* ほかの音を鳴らしたら止める（null は音が終わっただけ。ノイズに切りかえたときなど） */   /* ほかの音を鳴らしたら止める */
  m4hJoySync(s);
}
function m4hJoySync(s) {
  var b = s.joyBtn; if (!b) return;
  var on = !!s.joyTok, h = on ? '■ 止める' : '🎵「喜びの歌」を聴く', can = !s.noise && m4hParts(s).length > 0;
  if (b._h !== h) { b._h = h; b.textContent = h; }
  b.classList.toggle('on', on); b.disabled = !on && !can;
  b.title = can ? 'いまの倍音構成（音色）で、ベートーヴェンの「喜びの歌」のフレーズを鳴らす（ド＝いまの基本振動数）' : (s.noise ? 'ホワイトノイズでは鳴らせない' : '倍音が 1 つもない（つまみを上げよう）');
}
function m4hJoyStop(s, keep) { s.joyTok = null; s.joyF = null; if (s.draw) s.draw(); if (!keep && AUDIO.owner() === 'm4hj') AUDIO.stop(); m4hJoySync(s); }
var M4H_NOTES = [55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81];   /* 五線譜の音符：G3〜A5 の白鍵（f₁ のスライダーの範囲 110〜880 Hz の中） */
var M4H_VOW = { va: 'a', vi: 'i', vu: 'u', vUv: 'U', vC: 'C' };   /* 声のプリセット → 歌った声で鳴らす（2026-12-13） */
/* 喜びの歌の鳴らし方（2026-12-13 千葉さん：「一定のリズムに聞こえない」→ 作り直し）
   ・音はすべて AudioContext の時計で前もって並べる（AUDIO.seq）。setTimeout の遅れや図を描く時間でリズムがくずれない
   ・図（オシロスコープ・五線譜の光る音符）は、AudioContext の時計を見て、いま鳴っている音を描く（スピーカーまでの遅れも引く）
   ・途中でプリセット・つまみ・f₁ を変えたら、次の音から新しい音色に並べ直す（それより後の音を取り消して足す）
   ・声のプリセットのままなら、4 小節ずつの「歌った声」のデータ（m3SingPhrase）。最初のフレーズだけすぐ作り、残りは鳴っている間に作って足す */
function m4hJoyKey(s) { var vw = M4H_VOW[s.pre]; return (s.noise ? 'N' : (vw ? 'v' + vw : JSON.stringify(m4hParts(s)) + '|' + (s.pre || ''))) + '|' + Math.round(s.v.f * 100); }
function m4hJoyItems(s, j) {
  var bt = M4H_JOY.beat, NS = M4H_JOY.notes, C = M4H_JOY.cum, f0 = s.v.f, vw = M4H_VOW[s.pre], its = [], i;
  if (s.noise || !m4hParts(s).length) return its;
  if (vw) { for (i = j; i < NS.length; i = m4hJoyPhEnd(i)) its.push({ phrase: [vw, f0, i], at: C[i] * bt }); return its; }
  var p = m4hParts(s), pl = M4H_PLUCK[s.pre], v = m4hVol(s);
  for (i = j; i < NS.length; i++) { var d = NS[i][1] * bt; its.push({ at: C[i] * bt, dur: pl ? d : d * 0.92, f: f0 * Math.pow(2, NS[i][0] / 12), partials: p, tau: pl ? pl[1] : 0, amp: v }); }
  return its;
}
function m4hJoySched(s, tok, j, base, append) {
  var its = m4hJoyItems(s, j);
  if (!its.length) return append ? base : AUDIO.seq('m4hj', [], 1, base, false);
  if (!its[0].phrase) return AUDIO.seq('m4hj', its, 1, base, append);
  var mk = function (it) { var pr = it.phrase; return { at: it.at, data: m4hJoyPhrase(pr[0], pr[1], pr[2]), sr: M3_OPSR, amp: 0.8 }; };
  base = AUDIO.seq('m4hj', [mk(its[0])], 1, base, append);
  var rest = its.slice(1), key = m4hJoyKey(s), k = 0;
  var next = function () { if (s.joyTok !== tok || k >= rest.length || m4hJoyKey(s) !== key) return; var it = rest[k++]; s._joySw = true; AUDIO.seq('m4hj', [mk(it)], 1, base, true); s._joySw = false; setTimeout(next, 80); };
  setTimeout(next, 80);
  return base;
}
function m4hJoyPlay(s) {
  if (s.noise || !m4hParts(s).length) return;
  if (AUDIO.owner() === 'm4h') AUDIO.stop();
  AUDIO.userVol('m4hj', AUDIO.userVol('m4h'));                       /* 音量は 🔊 の音量スライダーと同じ */
  var tok = {}, bt = M4H_JOY.beat, NS = M4H_JOY.notes, C = M4H_JOY.cum, total = C[NS.length] * bt;
  s.joyTok = tok; s.joyI = -1; s._joySw = true;
  var base = m4hJoySched(s, tok, 0, undefined, false); s._joySw = false; s._joyKey = m4hJoyKey(s);
  var lat = AUDIO.latency(); m4hJoySync(s);
  var tick = function () {
    if (s.joyTok !== tok) return;
    var now = AUDIO.now(), ta = now - base - lat;
    if (ta > total + 0.15 || document.hidden) { s.joyTok = null; s.joyF = null; s.joyI = -1; if (AUDIO.owner() === 'm4hj') AUDIO.stop(); m4hJoySync(s); s.draw(); return; }
    var i = -1; while (i + 1 < NS.length && C[i + 1] * bt <= ta) i++;
    if (i >= 0 && i !== s.joyI) { s.joyI = i; s.joyF = s.v.f * Math.pow(2, NS[i][0] / 12); s.draw(); }
    var k = m4hJoyKey(s);
    if (k !== s._joyKey) {                                            /* 音色が変わった：次の音から並べ直す */
      s._joyKey = k; var j = 0; while (j < NS.length && base + C[j] * bt <= now + 0.04) j++;
      if (j < NS.length) { AUDIO.seqCut('m4hj', base + C[j] * bt); s._joySw = true; m4hJoySched(s, tok, j, base, true); s._joySw = false; }
    }
    setTimeout(tick, 15);
  };
  tick();
}
function m4hSync(s) {
  m4hJoySync(s);
  if (!s.preBtns) return;
  Object.keys(s.preBtns).forEach(function (k) { var b = s.preBtns[k], on = s.pre === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  if (s.Rdyn) s.renderRight();
}
function drawM4H(s, ctx, W, H) {
  var nar = W < 560, f = s.v.f;
  label(ctx, '倍音合成（つまみを上下に動かす。▲▼ で 5 ずつ）', 8, 12, { size: nar ? 11 : 12.5, bold: true, color: COL.ink, align: 'left' });
  /* 金属の板 */
  var x0 = 34, x1 = W - 6, cw = (x1 - x0) / M4H_N, py0 = 24, bh = nar ? 12 : 14;
  var ub = py0 + 18, tt = ub + bh + 10, tb = tt + Math.round(H * (nar ? 0.2 : 0.22)), db = tb + 10, vb = db + bh + 4, py1 = vb + 18;
  s._fd = { x0: x0, cw: cw, tt: tt, tb: tb, ub: ub, db: db, bh: bh };
  ctx.save(); var gr = ctx.createLinearGradient(0, py0, 0, py1); gr.addColorStop(0, '#eef0f2'); gr.addColorStop(0.5, '#d9dde1'); gr.addColorStop(1, '#eceff1'); ctx.fillStyle = gr; rrect(ctx, 4, py0, W - 8, py1 - py0 + 4, 8); ctx.fill(); ctx.strokeStyle = '#b9c0c7'; ctx.stroke(); ctx.restore();
  label(ctx, '倍音', x0 - 16, py0 + 9, { size: 9.5, bold: true, color: COL.ink2 });
  label(ctx, '強さ', x0 - 16, vb + 7, { size: 9.5, bold: true, color: COL.ink2 });
  var tri = function (cx, y, up) { ctx.beginPath(); if (up) { ctx.moveTo(cx - 4, y + bh - 4); ctx.lineTo(cx + 4, y + bh - 4); ctx.lineTo(cx, y + 3); } else { ctx.moveTo(cx - 4, y + 4); ctx.lineTo(cx + 4, y + 4); ctx.lineTo(cx, y + bh - 3); } ctx.closePath(); ctx.fill(); };
  for (var i = 0; i < M4H_N; i++) {
    var cx = x0 + cw * (i + 0.5), a = s.a[i], hot = m4hFocus(s) === i + 1, bw = Math.min(cw - 4, 26), fund = i === 0;
    if (hot) { ctx.save(); ctx.fillStyle = 'rgba(255,214,120,.35)'; ctx.strokeStyle = m4hCol(i + 1); ctx.lineWidth = 2.5; rrect(ctx, cx - cw / 2 + 1, py0 + 1, cw - 2, py1 - py0 + 2, 6); ctx.fill(); ctx.stroke(); ctx.restore(); }   /* 選んでいる倍音（つまみを動かしている・スペクトルで選んだ）を囲む */
    label(ctx, String(i + 1), cx, py0 + 9, { size: nar ? 9.5 : 11, bold: true, color: m4hCol(i + 1) });
    /* ▲ ▼ */
    [[ub, true], [db, false]].forEach(function (q) { ctx.save(); ctx.fillStyle = '#f8f9fa'; ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1; rrect(ctx, cx - bw / 2, q[0], bw, bh, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4a525c'; tri(cx, q[0], q[1]); ctx.restore(); });
    /* 溝と目盛り */
    ctx.save(); ctx.strokeStyle = 'rgba(80,90,100,.35)'; ctx.lineWidth = 1;
    for (var k = 0; k <= 4; k++) { var yk = Math.round(tb - k / 4 * (tb - tt)) + 0.5; ctx.beginPath(); ctx.moveTo(cx - bw / 2, yk); ctx.lineTo(cx - 5, yk); ctx.moveTo(cx + 5, yk); ctx.lineTo(cx + bw / 2, yk); ctx.stroke(); }
    ctx.fillStyle = '#3a414c'; rrect(ctx, cx - 2.5, tt - 4, 5, tb - tt + 8, 2.5); ctx.fill();
    if (a > 0) { ctx.fillStyle = m4hCol(i + 1); ctx.fillRect(cx - 2, tb - a * (tb - tt), 4, a * (tb - tt)); }
    ctx.restore();
    /* つまみ */
    var ky = tb - a * (tb - tt), kw = Math.min(cw - 3, 24), kh = nar ? 12 : 14;
    ctx.save(); var kg = ctx.createLinearGradient(0, ky - kh / 2, 0, ky + kh / 2); kg.addColorStop(0, hot ? '#fff3e2' : '#fdfdfd'); kg.addColorStop(0.5, hot ? '#f2c48c' : '#c9ced4'); kg.addColorStop(1, hot ? '#e9a95a' : '#9aa3ad');
    ctx.fillStyle = kg; ctx.strokeStyle = a > 0 ? m4hCol(i + 1) : '#5b6570'; ctx.lineWidth = 1.2; rrect(ctx, cx - kw / 2, ky - kh / 2, kw, kh, 3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = fund ? '#c9670c' : '#3a414c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx - kw / 2 + 3, ky + 0.5); ctx.lineTo(cx + kw / 2 - 3, ky + 0.5); ctx.stroke(); ctx.restore();
    /* 強さ（最大 100） */
    var vw = Math.min(cw - 2, 30); ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1; ctx.fillRect(cx - vw / 2, vb, vw, 15); ctx.strokeRect(cx - vw / 2 + 0.5, vb + 0.5, vw - 1, 14); ctx.restore();
    label(ctx, String(Math.round(a * 100)), cx, vb + 7.5, { size: nar ? 8.5 : 10, bold: a > 0, color: a > 0 ? (fund ? '#c9670c' : '#14171c') : COL.sub });
    if (a > 0 && s.sg[i] < 0) label(ctx, '逆', cx + bw / 2 - 2, py0 + 9, { size: 8, bold: true, color: '#9b2418', align: 'left' });
  }
  /* 合成した波（2 周期）。うすい線：それぞれの倍音 */
  var kbH = nar ? 100 : 118, gy0 = py1 + 26, gy1 = H - kbH - 26, gm = (gy0 + gy1) / 2, ga = (gy1 - gy0) / 2 - 4, p = m4hParts(s);
  label(ctx, nar ? '白：合成した波　オレンジ：基音　色：第 2 倍音〜' : '合成した波（白い太線）　オレンジ：基音　色つきの細い線：第 2 倍音〜（つまみの色）', 8, gy0 - 12, { size: nar ? 10 : 11.5, bold: true, color: COL.ink2, align: 'left' });
  ctx.save(); ctx.fillStyle = '#0e6f6c'; rrect(ctx, x0 - 26, gy0 - 4, x1 - x0 + 26, gy1 - gy0 + 8, 6); ctx.fill(); ctx.restore();
  var X = function (u) { return x0 - 18 + u / 2 * (x1 - x0 + 10); };
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), gm + 0.5); ctx.lineTo(X(2), gm + 0.5); ctx.stroke(); ctx.restore();
  if (s.noise) {   /* ホワイトノイズ：くり返さないでたらめな波（決まった乱数） */
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (var xi = X(0); xi <= X(2); xi += 1.5) { var yv = gm - 0.45 * m4hNz(xi * 3.7) * ga; if (xi === X(0)) ctx.moveTo(xi, yv); else ctx.lineTo(xi, yv); }
    ctx.stroke(); ctx.restore();
    ctx.save(); ctx.fillStyle = 'rgba(29,43,58,.82)'; rrect(ctx, x0 + 10, py0 + 30, x1 - x0 - 20, 54, 8); ctx.fill(); ctx.restore();
    label(ctx, 'ホワイトノイズは、あらゆる振動数の音を同じ強さで含む。', (x0 + x1) / 2, py0 + 48, { size: nar ? 10 : 12, bold: true, color: '#fff', halo: false });
    label(ctx, '基音の整数倍（倍音）だけではないので、つまみでは作れない', (x0 + x1) / 2, py0 + 68, { size: nar ? 10 : 12, bold: true, color: '#ffd9a8', halo: false });
  } else if (!p.length) label(ctx, '倍音が 1 つもない（音は出ない）', (x0 + x1) / 2, gm - 14, { size: 12, color: '#e8f6f5' });
  else {
    ctx.save(); rrect(ctx, x0 - 26, gy0 - 4, x1 - x0 + 26, gy1 - gy0 + 8, 6); ctx.clip();   /* 波が枠からはみ出さない */
    var SC = m4hScale(s), YA = function (y) { return gm - y / SC * ga; };   /* 絶対値：強さ 200（a = 2）で枠いっぱい。基音だけなら白線とオレンジの線は重なる */
    var fn = m4hFocus(s);
    p.forEach(function (q) { if (q[0] === fn) return; ctx.save(); if (fn) ctx.globalAlpha = 0.35; plotF(ctx, function (u) { return q[1] * Math.sin(TAU * q[0] * u); }, 0, 2, X, YA, m4hCol(q[0], true), q[0] === 1 ? 2 : 1.3); ctx.restore(); });
    p.forEach(function (q) { if (q[0] !== fn) return; ctx.save(); ctx.shadowColor = '#ffd678'; ctx.shadowBlur = 8; plotF(ctx, function (u) { return q[1] * Math.sin(TAU * q[0] * u); }, 0, 2, X, YA, '#ffd678', 3.2); ctx.restore(); });   /* 選んでいる倍音は太く明るく */
    plotF(ctx, function (u) { var y = 0; for (var k = 0; k < p.length; k++) y += p[k][1] * Math.sin(TAU * p[k][0] * u); return y; }, 0, 2, X, YA, 'rgba(255,255,255,.92)', p.length > 1 ? 2.6 : 1.4);
    label(ctx, '強さ 100', x0 - 22, gm - ga / SC + 0, { size: 8.5, color: 'rgba(230,250,248,.8)', align: 'left', halo: false });
    if (fn && p.some(function (q) { return q[0] === fn; })) { var ft = fn === 1 ? '基音（黄色の太線）' : '第 ' + fn + ' 倍音（黄色の太線）'; ctx.save(); ctx.font = '700 11px ' + FONT; var fw = ctx.measureText(ft).width + 14; ctx.fillStyle = 'rgba(14,111,108,.9)'; ctx.strokeStyle = '#ffd678'; ctx.lineWidth = 1.5; rrect(ctx, x1 - fw - 4, gy0 + 2, fw, 18, 5); ctx.fill(); ctx.stroke(); ctx.restore(); label(ctx, ft, x1 - 11, gy0 + 11, { size: 11, bold: true, color: '#ffd678', align: 'right', halo: false }); }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.setLineDash([3, 4]); [1, -1].forEach(function (sg) { var yy = Math.round(gm - sg * ga / SC) + 0.5; ctx.beginPath(); ctx.moveTo(X(0) + 30, yy); ctx.lineTo(X(2), yy); ctx.stroke(); }); ctx.restore();
  }
  /* 五線譜（G3〜A5 の白鍵の音）：音符を押すと、その高さ（基本振動数）で鳴る。鍵盤から変えた（2026-12-13 千葉さん。④-4 と同じ形）。
     「喜びの歌」のときは、鳴っている音の音符を光らせる（黒鍵の音なら下の白鍵の音符に ♯） */
  var ky0 = H - kbH - 6; s._keys = [];
  label(ctx, '五線譜：音符を押すと、その高さ（基本振動数）で鳴る', 8, ky0 - 8, { size: nar ? 10 : 11, bold: true, color: COL.ink2, align: 'left' });
  var sp = nar ? 8 : 10, yTop = ky0 + 2 * sp + 4, sx0 = 8, sx1 = W - 8, Y = staff(ctx, sx0, sx1, yTop, sp), nx0 = sx0 + sp * 4, NT = M4H_NOTES, dx = (sx1 - nx0 - 6) / NT.length;
  var near = MUS.near(f), onM = s.keyM !== null && s.keyM !== undefined ? s.keyM : (Math.abs(near.cent) < 3 ? near.m : null);
  var jm = s.joyTok && s.joyF ? MUS.near(s.joyF).m : null, jw = jm === null ? null : (MUS.black(jm) ? jm - 1 : jm);
  NT.forEach(function (mm, i) {
    var x = nx0 + dx * (i + 0.5), sel = onM === mm && !s.joyTok, jn = jw === mm;   /* 喜びの歌の間は、選んでいる音（f₁）は光らせない（2026-12-13 千葉さん） */
    if (jn) { ctx.save(); ctx.fillStyle = 'rgba(255,214,120,.55)'; ctx.shadowColor = '#e07b18'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, Y(MUS.step(mm)), sp * 1.25, 0, TAU); ctx.fill(); ctx.restore(); }
    noteHead(ctx, x, MUS.step(mm), Y, sp, jn ? '#e07b18' : (sel ? '#e07b18' : '#14171c'), jn && MUS.black(jm), !sel && !jn);
    var tight = dx < 22;
    label(ctx, MUS.jp(mm), x, Y(-4) + 8 + (tight && i % 2 ? 11 : 0), { size: nar ? 9 : 10.5, bold: sel || jn, color: sel || jn ? '#c9670c' : COL.ink2 });
    s._keys.push({ x: x - dx / 2, y: yTop - 2 * sp, w: dx, h: Y(-4) + 18 - (yTop - 2 * sp), m: mm });
  });
}
/* いま選んでいる倍音（つまみを動かしている間はその倍音、それ以外はスペクトルで選んだ倍音）。2026-12-13 千葉さん */
function m4hFocus(s) { if (s.hot !== null && s.hot !== undefined) return s.hot + 1; var n = s._spSel; return n && n === Math.round(n) && n <= M4H_N ? n : null; }
function rightM4H(s, R) {
  var nm = s.pre ? M4H_BY[s.pre][1] : '自分で作った音', p = m4hParts(s);
  var h = '<div class="qcard"><p class="qt">音色と倍音</p>' +
    '<p>同じ高さ（同じ $f_1$）の音でも、楽器や声によって聞こえ方が違う。この違いを<b>音色</b>という。音色は、基音に混ざる<b>倍音</b>（振動数 $2f_1, 3f_1, \\cdots$）の大きさで決まる。</p>' +
    '<div class="qeq">$$y = a_1 \\sin 2\\pi f_1 t + a_2 \\sin 2\\pi (2f_1) t + a_3 \\sin 2\\pi (3f_1) t + \\cdots$$</div>' +
    '<p>$a_1, a_2, a_3, \\cdots$ は、基音・第 2 倍音・第 3 倍音 … の<b>振幅</b>（それぞれの音の強さ）。左のつまみの数字 ÷ 100 にあたる。$f_1, 2f_1, 3f_1, \\cdots$ がそれぞれの振動数。</p>' +
    '<table class="reltab grid1"><tbody>' +
    '<tr><th>矩形波</th><td class="l">奇数倍の倍音だけ。大きさは $1, \\dfrac{1}{3}, \\dfrac{1}{5}, \\cdots$（クラリネットに近い）</td></tr>' +
    '<tr><th>三角波</th><td class="l">奇数倍の倍音だけ。大きさは $1, \\dfrac{1}{9}, \\dfrac{1}{25}, \\cdots$ で、正弦波に近いやわらかい音（「逆」は向きが反対の波）</td></tr>' +
    '<tr><th>ノコギリ波</th><td class="l">すべての倍音。大きさは $1, \\dfrac{1}{2}, \\dfrac{1}{3}, \\cdots$（バイオリンなどの弦をこする音に近い）</td></tr></tbody></table>';
  h += s.noise ? '<p class="qnow"><span class="qtag now">いま</span>ホワイトノイズ（あらゆる振動数を同じ強さで含む）</p>' : '<p class="qnow"><span class="qtag now">いま</span>' + nm + '：' + (p.length ? '倍音 ' + p.map(function (q) { return q[0]; }).join('・') + ' 倍' : '倍音なし') + '、$f_1 = ' + Math.round(s.v.f) + '$ Hz</p>';
  h += '<p class="qnote">倍音の大きさを変えても、周期 $T = \\dfrac{1}{f_1}$（音の高さ）は変わらない。変わるのは波形（音色）だけ。声の母音は、口の形で強くなる倍音（フォルマント）が決まるので、$f_1$ を変えると倍音の表も変わる。</p>' +
    '<p class="qnote">オペラ歌手の「あ」（ビブラート）と合唱の「あ」は、$f_1$ が 300 Hz 以上では女声、300 Hz 未満では男声にしてある（オペラはソプラノとテノール）。</p>' +
    '<p class="qnote">「（ビブラート）」は声の高さを 1 秒に 5.5 回ほど揺らしている（表示は揺れのない形で描いている）。</p>' +
    '<p class="qnote">ギター・モノコード・ピアノ・鉄琴は、はじいた（たたいた）ように音が小さくなっていく鳴らし方にしてある。倍音の割合が同じでも、音の大きさの時間変化で楽器らしさが変わる。</p></div>';
  R.innerHTML = mathify(h);
}
/* 鍵盤の下の表と式：鳴らしている倍音の aₙ（強さ ÷ 100）と fₙ = n f₁、式（文字のまま・数を入れたもの） */
function m4hTab(s) {
  var box = s.tabBox; if (!box) return;
  var p = m4hParts(s), f = s.v.f, key = (s.noise ? 'N' : '') + JSON.stringify(p) + '|' + Math.round(f * 100);
  if (box._k === key) return; box._k = key;
  if (s.noise) { box.innerHTML = '<p class="m4hnone">いまはホワイトノイズ。あらゆる振動数を含むので、倍音の表や式（とびとびの $f_n = n f_1$）では書けない。</p>'; box.innerHTML = mathify(box.innerHTML); return; }
  if (!p.length) { box.innerHTML = '<p class="m4hnone">倍音が 1 つもないので、音は出ない。</p>'; return; }
  var sub = function (n) { return n; };
  var h = '<p class="m4htt">いま出している音</p><div class="m4hscroll"><table class="reltab m4ht"><thead><tr><th></th>' + p.map(function (q) { return '<th style="color:' + m4hCol(q[0]) + '">' + (q[0] === 1 ? '基音' : '第 ' + q[0] + ' 倍音') + '</th>'; }).join('') + '</tr></thead><tbody>' +
    '<tr><th>強さ $a_n$</th>' + p.map(function (q) { return '<td>$' + (q[1] < 0 ? '-' : '') + Math.abs(q[1]).toFixed(2) + '$</td>'; }).join('') + '</tr>' +
    '<tr><th>振動数 $f_n$</th>' + p.map(function (q) { return '<td>$' + Math.round(q[0] * f) + '$ Hz</td>'; }).join('') + '</tr></tbody></table></div>';
  var t1 = p.map(function (q, k) { return '$' + (k ? '+\\,' : 'y = ') + 'a_{' + q[0] + '} \\sin 2\\pi f_{' + q[0] + '} t$'; });
  var t2 = p.map(function (q, k) { var a = Math.abs(q[1]).toFixed(2); return '$' + (k ? (q[1] < 0 ? '-\\,' : '+\\,') : 'y = ' + (q[1] < 0 ? '-' : '')) + a + ' \\sin 2\\pi \\times ' + Math.round(q[0] * f) + '\\, t$'; });
  h += '<p class="m4heql">式（$f_n = n f_1$、$a_n$ は第 $n$ 倍音の振幅＝強さ ÷ 100）</p><div class="m4heq">' + t1.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
    '<p class="m4heql">数を入れると</p><div class="m4heq">' + t2.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>';
  box.innerHTML = mathify(h);
}
/* ---------- ホワイトノイズ（19 回目） ---------- */
var M4H_NZ = (function () { var a = [], r = 777; for (var i = 0; i < 4096; i++) { r = (r * 1103515245 + 12345) & 0x7fffffff; a.push((r / 0x7fffffff) * 2 - 1); } return a; })();
function m4hNz(u) { var i = Math.floor(u) % M4H_NZ.length; return M4H_NZ[(i + M4H_NZ.length) % M4H_NZ.length]; }
/* オシロ：決まった乱数の波形（くり返さない）。スペクトル：どの振動数も同じ強さ（平らな帯） */
function m4hNoiseScope(s) {
  var sc = s.scope; if (!sc || !sc.cv.offsetParent) return;
  var W = Math.max(240, Math.floor(sc.cv.clientWidth || 300)), H = Math.round(clamp(W * 0.5, 140, 190)), key = 'noise|' + W;
  if (s._sk === key) return; s._sk = key;
  var ctx = prep(sc.cv, W, H); ctx.clearRect(0, 0, W, H);
  sc.screen(ctx, 0, 0, W, H, { t0: 0, span: 0.01, yMax: 1, traces: [{ f: function (t) { return 0.5 * m4hNz(t * 44100); }, fmax: 22050 }], label: '横 1 目盛り 1.0 ms', labelR: 'ホワイトノイズ' });
  var sv = s.specCv, SH = Math.round(clamp(W * 0.3, 90, 120)), c2 = prep(sv, W, SH);
  c2.clearRect(0, 0, W, SH); c2.fillStyle = '#0d1a14'; rrect(c2, 0, 0, W, SH, 6); c2.fill();
  var fx0 = 12, fx1 = W - 12, fy0 = 22, fy1 = SH - 20;
  c2.save(); c2.font = '600 10px ' + FONT; c2.fillStyle = 'rgba(190,240,215,.85)'; c2.textBaseline = 'top'; c2.fillText('振動数のスペクトル：どの振動数も同じ強さ（とびとびではない）', 6, 5); c2.restore();
  c2.save(); c2.fillStyle = 'rgba(125,255,180,.45)'; c2.fillRect(fx0, fy0 + (fy1 - fy0) * 0.45, fx1 - fx0, (fy1 - fy0) * 0.55); c2.strokeStyle = '#7dffb4'; c2.lineWidth = 1.5; c2.beginPath(); c2.moveTo(fx0, fy0 + (fy1 - fy0) * 0.45); c2.lineTo(fx1, fy0 + (fy1 - fy0) * 0.45); c2.stroke(); c2.restore();
  c2.save(); c2.font = '600 10px ' + FONT; c2.fillStyle = 'rgba(190,240,215,.85)'; c2.textBaseline = 'top'; c2.fillText('0', fx0, fy1 + 4); c2.textAlign = 'right'; c2.fillText('20000 Hz まで', fx1, fy1 + 4); c2.restore();
  s._spHits = [];
  var cap = 'ホワイトノイズ：あらゆる振動数の音を同じ強さで含む（ラジオの「ザー」という音）。波形は繰り返さないので、高さ（音程）が聞こえない。';
  if (sc.cap._h !== cap) { sc.cap._h = cap; sc.cap.innerHTML = mathify(cap); }
}
