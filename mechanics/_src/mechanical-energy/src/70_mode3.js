/* ===== 70_mode3.js ===== */
/* モード3　2物体の及ぼしあう仕事とエネルギー（★第20回・新規★／第23回に名称変更）
   ---------------------------------------------------------------
   千葉さんの指示：
     ・右のグラフは、既定で「2物体全体」を開く。「物体1 だけ」「物体2 だけ」はその下にたたんで置く。
     ・左下の式は 2（対象）× 3（式の種類）＝ 6 パターンを、ボタンで切りかえて見せる。
     ・その下に「ケース1／ケース2」の説明をいつも出す。
   ---------------------------------------------------------------
   2物体のエネルギーの持ち方
     d.sample(v, t) は【全体】の K/U_g/U_k/U/E と、
     【物体1 だけ】【物体2 だけ】を q[1] / q[2] の枝に入れて返す（en2 が作る）。
     エネルギーの棒（drawEnergyBar）とグラフの「全体」は、そのまま q.K などを見る。
   ---------------------------------------------------------------
   ★★ 記号の決めごと（第23回・千葉さんの指示。必ず守る）★★
     ・物体は【1・2】（質量 m_1・m_2）。点（時刻）は【A・B】で、モード1・2 とそろえる。
       前は物体を A・B、点を 1・2 と呼んでいて、モード1・2 を見た生徒が混乱するので入れかえた。
     ・エネルギーの添え字は「物体・点」の順：E_{1A} ＝ 物体1の A 点での力学的エネルギー。
       力学的エネルギー保存則（2物体全体）は E_{1A} + E_{2A} = E_{1B} + E_{2B}。
     ・図の吹きだしは 4 つ（E_{1A}・E_{2A}・E_{1B}・E_{2B}）。指す先が近いときは
       1つの吹きだしに2行でまとめる（drawPts・bubPts）。
     ・図の左上に凡例「1・2＝物体　A・B＝点」を出す。
     ・プログラムの中でも物体のキーは '1'・'2'（en2 の q[1]/q[2]、pts[].sym3[1]/[2]、p.who）。
       スライダーの変数名だけは m（物体1）・M（物体2）のまま（値の受けわたしに使うだけ）。 */
'use strict';

var WHO3 = ['1', '2'];                    /* 物体のキー（表示名と同じ） */
/* 記号：E_{1A} のような「物体・点」の添え字 */
function eSym3(who, pn) { return 'E_{' + who + pn + '}'; }
function kSym3(who, pn) { return 'K_{' + who + pn + '}'; }
function uSym3(who, pn) { return 'U_{' + who + pn + '}'; }
/* 質量の記号（KaTeX） */
function mSym3(who) { return 'm_' + who; }

/* 2物体ぶんのエネルギーをまとめる。
   a, b … { m: 質量, v: 速さ, h: 基準面からの高さ, sp: ばねの変形, w: 非保存力の仕事 }
   k … ばね定数（ばねがなければ 0 でよい）。ばねは a・b のうち sp を持つほうにつく。 */
function en2(k, a, b, extra) {
  function one(o) {
    var K = EN.K(o.m, o.v || 0), Ug = EN.Ug(o.m, o.h || 0);
    var Us = (k > 0 && o.sp) ? EN.Us(k, o.sp) : 0;
    return { m: o.m, v: o.v || 0, h: o.h || 0, sp: o.sp || 0,
      K: K, Ug: Ug, Us: Us, U: Ug + Us, E: K + Ug + Us, W: o.w || 0 };
  }
  var A = one(a), B = one(b), q = extra || {};
  q[1] = A; q[2] = B;                       /* 物体1・物体2 のぶん */
  q.K = A.K + B.K; q.Ug = A.Ug + B.Ug; q.Us = A.Us + B.Us;
  q.U = q.Ug + q.Us; q.E = q.K + q.U; q.W = A.W + B.W;
  /* 図の矢印などで使う「代表の速さ」。糸でつながっていれば 1 と 2 は同じ。 */
  if (q.v === undefined) q.v = A.v;
  return q;
}

/* ===== グラフ（2物体全体 → 物体1 だけ → 物体2 だけ）===== */
function twoBodyGraphs3(d) {
  function pick(who) {
    return function (m) { return who ? m[who] : m; };
  }
  function mk(who, key, short, title) {
    var g = pick(who);
    return {
      key: key, short: short, title: title, ylabel: 'エネルギー [J]',
      open: (who === null), H: who === null ? 208 : 176,
      /* 重なったとき下になる線から先に描く（E → U → K） */
      series: [
        { name: 'E = K + U', color: COL.eE, width: 3.2,
          f: function (m) { return g(m).E; },
          fillTo: function (v) { return g(d.sample(v, 0)).E; } },
        { name: 'U 位置エネルギー', color: COL.eU, dash: [7, 4],
          f: function (m) { return g(m).U; } },
        { name: 'K 運動エネルギー', color: COL.eK,
          f: function (m) { return g(m).K; } }
      ],
      legend: [{ name: 'K 運動エネルギー', color: COL.eK },
        { name: 'U 位置エネルギー', color: COL.eU, dash: [7, 4] },
        { name: 'E = K + U', color: COL.eE, width: 3.2 }],
      fml: function (v) {
        var a = g(d.sample(v, 0)), b = g(d.sample(v, d.tEnd(v)));
        var okc = cons3(d, v, who === null ? 'both' : 'each');
        var nm = (who === null) ? '\\text{2物体全体}' : ('\\text{物体' + who + ' だけ}');
        var e1 = (who === null) ? 'E' : ('E_' + who);
        if (okc) {
          return [nm + ':\\; ' + e1 + ' = K + U \\;(\\text{一定})',
            e1 + ' = ' + fmtE(a.E) + '\\ \\mathrm{J}\\;\\to\\;' + fmtE(b.E) + '\\ \\mathrm{J}',
            '\\text{変わらない}'];
        }
        /* 添え字は「物体・点」の順（E_{1B} − E_{1A}）。全体なら E_B − E_A */
        var eB = (who === null) ? 'E_B' : ('E_{' + who + 'B}'), eA = (who === null) ? 'E_A' : ('E_{' + who + 'A}');
        return [nm + ':\\; ' + eB + ' - ' + eA + ' = W_{\\text{非保存}}',
          e1 + ':\\;' + fmtE(a.E) + '\\ \\mathrm{J}\\;\\to\\;' + fmtE(b.E) + '\\ \\mathrm{J}',
          '\\Delta E = ' + fmtE(b.E - a.E) + '\\ \\mathrm{J}'];
      }
    };
  }
  return [
    mk(null, 'ALL', '2物体全体', '2物体全体の $K$・$U$・$E$　※まずここを見る'),
    mk('1', 'GA', '物体1 だけ', '物体1 だけの $K$・$U$・$E$'),
    mk('2', 'GB', '物体2 だけ', '物体2 だけの $K$・$U$・$E$')
  ];
}

/* ===== 保存するか（対象べつ）=====
   d.cons3 = { both: true/false/関数, each: true/false/関数 } */
function cons3(d, v, scope) {
  var c = d.cons3 || {};
  var q = (scope === 'each') ? c.each : c.both;
  if (typeof q === 'function') return !!q(v);
  return !!q;
}

/* ===== 6パターンの式 ===== */
var EQ3_SCOPES = [{ k: 'both', label: '2物体全体' }, { k: 'each', label: '1物体ずつ' }];
var EQ3_KINDS = [
  { k: 'cons', label: '力学的エネルギー保存則', sub: '非保存力の仕事がなければなりたつ' },
  { k: 'rel', label: '力学的エネルギー変化量（後－前）と非保存力の仕事の関係', sub: 'いつでもなりたつ' },
  { k: 'wk', label: '運動エネルギー変化量（後－前）と仕事の関係', sub: 'いつでもなりたつ' }
];

/* 点 p の、物体 who（'1'/'2'）の記号。pts[].sym3 は { 1: {K,Ug,Us}, 2: {…} } の形。
   pts[].sym（2物体全体の記号）は、Step 図など既存のしくみがそのまま使う。 */
function s3K(p, who) { var o = (p.sym3 || {})[who]; return (o && o.K) || '0'; }
function s3U(p, who) {
  var o = (p.sym3 || {})[who] || {}, g = o.Ug || '0', s = o.Us;
  return (s === undefined || s === null) ? g : (g === '0' ? s : (s === '0' ? g : g + ' + ' + s));
}
/* 2物体全体は「物体1 の分 ＋ 物体2 の分」 */
function s3Kboth(p) { return s3K(p, '1') + ' + ' + s3K(p, '2'); }
function s3Uboth(p) { return s3U(p, '1') + ' + ' + s3U(p, '2'); }
function q3(m, who) { return (who === 'both') ? m : m[who]; }

/* 1パターンぶんの中身を作る。who は 'both' / '1' / '2'。
   ★記号は E_{1A} のように「物体・点」の添え字★（第23回）
     2物体全体の保存則： E_{1A} + E_{2A} = E_{1B} + E_{2B}
     物体1 だけの保存則： K_{1A} + U_{1A} = K_{1B} + U_{1B}（成り立たないことが多い） */
function eq3One(d, v, A, B, kind, who) {
  var a = q3(A.m, who), b = q3(B.m, who);
  var sK = (who === 'both') ? s3Kboth : function (p) { return s3K(p, who); };
  var sU = (who === 'both') ? s3Uboth : function (p) { return s3U(p, who); };
  var nm = (who === 'both') ? '2物体全体' : ('物体' + who + ' だけ');
  var pa = A.name, pb = B.name;
  /* 記号の E・K・U（全体なら 2 つの和） */
  function E(pn) { return (who === 'both') ? eSym3('1', pn) + ' + ' + eSym3('2', pn) : eSym3(who, pn); }
  function Kk(pn) { return (who === 'both') ? kSym3('1', pn) + ' + ' + kSym3('2', pn) : kSym3(who, pn); }
  function KU(pn) {
    return (who === 'both')
      ? '(' + kSym3('1', pn) + ' + ' + uSym3('1', pn) + ') + (' + kSym3('2', pn) + ' + ' + uSym3('2', pn) + ')'
      : kSym3(who, pn) + ' + ' + uSym3(who, pn);
  }
  function inner(p) {
    return (who === 'both')
      ? '(' + s3K(p, '1') + ' + ' + s3U(p, '1') + ') + (' + s3K(p, '2') + ' + ' + s3U(p, '2') + ')'
      : '(' + sK(p) + ') + (' + sU(p) + ')';
  }
  var okc = cons3(d, v, who === 'both' ? 'both' : 'each');
  var dW = b.W - a.W;
  if (kind === 'cons') {
    return { ok: okc, who: nm,
      sym: E(pa) + ' \\;=\\; ' + E(pb),
      symKU: KU(pa) + ' \\;=\\; ' + KU(pb),
      sym2: inner(A) + ' \\;=\\; ' + inner(B),
      num: okc
        ? fmtE(a.K) + ' + ' + numTerm(a.U) + ' \\;=\\; ' + fmtE(b.K) + ' + ' + numTerm(b.U) +
          ' \\;=\\; ' + fmtE(b.E) + '\\ \\mathrm{J}'
        : fmtE(a.E) + ' \\;\\ne\\; ' + fmtE(b.E) + '\\ \\mathrm{J}',
      note: okc ? nm + 'では、仕事をするのが保存力だけなので $E$ はどこでも同じ。'
        : nm + 'では<b>成り立たない</b>。' + (who === 'both'
          ? '摩擦などの非保存力が仕事をしているため。' :
          '糸の張力（や摩擦力）がその物体に仕事をするため。') + '②を使う。' };
  }
  if (kind === 'rel') {
    return { ok: true, who: nm,
      sym: (who === 'both' ? '(' + E(pb) + ') - (' + E(pa) + ')' : E(pb) + ' - ' + E(pa)) +
        ' \\;=\\; W_{\\text{非保存}}',
      symKU: (who === 'both' ? '\\{' + KU(pb) + '\\} - \\{' + KU(pa) + '\\}'
        : '(' + KU(pb) + ') - (' + KU(pa) + ')') + ' \\;=\\; W_{\\text{非保存}}',
      sym2: '\\{' + inner(B) + '\\} - \\{' + inner(A) + '\\} \\;=\\; W_{\\text{非保存}}',
      num: fmtE(b.E) + ' - ' + numTerm(a.E) + ' \\;=\\; ' + fmtE(b.E - a.E) + '\\ \\mathrm{J}' +
        (Math.abs(dW) > 1e-9 ? ' \\;(= W_{\\text{非保存}})' : ''),
      note: 'これは<b>いつでも成り立つ</b>。' + (Math.abs(b.E - a.E) < 1e-9
        ? nm + 'では非保存力の仕事が 0 なので、右辺も 0（＝①の保存則）。'
        : nm + 'では非保存力が <b>' + fmtJ(b.E - a.E) + '</b> の仕事をしたので、その分だけ $E$ が変わった。') };
  }
  return { ok: true, who: nm,
    sym: (who === 'both' ? '(' + Kk(pb) + ') - (' + Kk(pa) + ')' : Kk(pb) + ' - ' + Kk(pa)) +
      ' \\;=\\; W_{\\text{すべての力}}',
    sym2: '(' + sK(B) + ') - (' + sK(A) + ') \\;=\\; W_{\\text{保存力}} + W_{\\text{非保存力}}',
    num: fmtE(b.K) + ' - ' + numTerm(a.K) + ' \\;=\\; ' + fmtE(b.K - a.K) + '\\ \\mathrm{J}',
    note: 'これも<b>いつでも成り立つ</b>。左辺は<b>運動エネルギーの変化だけ</b>、' +
      '右辺は<b>重力や弾性力（保存力）の仕事も入れた、すべての力の仕事</b>。' };
}

/* 選んだ1パターン（scope × kind）。'each' は物体1 と物体2 の2つを返す。 */
function eq3Pick(d, v, jj, scope, kind) {
  var ps = ptsOf(d, v);
  if (ps.length < 2) return [];
  var A = ps[0], B = ps[pairJ(d, v, jj)];
  if (scope === 'both') return [eq3One(d, v, A, B, kind, 'both')];
  return [eq3One(d, v, A, B, kind, '1'), eq3One(d, v, A, B, kind, '2')];
}

/* ボタンの ○ / ✕ */
function eq3Ok(d, v, scope, kind) {
  return (kind === 'cons') ? cons3(d, v, scope) : true;
}

/* いまのシムがケース1かケース2か */
function case3(d, v) {
  return cons3(d, v, 'both') ? 1 : 2;
}

/* =========================================================
   物理（モード3）
   ・糸でつながれた2物体は「1つの変数 x」で動く（糸は伸び縮みしない）。
   ・基準面は図に描いた水平線。どちらの物体の高さも、そこからはかる。
   ========================================================= */

/* 3-1 アトウッドの装置。滑車の両側に A(m) と B(M)、m < M。
   x は「物体1 が上る向き＝物体2 が下りる向き」を正。a = (m_2−m_1)g/(m_1+m_2)。
   ★千葉さんの指示（第21回）★ 基準面＝物体1 のはじめの位置（h_1 = 0）。
   物体2 ははじめ、そこから h（＝LEN）だけ高い所にいて、h だけ下りて基準面に着く。
   物体1 は h だけ上る。だから記号は h ひとつでよく、終わりの物体2 の U は 0 になる。
   （プログラムの中の hA・hB は物体1・物体2 の高さ。v.m＝m_1、v.M＝m_2） */
P.atw2 = {
  LEN: 1.6,
  a: function (v) { return (v.M - v.m) * G / (v.m + v.M); },
  T: function (v) { return 2 * v.m * v.M * G / (v.m + v.M); },
  tEnd: function (v) {
    var a = Math.abs(P.atw2.a(v));
    return (a < 1e-9) ? 2.4 : Math.min(6, Math.sqrt(2 * P.atw2.LEN / a));
  },
  sample: function (v, t) {
    var a = P.atw2.a(v);
    t = Math.min(Math.max(0, t), P.atw2.tEnd(v));
    var x = 0.5 * a * t * t, sp = Math.abs(a * t), h = P.atw2.LEN;
    return en2(0,
      { m: v.m, v: sp, h: x },
      { m: v.M, v: sp, h: h - x },
      { x: x, acc: a, Tn: P.atw2.T(v), v: sp, hA: x, hB: h - x });
  }
};

/* 3-2 なめらかな水平面の上の A(m) を、つるした B(M) が糸と滑車で引く。
   a = m_2g/(m_1+m_2)、T = m_1m_2g/(m_1+m_2)。物体1 の高さは変わらない（台の上）。
   基準面は「物体2 が下りきる高さ」。物体1 は台の高さ HT のところにいる。 */
P.pul2 = {
  LEN: 1.6, HT: 1.9,
  a: function (v) { return v.M * G / (v.m + v.M); },
  T: function (v) { return v.m * v.M * G / (v.m + v.M); },
  tEnd: function (v) { return Math.min(6, Math.sqrt(2 * P.pul2.LEN / P.pul2.a(v))); },
  sample: function (v, t) {
    var a = P.pul2.a(v);
    t = Math.min(Math.max(0, t), P.pul2.tEnd(v));
    var x = 0.5 * a * t * t, sp = a * t;
    return en2(0,
      { m: v.m, v: sp, h: P.pul2.HT },
      { m: v.M, v: sp, h: P.pul2.LEN - x },
      { x: x, acc: a, Tn: P.pul2.T(v), v: sp, hB: P.pul2.LEN - x });
  }
};

/* 糸の張力は「物体1 には正・物体2 には負」で、大きさも進んだ距離も同じ。
   だから【2物体全体で見ると仕事の合計は 0】。これがモード3の要。 */
var F_T2 = { key: 'T', name: '糸の張力（物体1 と物体2 の合計）', sym: 'S', color: COL.hand,
  w: function () { return 0; },
  how: '張力は<b>物体1 には動く向きと同じ向き（正の仕事）、物体2 には逆向き（負の仕事）</b>にはたらく。',
  wsym: 'W_S = S\\,x + (-S\\,x) = 0',
  why: '張力は<b>物体1 には正、物体2 には負</b>の仕事をする。大きさも進んだ距離も同じなので、' +
    '<b>2つ合わせると 0</b>。だから2物体全体では力学的エネルギーが保存する。' };

/* 物体2 の大きさ（質量 M＝m_2 で決める）。mSize は変数名 'm' しか見ないので、にせの定義でだます。 */
function mSizeB(MDef, M) { return mSize({ vars: [{ k: 'm', def: MDef }] }, { m: M }); }
/* 力の矢印の縮尺。★いちばん重い物体の重力が 46 px★ になるようにそろえる
   （前は 26 px にしていて、既定の設定だと矢印が小さすぎて見えなかった。千葉さんの指摘） */
function fScale3(v, base) {
  /* ★第23回★ base（px）は DEFS[].fBase で変えられる。摩擦のあるシム（3-5・3-6）は、
     動摩擦力が重力よりずっと小さいので 46 px では見えず、60 px にしてある。 */
  return (base || 46) / Math.max(1e-6, G * Math.max(v.m, v.M));
}

/* 2物体の質量スライダー（モード3で共通） */
function twoMass3(mDef, MDef) {
  return [
    { k: 'm', label: '物体1 の質量 $m_1$', unit: ' kg', min: 1.0, max: 3.0, step: 0.5, dec: 1, def: mDef },
    { k: 'M', label: '物体2 の質量 $m_2$', unit: ' kg', min: 1.0, max: 4.0, step: 0.5, dec: 1, def: MDef }
  ];
}

/* ============ 3-1 アトウッド（★第20回・新規★）============ */
DEFS['m3-1'] = {
  id: 'm3-1', mode: 3, tab: '3-1 アトウッド',
  title: '3-1　アトウッドの装置（滑車の両側におもり）',
  sub: 'なめらかに回る軽い滑車に軽い糸をかけ、両端に物体1（質量 $m_1$）と物体2（質量 $m_2$）をつるします。' +
    '$m_1 < m_2$ なら物体2 が下り、物体1 が上ります。糸は伸びないので<b>2つの速さはいつも同じ</b>。' +
    '糸の張力は物体1 には正の仕事、物体2 には負の仕事をするので、<b>1物体ずつ見ると力学的エネルギーは保存しません</b>。' +
    'でも<b>2つ合わせると、張力のした仕事の合計は 0</b> なので、<b>2物体全体では保存します</b>（ケース1）。',
  cw: 660, ch: 400,
  vis: ['F', 'V', 'A'],
  mainVars: ['m', 'M'], mainVarFocus: 'M',
  /* ★m_1 < m_2 になる範囲★（物体2 が下りて物体1 が上る図なので） */
  vars: [
    { k: 'm', label: '物体1 の質量 $m_1$', unit: ' kg', min: 1.0, max: 2.0, step: 0.5, dec: 1, def: 1.5 },
    { k: 'M', label: '物体2 の質量 $m_2$', unit: ' kg', min: 2.5, max: 4.0, step: 0.5, dec: 1, def: 3.0 }
  ],
  actions: [
    { label: '質量差を小さくする（m₁＝2, m₂＝2.5）', fn: function (s) { s.v.m = 2; s.v.M = 2.5; },
      is: function (v) { return v.m === 2 && v.M === 2.5; },
      next: function (s) { return s._played && !(s.v.m === 2 && s.v.M === 2.5); } },
    { label: '物体2 をうんと重くする（m₂＝4）', fn: function (s) { s.v.M = 4; },
      is: function (v) { return v.M === 4; } },
    { label: 'はじめの設定にもどす', fn: function (s) { s.v.m = 1.5; s.v.M = 3; },
      is: function (v) { return v.m === 1.5 && v.M === 3; } }
  ],
  cons: true,
  cons3: { both: true, each: false },
  forces: [{ key: 'g',
    how: '重力は<b>物体2 には動く向きと同じ（正の仕事 $+m_2gh$）、物体1 には逆（負の仕事 $-m_1gh$）</b>。合計は $(m_2-m_1)gh$ で正。' },
    F_T2],
  hintFig: '<b>物体1 の $E$ は増え、物体2 の $E$ は減る。でも合計はずっと同じ</b>',
  datum: '物体1 のはじめの位置（図の $h=0$ の線）。物体2 はそこから $h$ だけ高い所から下りる',
  hint2: '<b>次は</b>：$m_2$ を変えて、<b>2物体全体の $E$ がいつも水平</b>なこと、' +
    'そして<b>物体1 だけ・物体2 だけのグラフは水平にならない</b>ことを見くらべよう。',
  ptSide: 'row',
  tEnd: function (v) { return P.atw2.tEnd(v); },
  sample: function (v, t) { return P.atw2.sample(v, t); },
  pts: [
    { name: 'A', jp: 'はじめ（静かにはなす）', t: function () { return 0; },
      sym: { K: '0', Ug: '0 + m_2gh' },
      sym3: { 1: { K: '0', Ug: '0' }, 2: { K: '0', Ug: 'm_2gh' } } },
    { name: 'B', jp: '物体2 が下りきったとき', t: function (v) { return P.atw2.tEnd(v); },
      sym: { K: '\\tfrac{1}{2}(m_1+m_2)v^2', Ug: 'm_1gh + 0' },
      sym3: { 1: { K: '\\tfrac{1}{2}m_1v^2', Ug: 'm_1gh' },
        2: { K: '\\tfrac{1}{2}m_2v^2', Ug: '0' } } }
  ],
  draw: function (ctx, s, t, W, H) {
    var d = DEFS['m3-1'], v = V(s), m = d.sample(v, t);
    var gy = H - 40 - PTBAND, SC = 62, cx = (W - 96) * 0.5, pr = 30, gap = pr;
    function Y(h) { return gy - h * SC; }
    var r = 13 * mSize(d, v), rB = 13 * mSizeB(3.0, v.M);
    var topH = P.atw2.LEN + 1.4, py = Y(topH);
    var xA = cx - gap, xB = cx + gap;
    /* 物体の場所（mm＝その時刻の sample）。中心と大きさ。印は外がわ（左／右） */
    /* ○A ○B の印は「上のはしの左どなり」（糸の左、S の字の反対がわ）。
       左右の外がわは v・a の矢印と h の寸法でふさがっている（第23回） */
    function posOf(mm, who) {
      if (who === '1') return { x: xA, y: Y(mm.hA) - r, bw: 2 * r, bh: 2 * r, mk: { x: xA - 11, y: Y(mm.hA) - 2 * r - 12 } };
      return { x: xB, y: Y(mm.hB) - rB, bw: 2 * rB, bh: 2 * rB, mk: { x: xB - 11, y: Y(mm.hB) - 2 * rB - 12 } };
    }

    ground(ctx, 20, W - 96, gy);
    datumLine(ctx, 20, W - 96, gy, '基準面 h = 0', true, true);
    legend3(ctx);
    /* 天井と滑車 */
    ctx.save();
    ctx.fillStyle = '#d7dde4'; ctx.fillRect(cx - 56, py - 40, 112, 14);
    ctx.strokeStyle = '#8b949e'; ctx.lineWidth = 1.4; ctx.strokeRect(cx - 56, py - 40, 112, 14);
    ctx.beginPath(); ctx.moveTo(cx, py - 26); ctx.lineTo(cx, py - pr); ctx.stroke();
    ctx.restore();
    pulleyWheel(ctx, cx, py, pr);
    /* 糸は滑車のふちを通って、それぞれのおもりの【上のはし】につながる */
    var yA = Y(m.hA), yB = Y(m.hB);
    ctx.save();
    ctx.strokeStyle = COL.hand; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(xA, py); ctx.lineTo(xA, yA - 2 * r); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xB, py); ctx.lineTo(xB, yB - 2 * rB); ctx.stroke();
    ctx.restore();
    /* ★糸は車輪の【上】を通る★（第23回・千葉さんの指摘。前は π→0 を反時計まわりに描いて
       下半分の弧になっていた）。canvas は y が下向きなので、上半分は π → 2π を時計まわり（3π/2 が頂点）。 */
    stringArc(ctx, cx, py, pr, Math.PI, 2 * Math.PI);
    /* おもり */
    blockShape(ctx, xA, yA - r, 0, 2 * r, 2 * r, '#e8eef5');
    blockShape(ctx, xB, yB - rB, 0, 2 * rB, 2 * rB, '#f3e8ee');
    /* ★第23回★ 物体の名前 1・2 は【物体の中】に書く（外に書くと ○A ○B の印や矢印とぶつかる） */
    /* まん中に書くと力の矢印の根もとにかくれるので、右上の角に書く（左上は ○A ○B の印が通る） */
    label(ctx, '1', xA + r - 7, yA - 2 * r + 8, { size: 11, color: COL.sub });
    label(ctx, '2', xB + rB - 7, yB - 2 * rB + 8, { size: 11, color: COL.sub });
    marks3(ctx, d, v, posOf);
    /* ★第25回★ スタート時は物体2 を下から手で支えている（basics の 1-11 と同じ）。
       吹きだしは手の下（○B の印と右の h の寸法線をよけて dx=+64・dy=58。寸法線は 128 px 右へ） */
    releaseHand(ctx, t, xB, yB + 2, { side: 'up', dx: 64, dy: 58 });
    /* 高さの寸法（左右の外がわ） */
    heightDim(ctx, xA - r - 96, yA - r, gy, 'h = ' + fmt(m.hA, 2) + ' m', xA - r, true);
    heightDim(ctx, xB + rB + 128, yB - rB, gy, 'h = ' + fmt(m.hB, 2) + ' m', xB + rB, true);   /* 第25回：96 → 128（手の吹きだしをよける） */

    /* 力・速度・加速度 */
    var fs = fScale3(v), Tn = m.Tn;
    /* (x, cy)＝おもりの中心、rr＝半分の高さ。
       ★張力の作用点は「糸がついている所」＝おもりの上のはし★（千葉さんの指摘） */
    function fAt(x, cy, rr, mass, sym) {
      arrow(ctx, x, cy, x, cy + mass * G * fs, 'force');
      label(ctx, sym, x, cy + mass * G * fs + 11, { size: 11.5, color: COL.force });
      arrow(ctx, x, cy - rr, x, cy - rr - Tn * fs, 'force', 1, COL.hand);
      label(ctx, 'S', x + 12, cy - rr - Tn * fs + 6,
        { align: 'left', size: 11.5, color: COL.hand });
    }
    if (s.o.showF) { fAt(xA, yA - r, r, v.m, 'm_1g'); fAt(xB, yB - rB, rB, v.M, 'm_2g'); }
    if (s.o.showV && m.v > 0.02) {
      var vl = vArrowLen(m.v, Math.max(0.5, d.sample(v, d.tEnd(v)).v), 44);
      var sgA = (m.acc >= 0) ? -1 : 1;          /* 物体1 は上る（acc > 0 のとき） */
      var vaA = velArrow(ctx, xA - r - 16, yA - r, -1, 0, 12, 0, sgA, vl);
      label(ctx, 'v', vaA.x - 11, vaA.y, { size: 11.5, color: COL.vel, align: 'right' });
      var vaB = velArrow(ctx, xB + rB + 16, yB - rB, 1, 0, 12, 0, -sgA, vl);
      label(ctx, 'v', vaB.x + 11, vaB.y, { size: 11.5, color: COL.vel, align: 'left' });
    }
    if (s.o.showA) {
      if (Math.abs(m.acc) > 0.02) {
        drawAcc(ctx, xA - r - 16, yA - r, 0, -m.acc, { nx: -1, ny: 0, off: 44, max: 52 });
        drawAcc(ctx, xB + rB + 16, yB - rB, 0, m.acc, { nx: 1, ny: 0, off: 44, max: 52 });
      } else {
        label(ctx, 'a = 0', cx, Y(P.atw2.LEN) - 40, { size: 11.5, color: COL.acc, avoid: true });
      }
    }
    drawClock(ctx, W, t);
    drawEnergyBar(ctx, d, s, t, W, H, m);
    ptRow(gy + 30);
    drawPts(ctx, d, s, t, map3(d, v, t, posOf));
  },
  resItems: function (v) {
    return [
      { k: '加速度（式 $\\dfrac{(m_2-m_1)g}{m_1+m_2}$）', v: fmt(P.atw2.a(v), 2) + ' m/s²' },
      { k: '糸の張力（式 $\\dfrac{2m_1m_2g}{m_1+m_2}$）', v: fmt(P.atw2.T(v), 1) + ' N' },
      { k: '下りきったときの速さ', v: fmt(P.atw2.sample(v, P.atw2.tEnd(v)).v, 2) + ' m/s' }
    ];
  },
  info: function (s, t) {
    var v = V(s), m = DEFS['m3-1'].sample(v, t);
    return [
      ['物体1 が上った高さ', fmt(m.hA, 2) + ' m'],
      ['物体2 の高さ（基準面から）', fmt(m.hB, 2) + ' m'],
      ['糸の張力 $S$', fmt(m.Tn, 1) + ' N']
    ];
  },
  eq: function (s) {
    var v = V(s);
    return '\\text{2物体全体：}\\;m_2gh = \\tfrac{1}{2}(m_1+m_2)v^2 + m_1gh \\;\\Rightarrow\\; v = ' +
      fmt(P.atw2.sample(v, P.atw2.tEnd(v)).v, 2) + '\\ \\mathrm{m/s}';
  },
  note: '<b>糸の張力 $S$ は、物体1 には正の仕事、物体2 には負の仕事をします。</b>' +
    '大きさは同じで、進んだ距離も同じなので、<b>2つを合わせると仕事の合計は 0</b>。' +
    'だから 2物体全体では $E$ が保存し、1物体ずつでは保存しません。これが<b>ケース1</b>です。'
};


/* =========================================================
   3-2 / 3-3 / 3-5 の物理と絵は「台＋滑車＋つるした物体2」で共通。
   絵は basics-of-motion-on-plane.html の 1-10 と同じ描き方にそろえる
   （滑車は小さく、台のはしに支柱でとりつけ、糸は滑車のふちを通す）。
   ========================================================= */
/* ★台の高さ HT は「物体2 のはじめの高さ LEN ＋ 糸の余裕 0.9 m」★（第22回）
   前は 1.9 m で、はじめの物体2 が滑車にくっついて見えた（千葉さんの指摘）。 */
var RIG = { HT: 2.5, LEN: 1.6, SC: 70, PR: 12, AX0: 176, WALLX: 62 };

/* 3-3 ばね＋糸と滑車。壁 ─ ばね ─ 物体1 ─（滑車）─ 物体2。
   (m+M)x'' = Mg − kx なので、x_eq = Mg/k を中心とする単振動。
   x(t) = x_eq(1 − cos ωt)、ω = √(k/(m+M))。いちばん下は x = 2x_eq（速さ 0）。 */
P.pulSpr = {
  om: function (v) { return Math.sqrt(v.k / (v.m + v.M)); },
  xeq: function (v) { return v.M * G / v.k; },
  vMax: function (v) { return P.pulSpr.xeq(v) * P.pulSpr.om(v); },
  t1: function (v) { return Math.PI / 2 / P.pulSpr.om(v); },      /* つりあいの位置（速さ最大） */
  tLow: function (v) { return Math.PI / P.pulSpr.om(v); },        /* 1回目のいちばん下（速さ 0） */
  /* ★2.5 往復してから止める★（千葉さんの指示・第21回）5π/ω ＝ 3回目のいちばん下 */
  tEnd: function (v) { return 5 * Math.PI / P.pulSpr.om(v); },
  sample: function (v, t) {
    var om = P.pulSpr.om(v), xe = P.pulSpr.xeq(v);
    t = Math.min(Math.max(0, t), P.pulSpr.tEnd(v));
    var x = xe * (1 - Math.cos(om * t)), sp = xe * om * Math.sin(om * t);
    return en2(v.k,
      { m: v.m, v: sp, h: RIG.HT, sp: x },        /* ばねは物体1 についている（伸び x） */
      { m: v.M, v: sp, h: RIG.LEN - x },
      { x: x, acc: (v.M * G - v.k * x) / (v.m + v.M), Tn: v.m * (v.M * G - v.k * x) / (v.m + v.M) + v.k * x,
        v: sp, hB: RIG.LEN - x });
  }
};

/* 3-5 摩擦のある水平面。a = (m_2 g − μ'm_1 g)/(m_1+m_2)。動摩擦力は物体1 に左向き。 */
P.pulFr = {
  /* ★第23回★ 物体2 が軽くて動きだせない設定（m_2 g ≤ μ'm_1 g）では a = 0 とする（静止摩擦でつりあう）。
     前は負の a で逆向きに動いてしまっていた。 */
  a: function (v) { return Math.max(0, (v.M * G - v.mu * v.m * G) / (v.m + v.M)); },
  stuck: function (v) { return (v.M * G - v.mu * v.m * G) <= 1e-9; },
  T: function (v) { return P.pulFr.stuck(v) ? v.M * G : v.m * P.pulFr.a(v) + v.mu * v.m * G; },
  tEnd: function (v) {
    if (P.pulFr.stuck(v)) return 1.2;
    return Math.min(8, Math.sqrt(2 * RIG.LEN / Math.max(0.05, P.pulFr.a(v))));
  },
  sample: function (v, t) {
    var a = P.pulFr.a(v);
    t = Math.min(Math.max(0, t), P.pulFr.tEnd(v));
    var x = 0.5 * a * t * t, sp = a * t, wf = -v.mu * v.m * G * x;   /* 摩擦がした仕事（負） */
    return en2(0,
      { m: v.m, v: sp, h: RIG.HT, w: wf },
      { m: v.M, v: sp, h: RIG.LEN - x },
      { x: x, acc: a, Tn: P.pulFr.T(v), v: sp, hB: RIG.LEN - x, fr: v.mu * v.m * G, Wf: wf });
  }
};

/* 台＋滑車＋つるした物体2 の絵。o = { spring: ばねを描くか, mu: 摩擦係数（0 なら描かない） } */
function rigDraw(ctx, d, s, t, W, H, o) {
  var v = V(s), m = d.sample(v, t), SC = RIG.SC, gy = H - 40 - PTBAND;
  function Y(h) { return gy - h * SC; }
  var kA = mSize(d, v), bw = 40 * kA, bh = 28 * kA;
  var kB = mSizeB(1.0, v.M), bwB = 36 * kB, bhB = 26 * kB;
  var pr = RIG.PR, arm = pr * 1.9;
  var PX = W - 96 - 150, ty = Y(RIG.HT), PY = ty + pr - bh / 2, cnX = PX - arm;
  var ax = RIG.AX0 + m.x * SC, cyA = ty - bh / 2;
  var bxB = PX + pr, byB = Y(m.hB);
  var wallX = RIG.WALLX, tx0 = wallX - 10;
  /* ★第23回★ その時刻の物体の場所（吹きだし・○A○B の印・ゴースト用）
     物体1 の印は物体の左上（名前 '1' は真上にあるので）、物体2 の印は物体の右下 */
  function posOf(mm, who) {
    if (who === '1') {
      /* 物体1 の印は【台の天板のすぐ下・少し右】。横や上に置くと、動く物体の名前や矢印が通るたびに重なる。
         真下だと重力の矢印（天板をつきぬけて下へ）と重なるので 22 px 右へ */
      var x1 = RIG.AX0 + mm.x * SC;
      return { x: x1, y: cyA, bw: bw, bh: bh, mk: { x: x1 + 22, y: ty + 13 + 12 } };
    }
    /* 物体2 の印は左上（右は速度・加速度の矢印、下は床にぶつかる）。名前 '2' より上に離す */
    var y2 = Y(mm.hB) - bhB / 2;
    return { x: bxB, y: y2, bw: bwB, bh: bhB, mk: { x: bxB - bwB / 2 - 14, y: y2 - bhB / 2 - 20 } };
  }

  ground(ctx, 20, W - 96, gy);
  datumLine(ctx, 20, W - 96, gy, '基準面 h = 0', true, true);
  legend3(ctx);
  /* 台（天板＋2本の脚） */
  ctx.save();
  ctx.fillStyle = '#eef1f4'; ctx.strokeStyle = '#8b949e'; ctx.lineWidth = 1.4;
  ctx.fillRect(tx0, ty, cnX - tx0, 13); ctx.strokeRect(tx0, ty, cnX - tx0, 13);
  ctx.fillRect(tx0 + 10, ty + 13, 15, gy - ty - 13);
  ctx.strokeRect(tx0 + 10, ty + 13, 15, gy - ty - 13);
  ctx.fillRect(cnX - 26, ty + 13, 15, gy - ty - 13);
  ctx.strokeRect(cnX - 26, ty + 13, 15, gy - ty - 13);
  ctx.restore();
  /* あらい面のときは、台の上面にざらざらの印。★左→右に渡して side は 1（印は面の下）★ */
  if (o.mu) hatchLine(ctx, tx0, ty, cnX, ty, 1);
  /* 壁とばね（3-3） */
  if (o.spring) {
    ctx.save();
    ctx.fillStyle = '#d7dde4'; ctx.fillRect(wallX - 16, ty - 92, 16, 92);
    ctx.strokeStyle = '#8b949e'; ctx.lineWidth = 1.4; ctx.strokeRect(wallX - 16, ty - 92, 16, 92);
    ctx.restore();
    spring(ctx, wallX, cyA, ax - bw / 2, cyA, { coils: 10, r: 9, color: COL.hand, lw: 2 });
  }
  /* 滑車（台のはしに支柱でとりつける）と糸 */
  pulleyArm(ctx, cnX, ty, PX, PY);
  ctx.save();
  ctx.strokeStyle = COL.hand; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + bw / 2, cyA); ctx.lineTo(PX, PY - pr); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bxB, PY); ctx.lineTo(bxB, byB - bhB); ctx.stroke();
  ctx.restore();
  /* ★車輪を先に描き、糸の円弧をその上に重ねる★（逆だと車輪が糸をかくす。第21回の直し） */
  pulleyWheel(ctx, PX, PY, pr);
  stringArc(ctx, PX, PY, pr, -Math.PI / 2, 0);
  /* 物体 */
  blockShape(ctx, ax, cyA, 0, bw, bh, '#e8eef5');
  blockShape(ctx, bxB, byB - bhB / 2, 0, bwB, bhB, '#f3e8ee');
  /* ★第23回★ 物体の名前 1・2 は【物体の中】に書く（外に書くと ○A ○B の印や矢印とぶつかる） */
  /* まん中に書くと力の矢印の根もとにかくれるので、左上の角に書く */
  label(ctx, '1', ax - bw / 2 + 8, cyA - bh / 2 + 8, { size: 11, color: COL.sub });
  label(ctx, '2', bxB - bwB / 2 + 8, byB - bhB + 8, { size: 11, color: COL.sub });
  marks3(ctx, d, v, posOf);
  /* ★第25回★ スタート時は物体2 を下から手で支えている（basics の 1-11 と同じ）。
     吹きだしは手の下（左の ○B の印と右の h_2 の寸法線のあいだに dx=+44、m_2g の字の下 dy=58） */
  releaseHand(ctx, t, bxB, byB + 2, { side: 'up', dx: 44, dy: 58 });
  /* 高さ */
  heightDim(ctx, tx0 - 40, ty, gy, 'h_1 = ' + fmt(RIG.HT, 2) + ' m', tx0, true);
  heightDim(ctx, bxB + bwB / 2 + 92, byB, gy, 'h_2 = ' + fmt(m.hB, 2) + ' m', bxB + bwB / 2, true);
  /* 進んだ距離（速度 −40・加速度 −76 の帯より上に置く） */
  if (o.mu && P.pulFr.stuck(v)) {
    label(ctx, '物体2 が軽すぎて動きだせません（摩擦力とつりあう）', 28, 40,
      { size: 11.5, color: COL.sub, align: 'left', avoid: true });
  }
  if (m.x > 0.01) {
    arrow(ctx, RIG.AX0, ty - bh - 106, ax, ty - bh - 106, 'dim');
    label(ctx, (o.spring ? 'ばねの伸び x = ' : 'x = ') + fmt(m.x, 2) + ' m',
      (RIG.AX0 + ax) / 2, ty - bh - 117, { size: 11, color: COL.dim });
  }

  var fs = fScale3(v, d.fBase), Tn = m.Tn;
  function fA() {
    arrow(ctx, ax, cyA, ax, cyA + v.m * G * fs, 'force');
    label(ctx, 'm_1g', ax, cyA + v.m * G * fs + 11, { size: 11.5, color: COL.force });
    arrow(ctx, ax, ty, ax, ty - v.m * G * fs, 'force', 1, COL.norm);
    label(ctx, 'N', ax - bw / 2 - 8, ty - v.m * G * fs + 4,
      { align: 'right', size: 11.5, color: COL.norm });
    arrow(ctx, ax + bw / 2, cyA, ax + bw / 2 + Tn * fs, cyA, 'force', 1, COL.hand);
    label(ctx, 'S', ax + bw / 2 + Tn * fs + 9, cyA - 8,
      { align: 'left', size: 11.5, color: COL.hand });
    if (o.spring && m.x > 0.004) {
      var fl = clamp(v.k * m.x * fs, 6, 76);
      arrow(ctx, ax - bw / 2, cyA, ax - bw / 2 - fl, cyA, 'force', 1, COL.hand);
      label(ctx, '弾性力 kx', ax - bw / 2 - fl / 2, cyA - 15, { size: 11, color: COL.hand });
    }
    if (o.mu && m.v > 0.02) {
      var fr = m.fr * fs;
      arrow(ctx, ax, ty - 3, ax - fr, ty - 3, 'force', 1, COL.fric);
      label(ctx, "μ'N", ax - fr - 9, ty - 16, { align: 'right', size: 11.5, color: COL.fric });
    }
  }
  function fB() {
    arrow(ctx, bxB, byB - bhB / 2, bxB, byB - bhB / 2 + v.M * G * fs, 'force');
    label(ctx, 'm_2g', bxB, byB - bhB / 2 + v.M * G * fs + 11, { size: 11.5, color: COL.force });
    arrow(ctx, bxB, byB - bhB, bxB, byB - bhB - Tn * fs, 'force', 1, COL.hand);
    label(ctx, 'S', bxB + 12, byB - bhB - Tn * fs + 6,
      { align: 'left', size: 11.5, color: COL.hand });
  }
  if (s.o.showF) { fA(); fB(); }
  if (s.o.showV && m.v > 0.02) {
    var vl = vArrowLen(m.v, Math.max(0.5, d.sample(v, d.tEnd(v) * 0.999).v), 44);
    var vaA = velArrow(ctx, ax, cyA, 0, -1, bh / 2 + 40, 1, 0, vl);
    label(ctx, 'v', vaA.tx + 10, vaA.ty, { size: 11.5, color: COL.vel });
    var vaB = velArrow(ctx, bxB + bwB / 2 + 16, byB - bhB / 2, 1, 0, 12, 0, 1, vl);
    label(ctx, 'v', vaB.x + 11, vaB.y, { size: 11.5, color: COL.vel, align: 'left' });
  }
  if (s.o.showA) {
    if (Math.abs(m.acc) > 0.02) {
      drawAcc(ctx, ax, cyA, m.acc, 0, { nx: 0, ny: -1, off: bh / 2 + 76 });
      drawAcc(ctx, bxB + bwB / 2 + 16, byB - bhB / 2, 0, m.acc, { nx: 1, ny: 0, off: 44, max: 52 });
    } else {
      label(ctx, 'a = 0', ax, cyA - bh / 2 - 76, { size: 11.5, color: COL.acc, avoid: true });
    }
  }
  drawClock(ctx, W, t);
  drawEnergyBar(ctx, d, s, t, W, H, m);
  ptRow(gy + 30);
  /* ★吹きだしは「その点でのその物体の場所」を指す★（第21回の指摘 → 第23回に 4 つへ） */
  drawPts(ctx, d, s, t, map3(d, v, t, posOf));
}

/* くらべる点の作り方（モード3で共通）。全体の記号と、物体べつの記号をいっしょに作る。
   K1/U1＝物体1、K2/U2＝物体2、Us1＝物体1 についたばねの U_k、Ktot＝全体の K をまとめて書くとき */
function pt3(name, jp, tf, K1, U1, K2, U2, Us1, Ktot) {
  var sym3 = { 1: { K: K1, Ug: U1 }, 2: { K: K2, Ug: U2 } };
  if (Us1) sym3[1].Us = Us1;
  var K = Ktot || ((K1 === '0' && K2 === '0') ? '0' : (K1 + ' + ' + K2));
  return { name: name, jp: jp, t: tf,
    sym: { K: K, Ug: U1 + ' + ' + U2, Us: Us1 || null }, sym3: sym3 };
}

/* ============ 3-2 なめらかな水平面上の、糸と滑車 ============ */
DEFS['m3-2'] = {
  id: 'm3-2', mode: 3, tab: '3-2 糸と滑車',
  title: '3-2　2物体（なめらかな水平面上の、糸と滑車）',
  sub: 'なめらかな水平面の上の物体1（質量 $m_1$）に軽い糸をつけ、台のはしのなめらかな滑車を通して、' +
    '他端に物体2（質量 $m_2$）をつるします。静かにはなすと物体2 が下り、物体1 が右へ引かれます。' +
    '糸は伸びないので<b>2つの速さはいつも同じ</b>。<b>物体1 は高さが変わらない</b>ので、' +
    '位置エネルギーが減るのは物体2 だけ。それでも<b>2物体全体では $E$ が保存します</b>（ケース1）。',
  cw: 700, ch: 460,
  vis: ['F', 'V', 'A'],
  mainVars: ['m', 'M'], mainVarFocus: 'M',
  vars: twoMass3(2.0, 1.0),
  actions: [
    { label: '物体2 を重くする（m₂＝3 kg）', fn: function (s) { s.v.M = 3; },
      is: function (v) { return v.M === 3; },
      next: function (s) { return s._played && s.v.M !== 3; } },
    { label: '物体1 を軽くする（m₁＝1 kg）', fn: function (s) { s.v.m = 1; },
      is: function (v) { return v.m === 1; } },
    { label: 'はじめの設定にもどす', fn: function (s) { s.v.m = 2; s.v.M = 1; },
      is: function (v) { return v.m === 2 && v.M === 1; } }
  ],
  cons: true, cons3: { both: true, each: false },
  forces: ['g', 'N', F_T2],
  hintFig: '<b>物体2 の $U$ が減った分が、物体1 と物体2 の $K$ になる</b>',
  datum: '物体2 が下りきる高さ（図の $h=0$ の線）',
  hint2: '<b>次は</b>：$m_2$ を変えて、<b>2物体全体の $E$ は水平のまま</b>、' +
    'でも<b>物体1 だけの $E$ は増え、物体2 だけの $E$ は減る</b>ことを見くらべよう。',
  ptSide: 'row',
  tEnd: function (v) { return P.pul2.tEnd(v); },
  sample: function (v, t) { return P.pul2.sample(v, t); },
  /* 記号：h_1＝物体1 の高さ（変わらない）、h_{2A}・h_{2B}＝物体2 の A 点・B 点での高さ */
  pts: [
    pt3('A', 'はじめ（静かにはなす）', function () { return 0; },
      '0', 'm_1gh_1', '0', 'm_2gh_{2A}'),
    pt3('B', '物体2 が下りきったとき', function (v) { return P.pul2.tEnd(v); },
      '\\tfrac{1}{2}m_1v^2', 'm_1gh_1', '\\tfrac{1}{2}m_2v^2', 'm_2gh_{2B}',
      null, '\\tfrac{1}{2}(m_1+m_2)v^2')
  ],
  draw: function (ctx, s, t, W, H) { rigDraw(ctx, DEFS['m3-2'], s, t, W, H, {}); },
  resItems: function (v) {
    return [
      { k: '加速度（式 $\\dfrac{m_2g}{m_1+m_2}$）', v: fmt(P.pul2.a(v), 2) + ' m/s²' },
      { k: '糸の張力（式 $\\dfrac{m_1m_2g}{m_1+m_2}$）', v: fmt(P.pul2.T(v), 1) + ' N' },
      { k: '物体2 が下りきったときの速さ', v: fmt(P.pul2.sample(v, P.pul2.tEnd(v)).v, 2) + ' m/s' }
    ];
  },
  info: function (s, t) {
    var v = V(s), m = DEFS['m3-2'].sample(v, t);
    return [['進んだ距離 $x$', fmt(m.x, 2) + ' m'],
      ['物体2 の高さ $h_2$', fmt(m.hB, 2) + ' m'], ['糸の張力 $S$', fmt(m.Tn, 1) + ' N']];
  },
  eq: function (s) {
    return '\\text{2物体全体：}\\;\\tfrac{1}{2}(m_1+m_2)v^2 = m_2g\\,x \\;\\Rightarrow\\; v = ' +
      fmt(P.pul2.sample(V(s), P.pul2.tEnd(V(s))).v, 2) + '\\ \\mathrm{m/s}';
  },
  note: '<b>物体1 は高さが変わらない</b>ので $U_1$ は一定。減るのは $U_2$ だけです。' +
    'それでも <b>物体1 だけを見ると $E_1$ は増え、物体2 だけを見ると $E_2$ は減ります</b>' +
    '（糸の張力が物体1 には正、物体2 には負の仕事をするから）。合計すると張力の仕事は 0 なので、' +
    '<b>2物体全体では $E$ が保存</b>します。これが<b>ケース1</b>です。'
};

/* ============ 3-3 なめらかな水平面上の、ばねと糸と滑車 ============ */
DEFS['m3-3'] = {
  id: 'm3-3', mode: 3, tab: '3-3 ばねと糸と滑車',
  title: '3-3　2物体（なめらかな水平面上の、ばねと糸と滑車）',
  sub: '3-2 の物体1 を、さらに<b>壁につけたばね</b>（ばね定数 $k$）につないだものです。' +
    'はじめ、ばねは自然の長さ。静かにはなすと物体2 が下り、物体1 は右へ動いて<b>ばねを伸ばします</b>。' +
    '仕事をするのは<b>重力と弾性力（どちらも保存力）だけ</b>なので、' +
    '<b>2物体全体では $E = K + U_g + U_k$ が保存します</b>（ケース1）。',
  vis: ['F', 'V', 'A'],
  hasUs: true,
  mainVars: ['k', 'M'], mainVarFocus: 'k',
  /* ★x_max = 2m_2g/k が物体2 の下がれる高さ（1.6 m）をこえないように範囲をとる★
     いちばんきびしい m_2 = 3.0・k = 40 でも 1.47 m ですむ。 */
  vars: [{ k: 'k', label: 'ばね定数 $k$', unit: ' N/m', min: 40, max: 100, step: 10, dec: 0, def: 40 },
    { k: 'm', label: '物体1 の質量 $m_1$', unit: ' kg', min: 1.0, max: 3.0, step: 0.5, dec: 1, def: 2.0 },
    /* ★第24回★ 既定 m_2 = 3.0 kg（x_max = 1.47 m）。1.0 kg だと A 点と B 点が 34 px しか離れず、
       アニメの中で見分けにくかった（千葉さんの指摘） */
    { k: 'M', label: '物体2 の質量 $m_2$', unit: ' kg', min: 1.0, max: 3.0, step: 0.5, dec: 1, def: 3.0 }],
  cw: 700, ch: 460,
  actions: [
    { label: 'かたいばねにする（k＝100）', fn: function (s) { s.v.k = 100; },
      is: function (v) { return v.k === 100; },
      next: function (s) { return s._played && s.v.k !== 100; } },
    { label: '物体2 を軽くする（m₂＝1.5 kg）', fn: function (s) { s.v.M = 1.5; },
      is: function (v) { return v.M === 1.5; } },
    { label: 'はじめの設定にもどす', fn: function (s) { s.v.k = 40; s.v.m = 2; s.v.M = 3; },
      is: function (v) { return v.k === 40 && v.m === 2 && v.M === 3; } }
  ],
  cons: true, cons3: { both: true, each: false },
  forces: ['g', 'N', F_T2, 'sp'],
  hintFig: '<b>物体2 の $U_g$ が減った分が、$K$ と<b>ばねの $U_k$</b> に分かれる',
  datum: '物体2 が下りきる高さ（図の $h=0$ の線）',
  hint2: '<b>次は</b>：$k$ を変えて、<b>いちばん下がる長さ</b>がどう変わるか見てみよう' +
    '（$x_{\\text{max}} = 2m_2g/k$）。',
  ptSide: 'row',
  tEnd: function (v) { return P.pulSpr.tEnd(v); },
  sample: function (v, t) { return P.pulSpr.sample(v, t); },
  pts: [
    pt3('A', 'はじめ（ばねは自然の長さ）', function () { return 0; },
      '0', 'm_1gh_1', '0', 'm_2gh_{2A}', '0'),
    pt3('B', 'いちばん下がったとき（速さ 0・2.5 往復ののち）', function (v) { return P.pulSpr.tEnd(v); },
      '0', 'm_1gh_1', '0', 'm_2gh_{2B}', '\\tfrac{1}{2}kx^2')
  ],
  draw: function (ctx, s, t, W, H) { rigDraw(ctx, DEFS['m3-3'], s, t, W, H, { spring: true }); },
  resItems: function (v) {
    return [
      { k: 'つりあいの位置（式 $m_2g/k$）', v: fmt(P.pulSpr.xeq(v), 3) + ' m' },
      { k: 'いちばん下がる長さ（式 $2m_2g/k$）', v: fmt(2 * P.pulSpr.xeq(v), 3) + ' m' },
      { k: 'いちばん速いときの速さ', v: fmt(P.pulSpr.vMax(v), 2) + ' m/s' }
    ];
  },
  info: function (s, t) {
    var v = V(s), m = DEFS['m3-3'].sample(v, t);
    return [['ばねの伸び $x$', fmt(m.x, 3) + ' m'],
      ['物体2 の高さ $h_2$', fmt(m.hB, 2) + ' m'], ['糸の張力 $S$', fmt(m.Tn, 1) + ' N']];
  },
  eq: function (s) {
    var v = V(s);
    return 'm_2g\\,x_{\\max} = \\tfrac{1}{2}kx_{\\max}^2 \\;\\Rightarrow\\; x_{\\max} = ' +
      '\\dfrac{2m_2g}{k} = ' + fmt(2 * P.pulSpr.xeq(v), 3) + '\\ \\mathrm{m}';
  },
  note: 'いちばん下がったところでは<b>速さが 0</b> なので、物体2 の位置エネルギーの減った分が' +
    '<b>そっくりばねの $U_k$ になっています</b>。そのあとは、ばねに引きもどされて上下に振動します。' +
    'いちばん速いのは<b>つりあいの位置</b>（$x = m_2g/k$）を通るときです。'
};

/* ============ 3-5 摩擦のある水平面上の、糸と滑車 ============ */
DEFS['m3-5'] = {
  id: 'm3-5', mode: 3, tab: '3-5 摩擦＋糸と滑車',
  title: '3-5　2物体（摩擦のある水平面上の、糸と滑車）',
  sub: '3-2 の台を<b>あらい面</b>にしたものです。物体1 には動摩擦力（大きさ $\\mu\' m_1g$）が' +
    '<b>進む向きと逆に</b>はたらきます。動摩擦力は<b>非保存力</b>なので、' +
    '<b>2物体全体で見ても力学的エネルギーは保存しません</b>（ケース2）。' +
    '減った分が、そのまま摩擦力のした仕事（負）です。',
  cw: 700, ch: 460,
  vis: ['F', 'V', 'A'],
  mainVars: ['mu', 'M'], mainVarFocus: 'mu',
  fBase: 60,                 /* ★第23回★ 力の矢印を大きく（動摩擦力が見えるように） */
  vars: [{ k: 'mu', label: '動摩擦係数 $\\mu\'$', unit: '', min: 0, max: 0.40, step: 0.05, dec: 2, def: 0.35 }]   /* ★第30回★ 0 も選べる */
    .concat(twoMass3(2.0, 2.0)),
  actions: [
    { label: 'つるつるにする（μ\'＝0.05）', fn: function (s) { s.v.mu = 0.05; },
      is: function (v) { return Math.abs(v.mu - 0.05) < 1e-9; },
      next: function (s) { return s._played && Math.abs(s.v.mu - 0.05) > 1e-9; } },
    { label: 'ざらざらにする（μ\'＝0.40）', fn: function (s) { s.v.mu = 0.40; },
      is: function (v) { return Math.abs(v.mu - 0.40) < 1e-9; } },
    { label: 'はじめの設定にもどす', fn: function (s) { s.v.mu = 0.35; s.v.m = 2; s.v.M = 2; },
      is: function (v) { return Math.abs(v.mu - 0.35) < 1e-9 && v.m === 2 && v.M === 2; } }
  ],
  /* ★第30回★ μ′ = 0 なら 3-2 と同じ（2物体全体で保存＝ケース1） */
  cons: function (v) { return !(v.mu > 1e-12); },
  cons3: { both: function (v) { return !(v.mu > 1e-12); }, each: false },
  wName: '動摩擦力', wSym: 'W_{\\text{摩擦}} = -\\mu\' m_1g\\,x',
  forces: ['g', 'N', F_T2,
    { key: 'fr', name: '動摩擦力', sym: "μ'N", color: COL.fric,
      w: function (v, A, B) { return B.m.Wf - A.m.Wf; },
      wsym: "W_{\\text{摩擦}} = -\\mu' m_1g\\,x",
      why: function (W) {
        return workSign(W) === 0 ? '' : '動摩擦力は<b>いつも進む向きと逆</b>なので、仕事は<b>必ず負</b>。';
      } }],
  hintFig: function (v) {         /* ★第30回★ μ′ = 0 なら 3-2 と同じ（ケース1） */
    return !(v.mu > 1e-12) ? '<b>$\\mu\' = 0$ なら動摩擦力がはたらかないので、2物体全体の $E$ は変わらない</b>（3-2 と同じ・ケース1）'
      : '<b>2物体全体の $E$ も減る。減った分＝摩擦力のした仕事</b>';
  },
  datum: '物体2 が下りきる高さ（図の $h=0$ の線）',
  hint2: '<b>次は</b>：$\\mu\'$ を変えて、<b>2物体全体の $E$ の下がり方</b>がどう変わるか見てみよう。',
  ptSide: 'row',
  tEnd: function (v) { return P.pulFr.tEnd(v); },
  sample: function (v, t) { return P.pulFr.sample(v, t); },
  pts: [
    pt3('A', 'はじめ（静かにはなす）', function () { return 0; },
      '0', 'm_1gh_1', '0', 'm_2gh_{2A}'),
    pt3('B', '物体2 が下りきったとき', function (v) { return P.pulFr.tEnd(v); },
      '\\tfrac{1}{2}m_1v^2', 'm_1gh_1', '\\tfrac{1}{2}m_2v^2', 'm_2gh_{2B}',
      null, '\\tfrac{1}{2}(m_1+m_2)v^2')
  ],
  draw: function (ctx, s, t, W, H) {
    rigDraw(ctx, DEFS['m3-5'], s, t, W, H, { mu: V(s).mu });
  },
  resItems: function (v) {
    var m2 = P.pulFr.sample(v, P.pulFr.tEnd(v));
    return [
      { k: '加速度（式 $\\dfrac{m_2g-\\mu\' m_1g}{m_1+m_2}$）', v: fmt(P.pulFr.a(v), 2) + ' m/s²' },
      { k: '動摩擦力 $\\mu\' m_1g$', v: fmt(v.mu * v.m * G, 1) + ' N' },
      { k: '摩擦力がした仕事', v: fmtJ(m2.Wf) }
    ];
  },
  info: function (s, t) {
    var v = V(s), m = DEFS['m3-5'].sample(v, t);
    return [['進んだ距離 $x$', fmt(m.x, 2) + ' m'],
      ['動摩擦力 $\\mu\'N$', fmt(m.fr, 1) + ' N'], ['摩擦がした仕事', fmtJ(m.Wf)]];
  },
  eq: function (s) {
    var v = V(s), m2 = P.pulFr.sample(v, P.pulFr.tEnd(v));
    return '\\text{2物体全体：}\\;(E_{1B} + E_{2B}) - (E_{1A} + E_{2A}) = W_{\\text{摩擦}} = ' +
      fmtE(m2.Wf) + '\\ \\mathrm{J}';
  },
  note: '<b>2物体全体で見ても $E$ が減ります</b>。これが<b>ケース2</b>です。' +
    '減った分は、動摩擦力がした仕事（負）にぴったり一致します。' +
    '摩擦で失われたエネルギーは、面と物体の<b>熱</b>になっています。'
};

/* ============ 3-4 なめらかな床の上の板（物体1）と、その上ですべる物体2 ============
   ★basics-of-motion-on-plane.html の 1-12（P.m111）をそのまま移して、エネルギーを足したもの★
   板＝物体1（質量 m_1・長さ LB・厚さ HB）と、そのまん中にのった物体2（質量 m_2）。
   1 と 2 のあいだにだけ摩擦（動摩擦 μ'、静止摩擦 μ）。床はなめらか。
   板を引く力 F_1、物体2 を引く力 F_2、はじめの速度 v_{1A}・v_{2A} をあたえられる。
     すべっているとき　物体2 にはたらく摩擦は「板が物体2 に対して動く向き」、板にはその反対
     速さがそろったあと　必要な摩擦が最大静止摩擦 μm_2g 以下ならいっしょに動く（一体）
   物体2 は板の後ろ（または前）へずれる。ずれが板の半分 LB/2 に達すると板から落ちて、
   高さ HB からの水平投射になり、床に着いた瞬間で止める。
   基準面＝床。板の上面は高さ H（＝HB）。摩擦・引く力は非保存力なので【ケース2】。
   ★プログラムの変数名は basics のまま（mA・vA0・FA＝板＝物体1、mB・vB0・FB＝物体2）★ */
P.plank2 = {
  LB: 2.0, HB: 0.22,
  acc: function (v, vA, vB) {
    var fk = v.mud * v.mB * G, fs = v.mus * v.mB * G, vr = vA - vB;
    if (Math.abs(vr) > 1e-9) {
      var sg = vr > 0 ? 1 : -1;
      return { aA: (v.FA - sg * fk) / v.mA, aB: (v.FB + sg * fk) / v.mB, slip: true, f: sg * fk };
    }
    var ac = (v.FA + v.FB) / (v.mA + v.mB), need = v.mB * ac - v.FB;
    if (Math.abs(need) <= fs + 1e-9) return { aA: ac, aB: ac, slip: false, f: need };
    var s2 = need > 0 ? 1 : -1;
    return { aA: (v.FA - s2 * fk) / v.mA, aB: (v.FB + s2 * fk) / v.mB, slip: true, f: s2 * fk };
  },
  tStick: function (v) {
    var p = P.plank2.acc(v, v.vA0, v.vB0);
    if (!p.slip) return 0;
    var dv = v.vA0 - v.vB0, da = p.aA - p.aB;
    if (Math.abs(da) < 1e-12) return Infinity;
    var t = -dv / da;
    if (!(t > 1e-9)) return Infinity;
    return P.plank2.acc(v, 0, 0).slip ? Infinity : t;
  },
  tFall: function (v) {
    var p = P.plank2.acc(v, v.vA0, v.vB0);
    if (!p.slip) return Infinity;
    var d0 = P.plank2.LB / 2, dv = v.vA0 - v.vB0, da = p.aA - p.aB;
    var tf = Infinity, i, sg, A2, B2, C2, D2, r;
    for (i = 0; i < 2; i++) {
      sg = i ? -1 : 1;
      A2 = 0.5 * da; B2 = dv; C2 = -sg * d0;
      if (Math.abs(A2) < 1e-12) {
        if (Math.abs(B2) > 1e-12) { r = -C2 / B2; if (r > 1e-9 && r < tf) tf = r; }
      } else {
        D2 = B2 * B2 - 4 * A2 * C2;
        if (D2 >= 0) {
          r = (-B2 + Math.sqrt(D2)) / (2 * A2); if (r > 1e-9 && r < tf) tf = r;
          r = (-B2 - Math.sqrt(D2)) / (2 * A2); if (r > 1e-9 && r < tf) tf = r;
        }
      }
    }
    var ts = P.plank2.tStick(v);
    if (isFinite(ts) && ts <= tf) return Infinity;
    return tf;
  },
  tFly: function () { return Math.sqrt(2 * P.plank2.HB / G); },
  falls: function (v) { return isFinite(P.plank2.tFall(v)); },
  tEnd: function (v) {
    var ts = P.plank2.tStick(v), tf = P.plank2.tFall(v);
    /* ★第30回★ 落ちるときは「床に着いた瞬間」でぴったり止める（前は最低 1.0 s にしていて、
       早く落ちると床に着いたあとも縦の速さが増えつづけ、E が増えていた） */
    if (isFinite(tf)) return Math.min(6, tf + P.plank2.tFly());
    return Math.max(1.2, Math.min(5, isFinite(ts) ? ts * 1.7 + 0.4 : 2.4));
  },
  /* くらべる点2：落ちるなら「板から落ちる瞬間」、そろうなら「速さがそろったとき」、それ以外は終わり */
  t2: function (v) {
    var tf = P.plank2.tFall(v), ts = P.plank2.tStick(v);
    if (isFinite(tf)) return tf;
    if (isFinite(ts) && ts > 1e-9) return ts;
    return P.plank2.tEnd(v);
  },
  /* 板の上にいるあいだ。仕事（摩擦・引く力）も区間ごとに足していく */
  onBoard: function (v, t) {
    var p1 = P.plank2.acc(v, v.vA0, v.vB0), ts = P.plank2.tStick(v);
    var t1 = Math.min(t, isFinite(ts) ? ts : t);
    var xA = v.vA0 * t1 + 0.5 * p1.aA * t1 * t1, vA = v.vA0 + p1.aA * t1;
    var xB = v.vB0 * t1 + 0.5 * p1.aB * t1 * t1, vB = v.vB0 + p1.aB * t1;
    /* 摩擦の仕事：板（1）には −f、物体2 には +f（f＝物体2 にはたらく摩擦、右向き正） */
    var wfA = -p1.f * xA, wfB = p1.f * xB;
    var aA = p1.aA, aB = p1.aB, slip = p1.slip, f = p1.f;
    if (t > t1 + 1e-12) {
      var p2 = P.plank2.acc(v, vA, vB), t2 = t - t1;
      var dA = vA * t2 + 0.5 * p2.aA * t2 * t2, dB = vB * t2 + 0.5 * p2.aB * t2 * t2;
      xA += dA; xB += dB; vA += p2.aA * t2; vB += p2.aB * t2;
      wfA += -p2.f * dA; wfB += p2.f * dB;
      aA = p2.aA; aB = p2.aB; slip = p2.slip; f = p2.f;
    }
    return { xA: xA, vA: vA, aA: aA, xB: xB, vB: vB, aB: aB, slip: slip, f: f,
      slid: xA - xB, wfA: wfA, wfB: wfB };
  },
  sample: function (v, t) {
    var tf = P.plank2.tFall(v), HB = P.plank2.HB, r, yB = HB, vyB = 0, fell = false;
    t = Math.min(Math.max(0, t), P.plank2.tEnd(v));
    if (t <= tf + 1e-12) {
      r = P.plank2.onBoard(v, t);
    } else {
      var rf = P.plank2.onBoard(v, tf), t2 = Math.min(t - tf, P.plank2.tFly());   /* 着地で打ち切る */
      var aA2 = v.FA / v.mA, aB2 = v.FB / v.mB;
      r = { xA: rf.xA + rf.vA * t2 + 0.5 * aA2 * t2 * t2, vA: rf.vA + aA2 * t2, aA: aA2,
        xB: rf.xB + rf.vB * t2 + 0.5 * aB2 * t2 * t2, vB: rf.vB + aB2 * t2, aB: aB2,
        slip: false, f: 0, slid: 0, wfA: rf.wfA, wfB: rf.wfB };
      r.slid = r.xA - r.xB;
      yB = Math.max(0, HB - 0.5 * G * t2 * t2); vyB = G * t2; fell = true;
    }
    var Wf = r.wfA + r.wfB;                         /* 摩擦の仕事の合計（必ず 0 以下） */
    return en2(0,
      { m: v.mA, v: Math.abs(r.vA), h: 0, w: r.wfA + v.FA * r.xA },
      { m: v.mB, v: Math.sqrt(r.vB * r.vB + vyB * vyB), h: yB, w: r.wfB + v.FB * r.xB },
      { x: r.xA, xB: r.xB, dRel: r.slid, vA: r.vA, vB: r.vB, vyB: vyB, yB: yB, v: Math.abs(r.vA),
        acc: r.aA, accB: r.aB, f: r.f, fr: Math.abs(r.f), Wf: Wf, WA: v.FA * r.xA, WB: v.FB * r.xB,
        slip: r.slip, fell: fell, air: fell && yB > 1e-6 });
  }
};

DEFS['m3-4'] = {
  id: 'm3-4', mode: 3, tab: '3-4 板の上で滑る物体',
  title: '3-4　2物体（板の上で滑る物体）',
  sub: 'なめらかな床の上に板（物体1、質量 $m_1$・長さ ' + fmt(P.plank2.LB, 1) + ' m）を置き、そのまん中に物体2' +
    '（質量 $m_2$）をのせます。<b>摩擦があるのは 1 と 2 のあいだだけ</b>。' +
    '板を引いたり、どちらかに初速度をあたえたりすると、物体2 は板の上をすべります。' +
    '物体2 にはたらく動摩擦力は「板が物体2 に対して動く向き」、板にはその<b>反対向き</b>（作用・反作用）。' +
    'すべりが止まる（速さがそろう）と、静止摩擦でいっしょに動きます。' +
    '<b>板の半分（' + fmt(P.plank2.LB / 2, 1) + ' m）だけすべると物体2 は板から落ちて、水平投射</b>になります。' +
    '摩擦力・引く力は<b>非保存力</b>なので、<b>2物体全体で見ても $E$ は保存しません</b>（ケース2）。',
  cw: 700, ch: 390,          /* 第23回：まとめた吹きだし（2行）と m_2g の字が重ならないよう帯を 30 px 広げた */
  vis: ['F', 'V', 'A'],
  /* ★第24回★ 既定は「物体2 に初速度を与える」（千葉さんの指示）。引く力は 0 から */
  mainVars: ['vB0', 'mud', 'mus'], mainVarFocus: 'vB0',
  vars: [
    { k: 'FA', label: '板（物体1）を引く力 $F_1$', unit: ' N', min: 0, max: 40, step: 1, dec: 0, def: 0 },
    { k: 'FB', label: '物体2 を引く力 $F_2$', unit: ' N', min: 0, max: 40, step: 1, dec: 0, def: 0 },
    { k: 'vA0', label: '板（物体1）の初速度 $v_{1\\mathrm{A}}$', unit: ' m/s', min: 0, max: 8, step: 0.5, dec: 1, def: 0 },
    { k: 'vB0', label: '物体2 の初速度 $v_{2\\mathrm{A}}$', unit: ' m/s', min: 0, max: 8, step: 0.5, dec: 1, def: 3.0 },   /* 第25回：2.5 → 3.0（A 点と B 点を離す） */
    { k: 'mud', label: '1 と 2 の動摩擦係数 $\\mu\'$', unit: '', min: 0, max: 0.8, step: 0.05, dec: 2, def: 0.40 },   /* ★第30回★ 0 も選べる */   /* 第23回：0.25 → 0.40（矢印が見えるように） */
    { k: 'mus', label: '1 と 2 の静止摩擦係数 $\\mu$', unit: '', min: 0, max: 0.8, step: 0.05, dec: 2, def: 0.50 },
    { k: 'mA', label: '板（物体1）の質量 $m_1$', unit: ' kg', min: 1, max: 8, step: 0.5, dec: 1, def: 3.0 },
    { k: 'mB', label: '物体2 の質量 $m_2$', unit: ' kg', min: 0.5, max: 6, step: 0.5, dec: 1, def: 2.0 }
  ],
  /* ★オレンジのボタンは basics-of-motion-on-plane の 1-12 と同じ★（千葉さんの指示・第22回） */
  actions: [
    { label: '板 1 を引く（すべる）', fn: function (s) { s.v.FA = 26; s.v.FB = 0; s.v.vA0 = 0; s.v.vB0 = 0; },
      is: function (v) {
        return v.FA > 0 && v.FB === 0 && v.vA0 === 0 && v.vB0 === 0 && P.plank2.acc(v, 0, 0).slip;
      } },
    { label: '板 1 を引く（一体）', fn: function (s) { s.v.FA = 18; s.v.FB = 0; s.v.vA0 = 0; s.v.vB0 = 0; },
      is: function (v) {
        return v.FA > 0 && v.FB === 0 && v.vA0 === 0 && v.vB0 === 0 && !P.plank2.acc(v, 0, 0).slip;
      } },
    { label: '物体 2 に初速度を与える', fn: function (s) { s.v.FA = 0; s.v.FB = 0; s.v.vA0 = 0; s.v.vB0 = 3.0; },
      is: function (v) { return v.FA === 0 && v.FB === 0 && v.vA0 === 0 && v.vB0 > 0; } },
    { label: '板 1 に初速度を与える', fn: function (s) { s.v.FA = 0; s.v.FB = 0; s.v.vB0 = 0; s.v.vA0 = 3.0; },
      is: function (v) { return v.FA === 0 && v.FB === 0 && v.vB0 === 0 && v.vA0 > 0; } },
    { label: 'はじめの設定にもどす',
      fn: function (s) { s.v.FA = 0; s.v.FB = 0; s.v.vA0 = 0; s.v.vB0 = 3.0; s.v.mud = 0.40; s.v.mus = 0.5; s.v.mA = 3; s.v.mB = 2; },
      is: function (v) { return v.FA === 0 && v.FB === 0 && v.vA0 === 0 && v.vB0 === 3.0 && Math.abs(v.mud - 0.40) < 1e-9 && v.mus === 0.5 && v.mA === 3 && v.mB === 2; } }
  ],
  /* ★第30回★ 2物体全体で保存するのは「引く力がなく、動摩擦力も仕事をしない」とき：
     μ′ = 0、または はじめからすべらない（はじめの速さが同じ）とき。静止摩擦力は2物体全体で仕事 0。 */
  cons: function (v) { return v.FA === 0 && v.FB === 0 && (!(v.mud > 1e-12) || v.vA0 === v.vB0); },
  cons3: { both: function (v) { return v.FA === 0 && v.FB === 0 && (!(v.mud > 1e-12) || v.vA0 === v.vB0); },
    each: false },
  wName: '摩擦力や引く力', wSym: 'W_{\\text{摩擦}} + W_{F_1} + W_{F_2}',
  forces: ['g', 'N',
    { key: 'fr', name: '動摩擦力（1 と 2 の合計）', sym: "μ'N", color: COL.fric,
      w: function (v, A, B) { return B.m.Wf - A.m.Wf; },
      how: function (W, v) {
        if (Math.abs(W) < 5e-3 && v && !(v.mud > 1e-12)) {    /* ★第30回★ μ′ = 0 */
          return '動摩擦係数 $\\mu\'$ が <b>0</b> なので、すべっても<b>動摩擦力ははたらかない</b>。仕事の合計も 0。';
        }
        return Math.abs(W) < 5e-3 ? 'すべっていない（一体で動く）ので、摩擦の仕事の合計は 0。'
          : '板にはたらく摩擦は<b>板の動く向きと逆</b>（負の仕事）、物体2 にはたらく摩擦は<b>物体2 の動く向きと同じ</b>（正の仕事）。';
      },
      wsym: "W_{\\text{摩擦}} = -\\mu' m_2g\\,\\Delta s\\;(\\Delta s = \\text{すべった相対距離})",
      why: '大きさは同じで向きが逆（作用・反作用）でも、<b>進んだ距離がちがう</b>ので打ち消しあわない。' +
        '合計は<b>0 以下</b>で、大きさは「摩擦力 × すべった相対距離」。' },
    { key: 'pullA', name: '板（物体1）を引く力', sym: 'F_1', color: COL.hand,
      w: function (v, A, B) { return B.m.WA - A.m.WA; },
      wsym: 'W_{F_1} = F_1\\,x_1',
      why: '引く力は<b>非保存力</b>。動く向きと同じ向きなので正の仕事。' },
    { key: 'pullB', name: '物体2 を引く力', sym: 'F_2', color: COL.hand,
      w: function (v, A, B) { return B.m.WB - A.m.WB; },
      wsym: 'W_{F_2} = F_2\\,x_2',
      why: '引く力は<b>非保存力</b>。動く向きと同じ向きなので正の仕事。' }],
  hintFig: function (v) {         /* ★第30回★ μ′ = 0 なら動摩擦力は仕事をしない */
    return !(v.mud > 1e-12) ? '<b>$\\mu\' = 0$ なら、すべっても動摩擦力ははたらかないので、2物体全体の $E$ は減らない</b>（引く力があれば、その分は増える）'
      : '<b>すべった相対距離 × 摩擦力 の分だけ、2物体全体の $E$ が減る</b>（引く力があれば、その分は増える）';
  },
  datum: '床（板の上面は高さ $H$ = ' + fmt(P.plank2.HB, 2) + ' m）',
  hint2: '<b>次は</b>：「条件の例」のボタンで「一体」「初速度」に変えて、<b>摩擦の仕事の合計</b>が' +
    'どう変わるか見てみよう。落ちたあと（飛んでいるあいだ）は摩擦がないので、$E$ は減らない。',
  ptSide: 'row',
  bub3: 'merge',             /* ★板と物体2 は近いので、吹きだしは点ごとに 1 つ（2行）にまとめる★ */
  tEnd: function (v) { return P.plank2.tEnd(v); },
  sample: function (v, t) { return P.plank2.sample(v, t); },
  /* 記号：v_{1A}＝板の A 点での速さ（初速度）、H＝板の上面の高さ */
  pts: [
    pt3('A', 'はじめ', function () { return 0; },
      '\\tfrac{1}{2}m_1v_{1\\mathrm{A}}^{\\,2}', '0', '\\tfrac{1}{2}m_2v_{2\\mathrm{A}}^{\\,2}', 'm_2gH'),
    { name: 'B', jp: '速さがそろったとき／板から落ちる瞬間', t: function (v) { return P.plank2.t2(v); },
      sym: { K: '\\tfrac{1}{2}m_1v_{1\\mathrm{B}}^{\\,2} + \\tfrac{1}{2}m_2v_{2\\mathrm{B}}^{\\,2}', Ug: '0 + m_2gH' },
      sym3: { 1: { K: '\\tfrac{1}{2}m_1v_{1\\mathrm{B}}^{\\,2}', Ug: '0' },
        2: { K: '\\tfrac{1}{2}m_2v_{2\\mathrm{B}}^{\\,2}', Ug: 'm_2gH' } } }
  ],
  draw: function (ctx, s, t, W, H) {
    var d = DEFS['m3-4'], v = V(s), m = d.sample(v, t);
    var gy = H - 40 - PTBAND - 30, LB = P.plank2.LB, HB = P.plank2.HB;   /* 帯は 30 px 広め */
    /* 縮尺は「いちばん右まで行った所」が入るように決める（basics と同じ考え） */
    var T = d.tEnd(v), q2 = d.sample(v, T), xmax = Math.max(q2.x + LB, q2.xB + 0.6, LB + 0.8);
    /* ★第25回★ 縮尺の上限を 72 → 150 px/m に。既定（物体2 に初速度）は動く範囲がせまく、
       72 だと図の右半分が空いて A 点と B 点も近すぎた（千葉さんの指摘） */
    var SC = clamp((W - 96 - 60 - 40) / xmax, 40, 150), x0 = 40;
    function Y(h) { return gy - h * SC; }
    var kB = mSizeB(2.0, v.mB), bw = 40 * kB, bh = 28 * kB;
    var pw = LB * SC, ph = Math.max(12, HB * SC);
    var pxL = x0 + m.x * SC, pxC = pxL + pw / 2;
    var bxx = x0 + (LB / 2 + m.xB) * SC, byBot = gy - ph * clamp(m.yB / HB, 0, 1), byC = byBot - bh / 2;
    /* その時刻の物体の場所（吹きだし・○A○B の印）。板の印は左はしの上、物体2 の印は左上 */
    function posOf(mm, who) {
      if (who === '1') {
        var pl = x0 + mm.x * SC;
        /* 板の印は左はしの【横】（上に置くと、上を通る物体2 の名前と重なる） */
        return { x: pl + pw / 2, y: gy - ph / 2, bw: pw, bh: ph, mk: { x: pl - 15, y: gy - ph / 2 } };
      }
      var bx = x0 + (LB / 2 + mm.xB) * SC, bb = gy - ph * clamp(mm.yB / HB, 0, 1);
      return { x: bx, y: bb - bh / 2, bw: bw, bh: bh, mk: { x: bx - bw / 2 - 13, y: bb - bh - 18 } };
    }

    ground(ctx, 20, W - 96, gy);
    datumLine(ctx, 20, W - 96, gy, '基準面 h = 0', true, true);
    legend3(ctx);
    /* ★A 点・B 点の板と物体2 をうすく描く★（吹きだし・○A ○B の印の指す先）
       B 点は「速さがそろった瞬間／板から落ちる瞬間」で、アニメはそのあとも続く（そろったあとの
       いっしょの運動、落ちたあとの水平投射）。そのため B 点を過ぎたら、B の場所にもゴーストを出す。
       第24回：ゴーストがないと ○B の印が宙に浮いて見えた（千葉さんの指摘） */
    function ghost4(tt, al) {
      var g1 = posOf(d.sample(v, tt), '1'), g2 = posOf(d.sample(v, tt), '2');
      ctx.save(); ctx.globalAlpha = al;
      blockShape(ctx, g1.x, g1.y, 0, g1.bw, g1.bh, '#e9d9bd');
      blockShape(ctx, g2.x, g2.y, 0, g2.bw, g2.bh, '#f3e8ee');
      ctx.restore();
    }
    var t2b = P.plank2.t2(v);
    if (t > 1e-6) ghost4(0, 0.28);
    if (t > t2b + 1e-6 && t2b > 1e-6) ghost4(t2b, 0.28);
    blockShape(ctx, pxC, gy - ph / 2, 0, pw, ph, '#e9d9bd');
    /* あらい上面。左→右で side 1。★第30回★ μ′・μ がどちらも 0 ならなめらかなので描かない */
    if (v.mud > 1e-12 || v.mus > 1e-12) hatchLine(ctx, pxL, gy - ph, pxL + pw, gy - ph, 1);
    blockShape(ctx, bxx, byC, 0, bw, bh, '#f3e8ee');
    marks3(ctx, d, v, posOf);
    /* 板の名前は ○A ○B の印をよけて書く（avoid）。印が先に登録されている必要があるので marks3 のあと */
    label(ctx, '1（板）', pxC, gy - ph / 2 + 1, { size: 11, color: COL.sub, avoid: true });
    label(ctx, '2', bxx - bw / 2 + 8, byC - bh / 2 + 8, { size: 11, color: COL.sub });   /* 第23回：名前は物体の中（左上の角） */
    /* いまの状態のひとこと。矢印の帯とぶつからないよう、図の左上（凡例の下）に置く */
    var stt = (t <= 1e-9) ? '' : (m.fell ? (m.air ? '物体2 は板から落ちた → 水平投射' : '物体2 が床に着いた')
      : (m.slip ? '物体2 が板の上をすべっている' : 'いっしょに動く（静止摩擦）'));
    if (stt) label(ctx, stt, 28, 40, { size: 11.5, color: COL.sub, align: 'left', avoid: true });
    /* 引く手（糸）：板の右はし・物体2 の右はしから */
    /* ★第23回★ 力の縮尺は「物体2 の重力が 56 px」を基本に、引く力が 120 px を超えない範囲でとる
       （前は重いほうの板の重力を基準にしていて、動摩擦力が 8 px しかなく見えなかった） */
    var fs = Math.min(56 / (v.mB * G), 120 / Math.max(v.FA, v.FB, 1)), fr = Math.abs(m.f);
    if (s.o.showF) {
      arrow(ctx, bxx, byC, bxx, byC + v.mB * G * fs, 'force');
      label(ctx, 'm_2g', bxx, byC + v.mB * G * fs + 11, { size: 11.5, color: COL.force });
      if (!m.fell) {
        arrow(ctx, bxx, byBot, bxx, byBot - v.mB * G * fs, 'force', 1, COL.norm);
        label(ctx, 'N', bxx - bw / 2 - 8, byBot - v.mB * G * fs + 4, { align: 'right', size: 11.5, color: COL.norm });
      }
      /* 摩擦の矢印はスタートしてから（止まっているうちは摩擦力ははたらいていない。第24回の指摘） */
      if (Math.abs(m.f) > 0.05 && !m.fell && t > 1e-9) {
        var sg = m.f > 0 ? 1 : -1;
        arrow(ctx, bxx, byBot - 3, bxx + sg * fr * fs, byBot - 3, 'force', 1, COL.fric);
        label(ctx, m.slip ? "μ'N" : '静止摩擦', bxx + sg * (fr * fs + 9), byBot - 16,
          { align: sg > 0 ? 'left' : 'right', size: 11.5, color: COL.fric });
        arrow(ctx, bxx, gy - ph + 3, bxx - sg * fr * fs, gy - ph + 3, 'force', 1, COL.fric);
        label(ctx, m.slip ? "μ'N" : '静止摩擦', bxx - sg * (fr * fs + 9), gy - ph + 17,
          { align: sg > 0 ? 'right' : 'left', size: 11.5, color: COL.fric });
      }
      if (v.FA > 0) {
        arrow(ctx, pxL + pw, gy - ph / 2, pxL + pw + v.FA * fs, gy - ph / 2, 'force', 1, COL.hand);
        label(ctx, 'F_1', pxL + pw + v.FA * fs + 12, gy - ph / 2 - 8, { size: 11.5, color: COL.hand, align: 'left' });
      }
      if (v.FB > 0) {
        arrow(ctx, bxx + bw / 2, byC, bxx + bw / 2 + v.FB * fs, byC, 'force', 1, COL.hand);
        label(ctx, 'F_2', bxx + bw / 2 + v.FB * fs + 12, byC - 8, { size: 11.5, color: COL.hand, align: 'left' });
      }
    }
    if (s.o.showV) {
      var vref = Math.max(1, Math.abs(q2.vA), Math.abs(q2.vB), v.vA0, v.vB0);
      if (Math.abs(m.vA) > 0.02) {
        var sA = m.vA > 0 ? 1 : -1;
        var vaA = velArrow(ctx, pxC, gy - ph / 2, 0, -1, ph / 2 + bh + 62, sA, 0, vArrowLen(Math.abs(m.vA), vref, 52));
        label(ctx, 'v_1', vaA.tx + sA * 13, vaA.ty, { size: 11.5, color: COL.vel });
      }
      if (Math.abs(m.vB) > 0.02 || m.vyB > 0.02) {
        var spd = Math.hypot(m.vB, m.vyB), uxB = m.vB / spd, uyB = m.vyB / spd;
        var vaB = velArrow(ctx, bxx, byC, 0, -1, bh / 2 + 34, uxB, uyB, vArrowLen(spd, vref, 52));
        label(ctx, 'v_2', vaB.tx + uxB * 13, vaB.ty + uyB * 13, { size: 11.5, color: COL.vel });
      }
    }
    if (s.o.showA) {
      if (m.air) drawAcc(ctx, bxx, byC, 0, G, { nx: 1, ny: 0, off: bw / 2 + 30, max: 52 });
      else {
        if (Math.abs(m.accB) > 0.02) drawAcc(ctx, bxx, byC, m.accB, 0, { nx: 0, ny: -1, off: bh / 2 + 70, max: 52 });
        if (Math.abs(m.acc) > 0.02) drawAcc(ctx, pxC, gy - ph / 2, m.acc, 0, { nx: 0, ny: -1, off: ph / 2 + bh + 98, max: 52 });
        if (Math.abs(m.acc) <= 0.02 && Math.abs(m.accB) <= 0.02) {
          label(ctx, 'a = 0', pxC, gy - ph - bh - 100, { size: 11.5, color: COL.acc, avoid: true });
        }
      }
    }
    if (Math.abs(m.dRel) > 0.01 && !m.fell) {
      var y2 = gy + 16;
      arrow(ctx, pxC, y2, bxx, y2, 'dim');
      label(ctx, 'すべった相対距離 = ' + fmt(Math.abs(m.dRel), 2) + ' m', (pxC + bxx) / 2, y2 + 13,
        { size: 11, color: COL.dim });
    }
    drawClock(ctx, W, t);
    drawEnergyBar(ctx, d, s, t, W, H, m);
    ptRow(gy + 70);
    drawPts(ctx, d, s, t, map3(d, v, t, posOf));
  },
  resItems: function (v) {
    var m2 = P.plank2.sample(v, P.plank2.t2(v)), fl = P.plank2.falls(v), ts = P.plank2.tStick(v);
    return [
      { k: fl ? '板から落ちる時刻' : (isFinite(ts) ? '速さがそろう時刻' : 'そろわない'),
        v: fl ? fmt(P.plank2.tFall(v), 2) + ' s' : (isFinite(ts) ? fmt(ts, 2) + ' s' : '—') },
      { k: 'すべった相対距離', v: fmt(Math.abs(m2.dRel), 2) + ' m' + (fl ? '（＝板の半分）' : '') },
      { k: '摩擦力がした仕事（合計）', v: fmtJ(m2.Wf) }
    ];
  },
  info: function (s, t) {
    var v = V(s), m = DEFS['m3-4'].sample(v, t);
    return [['板（物体1）の速さ $v_1$', fmt(m.vA, 2) + ' m/s'],
      ['物体2 の速さ $v_2$', fmt(Math.hypot(m.vB, m.vyB), 2) + ' m/s'],
      ['1 と 2 のあいだの摩擦力', fmt(Math.abs(m.f), 1) + ' N' + (m.slip ? '（動摩擦）' : (m.fell ? '' : '（静止摩擦）'))]];
  },
  eq: function (s) {
    var v = V(s), m2 = P.plank2.sample(v, P.plank2.t2(v));
    return '\\text{2物体全体：}\\;(E_{1B} + E_{2B}) - (E_{1A} + E_{2A}) = W_{\\text{摩擦}} + W_{F_1} + W_{F_2} = ' +
      fmtE(m2.Wf + m2.WA + m2.WB) + '\\ \\mathrm{J}';
  },
  note: '板と物体2 にはたらく摩擦力は<b>大きさが同じで向きが逆</b>（作用・反作用）。' +
    'でも<b>進んだ距離がちがう</b>ので、仕事は打ち消しあいません。' +
    '合計は 0 以下で、その大きさは<b>摩擦力 × すべった相対距離</b>（一体で動くときは 0）。' +
    '引く力があれば、その仕事の分だけ $E$ は増えます。' +
    '物体2 が板から落ちたあとは摩擦がないので、飛んでいるあいだ $E$ は変わりません。'
};

/* ============ 3-6 摩擦のある斜面上の、糸と滑車 ============
   傾き θ のあらい斜面の上の物体1（質量 m_1）を、滑車を通してつるした物体2（質量 m_2）が引き上げる。
     a = (m_2 g − m_1 g sinθ − μ' m_1 g cosθ)/(m_1 + m_2)
   物体1 は高さが上がる（U_1 が増える）、物体2 は下がる（U_2 が減る）、そのうえ摩擦で E が減る。 */
P.pulSlope = {
  /* ★第23回★ 動きだせない設定（Mg ≤ mg sinθ + μ'mg cosθ）では a = 0（静止摩擦でつりあう）。 */
  a: function (v) {
    var th = v.th * DEG;
    return Math.max(0, (v.M * G - v.m * G * Math.sin(th) - v.mu * v.m * G * Math.cos(th)) / (v.m + v.M));
  },
  stuck: function (v) {
    var th = v.th * DEG;
    return (v.M * G - v.m * G * Math.sin(th) - v.mu * v.m * G * Math.cos(th)) <= 1e-9;
  },
  T: function (v) { return v.M * (G - P.pulSlope.a(v)); },
  Nof: function (v) { return v.m * G * Math.cos(v.th * DEG); },
  LEN: 1.4, SLEN: 1.95, GAP: 0.6,
  /* 物体1 のはじめの高さ（斜面のふもと）。★滑車（斜面のてっぺん）が物体2 のはじめの高さより
     GAP だけ上になるように θ から決める★（第22回：θ を大きくすると物体2 が滑車にぶつかっていた） */
  HT: function (v) {
    return Math.max(0.25, P.pulSlope.LEN + P.pulSlope.GAP - P.pulSlope.SLEN * Math.sin(v.th * DEG));
  },
  tEnd: function (v) {
    if (P.pulSlope.stuck(v)) return 1.2;
    return Math.min(8, Math.sqrt(2 * P.pulSlope.LEN / Math.max(0.05, P.pulSlope.a(v))));
  },
  sample: function (v, t) {
    var a = P.pulSlope.a(v), th = v.th * DEG;
    t = Math.min(Math.max(0, t), P.pulSlope.tEnd(v));
    var x = 0.5 * a * t * t, sp = a * t;
    var fr = v.mu * P.pulSlope.Nof(v), wf = -fr * x, HT = P.pulSlope.HT(v);
    return en2(0,
      { m: v.m, v: sp, h: HT + x * Math.sin(th), w: wf },
      { m: v.M, v: sp, h: P.pulSlope.LEN - x },
      { x: x, acc: a, Tn: P.pulSlope.T(v), v: sp, hA: HT + x * Math.sin(th),
        hB: P.pulSlope.LEN - x, fr: fr, Wf: wf });
  }
};

DEFS['m3-6'] = {
  id: 'm3-6', mode: 3, tab: '3-6 摩擦＋斜面',
  title: '3-6　2物体（摩擦のある斜面上の、糸と滑車）',
  sub: '3-5 の面を<b>傾き $\\theta$ の斜面</b>にしたものです。つるした物体2 が下りると、' +
    '物体1 は斜面を<b>上って高さが増します</b>。物体1 には重力の斜面方向の成分と、' +
    '動摩擦力（大きさ $\\mu\' m_1g\\cos\\theta$）が、どちらも<b>進む向きと逆に</b>はたらきます。' +
    '動摩擦力は非保存力なので、<b>2物体全体で見ても $E$ は保存しません</b>（ケース2）。',
  cw: 740, ch: 440,          /* 第23回：吹きだし 4 つ（h_{1A} などの添え字が長い）が 1 列に入るよう 700 → 740 */
  vis: ['F', 'V', 'A'],
  fBase: 54,                 /* ★第23回★ 力の矢印を大きく（動摩擦力が見えるように）。60 だと物体2 が床に
                                着いたとき m_2g の字が吹きだしにかかる（θ=10°・m_2=2）ので 54 */
  mainVars: ['th', 'mu'], mainVarFocus: 'th',
  /* ★第23回★ 既定は θ＝30°・μ'＝0.40・m_1＝m_2＝3.0 kg。前の既定（θ＝25°・μ'＝0.15・m_1＝1.5）だと
     動摩擦力が 2 N（3 px）しかなく、矢印が見えなかった（千葉さんの指摘）。 */
  vars: [
    { k: 'th', label: '斜面の傾き $\\theta$', unit: '°', min: 10, max: 40, step: 5, dec: 0, def: 30 },
    { k: 'mu', label: '動摩擦係数 $\\mu\'$', unit: '', min: 0, max: 0.40, step: 0.05, dec: 2, def: 0.40 }   /* ★第30回★ 0 も選べる */
  ].concat(twoMass3(3.0, 3.0)),
  actions: [
    { label: '斜面を急にする（θ＝40°）', fn: function (s) { s.v.th = 40; },
      is: function (v) { return v.th === 40; },
      next: function (s) { return s._played && s.v.th !== 40; } },
    { label: 'つるつるにする（μ\'＝0.10）', fn: function (s) { s.v.mu = 0.10; },
      is: function (v) { return Math.abs(v.mu - 0.10) < 1e-9; } },
    { label: 'はじめの設定にもどす',
      fn: function (s) { s.v.th = 30; s.v.mu = 0.40; s.v.m = 3; s.v.M = 3; },
      is: function (v) { return v.th === 30 && Math.abs(v.mu - 0.40) < 1e-9 && v.m === 3 && v.M === 3; } }
  ],
  /* ★第30回★ μ′ = 0 なら 2物体全体で保存（ケース1） */
  cons: function (v) { return !(v.mu > 1e-12); },
  cons3: { both: function (v) { return !(v.mu > 1e-12); }, each: false },
  wName: '動摩擦力', wSym: 'W_{\\text{摩擦}} = -\\mu\' m_1g\\cos\\theta\\,x',
  forces: [{ key: 'g',
    how: '重力は<b>物体2 には動く向きと同じ（正の仕事 $+m_2gx$）、物体1 には斜面を上るので逆（負の仕事 $-m_1gx\\sin\\theta$）</b>。' },
    'N', F_T2,
    { key: 'fr', name: '動摩擦力', sym: "μ'N", color: COL.fric,
      w: function (v, A, B) { return B.m.Wf - A.m.Wf; },
      wsym: "W_{\\text{摩擦}} = -\\mu' m_1g\\cos\\theta\\,x",
      why: function (W) {
        return workSign(W) === 0 ? '' : '斜面では垂直抗力が $m_1g\\cos\\theta$ になるので、動摩擦力もその分だけ小さくなる。';
      } }],
  hintFig: function (v) {         /* ★第30回★ μ′ = 0 なら摩擦で失われる分はない（ケース1） */
    return !(v.mu > 1e-12) ? '<b>$\\mu\' = 0$ なら摩擦で失われる分はなく、物体2 の $U$ が減った分は、物体1 の $U$ と 2つの $K$ に分かれる</b>（ケース1）'
      : '<b>物体2 の $U$ が減った分は、物体1 の $U$ と 2つの $K$、そして摩擦で失われる分に分かれる</b>';
  },
  datum: '床（図の $h=0$ の線）',
  hint2: '<b>次は</b>：$\\theta$ を変えて、<b>物体1 の $U$ の増え方</b>と<b>$E$ の減り方</b>が' +
    'どう変わるか見てみよう。',
  ptSide: 'row',
  tEnd: function (v) { return P.pulSlope.tEnd(v); },
  sample: function (v, t) { return P.pulSlope.sample(v, t); },
  /* 記号：h_{1A}・h_{1B}＝物体1 の A 点・B 点での高さ、h_{2A}・h_{2B}＝物体2 のそれ */
  pts: [
    pt3('A', 'はじめ（静かにはなす）', function () { return 0; },
      '0', 'm_1gh_{1A}', '0', 'm_2gh_{2A}'),
    pt3('B', '物体2 が下りきったとき', function (v) { return P.pulSlope.tEnd(v); },
      '\\tfrac{1}{2}m_1v^2', 'm_1gh_{1B}', '\\tfrac{1}{2}m_2v^2', 'm_2gh_{2B}',
      null, '\\tfrac{1}{2}(m_1+m_2)v^2')
  ],
  draw: function (ctx, s, t, W, H) {
    var d = DEFS['m3-6'], v = V(s), m = d.sample(v, t);
    var gy = H - 40 - PTBAND, SC = 118, th = v.th * DEG;   /* 第22回：右があいていたので大きくした */
    function Y(h) { return gy - h * SC; }
    var kA = mSize(d, v), bw = 40 * kA, bh = 27 * kA;
    var kB = mSizeB(3.0, v.M), bwB = 36 * kB, bhB = 26 * kB;
    var pr = RIG.PR, arm = pr * 1.9;
    var ux = Math.cos(th), uy = -Math.sin(th);          /* 斜面を上る向き（画面） */
    var nx = -Math.sin(th), ny = -Math.cos(th);         /* 斜面から外向き */
    /* 斜面のふもと（物体1 のはじめの接地点）と、斜面のてっぺん（滑車のつけ根） */
    /* ★第24回★ ふもとは x0 = 236。左に空けた分は「斜面をふもとの先まで伸ばす」ために使う
       （前は x0 = 96 で、ふもとの左が平らな棚になっていた。千葉さんの指摘） */
    var x0 = 236, y0 = Y(P.pulSlope.HT(v));
    var topLen = P.pulSlope.SLEN * SC;
    var tx = x0 + ux * topLen, tyv = y0 + uy * topLen;  /* 斜面のはし（滑車の支柱のつけ根） */
    /* ★糸が斜面と平行になる滑車の中心★（basics-of-motion-on-plane の 1-10 と同じ決め方）
       糸は物体1 の中心の高さ（面から bh/2）を面と平行に進み、滑車の【面の外がわ】に接する。
       → 滑車の中心 ＝ 斜面のはし ＋ 面と平行に arm ＋ 面の内向きに (pr − bh/2) */
    var PX = tx + ux * arm - nx * (pr - bh / 2), PY = tyv + uy * arm - ny * (pr - bh / 2);
    var bxB = PX + pr;
    /* その時刻の物体の場所（吹きだし・○A○B の印・ゴースト用）
       物体1 の印は「後ろ（ふもと側）の上の角」、物体2 の印は右下 */
    function posOf(mm, who) {
      if (who === '1') {
        var s1x = x0 + ux * mm.x * SC, s1y = y0 + uy * mm.x * SC;
        var c1x = s1x + nx * bh / 2, c1y = s1y + ny * bh / 2;
        /* ★物体1 の印は【斜面の中】（接地点から面の内がわへ 22 px）★
           外がわは N・v・a の矢印と h_1 の寸法でこみあい、動く物体が通るたびに重なるため（第23回） */
        return { x: c1x, y: c1y, bw: bw, bh: bh, ang: th,
          mk: { x: s1x - nx * 22, y: s1y - ny * 22 } };
      }
      var y2 = Y(mm.hB) - bhB / 2;      /* 印は左上（右は矢印、下は床）。名前 '2' より上に離す */
      return { x: bxB, y: y2, bw: bwB, bh: bhB, mk: { x: bxB - bwB / 2 - 14, y: y2 - bhB / 2 - 20 } };
    }

    ground(ctx, 20, W - 96, gy);
    datumLine(ctx, 20, W - 96, gy, '基準面 h = 0', true, true);
    legend3(ctx);
    /* 斜面の台。★面の線は (x0, y0) から u 向き＝物体1 が動く線そのもの★
       （前は左に 40 px ずらした点から引いていたので、面と糸が平行に見えなかった。第22回） */
    /* ★斜面はふもと (x0, y0) の先へも、同じ傾きで伸ばす★（第24回）
       床に着くまで（L1）か、図の左はし x = 8 まで（L2）の短いほう。左はしで切れるときは
       そこに縦の線を引く（θ が小さいと床まで届かないので）。 */
    var L1 = (gy - y0) / Math.max(1e-6, Math.sin(th)), L2 = (x0 - 8) / Math.max(1e-6, Math.cos(th));
    var Lext = Math.min(L1, L2), hitsGround = (L1 <= L2 + 1e-9);
    var ex = x0 - ux * Lext, ey = y0 - uy * Lext;          /* 伸ばした斜面の左はし */
    ctx.save();
    ctx.fillStyle = '#eef1f4'; ctx.strokeStyle = '#8b949e'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(ex, gy); ctx.lineTo(ex, ey); ctx.lineTo(x0, y0);
    ctx.lineTo(tx, tyv); ctx.lineTo(tx, gy); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    /* あらい面の印は、左はし→てっぺん（左→右）に渡して side 1（印は面の下がわ） */
    if (v.mu > 1e-12) hatchLine(ctx, ex, ey, tx, tyv, 1);   /* ★第30回★ μ′ = 0 ならなめらかな面（印なし） */
    /* θ の弧は斜面の左はし（床に着いていればそのかど、届かなければ図の左はしで切った所）。
       ふもと (x0, y0) に置くと、物体1 のはじめの場所と字が重なる */
    if (hitsGround) angArc(ctx, ex, gy, 30, -th, 0, 'θ = ' + fmt(v.th, 0) + '°', -th * 0.5, 54);
    else {
      /* 左はしで切れているときは、ふもとから 110 px 下がった斜面の上に置く（左はしは h_1 の寸法と重なる） */
      var qa = Math.min(110, Lext - 6);
      angArc(ctx, x0 - ux * qa, y0 - uy * qa, 30, -th, 0, 'θ = ' + fmt(v.th, 0) + '°', -th * 0.5, 54);
    }
    /* A（斜面の上）と糸 */
    var sx = x0 + ux * m.x * SC, sy = y0 + uy * m.x * SC;      /* 面に接している点 */
    var ax = sx + nx * bh / 2, ay = sy + ny * bh / 2;          /* 物体の中心 */
    pulleyArm(ctx, tx, tyv, PX, PY);
    ctx.save();
    ctx.strokeStyle = COL.hand; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax + ux * bw / 2, ay + uy * bw / 2);
    ctx.lineTo(PX + nx * pr, PY + ny * pr); ctx.stroke();
    var byB = Y(m.hB);
    ctx.beginPath(); ctx.moveTo(bxB, PY); ctx.lineTo(bxB, byB - bhB); ctx.stroke();
    ctx.restore();
    pulleyWheel(ctx, PX, PY, pr);
    stringArc(ctx, PX, PY, pr, Math.atan2(ny, nx), 0);   /* 車輪の上に糸を重ねる */
    blockShape(ctx, ax, ay, th, bw, bh, '#e8eef5');
    blockShape(ctx, bxB, byB - bhB / 2, 0, bwB, bhB, '#f3e8ee');
    /* ★第23回★ 物体の名前 1・2 は【物体の中】に書く（外に書くと ○A ○B の印や矢印とぶつかる） */
    /* まん中に書くと力の矢印の根もとにかくれるので、左上（後ろ・外がわ）の角に書く */
    label(ctx, '1', ax - ux * (bw / 2 - 9) + nx * (bh / 2 - 7), ay - uy * (bw / 2 - 9) + ny * (bh / 2 - 7),
      { size: 11, color: COL.sub });
    label(ctx, '2', bxB - bwB / 2 + 8, byB - bhB + 8, { size: 11, color: COL.sub });
    marks3(ctx, d, v, posOf);
    /* ★第25回★ スタート時は物体2 を下から手で支えている（basics の 1-11 と同じ） */
    releaseHand(ctx, t, bxB, byB + 2, { side: 'up', dx: 44, dy: 58 });
    /* h_1 の寸法は斜面の左（伸ばした斜面が床に着くならそのさらに左、届かなければ図の左はし） */
    heightDim(ctx, 24, sy, gy, 'h_1 = ' + fmt(m.hA, 2) + ' m', ex - 6, true);
    if (P.pulSlope.stuck(v)) {
      label(ctx, '物体2 が軽すぎて動きだせません（摩擦力とつりあう）', 28, 40,
        { size: 11.5, color: COL.sub, align: 'left', avoid: true });
    }
    heightDim(ctx, bxB + bwB / 2 + 96, byB, gy, 'h_2 = ' + fmt(m.hB, 2) + ' m', bxB + bwB / 2, true);

    var fs = fScale3(v, d.fBase), Tn = m.Tn, mg = v.m * G, Nn = P.pulSlope.Nof(v);
    if (s.o.showF) {
      arrow(ctx, ax, ay, ax, ay + mg * fs, 'force');
      label(ctx, 'm_1g', ax, ay + mg * fs + 11, { size: 11.5, color: COL.force });
      arrow(ctx, sx, sy, sx + nx * Nn * fs, sy + ny * Nn * fs, 'force', 1, COL.norm);
      label(ctx, 'N', sx + nx * (Nn * fs + 12), sy + ny * (Nn * fs + 12),
        { size: 11.5, color: COL.norm });
      arrow(ctx, ax + ux * bw / 2, ay + uy * bw / 2,
        ax + ux * (bw / 2 + Tn * fs), ay + uy * (bw / 2 + Tn * fs), 'force', 1, COL.hand);
      label(ctx, 'S', ax + ux * (bw / 2 + Tn * fs + 12), ay + uy * (bw / 2 + Tn * fs + 12),
        { size: 11.5, color: COL.hand });
      if (m.v > 0.02 && m.fr > 1e-9) {     /* ★第30回★ μ′ = 0 なら動摩擦力は描かない */
        arrow(ctx, sx, sy, sx - ux * m.fr * fs, sy - uy * m.fr * fs, 'force', 1, COL.fric);
        label(ctx, "μ'N", sx - ux * (m.fr * fs + 14) + nx * 8, sy - uy * (m.fr * fs + 14) + ny * 8,
          { size: 11.5, color: COL.fric });
      }
      arrow(ctx, bxB, byB - bhB / 2, bxB, byB - bhB / 2 + v.M * G * fs, 'force');
      label(ctx, 'm_2g', bxB, byB - bhB / 2 + v.M * G * fs + 11, { size: 11.5, color: COL.force });
      arrow(ctx, bxB, byB - bhB, bxB, byB - bhB - Tn * fs, 'force', 1, COL.hand);
      label(ctx, 'S', bxB + 12, byB - bhB - Tn * fs + 6,
        { align: 'left', size: 11.5, color: COL.hand });
    }
    if (s.o.showV && m.v > 0.02) {
      var vl = vArrowLen(m.v, Math.max(0.5, d.sample(v, d.tEnd(v)).v), 44);
      var vaA = velArrow(ctx, ax, ay, nx, ny, bh / 2 + 40, ux, uy, vl);
      label(ctx, 'v', vaA.tx + ux * 11, vaA.ty + uy * 11, { size: 11.5, color: COL.vel });
      var vaB = velArrow(ctx, bxB + bwB / 2 + 16, byB - bhB / 2, 1, 0, 12, 0, 1, vl);
      label(ctx, 'v', vaB.x + 11, vaB.y, { size: 11.5, color: COL.vel, align: 'left' });
    }
    if (s.o.showA) {
      drawAcc(ctx, ax, ay, ux * m.acc, uy * m.acc, { nx: nx, ny: ny, off: bh / 2 + 76 });
      drawAcc(ctx, bxB + bwB / 2 + 16, byB - bhB / 2, 0, m.acc, { nx: 1, ny: 0, off: 44, max: 52 });
    }
    drawClock(ctx, W, t);
    drawEnergyBar(ctx, d, s, t, W, H, m);
    ptRow(gy + 30);
    drawPts(ctx, d, s, t, map3(d, v, t, posOf));
  },
  resItems: function (v) {
    var m2 = P.pulSlope.sample(v, P.pulSlope.tEnd(v));
    return [
      { k: '加速度', v: fmt(P.pulSlope.a(v), 2) + ' m/s²' },
      { k: '動摩擦力 $\\mu\' m_1g\\cos\\theta$', v: fmt(v.mu * P.pulSlope.Nof(v), 1) + ' N' },
      { k: '摩擦力がした仕事', v: fmtJ(m2.Wf) }
    ];
  },
  info: function (s, t) {
    var v = V(s), m = DEFS['m3-6'].sample(v, t);
    return [['進んだ距離 $x$', fmt(m.x, 2) + ' m'],
      ['物体1 の高さ $h_1$', fmt(m.hA, 2) + ' m'], ['摩擦がした仕事', fmtJ(m.Wf)]];
  },
  eq: function (s) {
    var v = V(s), m2 = P.pulSlope.sample(v, P.pulSlope.tEnd(v));
    return '\\text{2物体全体：}\\;(E_{1B} + E_{2B}) - (E_{1A} + E_{2A}) = W_{\\text{摩擦}} = ' +
      fmtE(m2.Wf) + '\\ \\mathrm{J}';
  },
  note: '物体2 の位置エネルギーが減った分は、<b>①物体1 の位置エネルギーの増加</b>、' +
    '<b>②2つの運動エネルギー</b>、<b>③摩擦で失われる分</b>の3つに分かれます。' +
    '③があるので<b>2物体全体でも $E$ は保存しません</b>（ケース2）。'
};

