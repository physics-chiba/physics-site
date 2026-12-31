/* ===== 80_ui.js ===== */
/* 状態 st と DOM。render は st だけから描く。
   basics-of-motion-on-plane.html の 80_ui.js を受けついで、
   ・「正の向き」の切りかえと問題モードを外し（エネルギーはスカラーなので向きがない）
   ・計算結果の帯／2点をくらべる式／法則の箱／各点の表 を足したもの。 */
'use strict';

/* allEq … 「3つの式を表示」のチェック。★全シムで共有する★（先生の指示・第4回） */
var st = { cur: 'm1-1', sims: {}, bigFml: false, allEq: false, workMode: false,
  _fHover: null, _fSel: null };   /* _fSel＝右の欄で選ばれている力（図の中で光る・第7回） */

/* 表示チェックボックス（このページは3つだけ） */
var VIS_LABEL = { F: '力を表示', Fc: '分解した力を表示', V: '速度ベクトルを表示',
  A: '加速度ベクトルを表示' };
var VIS_DEF = { F: true, Fc: false, V: true, A: false };   /* 加速度は既定で OFF */

/* 変数（v）と表示オプション（o）をまとめて物理へ渡す */
function V(s) {
  var o = {}, k;
  for (k in s.v) o[k] = s.v[k];
  for (k in s.o) o[k] = s.o[k];
  return o;
}

/* シミュレーションごとの一時的な状態（吹きだしの置き場所・選んでいる力など） */
function SIMST() { return st.sims[st.cur] || st; }

/* 要素を id で探す。
   ★同じ作りのセクションが縦に並ぶので、mainCv・bPlay などの id はセクションごとに同じものがある★
   そこで「いま扱っているセクション（st.root）」の中から探す。
   見つからなければ、セクションの外にある要素（タブの帯など）だけを返す。 */
function $(id) {
  var r = st.root;
  if (r) {
    var e = r.querySelector('#' + id);
    if (e) return e;
  }
  var g = document.getElementById(id);
  return (g && !(g.closest && g.closest('.simsec'))) ? g : null;
}

/* st.cur … いま扱っているシミュレーション／st.root … そのセクション
   st.focus … 生徒が最後にさわった（タブ・目次で選んだ）セクション
   st.shown … いま画面に並んでいるセクション（上から順）
   st.view … タブとアドレス欄に出すセクション（画面の上にあるもの） */
function secEl(id) { return document.querySelector('.simsec[data-sim="' + id + '"]'); }
function useSim(id) { st.cur = id; st.root = secEl(id); }
function eachShown(fn) {
  var keep = st.focus;
  (st.shown || []).forEach(function (id) { useSim(id); fn(id); });
  if (keep) useSim(keep);
}

/* モードを開く：そのモードのセクションをぜんぶ縦に並べて、ひとつずつ組み立てる */
function showMode(n, focusId) {
  var M = MODES[0];
  MODES.forEach(function (m) { if (m.n === n) M = m; });
  (st.shown || []).forEach(function (id) { if (st.sims[id]) st.sims[id].playing = false; });
  var ids = M.ids.filter(function (id) { return !!DEFS[id]; });
  var box = document.getElementById('secstack');
  box.innerHTML = ids.map(function (id) {
    return '<article class="simsec" data-sim="' + id + '"><div class="card" id="simhost"></div></article>';
  }).join('');
  st.shown = ids;
  /* セクションの中をさわったら、そのセクションを「いま扱っている」ことにする（capture＝中の処理より先） */
  var EVS = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'mousedown', 'mousemove', 'touchstart',
    'click', 'dblclick', 'input', 'change', 'wheel', 'keydown', 'focusin'];
  Array.prototype.forEach.call(box.querySelectorAll('.simsec'), function (el) {
    var id = el.getAttribute('data-sim');
    EVS.forEach(function (ev) {
      el.addEventListener(ev, function () { st.focus = id; useSim(id); }, { capture: true, passive: true });
    });
  });
  ids.forEach(function (id) { useSim(id); buildPanel(); renderActive(); });
  st.focus = (focusId && ids.indexOf(focusId) >= 0) ? focusId : ids[0];
  st.view = st.focus;
  useSim(st.focus);
}

/* 画面をスクロールしたら、いま上に見えているセクションをタブとアドレス欄に出す */
function spyScroll() {
  if (!st.shown || !st.shown.length) return;
  var line = navBottom() + 90;
  var view = st.shown[0];
  st.shown.forEach(function (id) {
    var el = secEl(id);
    if (el && el.getBoundingClientRect().top <= line) view = id;
  });
  if (view === st.view) return;
  st.view = view;
  markSimTab();
  if (window.history && history.replaceState) history.replaceState(null, '', '#' + view);
}
function markSimTab() { markSecLink(st.view); }

function graphsOf(d, s) {
  var list = d.graphs || [];
  if (!s) return list;
  var v = V(s);
  return list.filter(function (g) { return !g.when || g.when(v); });
}

/* ===== エネルギーのグラフ（全シム共通の4枚）=====
   K–t 図・U–t 図・E–t 図と、3本を重ねた1枚。
   「K が減った分だけ U が増え、E は水平のまま」が一目で分かるように、
   重ねた1枚を既定で開いておく。 */
function energyGraphs(d) {
  var us = !!d.hasUs;
  function sK(m) { return m.K; }
  function sU(m) { return m.U; }
  function sUg(m) { return m.Ug; }
  function sUs(m) { return m.Us; }
  function sE(m) { return m.E; }
  function E0(v) { return d.sample(v, 0).E; }
  function nums(v) {
    var a = d.sample(v, 0), b = d.sample(v, d.tEnd(v));
    return { a: a, b: b };
  }
  var uSeries = us
    ? [{ name: 'U = U_g + U_k', color: COL.eU, dash: [7, 4], f: sU },
       { name: 'U_g 重力', color: COL.eU, width: 1.5, f: sUg },
       { name: 'U_k ばね', color: COL.eU, width: 1.5, dash: [2, 3], f: sUs }]
    : [{ name: 'U 位置エネルギー', color: COL.eU, dash: [7, 4], f: sU }];

  var g = [];
  g.push({
    key: 'KUE', short: '$K$・$U$・$E$ を重ねた図',
    title: '$K$・$U$・$E$ を重ねた図　※まずここを見る', ylabel: 'エネルギー [J]',
    open: true, H: 208,
    /* ★重なったときに下になる線から先に描く★
       E と K がぴったり重なる（U = 0 の）シムでは、E を先に描かないと K が見えない */
    series: [{ name: 'E = K + U', color: COL.eE, width: 3.2, f: sE, fillTo: E0 }]
      .concat(us ? [{ name: 'U = U_g+U_k', color: COL.eU, dash: [7, 4], f: sU }] : uSeries)
      .concat([{ name: 'K 運動エネルギー', color: COL.eK, f: sK }]),
    /* 凡例は K → U → E の順（式の書き方とそろえる） */
    legend: [{ name: 'K 運動エネルギー', color: COL.eK },
      { name: 'U 位置エネルギー', color: COL.eU, dash: [7, 4] },
      { name: 'E = K + U', color: COL.eE, width: 3.2 }],
    fml: function (v) {
      var n = nums(v);
      if (consOf(d, v)) {
        return ['E = K + U \\;(\\text{一定})',
          'E = \\tfrac{1}{2}mv^2 + ' + (us ? 'mgh + \\tfrac{1}{2}kx^2' : 'mgh'),
          'E = ' + fmtE(n.a.E) + '\\ \\mathrm{J}\\;\\to\\;' + fmtE(n.b.E) + '\\ \\mathrm{J}\\;(\\text{変わらない})'];
      }
      return ['E_2 - E_1 = W_{\\text{非保存}}',
        'E_2 - E_1 = ' + (d.wSym || 'W_{\\text{非保存}}'),
        fmtE(n.b.E) + ' - ' + fmtE(n.a.E) + ' = ' + fmtE(n.b.E - n.a.E) + '\\ \\mathrm{J}'];
    }
  });
  g.push({
    key: 'K', short: '$K$–$t$ 図', title: '$K$–$t$ 図（運動エネルギー）', ylabel: 'K [J]', open: false,
    series: [{ color: COL.eK, f: sK }],
    fml: function (v) {
      var n = nums(v);
      return ['K = \\tfrac{1}{2}mv^2',
        'K = \\tfrac{1}{2}\\times' + fmt(v.m, 1) + '\\times v^2',
        'K:\\;' + fmtE(n.a.K) + '\\ \\mathrm{J}\\;\\to\\;' + fmtE(n.b.K) + '\\ \\mathrm{J}'];
    }
  });
  g.push({
    key: 'U', short: '$U$–$t$ 図', title: '$U$–$t$ 図（位置エネルギー）', ylabel: 'U [J]', open: false,
    legend: us, series: uSeries,
    fml: function (v) {
      var n = nums(v);
      return [us ? 'U = mgh + \\tfrac{1}{2}kx^2' : 'U = mgh',
        'U = ' + fmt(v.m, 1) + '\\times 9.8 \\times h' + (us ? ' + \\tfrac{1}{2}\\times' + fmt(v.k, 0) + '\\times x^2' : ''),
        'U:\\;' + fmtE(n.a.U) + '\\ \\mathrm{J}\\;\\to\\;' + fmtE(n.b.U) + '\\ \\mathrm{J}'];
    }
  });
  g.push({
    key: 'E', short: '$E$–$t$ 図', title: '$E$–$t$ 図（力学的エネルギー）', ylabel: 'E [J]', open: false,
    series: [{ color: COL.eE, width: 3.2, f: sE, fillTo: E0 }],
    fml: function (v) {
      var n = nums(v);
      if (consOf(d, v)) {
        return ['E = K + U', 'E = \\text{一定}（\\text{保存力だけが仕事をしている}）',
          'E = ' + fmtE(n.a.E) + '\\ \\mathrm{J}\\;(\\text{ずっと同じ})'];
      }
      return ['E(t) = E(0) + W_{\\text{非保存}}(t)',
        'E(t) = E(0) + ' + (d.wSym || 'W_{\\text{非保存}}'),
        'E:\\;' + fmtE(n.a.E) + '\\ \\mathrm{J}\\;\\to\\;' + fmtE(n.b.E) +
        '\\ \\mathrm{J}\\;(' + fmtE(n.b.E - n.a.E) + '\\ \\mathrm{J})'];
    }
  });
  return g;
}

function initState() {
  Object.keys(DEFS).forEach(function (id) {
    var d = DEFS[id];
    if (!d.graphs) d.graphs = (d.mode === 3) ? twoBodyGraphs3(d) : energyGraphs(d);
    var s = {
      /* slow … ★ばねのシムは速すぎるので、はじめからスロー再生にする★（先生の指示・第8回）
         DEFS に slow: true と書いたシムだけ、最初からスローで動く。 */
      v: {}, o: {}, t: 0, playing: false, slow: !!d.slow,
      open: {}, gview: {}, _eq: null, _played: false,
      /* 立式の3つの開閉（null＝まだ決めていない＝保存の成否と st.allEq で決める）と、
         「仕事を表示」でいま選んでいる力 */
      eqOpen: null, wkSel: null,
      /* モード3：左下の式の 2（対象）× 3（式の種類）の選び方 */
      eq3: { scope: 'both', kind: 'cons' },
      /* 立式でくらべる2つめの点（null なら最後の点）と、
         「一度でも最後まで進めたか」（仕事の分析の欄を出しておくかどうか） */
      eqPair: null, _wkReady: false
    };
    d.vars.forEach(function (vd) { s.v[vd.k] = vd.def; });
    (d.toggles || []).forEach(function (td) { s.o[td.k] = td.def; });
    (d.selects || []).forEach(function (sd) { s.o[sd.k] = sd.def; });
    (d.vis || []).forEach(function (k) {
      s.o['show' + k] = (d.visDef && d.visDef[k] !== undefined) ? d.visDef[k] : VIS_DEF[k];
    });
    if (d.consts) Object.keys(d.consts).forEach(function (k) { s.o[k] = d.consts[k]; });
    (d.graphs || []).forEach(function (g) { s.open[g.key] = !!g.open; });
    st.sims[id] = s;
  });
}

/* ===== 凡例の小さな線・矢印 ===== */
function drawLegend() {
  var list = document.querySelectorAll('#legend canvas');
  Array.prototype.forEach.call(list, function (cv) {
    var ctx = prep(cv, 56, 16);
    var ck = cv.getAttribute('data-col');
    var kind = cv.getAttribute('data-kind');
    var col = ck ? COL[ck] : null;
    if (kind === 'line') {
      ctx.save();
      ctx.strokeStyle = col; ctx.lineWidth = +(cv.getAttribute('data-w') || 2.4);
      if (cv.getAttribute('data-dash')) ctx.setLineDash([7, 4]);
      ctx.beginPath(); ctx.moveTo(3, 8); ctx.lineTo(53, 8); ctx.stroke();
      ctx.restore();
    } else if (kind === 'band') {
      ctx.save();
      ctx.fillStyle = fade(COL.areaNeg, 0.30); ctx.fillRect(3, 2, 50, 12);
      ctx.strokeStyle = fade(COL.areaNeg, 0.8); ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
      ctx.strokeRect(3, 2, 50, 12);
      ctx.restore();
    } else {
      arrow(ctx, 4, 8, 50, 8, kind, 0.8, col);
    }
  });
}

/* ===== タブ列・章の扉・節へのピル（★第32回★ デザイン統一キットの形。basics-of-motion-on-plane と同じ） =====
   タブ列（#tabs）には ホーム・ページ一覧・章のタブ だけを入れる（82_page.js の buildNav で 1 度だけ作る）。
   章の扉（丸の中の章番号・英語の副題・大見出し・リード＝MODES[].tip）と節へのピルは #modehost に、章を開くたびに作る。
   もとの #tabbar・#modetabs・#simtabs・#modetip はなくした。 */
function modeOf(n) { var M = MODES[0]; MODES.forEach(function (m) { if (m.n === n) M = m; }); return M; }
function buildTabs() {
  buildNav();
  var vid = st.view || st.cur, M = modeOf(DEFS[vid].mode);
  Array.prototype.forEach.call(document.querySelectorAll('#tabs .tab'), function (b) {
    var on = +b.getAttribute('data-mode') === M.n;
    b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  showNavTab();
  var host = document.getElementById('modehost');
  if (host && host._mode !== M.n) { host._mode = M.n; host.innerHTML = modeHeadHtml(M); renderMath(host); wireSecLinks(host); }
  markSecLink(vid);
}
/* スマホ（タブ列が 1 段の横送り）：選んだタブが見えるように、タブ列だけを横へ送る（scrollIntoView はページごと動くので使わない） */
function showNavTab() {
  var row = document.querySelector('#tabs .tabs-in'), on = row && row.querySelector('.tab.on');
  if (!on || row.scrollWidth <= row.clientWidth + 1) return;
  var l = on.offsetLeft - 24, r = on.offsetLeft + on.offsetWidth + 24;
  if (l < row.scrollLeft) row.scrollLeft = l; else if (r > row.scrollLeft + row.clientWidth) row.scrollLeft = r - row.clientWidth;
}
function markSecLink(id) {
  Array.prototype.forEach.call(document.querySelectorAll('#modehost .seclinks a'), function (a) {
    var on = a.getAttribute('data-toc') === id;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}
function wireSecLinks(host) {
  Array.prototype.forEach.call(host.querySelectorAll('.seclinks a[data-toc]'), function (a) {
    a.addEventListener('click', function (ev) { ev.preventDefault(); gotoSim(a.getAttribute('data-toc')); });
  });
}
/* 章のタブ：その章を開いて「本文の頭（ヒーローのすぐ下）」へ一気にもどす（スキル §1。behavior:auto） */
function gotoMode(n) {
  var M = modeOf(n), id = M.ids[0];
  if (!st.shown || st.shown.indexOf(id) < 0) showMode(M.n, id);
  st.focus = st.shown[0]; st.view = st.shown[0];
  useSim(st.focus);
  buildTabs();
  syncHash();
  updateUrlBar();
  window.scrollTo({ top: Math.min(window.pageYOffset, contentTop()), behavior: 'auto' });
}
function contentTop() { var h = document.getElementById('hero'); return h ? h.offsetTop + h.offsetHeight : 0; }
/* 上に固定したタブ列の下はし（画面の上からの px）。固定していないときは 0 */
function navBottom() {
  var tb = document.getElementById('tabs');
  if (!tb) return 0;
  var cs = getComputedStyle(tb);
  if (cs.position !== 'sticky' && cs.position !== 'fixed') return 0;
  return Math.max(0, tb.getBoundingClientRect().bottom);
}

function updateUrlBar() {
  if (!$('urltext')) return;
  var h = '#' + hashOf();
  setText($('urltext'), (location.protocol === 'file:' || location.origin === 'null')
    ? (location.pathname.split('/').pop() + h)
    : (location.origin + location.pathname + h));
  var msg = $('urlmsg');
  if (msg) setText(msg, '');
}

/* 章のひとこと（#modetip）は章の扉のリードに移したので、もう何もしない（呼んでいる所のために残す） */
function placeModeTip() { }

/* ===== パネルの組み立て =====
   ★左の列の並び（今回のページの決めごと）★
   ① 再生ボタンと時間バー ② 変数のスライドバー ③ オレンジの状況ボタン
   ④ 表示チェック ⑤ キャンバス ⑥ 計算結果の帯 ⑦ 2点をくらべる式
   （② と ④ は1行に並べて図の上に置く） */
/* 各シミュレーションの問い（1 行）。画面の番号で引く。 */
var ASK = {
  '1-1': '一定の速さで滑る物体の $K$・$U$・$E$ は、時間とともにどうなる？',
  '1-2': '落ちる物体の $K$ と $U$ は、どのように入れかわる？',
  '1-3': '斜面の傾きを変えると、下端の速さは変わる？',
  '1-4': '斜面の傾きを変えると、上がる高さは変わる？',
  '1-5': '曲がった滑台と直線の滑台で、下端の速さは違う？',
  '1-6': '振り子の $K$ と $U$ は、それぞれどこで最大になる？',
  '1-7': 'ループを回ったあと、物体はどの高さまで上がる？',
  '1-8': '投げる角を変えると、着地の速さは変わる？',
  '1-9': 'ばねにつけた物体の $K$ と $U$ は、どのように入れかわる？',
  '1-10': 'ばねにぶつかった物体は、ばねをどこまで縮める？',
  '1-11': 'ばねではじかれた物体は、滑台をどの高さまで昇る？',
  '1-12': '手をはなしたおもりは、どこまで下がる？',
  '1-13': '曲面から飛び出した物体は、はじめの高さまで上がる？',
  '1-14': 'ばねの縮みを変えると、飛び出す速さはどう変わる？',
  '2-1': '摩擦力がはたらくと、力学的エネルギー $E$ はどうなる？',
  '2-2': '失われた力学的エネルギーは、どの力の仕事と等しい？',
  '2-3': '手でゆっくり下ろすと、手をはなしたときと何が違う？',
  '2-4': '摩擦があると、ばねの振れ幅はどう変わる？',
  '2-5': '糸で引き上げると、力学的エネルギー $E$ はどれだけ増える？',
  '3-1': '2 物体全体の $E$ は保存される？ 物体 1 つだけではどう？',
  '3-2': '糸の張力がする仕事は、2 物体全体ではどうなる？',
  '3-3': 'ばねがつくと、つるした物体はどこまで下がる？',
  '3-4': '板と物体の間の摩擦で、2 物体全体の $E$ はどうなる？',
  '3-5': '摩擦があると、2 物体全体の $E$ はどう変わる？',
  '3-6': '斜面の摩擦で失われるエネルギーは、どの力の仕事と等しい？'
};
function buildPanel() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  s._eq = null;
  SIMST()._ptSz = null; SIMST()._ptPos = null;
  var h = [];
  /* ===== 新レイアウト（2026-11）：問い → スタートの帯・値・図 ／ 右の列は 条件の例・グラフ ／ 下に「クリックしよう→」 ===== */
  var ttl0 = String(d.title), mno = ttl0.match(/^(\d+-\d+)[\s　]+([\s\S]*)$/);
  h.push('<div class="simhead">' + (mno ? '<span class="simno">' + mno[1] + '</span>' : '') +
    '<div class="simtitle">' + mathHtml(mno ? mno[2] : ttl0) + '</div></div>');
  var ask = mno ? ASK[mno[1]] : null;
  if (ask) h.push('<p class="simask"><span class="asktxt">' + mathHtml(ask) + '</span></p>');
  h.push('<div class="simgrid"><div class="cv">');

  /* ① スタートの帯 */
  h.push('<div class="ctrl playctrl">');
  h.push('<div class="btnrow">');
  h.push('<button id="bPlay">▶ スタート</button>');
  h.push('<button id="bSlow" class="sub">スロー再生</button>');
  h.push('<button id="bReset" class="sub">↺ リセット</button>');
  h.push('<span class="tspan"><label>時間 t</label><input type="range" id="tBar" min="0" max="1" step="0.01" value="0"><span class="tval" id="tVal">0.00 s</span></span>');
  h.push('</div>');
  h.push('</div>');

  /* ② 値のカード（左）と表示チェック（右）。もとの小さい並べ方のまま */
  var mainKeys = mainVarKeys(d);
  var mainList = [];
  mainKeys.forEach(function (k) {
    d.vars.forEach(function (vd) { if (vd.k === k) mainList.push(vd); });
  });
  h.push('<div class="cvtop toprow" id="cvtop">');
  h.push('<div class="cvvars' + (mainList.length > 3 ? ' two' : '') + '" id="cvvars">');
  mainList.forEach(function (vd) {
    h.push(varRowHtml(vd, 'a', focusOn(d, s, vd), d.mainVarFocus === vd.k));
  });
  h.push('</div>');
  h.push('<div class="cvside">');
  if (d.vis && d.vis.length) {
    h.push('<div class="opts">');
    d.vis.forEach(function (k) {
      h.push('<label><input type="checkbox" data-vis="show' + k + '"' + (s.o['show' + k] ? ' checked' : '') + '> ' + mathHtml(VIS_LABEL[k]) + '</label>');
    });
    h.push('</div>');
  }
  h.push('</div></div>');

  /* ③ 図 */
  h.push('<div class="cvstage nobar">');
  h.push('<div class="cvwrap"><canvas id="mainCv"></canvas><div class="ptbubs" id="ptbubs"></div></div>');
  h.push('</div>');
  /* 図のすぐ下の「ひとこと」（スタートを押してから出る。行の高さははじめから取っておく） */
  h.push('<div class="cvhint" id="cvhint" hidden></div>');
  h.push('</div><div class="side">');

  /* --- 右の列のいちばん上：条件の例・ほかの値（開いたまま） --- */
  var more = [];
  if (d.actions && d.actions.length) {
    var a2 = ['<div class="cvbar"><div class="acts n' + Math.min(4, d.actions.length) + '">'];
    d.actions.forEach(function (a, i) {
      a2.push('<button class="' + (a.jump ? 'sub jump' : 'warm') + '" data-act="' + i + '" id="act_' + i + '">' + a.label + '</button>');
    });
    a2.push('</div></div>');
    more.push('<div class="morerow"><span class="morelab">条件の例</span>' + a2.join('') + '</div>');
  }
  var rest = [];
  d.vars.forEach(function (vd) {
    if (mainKeys.indexOf(vd.k) >= 0) return;
    if (vd.when && !vd.when(V(s))) return;
    rest.push(varRowHtml(vd, 'a'));
  });
  if (rest.length) more.push('<div class="morerow"><span class="morelab">ほかの値</span><div class="morevals"><div class="cvvars morevars">' + rest.join('') + '</div></div></div>');
  if (more.length) h.push('<div class="morebox">' + more.join('') + '</div>');

  /* --- グラフ ⇄ 仕事の分析 の切りかえ --- */
  h.push('<div class="wkbar"><div class="acts n2">' +
    '<button class="warm' + (st.workMode ? '' : ' on') + '" id="bGraphMode">エネルギーのグラフを表示</button>' +
    '<button class="warm' + (st.workMode ? ' on' : '') + '" id="bWork">仕事の分析</button>' +
    '</div><span class="wkbarhint">' + (st.workMode
      ? '力ごとの仕事が出ています。図の中の力をクリックしてみよう'
      : '') + '</span></div>');
  h.push('<div class="wkpanel" id="wkpanel"' + (st.workMode ? '' : ' hidden') + '></div>');
  h.push('<div id="gwrap"' + (st.workMode ? ' hidden' : '') + '>');
  h.push('<div class="btnrow openrow"><button class="warm" id="bOpenAll">' + openAllLabel() + '</button>' +
    '<button class="sub" id="bBigFml">' + bigFmlLabel() + '</button></div>');

  graphsOf(d, s).forEach(function (g) {
    h.push('<div class="gsec"><button class="ghead" data-g="' + g.key + '"><span class="tri">' +
      (s.open[g.key] ? '▼' : '▶') + '</span>' + mathHtml(g.title) + '</button>' +
      '<div class="gbody' + (s.open[g.key] ? '' : ' hide') + (st.bigFml ? ' bigf' : '') + '" id="gb_' + g.key + '">' +
      '<div class="gleft"><div class="gzoom">' +
      '<button type="button" data-gz="in" data-gk="' + g.key + '" title="拡大">＋</button>' +
      '<button type="button" data-gz="out" data-gk="' + g.key + '" title="縮小">－</button>' +
      '<button type="button" class="gzr" data-gz="reset" data-gk="' + g.key +
      '" title="はじめの大きさにもどす">もどす</button></div>' +
      '<canvas id="gc_' + g.key + '"></canvas></div>' +
      (g.fml ? '<div class="gform" id="gf_' + g.key + '"></div>' : '<div class="gspacer"></div>') +
      '</div></div>');
  });
  h.push('<div class="ghint1 ghintb"><span>グラフは <b>＋</b>／<b>－</b>／<b>もどす</b> で大きさを変えられます' +
    '（ドラッグ＝移動／目盛りの上でドラッグ＝その軸だけ拡大縮小／ダブルクリック＝自動）</span></div>');
  h.push('</div>');       /* #gwrap ここまで */
  h.push('</div></div>'); /* .side・.simgrid ここまで */

  /* --- クリックしよう→：選んだ 1 つだけを開く --- */
  var panes = [['note', '見るポイント'], ['eq', '2点で立式する'], ['step', '立式のステップ'], ['num', '数値'], ['exp', '式と解説']];
  h.push('<div class="think"><div class="thinkbar"><span class="thinklab">クリックしよう→</span>');
  panes.forEach(function (p) {
    h.push('<button class="tk' + (s.pane === p[0] ? ' on' : '') + '" data-pane="' + p[0] + '" id="tk_' + p[0] + '">' + p[1] + '</button>');
  });
  h.push('</div>');
  function paneOpen(k) { return '<div class="thinkpane' + (s.pane === k ? '' : ' hide') + '" data-pane="' + k + '">'; }
  h.push(paneOpen('note') + '<div class="note" id="notebox">' + mathHtml(d.note) + '</div>' +
    '<div class="mini nexthint" id="qhint"></div></div>');
  /* 立式（3つ）。中身は renderEqZone が作る。運動が終わってから出る */
  h.push(paneOpen('eq') + '<div class="eqzone" id="eqzone" hidden></div>' +
    '<p class="eqwait">運動を最後まで見ると、ここに 2 点をくらべる式が出ます。まず「スタート」を押そう。</p></div>');
  h.push(paneOpen('step') + '<div class="stepcard"><canvas id="stepCv"></canvas>' +
    '<div id="stepCase" class="eq3case" hidden></div></div></div>');
  h.push(paneOpen('num') + '<div class="resbar" id="resbar"></div>' +
    '<div class="ptabwrap"><table class="ptab" id="ptab"></table></div>' +
    '<table class="read" id="readout"></table></div>');
  h.push(paneOpen('exp') + (d.sub ? '<p class="cvsub">' + mathHtml(d.sub) + '</p>' : '') +
    '<div class="eq" id="eqbox"></div></div>');
  h.push('</div>');
  $('simhost').innerHTML = h.join('');
  /* 「クリックしよう→」のタブ：押したものだけ開く（もう一度押すと閉じる） */
  Array.prototype.forEach.call($('simhost').querySelectorAll('.tk'), function (bt) {
    bt.addEventListener('click', function () {
      var k = bt.getAttribute('data-pane');
      s.pane = (s.pane === k) ? null : k;
      Array.prototype.forEach.call($('simhost').querySelectorAll('.tk'), function (x) {
        x.className = 'tk' + (x.getAttribute('data-pane') === s.pane ? ' on' : '');
      });
      Array.prototype.forEach.call($('simhost').querySelectorAll('.thinkpane'), function (x) {
        x.className = 'thinkpane' + (x.getAttribute('data-pane') === s.pane ? '' : ' hide');
      });
      if ($('eqzone')) $('eqzone')._key = null;
      renderActive();
      fitFormula($('eqzone'));
    });
  });

  /* --- イベント --- */
  $('bPlay').addEventListener('click', onPlay);
  $('bSlow').addEventListener('click', function () {
    s.slow = !s.slow;
    $('bSlow').className = s.slow ? '' : 'sub';
    $('bSlow').textContent = s.slow ? 'スロー再生 中' : 'スロー再生';
  });
  $('bReset').addEventListener('click', function () { s.t = 0; s.playing = false; setPlayLabel(); renderActive(); });
  $('tBar').addEventListener('input', function (e) {
    s.t = +e.target.value; s.playing = false; setPlayLabel(); renderActive();
  });
  /* 仕事の欄のクリック。
     ・「A点 → B点」のボタン … くらべる2点を変える（左下の立式の欄と共通の s.eqPair）
     ・力のカード           … ★図の中のその力が光る★（先生の指示・第7回。図→欄の逆） */
  $('wkpanel').addEventListener('click', function (e) {
    var el = e.target;
    while (el && el !== this) {
      if (el.getAttribute && el.getAttribute('data-pair')) {
        s.eqPair = +el.getAttribute('data-pair');
        SIMST()._fSel = null;
        renderActive();
        return;
      }
      if (el.id && el.id.indexOf('wkc_') === 0) { flashWork(el.id.slice(4)); return; }
      el = el.parentNode;
    }
  });

  /* 図の中の力にマウスを乗せる／クリックする（仕事の分析モードのときだけ効く） */
  (function () {
    var cv = $('mainCv');
    cv.addEventListener('mousemove', function (e) {
      if (!st.workMode) { if (cv.style.cursor) cv.style.cursor = ''; return; }
      var pt = cvPoint(cv, d, s, e);
      if (!pt) return;
      var b = hitAt(pt), k = b ? b.key : null;
      var want = b ? 'pointer' : '';
      if (cv.style.cursor !== want) cv.style.cursor = want;
      if (SIMST()._fHover !== k) { SIMST()._fHover = k; renderActive(); }
    });
    cv.addEventListener('mouseleave', function () {
      cv.style.cursor = '';
      if (SIMST()._fHover) { SIMST()._fHover = null; renderActive(); }
    });
    cv.addEventListener('click', function (e) {
      if (!st.workMode) return;
      var pt = cvPoint(cv, d, s, e);
      if (!pt) return;
      var b = hitAt(pt);
      if (b) flashWork(b.key);
    });
  })();

  /* 「仕事の分析」⇄「エネルギーのグラフ」の切りかえ（★全シムで共有★） */
  function setWorkMode(on) {
    if (st.workMode === on) return;
    st.workMode = on;
    var sec0 = st.root, y0 = sec0 ? sec0.getBoundingClientRect().top : 0;
    eachShown(function (id) { st.sims[id]._fSel = null; buildPanel(); renderActive(); });
    /* 上のセクションの高さが変わっても、いま見ているセクションの位置は動かさない */
    if (sec0) { var dy0 = sec0.getBoundingClientRect().top - y0; if (Math.abs(dy0) > 1) window.scrollBy(0, dy0); }
  }
  $('bWork').addEventListener('click', function () { setWorkMode(true); });
  $('bGraphMode').addEventListener('click', function () { setWorkMode(false); });
  $('bOpenAll').addEventListener('click', function () { toggleAllGraphs(); });
  $('bBigFml').addEventListener('click', function () { toggleBigFml(); });
  if (st.bigFml) $('bBigFml').className = '';

  Array.prototype.forEach.call($('simhost').querySelectorAll('.ghead'), function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-g');
      s.open[k] = !s.open[k];
      $('gb_' + k).className = 'gbody' + (s.open[k] ? '' : ' hide') + (st.bigFml ? ' bigf' : '');
      b.querySelector('.tri').textContent = s.open[k] ? '▼' : '▶';
      $('bOpenAll').innerHTML = openAllLabel();
      renderMath($('bOpenAll'));
      renderActive();
    });
  });
  /* 立式の3つの開閉と、くらべる2点の選択。
     #eqzone の中身は作り直されるので、外側の箱に1つだけ付けて委譲する。 */
  $('eqzone').addEventListener('click', function (e) {
    var el = e.target, k = null, pr = null, sc = null, kd = null;
    while (el && el !== this) {
      if (el.getAttribute) {
        if (el.getAttribute('data-sc')) {              /* モード3の 2×3 ボタン */
          sc = el.getAttribute('data-sc'); kd = el.getAttribute('data-kd'); break;
        }
        if (el.getAttribute('data-eqk')) { k = el.getAttribute('data-eqk'); break; }
        if (el.getAttribute('data-pair')) { pr = +el.getAttribute('data-pair'); break; }
      }
      el = el.parentNode;
    }
    if (sc) {
      s.eq3 = { scope: sc, kind: kd };
      $('eqzone')._key = null;
      renderActive();
    } else if (k) {
      var op = eqOpenOf(d, s);
      op[k] = !op[k];
      applyEqOpen(d, s);
      fitFormula($('eqzone'));
    } else if (pr !== null) {
      s.eqPair = pr;
      SIMST()._fSel = null;            /* 2点を変えたら、力の選択はいったん解除 */
      renderActive();
    }
  });
  $('eqzone').addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'cbAllEq') return;
    st.allEq = !!e.target.checked;
    /* ★全シムで共有★ ON にしたら、どのシミュレーションでも3つとも開く */
    Object.keys(st.sims).forEach(function (id) { st.sims[id].eqOpen = null; });
    if (!st.allEq) s.eqOpen = null;
    eachShown(function () { var z = $('eqzone'); if (z) z._key = null; renderActive(); });
    applyEqOpen(d, s);
    fitFormula($('eqzone'));
  });

  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-act]'), function (b) {
    b.addEventListener('click', function () {
      var a = d.actions[+b.getAttribute('data-act')];
      if (a.jump) { gotoSim(a.jump); return; }      /* 別のシミュレーションへ飛ぶボタン */
      a.fn(s);
      resetSim();
      syncVarVals(); renderActive();
    });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-vis]'), function (el) {
    el.addEventListener('change', function () { s.o[el.getAttribute('data-vis')] = el.checked; renderActive(); });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-vsl]'), function (r) {
    r.addEventListener('input', function () { setVar(r.getAttribute('data-vsl'), +r.value); });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-var]'), function (b) {
    b.addEventListener('click', function () { stepVar(b.getAttribute('data-var'), +b.getAttribute('data-dir')); });
  });
  graphsOf(d, s).forEach(function (g) { attachGraphDrag($('gc_' + g.key), g.key); });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-gz]'), function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      graphZoom(b.getAttribute('data-gk'), b.getAttribute('data-gz'));
    });
  });

  setPlayLabel();
  $('bSlow').className = s.slow ? '' : 'sub';
  $('bSlow').textContent = s.slow ? 'スロー再生 中' : 'スロー再生';
  syncVarVals();
  renderMath($('simhost'));
}

/* 「よく変える変数」＝図の上のカードに出すもの */
function mainVarKeys(d) {
  if (d.mainVars === '*') return d.vars.map(function (x) { return x.k; });
  if (d.mainVars) return d.mainVars;
  return d.vars.slice(0, 2).map(function (x) { return x.k; });
}

function focusOn(d, s, vd) {
  return !!(d.mainVarFocus && d.mainVarFocus === vd.k && Math.abs(s.v[vd.k] - vd.def) < 1e-9);
}

function varRowHtml(vd, tag, focus, focusable) {
  var lab = (tag === 'a') ? vd.label.replace(/（[^）]*）/g, '') : vd.label;
  if (focusable) lab += ' <span class="tryme"' + (focus ? '' : ' style="display:none"') + '>変えてみよう</span>';
  var h = '<div class="vrow' + (focus ? ' focus' : '') + '" data-vrow="' + vd.k + '">' +
    '<span class="vlab">' + mathHtml(lab) + '</span>' +
    '<button class="stp" data-var="' + vd.k + '" data-dir="-1">−</button>' +
    '<span class="vval" data-vval="' + vd.k + '"></span>' +
    '<button class="stp" data-var="' + vd.k + '" data-dir="1">＋</button>';
  if (tag === 'a') {
    h += '<input type="range" class="vsl" data-vsl="' + vd.k + '" ' +
      'min="' + vd.min + '" max="' + vd.max + '" step="' + vd.step + '">';
  }
  return h + '</div>';
}

/* ===== 再生 ===== */
function onPlay() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  var T = d.tEnd(V(s));
  if (s.t >= T - 1e-9) s.t = 0;
  s.playing = !s.playing;
  if (s.playing) s._played = true;
  if (s.playing && s.t < 1e-9 && d.startSfx) sfx(d.startSfx);
  setPlayLabel();
  renderActive();
  if (s.playing) { wakeTick(); requestAnimationFrame(scrollToStage); }
}

/* 右の列で開いているグラフが、図といっしょに 1 画面に入るように、グラフの大きさを決める */
function fitGraphs() {
  var host = $('simhost');
  var grid = host && host.querySelector('.simgrid'), side = host && host.querySelector('.side');
  var gw = $('gwrap');
  if (!grid || !side || !gw || gw.hidden) return false;
  var secs = gw.querySelectorAll('.gsec');
  if (!secs.length) return false;
  var open = [];
  Array.prototype.forEach.call(secs, function (sec) {
    var b = sec.querySelector('.gbody'), cv = sec.querySelector('.gleft canvas');
    if (b && cv && b.className.indexOf('hide') < 0) open.push(cv);
  });
  var vh = window.innerHeight, vw = window.innerWidth;
  var key = vh + 'x' + vw + '|' + side.clientWidth + '|' + (st.bigFml ? 1 : 0) + '|' + open.map(function (c) { return c.id; }).join(',');
  if (side._gKey === key) return false;
  side._gKey = key;
  if (!open.length) return false;
  var gr = grid.getBoundingClientRect(), sr = side.getBoundingClientRect();
  var twoCol = (sr.top - gr.top) < 40;
  var tbH = navBottom();
  var first = secs[0].getBoundingClientRect(), last = secs[secs.length - 1].getBoundingClientRect();
  var sumCv = 0;
  open.forEach(function (cv) { sumCv += cv.offsetHeight; });
  var fixed = (last.bottom - first.top) - sumCv;
  var over = first.top - gr.top;
  var each = (vh - tbH - 18 - over - fixed) / open.length;
  var top0 = $('cvtop') || host.querySelector('.cvstage');
  var lift = top0 ? Math.max(0, Math.min(top0.getBoundingClientRect().top, first.top) - gr.top) : 0;
  var each2 = (vh - tbH - 18 - (over - lift) - fixed) / open.length;
  var changed = false;
  open.forEach(function (cv) {
    var cssW = Math.min(390, cv.parentNode.clientWidth || 300);
    var W = 0, H = 0, mw = '';
    if (twoCol && !st.bigFml && open.length > 1) {
      var HMIN = 108;
      W = Math.max(250, Math.min(320, Math.round(cssW / 0.94)));
      var e = each;
      if (e / (cssW / W) < 125) e = each2;
      H = Math.round(e / (cssW / W));
      if (H < HMIN) {
        H = HMIN;
        var w2 = Math.max(215, Math.floor(e * W / H));
        if (w2 < cssW) mw = w2 + 'px';
      }
      H = Math.max(HMIN, Math.min(174, H));
    }
    if (cv.style.maxWidth !== mw) cv.style.maxWidth = mw;
    if ((cv._W || 0) !== W || (cv._H || 0) !== H) { cv._W = W; cv._H = H; changed = true; }
  });
  return changed;
}
var _renderGraphs0 = renderGraphs;
renderGraphs = function (d, s, T, t) {
  _renderGraphs0(d, s, T, t);
  if (fitGraphs()) _renderGraphs0(d, s, T, t);
};

/* ★「スタート」を押したら、▶ スタートの帯（再生ボタンの行）が、上に固定したタブ列のすぐ下に来るまでスクロールする★
   （第32回・千葉さん。前は「図と開いているグラフがぜんぶ見える位置」まで smooth で送っていた）
   一気に動かす（smooth は使わない：スキル physics-sim-page §3.5）。 */
function scrollToStage() {
  var b = $('bPlay'), row = b && (b.closest('.ctrl') || b);
  if (!row) return;
  var dy = row.getBoundingClientRect().top - (navBottom() + 8);
  if (Math.abs(dy) < 2) return;
  window.scrollTo({ top: Math.max(0, Math.round(window.scrollY + dy)), behavior: 'auto' });
}

/* いまの状態がすでに条件を満たしているボタンを、少し濃く見せる。
   next(s,t,v) を書いておくと「次はこれを押す」ときにオレンジで点滅する。 */
function refreshActs() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  if (!d.actions) return;
  d.actions.forEach(function (a, i) {
    var b = $('act_' + i);
    if (!b) return;
    if (a.jump) { setCls(b, 'sub jump'); return; }
    var on = a.is ? !!a.is(V(s), s) : false;
    var nx = (!on && a.next) ? !!a.next(s, s.t, V(s)) : false;
    setCls(b, 'warm' + (on ? ' on' : '') + (nx ? ' pulse' : ''));
  });
}

function openAllLabel() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  var closed = [];
  graphsOf(d, s).forEach(function (g) { if (!s.open[g.key]) closed.push(g.short || g.title); });
  if (!closed.length) return '最初の表示にもどす（重ねた図だけにする）';
  return mathHtml(closed.join('・') + ' をまとめて開く');
}

function bigFmlLabel() { return st.bigFml ? '式をもとの大きさに' : '式を拡大'; }

function toggleBigFml() {
  st.bigFml = !st.bigFml;
  Array.prototype.forEach.call(document.querySelectorAll('#simhost .gbody'), function (b) {
    b.className = b.className.replace(' bigf', '') + (st.bigFml ? ' bigf' : '');
  });
  eachShown(function () {
    var bt = $('bBigFml');
    if (bt) { bt.textContent = bigFmlLabel(); bt.className = st.bigFml ? '' : 'sub'; }
  });
  refitFormulas();
}

function toggleAllGraphs() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  var closed = graphsOf(d, s).some(function (g) { return !s.open[g.key]; });
  (d.graphs || []).forEach(function (g) { s.open[g.key] = closed ? true : !!g.open; });
  graphsOf(d, s).forEach(function (g) {
    var body = $('gb_' + g.key), head = $('simhost').querySelector('.ghead[data-g="' + g.key + '"]');
    if (body) body.className = 'gbody' + (s.open[g.key] ? '' : ' hide') + (st.bigFml ? ' bigf' : '');
    if (head) head.querySelector('.tri').textContent = s.open[g.key] ? '▼' : '▶';
  });
  $('bOpenAll').innerHTML = openAllLabel();
  renderMath($('bOpenAll'));
  renderActive();
}

/* ===== グラフのドラッグ（移動・軸の拡大縮小） ===== */
function attachGraphDrag(cv, key) {
  if (!cv) return;
  var drag = null;
  function local(e) {
    var mp = cv._map, r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * mp.W, y: (e.clientY - r.top) / r.height * mp.H };
  }
  function cur() {
    var s = st.sims[st.cur];
    if (s.gview[key]) return s.gview[key];
    var mp = cv._map;
    return { xmin: mp.xmin, xmax: mp.xmax, ymin: mp.ymin, ymax: mp.ymax };
  }
  cv.addEventListener('pointerdown', function (e) {
    if (!cv._map) return;
    var p = local(e), mp = cv._map;
    var mode = 'pan';
    if (p.x < mp.pad.l) mode = 'sy';
    else if (p.y > mp.pad.t + mp.gh) mode = 'sx';
    drag = { p: p, view: cur(), mode: mode };
    cv.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drag || !cv._map) return;
    var s = st.sims[st.cur], mp = cv._map, p = local(e);
    var dx = p.x - drag.p.x, dy = p.y - drag.p.y, v0 = drag.view, nv;
    if (drag.mode === 'pan') {
      var kx = (v0.xmax - v0.xmin) / mp.gw, ky = (v0.ymax - v0.ymin) / mp.gh;
      nv = { xmin: v0.xmin - dx * kx, xmax: v0.xmax - dx * kx, ymin: v0.ymin + dy * ky, ymax: v0.ymax + dy * ky };
    } else if (drag.mode === 'sx') {
      var f = Math.exp(-dx / 110), c = (v0.xmin + v0.xmax) / 2, hh = (v0.xmax - v0.xmin) / 2 * f;
      nv = { xmin: c - hh, xmax: c + hh, ymin: v0.ymin, ymax: v0.ymax };
    } else {
      var f2 = Math.exp(dy / 110), c2 = (v0.ymin + v0.ymax) / 2, h2 = (v0.ymax - v0.ymin) / 2 * f2;
      nv = { xmin: v0.xmin, xmax: v0.xmax, ymin: c2 - h2, ymax: c2 + h2 };
    }
    s.gview[key] = nv;
    renderActive();
    e.preventDefault();
  });
  function end() { drag = null; }
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  /* ホイールでの拡大縮小はつけない（授業中にページをスクロールしただけで図が変わるため：スキル §3.5・第32回） */
  cv.addEventListener('dblclick', function () {
    delete st.sims[st.cur].gview[key];
    renderActive();
  });
}

/* ★グラフの ＋ / － / もどす ★（第9回）
   まん中をそのままにして、たてよこ同じ割合で広げたり縮めたりする。
   「もどす」は自分で決めた見え方を捨てて、自動の目もりにもどす。 */
function graphZoom(key, kind) {
  var s = st.sims[st.cur], cv = $('gc_' + key);
  if (kind === 'reset') { delete s.gview[key]; renderActive(); return; }
  if (!cv || !cv._map) return;
  var mp = cv._map;
  var v0 = s.gview[key] || { xmin: mp.xmin, xmax: mp.xmax, ymin: mp.ymin, ymax: mp.ymax };
  var f = (kind === 'in') ? 1 / 1.4 : 1.4;
  var cxx = (v0.xmin + v0.xmax) / 2, cyy = (v0.ymin + v0.ymax) / 2;
  var hx = (v0.xmax - v0.xmin) / 2 * f, hy = (v0.ymax - v0.ymin) / 2 * f;
  s.gview[key] = { xmin: cxx - hx, xmax: cxx + hx, ymin: cyy - hy, ymax: cyy + hy };
  renderActive();
}

function setPlayLabel() {
  var s = st.sims[st.cur], b = $('bPlay');
  if (!b) return;
  if (s.playing) { setText(b, '❚❚ 一時停止'); setCls(b, ''); return; }
  /* ★第32回★ 最後まで行って止まったら「▶ 最初から」（スキル §3.5） */
  var Tend = DEFS[st.cur].tEnd(V(s));
  setText(b, (Tend > 0 && s.t >= Tend - 1e-9) ? '▶ 最初から' : '▶ スタート');
  /* ★止まっているあいだは、いつでもスタートを光らせる★（先生の指示・第11回）
     前は「まだ一度も動かしていないシムだけ」光らせていたので、
     一度でも見たシムにもどるとボタンが光らず、シムによって見え方がちがった。
     押せば（終わっていても）はじめから動きだすので、止まっている＝次に押すところ。 */
  setCls(b, 'pulse');
  var hint = $('qhint');
  if (hint) {
    var d = DEFS[st.cur];
    var txt = mathHtml(s._played ? (d.hint2 || '')
      : '');
    if (hint.innerHTML !== txt) { hint.innerHTML = txt; renderMath(hint); }
    hint.style.display = txt ? '' : 'none';
  }
}

function resetSim() {
  var s = st.sims[st.cur];
  s.t = 0; s.playing = false; s.gview = {}; s._sfx = null;
  /* 設定を変えたら、仕事の分析も「まだ最後まで進めていない」にもどす */
  s._wkReady = false;
  setPlayLabel();
}

function setVar(k, val) {
  var d = DEFS[st.cur], s = st.sims[st.cur], vd = null;
  d.vars.forEach(function (x) { if (x.k === k) vd = x; });
  if (!vd) return;
  var nv = clamp(Math.round(val / vd.step) * vd.step, vd.min, vd.max);
  if (Math.abs(nv - s.v[k]) < 1e-9) return;
  s.v[k] = +nv.toFixed(6);
  if (d.onVar) d.onVar(s, k);
  resetSim(); syncVarVals(); renderActive();
}

function stepVar(k, dir) {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  var vd = null;
  d.vars.forEach(function (x) { if (x.k === k) vd = x; });
  if (!vd) return;
  var nv = s.v[k] + dir * vd.step;
  nv = clamp(Math.round(nv / vd.step) * vd.step, vd.min, vd.max);
  s.v[k] = +nv.toFixed(6);
  if (d.onVar) d.onVar(s, k);
  resetSim(); syncVarVals(); renderActive();
}

function syncVarVals() {
  var d = DEFS[st.cur], s = st.sims[st.cur], host = $('simhost');
  if (!host) return;
  d.vars.forEach(function (vd) {
    var txt = (vd.fmt ? vd.fmt(s.v[vd.k]) : fmt(s.v[vd.k], vd.dec) + vd.unit);
    Array.prototype.forEach.call(host.querySelectorAll('[data-vval="' + vd.k + '"]'), function (el) {
      setText(el, txt);
    });
    Array.prototype.forEach.call(host.querySelectorAll('[data-vsl="' + vd.k + '"]'), function (r) {
      if (+r.value !== s.v[vd.k]) r.value = s.v[vd.k];
    });
    if (d.mainVarFocus === vd.k) {
      var on = focusOn(d, s, vd);
      Array.prototype.forEach.call(host.querySelectorAll('[data-vrow="' + vd.k + '"]'), function (row) {
        setCls(row, 'vrow' + (on ? ' focus' : ''));
        var tip = row.querySelector('.tryme');
        if (tip) tip.style.display = on ? '' : 'none';
      });
    }
  });
}

/* ===== グラフを描く ===== */
function seriesPts(d, s, g, T) {
  var N = 180, out = [], i, v = V(s);
  g.series.forEach(function () { out.push([]); });
  for (i = 0; i <= N; i++) {
    var t = T * i / N;
    var m = d.sample(v, t);
    g.series.forEach(function (se, j) { out[j].push([t, se.f(m, v, t)]); });
  }
  return out;
}

function niceXMax(T) {
  var Tx = Math.max(0.2, T);
  var st2 = niceStep(Tx, 6);
  var xm = Math.ceil(Tx / st2 - 1e-9) * st2;
  return (xm < Tx * (1 + 1e-9)) ? xm + st2 : xm;
}

function renderGraphs(d, s, T, t) {
  var v = V(s), m = d.sample(v, t);
  graphsOf(d, s).forEach(function (g) {
    if (!s.open[g.key]) return;
    var cv = $('gc_' + g.key);
    if (!cv) return;
    var pts = seriesPts(d, s, g, T);
    var lo = Infinity, hi = -Infinity;
    pts.forEach(function (p) { p.forEach(function (q) { if (isFinite(q[1])) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); } }); });
    if (!isFinite(lo)) { lo = -1; hi = 1; }
    var r = niceRange(Math.min(0, lo), hi);
    if (lo >= -1e-9) r.lo = 0;                      /* エネルギーは負にならないので 0 から見せる */
    plot(cv, {
      xlabel: 't [s]', ylabel: g.ylabel, H: g.H,
      xmin: 0, xmax: niceXMax(T), xstep: niceStep(Math.max(0.2, T), 6), ymin: r.lo, ymax: r.hi,
      view: s.gview[g.key],
      series: g.series.map(function (se, j) {
        return { color: se.color, dash: se.dash, width: se.width, pts: pts[j],
          fillTo: (typeof se.fillTo === 'function') ? se.fillTo(v) : se.fillTo };
      }),
      cursors: g.series.map(function (se) { return { color: se.color, x: t, y: se.f(m, v, t) }; }),
      legend: (g.legend === true) ? g.series.map(function (se) {
        return { name: se.name, color: se.color, dash: se.dash, width: se.width };
      }) : (g.legend || null)
    });
  });
}

/* 各グラフの右に出す3段の式 */
function renderFormulas(d, s) {
  graphsOf(d, s).forEach(function (g) {
    if (!g.fml || !s.open[g.key]) return;
    var box = $('gf_' + g.key);
    if (!box) return;
    var arr = g.fml(V(s), s);
    var fn = g.fnote ? (typeof g.fnote === 'function' ? g.fnote(V(s), s) : g.fnote) : '';
    var key = arr.join('|') + '||' + fn;
    var bw = box.clientWidth;
    if (box._key === key && box._bw === bw) return;
    box._key = key; box._bw = bw;
    var names = ['公式', '代入', '数値'];
    box.innerHTML = arr.map(function (x, i) {
      return '<div class="fl f' + (i + 1) + '"><span class="fk">' + names[i] + '</span><span class="fv"><span class="tex">' + escTex(x) + '</span></span></div>';
    }).join('') + (fn ? '<div class="fnote">' + fn + '</div>' : '');
    renderMath(box);
    fitFormula(box);
    requestAnimationFrame(function () { fitFormula(box); });
  });
}

/* ★第32回★ 縮めるのは 0.82 倍まで。それより縮めないと入らない式は、縮めずに 2 行に折り返す
   （前は 0.5 倍まで縮めて、それでも入らない分は切れていた。basics-of-motion-on-plane と同じ直し） */
var FML_MINK = 0.82;
function fitFormula(box) {
  if (!box) return;
  Array.prototype.forEach.call(box.querySelectorAll('.fv'), function (fv) {
    var inner = fv.firstElementChild;
    if (!inner) return;
    var avail = fv.clientWidth;
    if (avail < 20) return;
    /* いったん「折り返さない・縮めない」状態にもどして、もとの幅を測る（何度呼んでも同じ結果） */
    fv.classList.remove('fwrap');
    fv.style.fontSize = '';
    inner.style.transform = '';
    var w = inner.getBoundingClientRect().width;
    if (w < 1) return;
    var nk = 1;
    if (w > avail) nk = (avail - 3) / w;
    if (nk >= FML_MINK) {
      inner._k = nk;
      if (nk < 1) inner.style.transform = 'scale(' + nk.toFixed(3) + ')';
    } else {
      inner._k = 1;
      fv.classList.add('fwrap');                            /* 2 行（以上）に折り返す */
      /* 折り返しても 1 つの切れ目のない部分が入らないときだけ、字を小さくする（はみ出して切れるよりよい） */
      var sw = fv.scrollWidth;
      if (sw > avail + 1) fv.style.fontSize = Math.max(0.55, (avail - 2) / sw).toFixed(3) + 'em';
    }
  });
}

function refitFormulas() {
  Array.prototype.forEach.call(document.querySelectorAll('.gform'), function (b) { b._key = null; });
  eachShown(function () { renderActive(); });
}

/* ===== ⑥ 計算結果の帯 ===== */
function resultItems(d, s, t) {
  var v = V(s), m = d.sample(v, t), out = [];
  out.push({ k: '速さ $v$', v: fmt(m.v, 2) + ' m/s' });
  if (d.showH !== false) out.push({ k: '基準面からの高さ $h$', v: fmt(m.h, 2) + ' m' });
  out.push({ k: '運動エネルギー $K$', v: fmtJ(m.K), col: 'eK' });
  out.push({ k: '位置エネルギー $U$', v: fmtJ(m.U), col: 'eU' });
  out.push({ k: '力学的エネルギー $E$', v: fmtJ(m.E), kbox: true });
  if (!consOf(d, v)) {
    out.push({ k: '非保存力の仕事 $W$', v: fmtJ(m.W) });
    /* W < 0 のときだけ「失われた」。2-5 のように W > 0 のシムでは「増えた」にする */
    out.push(m.W > 1e-9 ? { k: '増えたエネルギー', v: fmtJ(m.W) }
      : { k: '失われたエネルギー', v: fmtJ(-m.W) });
  }
  if (d.resItems) d.resItems(v, s, t).forEach(function (x) { out.push(x); });
  return out;
}

function renderResult(d, s, t) {
  var box = $('resbar');
  if (!box) return;
  var items = resultItems(d, s, t);
  var key = items.map(function (x) { return x.k + (x.kbox ? '!' : '') + (x.col || ''); }).join('|');
  if (box._key !== key) {
    box.innerHTML = items.map(function (x) {
      return '<span class="ritem' + (x.kbox ? ' kbox' : '') + (x.col ? ' c-' + x.col : '') + '">' +
        '<span class="rk">' + mathHtml(x.k) + '</span><span class="rv"></span></span>';
    }).join('');
    box._key = key;
    renderMath(box);
  }
  var vs = box.querySelectorAll('.rv');
  items.forEach(function (x, i) { if (vs[i]) setText(vs[i], x.v); });
}

/* ===== 点のエネルギーの吹きだし（HTML・KaTeX） =====
   ★点のすぐ近くに置く。置き場所は canvas 側（drawPts）が
   　「物体・文字と重ならないところ」を選んで SIMST()._ptPos に入れる。★
   文字の大きさは canvas の表示倍率 --ptk に合わせるので、
   どの画面幅でも「図に対する大きさ」が変わらない（＝置き場所の計算がずれない）。 */
function preparePtBubbles(d, s, t) {
  var host = $('ptbubs');
  if (!host) return;
  if (!endOn(d, s, t)) { if (host.style.display !== 'none') host.style.display = 'none'; return; }
  host.style.display = '';
  var v = V(s), ps = bubPts(d, v), cv = $('mainCv');
  var k = (cv && cv.clientWidth) ? cv.clientWidth / d.cw : 1;
  host.style.setProperty('--ptk', k.toFixed(4));
  var key = ps.map(function (p) {
    return p.name + '|' + (p.rows ? p.rows.map(function (r) { return r.tex + '|' + fmt(r.E, 2); }).join('|')
      : ptTex(d, p) + '|' + fmt(p.m.E, 2));
  }).join('/');
  if (host._key !== key) {
    host._key = key;
    host.innerHTML = ps.map(function (p) {
      /* ★第23回★ モード3：バッジは点の名前（A/B）。まとめた吹きだしは 2 行 */
      if (p.rows) {
        return '<div class="ptbub two m3" data-pt="' + p.name + '"><span class="pn">' + p.pn + '</span>' +
          '<span class="rows">' + p.rows.map(function (r) {
            return '<span class="row"><span class="tex">' + escTex(r.tex) + '</span>' +
              '<span class="pv">= ' + fmtJ(r.E) + '</span></span>';
          }).join('') + '</span></div>';
      }
      return '<div class="ptbub' + (d.mode === 3 ? ' m3' : '') + '" data-pt="' + p.name + '">' +
        '<span class="pn">' + (p.pn || p.name) + '</span>' +
        '<span class="tex">' + escTex(ptTex(d, p)) + '</span>' +
        '<span class="pv">= ' + fmtJ(p.m.E) + '</span></div>';
    }).join('');
    renderMath(host);
    SIMST()._ptSz = null;
  }
  if (!SIMST()._ptSz) {                         /* 大きさを測るのは中身が変わったときだけ */
    SIMST()._ptSz = {};
    Array.prototype.forEach.call(host.children, function (el) {
      SIMST()._ptSz[el.getAttribute('data-pt')] = { w: el.offsetWidth / k, h: el.offsetHeight / k };
    });
  }
}

function placePtBubbles(d, ch) {
  var host = $('ptbubs');
  if (!host || !SIMST()._ptPos) return;
  SIMST()._ptPos.forEach(function (q) {
    var el = host.querySelector('[data-pt="' + q.name + '"]');
    if (!el) return;
    var L = (q.x / d.cw * 100).toFixed(3) + '%', T = (q.y / ch * 100).toFixed(3) + '%';
    if (el.style.left !== L) el.style.left = L;
    if (el.style.top !== T) el.style.top = T;
  });
}

/* 図のすぐ下の「ひとこと」。スタートを押してから出す（先に答えを見せない）。 */
function renderFigHint(d, s, t) {
  var el = $('cvhint');
  if (!el) return;
  /* ★第30回★ hintFig は関数でもよい（μ′ = 0 なら「E は減らない」と言うため） */
  var hf = (typeof d.hintFig === 'function') ? d.hintFig(V(s)) : d.hintFig;
  var txt = (hf && hintOn(s, t)) ? hf : '';
  if (el._key !== txt) {
    el._key = txt;
    el.innerHTML = mathHtml(txt);
    renderMath(el);
  }
  if (el.hidden === !!txt) el.hidden = !txt;
}

/* ===== ⑦ 図の下の「立式」3つ（★先生の指示・第4回／第5回で2点を選べるように★） =====
   ・並びは ① 力学的エネルギー保存則 ② 力学的エネルギーと非保存力の仕事の関係
     ③ 運動エネルギーと仕事の関係。
   ・はじめに開いておくのは、保存するなら①だけ、保存しないなら①と②。
   ・「3つの式を表示」のチェックは st.allEq（★全シム共通★）。ON なら3つとも開く。
   ・見出しは「A点とB点の間で立式する」。点が3つ以上なら
     「A点とB点」「A点とC点」…をボタンで選べる（s.eqPair）。
   ・「仕事を表示」は第5回で右の列（#wkpanel・仕事の分析モード）へ移した。
   ・答えを先に見せないため、運動が終わってから（endOn）出す。 */

/* この図で開いておく式（まだ決めていなければ、保存の成否と st.allEq から決める） */
function eqOpenOf(d, s) {
  if (!s.eqOpen) {
    var ok = consOf(d, V(s));
    s.eqOpen = st.allEq ? { cons: true, rel: true, wk: true }
      : { cons: true, rel: !ok, wk: false };
  }
  return s.eqOpen;
}

/* いま立式している2つめの点の番号 */
function eqPairOf(d, s) {
  return pairJ(d, V(s), s.eqPair);
}

function eqZoneKey(d, s, secs) {
  var a = secs.map(function (q) { return q.badge + '|' + q.sym + '|' + q.num; }).join('#');
  return a + '@' + (st.allEq ? '1' : '0') + '@' + eqPairOf(d, s);
}

/* ===== モード3：2（対象）× 3（式の種類）＝ 6パターンの切りかえ ===== */
function renderEqZone3(d, s, box) {
  var v = V(s), jj = eqPairOf(d, s), sel = s.eq3 || (s.eq3 = { scope: 'both', kind: 'cons' });
  var list = eq3Pick(d, v, jj, sel.scope, sel.kind);
  if (!list.length) return;
  var key = sel.scope + '/' + sel.kind + '/' + st.cur + '/' + JSON.stringify(v) + '/' + jj;
  if (box._key === key) return;
  box._key = key;
  var ps = ptsOf(d, v), h = [];
  h.push('<div class="eqztop"><span class="eqztitle">' +
    ps[0].jp + 'と' + ps[pairJ(d, v, jj)].jp + 'の間で立式する</span></div>');
  /* 2×3 のボタン（列＝対象、行＝式の種類） */
  h.push('<div class="eq3grid"><div class="eq3hd"></div>' +
    '<div class="eq3click">↓をクリック</div>');
  h.push('<div class="eq3hd"></div>');
  EQ3_SCOPES.forEach(function (sc) { h.push('<div class="eq3hd">' + sc.label + '</div>'); });
  EQ3_KINDS.forEach(function (kd, i) {
    h.push('<div class="eq3row"><span class="eq3no">' + '①②③'.charAt(i) + '</span>' +
      mathHtml(kd.label) + '<span class="eq3sub">' + kd.sub + '</span></div>');
    EQ3_SCOPES.forEach(function (sc) {
      var ok = eq3Ok(d, v, sc.k, kd.k);
      var on = (sel.scope === sc.k && sel.kind === kd.k);
      h.push('<button class="eq3b' + (ok ? ' ok' : ' ng') + (on ? ' on' : '') +
        '" data-sc="' + sc.k + '" data-kd="' + kd.k + '">' + (ok ? '○' : '✕') + '</button>');
    });
  });
  h.push('</div>');
  /* 選んだパターンの中身 */
  list.forEach(function (q) {
    h.push('<div class="eqsec ' + (q.ok ? 'ok' : 'ng') + ' open">' +
      '<div class="eqhead eq3head"><span class="badge">' + (q.ok ? '○ 成り立つ' : '✕ 成り立たない') +
      '</span><span class="eqttl">' + q.who + '</span></div>' +
      '<div class="eqbody">' +
      '<div class="enqline symline"><span class="fk">記号</span><span class="fv"><span class="tex">' +
      escTex(q.sym) + '</span></span></div>' +
      /* ★第23回★ E_{1A} のような E の式のあとに、K・U に書きひらいた行をはさむ */
      (q.symKU ? '<div class="enqline"><span class="fk">K と U</span><span class="fv"><span class="tex">' +
        escTex(q.symKU) + '</span></span></div>' : '') +
      '<div class="enqline"><span class="fk">中身</span><span class="fv"><span class="tex">' +
      escTex(q.sym2) + '</span></span></div>' +
      '<div class="enqline"><span class="fk num">数値</span><span class="fv"><span class="tex">' +
      escTex(q.num) + '</span></span></div>' +
      '<div class="eqnote">' + mathHtml(q.note) + '</div></div></div>');
  });
  /* ケース1／ケース2 の説明は「立式のステップ」の最後へ移した（第24回・千葉さんの指示。renderStepCase） */
  box.innerHTML = h.join('');
  renderMath(box);
  fitFormula(box);
  requestAnimationFrame(function () { fitFormula(box); });
}

/* ★第24回★ モード3の「ケース1／ケース2」の説明。立式のステップの最後に出す（千葉さんの指示。
   前は左下の立式の欄の下にあった）。いまの図がどちらかを「← いまの図はこちら」で示す。 */
function renderStepCase(d, s) {
  var el = $('stepCase');
  if (!el) return;
  if (d.mode !== 3) { if (!el.hidden) { el.hidden = true; el._key = null; } return; }
  var cs = case3(d, V(s)), key = st.cur + '/' + cs;
  if (el._key !== key) {
    el._key = key;
    el.innerHTML = '<div class="eq3ct">' +
      '※受験物理で2物体のエネルギーが問われる問題の大半は、以下のケース1。</div>' +
      '<div class="eq3c' + (cs === 1 ? ' now' : '') + '"><b>ケース1</b>　1物体ずつ見ると力学的エネルギーが保存せず、' +
      '2物体全体でみると保存。<span class="eq3cn">（摩擦がないケースが多い）</span>' +
      (cs === 1 ? '<span class="eq3now">← いまの図はこちら</span>' : '') + '</div>' +
      '<div class="eq3c' + (cs === 2 ? ' now' : '') + '"><b>ケース2</b>　1物体ずつ見ると力学的エネルギーが保存せず、' +
      '2物体全体でみても保存しない。<span class="eq3cn">（摩擦があるケースが多い）</span>' +
      (cs === 2 ? '<span class="eq3now">← いまの図はこちら</span>' : '') + '</div>';
  }
  if (el.hidden) el.hidden = false;
}

function renderEqZone(d, s, t) {
  var box = $('eqzone');
  if (!box) return;
  if (!endOn(d, s, t)) {
    if (!box.hidden) { box.hidden = true; box._key = null; }
    return;
  }
  if (d.mode === 3) { box.hidden = false; box.classList.add('eq3pop'); renderEqZone3(d, s, box); return; }
  box.classList.remove('eq3pop');
  var v = V(s), jj = eqPairOf(d, s), secs = eqSections(d, v, jj), prs = pairsOf(d, v);
  if (!secs.length) return;
  box.hidden = false;
  var key = eqZoneKey(d, s, secs);
  if (box._key !== key) {
    box._key = key;
    var h = [];
    /* 見出し：2点が1組だけなら文だけ、2組以上ならボタンで選ばせる */
    h.push('<div class="eqztop"><span class="eqztitle">');
    if (prs.length <= 1) {
      h.push(prs.length ? prs[0].name + 'の間で立式する' : '2点の間で立式する');
    } else {
      h.push('<span class="eqpairs">');
      prs.forEach(function (q) {
        h.push('<button class="eqpair' + (q.j === jj ? ' on' : '') + '" data-pair="' + q.j + '">' +
          q.name + '</button>');
      });
      h.push('</span>の間で立式する');
    }
    h.push('</span><label class="eqzall"><input type="checkbox" id="cbAllEq"' +
      (st.allEq ? ' checked' : '') + '> 3つの式を表示</label></div>');
    secs.forEach(function (q) {
      h.push('<div class="eqsec ' + (q.ok ? 'ok' : 'ng') + '" id="eqs_' + q.key +
        '" data-base="eqsec ' + (q.ok ? 'ok' : 'ng') + '">' +
        '<button class="eqhead" data-eqk="' + q.key + '"><span class="tri">▶</span>' +
        '<span class="badge">' + q.badge + '</span>' +
        '<span class="eqttl">' + q.title + '</span>' +
        '<span class="eqsub">' + mathHtml(q.sub) + '</span></button>' +
        '<div class="eqbody">' +
        /* ★成り立たない式には、記号の行にバツ印を重ねる★（先生の指示・第8回） */
        '<div class="enqline symline"><span class="fk">記号</span><span class="fv"><span class="tex">' +
        escTex(q.sym) + '</span></span></div>' +
        '<div class="enqline"><span class="fk num">数値</span><span class="fv"><span class="tex">' +
        escTex(q.num) + '</span></span></div>' +
        '<div class="eqnote">' + mathHtml(q.note) + '</div></div></div>');
    });
    box.innerHTML = h.join('');
    renderMath(box);
    applyEqOpen(d, s);
    fitFormula(box);
    requestAnimationFrame(function () { fitFormula(box); });
  }
}

/* 開閉のクラスだけを付けかえる（中身は作り直さない） */
function applyEqOpen(d, s) {
  var op = eqOpenOf(d, s);
  ['cons', 'rel', 'wk'].forEach(function (k) {
    var el = $('eqs_' + k);
    if (!el) return;
    var on = !!op[k], base = el.getAttribute('data-base') || 'eqsec';
    setCls(el, base + (on ? ' open' : ''));
    var tri = el.querySelector('.tri');
    if (tri) setText(tri, on ? '▼' : '▶');
  });
}

/* ===== 「仕事の分析」の欄（右の列。グラフと入れかえ）★先生の指示・第5回★ =====
   ・その図ではたらく力の仕事を、★ぜんぶまとめて★出す（1つずつ選ぶのはやめた）。
   ・図の中の力をクリックすると、その力の枠がピカッと光る（.flash）。 */
function wkPanelKey(d, s, fs, jj) {
  return fs.map(function (f) { return f.name + '|' + fmt(f.W, 3); }).join('#') + '@' + jj;
}

function renderWorkPanel(d, s, t) {
  var el = $('wkpanel');
  if (!el || !st.workMode) return;
  var v = V(s), jj = eqPairOf(d, s), ps = ptsOf(d, v);
  var A = ps[0], B = ps[pairJ(d, v, jj)];
  /* ★一度でも最後まで進めたら、時間バーをもどしても表は出したまま★
     こうすると「とちゅうの姿で力をクリックする」ことができる（ばねの力など、
     終わりの瞬間には 0 になっていて図に出ない力があるため）。 */
  if (!s._wkReady) {
    var k0 = 'wait|' + A.name + B.name;
    if (el._key !== k0) {
      el._key = k0;
      el.innerHTML = '<div class="wkhead">仕事の分析</div>' +
        '<div class="wkwait">▶ スタートをおして、運動を最後まで進めてください。<br>' +
        'そのあと、はたらいた力それぞれの<b>仕事</b>がここに出ます。</div>';
    }
    return;
  }
  var fs = forcesOf(d, v, jj), tot = 0, i;
  for (i = 0; i < fs.length; i++) tot += fs[i].W;
  var key = wkPanelKey(d, s, fs, jj);
  if (el._key === key) return;
  el._key = key;
  var h = [], prs = pairsOf(d, v);
  h.push('<div class="wkhead">仕事の分析</div>');
  /* ★どの2点の間の仕事かを、ここでも選べるようにする★（先生の指示・第7回）
     選ぶ場所は左下の立式の欄と共通（s.eqPair）なので、どちらで選んでも両方が動く。
     ボタンの見た目は左下とそろえ、書き方だけ「A点 → B点」にする。 */
  h.push('<div class="wkpairs">');
  if (prs.length > 1) {
    h.push('<span class="eqpairs">');
    prs.forEach(function (q) {
      h.push('<button class="eqpair' + (q.j === jj ? ' on' : '') + '" data-pair="' + q.j + '">' +
        q.flow + '</button>');
    });
    h.push('</span>');
  } else {
    h.push('<span class="wkflow">' + A.name + '点 → ' + B.name + '点</span>');
  }
  h.push('<span class="wksub">で、それぞれの力がした仕事</span></div>');
  h.push('<div class="wkhint2">図の中の力（矢印や記号）をクリックすると、その力の欄が光ります。' +
    '<br>逆に、下の<b>仕事の欄をクリック</b>すると、図の中のその力が光ります。' +
    '<br>その瞬間にはたらいていない力（縮んでいないばねの力など）は図に出ないので、' +
    '<b>時間バーを動かして</b>からクリックしてください。</div>');
  fs.forEach(function (f, j) {
    var sg = workSign(f.W);
    var cls = sg > 0 ? 'pos' : (sg < 0 ? 'neg' : 'zero');
    var tag = sg > 0 ? '正の仕事' : (sg < 0 ? '負の仕事' : '仕事は 0');
    h.push('<div class="wkcard ' + cls + '" id="wkc_' + f.key + '" data-wk="' + j +
      '" style="--wc:' + f.color + '">' +
      '<div class="wkttl"><span class="wkbadge">' + tag + '</span>' +
      f.name + '　<span class="tex">' + escTex(f.sym) + '</span>' +
      '<span class="wkval"><span class="tex">' + escTex('W = ' + fmtE(f.W) + '\\ \\mathrm{J}') +
      '</span></span></div>' +
      '<div class="wkwhy">' + mathHtml(workWhy(f.W, f)) +
      (f.why ? '　' + mathHtml(typeof f.why === 'function' ? f.why(f.W) : f.why) : '') + '</div>' +
      (f.wsym ? '<div class="enqline"><span class="fk">記号</span><span class="fv"><span class="tex">' +
        escTex(f.wsym) + '</span></span></div>' : '') +
      '</div>');
  });
  /* 合計＝運動エネルギーの変化 */
  h.push('<div class="wksum"><div class="wkttl">合計（＝運動エネルギーの変化）</div>' +
    '<div class="enqline"><span class="fk num">数値</span><span class="fv"><span class="tex">' +
    escTex(fs.map(function (f) { return numTerm(f.W); }).join(' + ') + ' = ' + fmtE(tot) +
      '\\ \\mathrm{J} = K_{' + B.name + '} - K_{' + A.name + '}') +
    '</span></span></div></div>');
  el.innerHTML = h.join('');
  renderMath(el);
  fitFormula(el);
  requestAnimationFrame(function () { fitFormula(el); });
}

/* 力の欄と、図の中のその力を、いっしょに光らせる。
   ・図の力をクリック → この関数（欄が光る）
   ・欄をクリック    → この関数（★図のその力が光る★＝ SIMST()._fSel。先生の指示・第7回） */
function flashWork(key) {
  var el = $('wkc_' + key);
  if (!el) return;
  if (SIMST()._fSel !== key) { SIMST()._fSel = key; renderActive(); }
  Array.prototype.forEach.call(document.querySelectorAll('#wkpanel .wkcard'), function (c) {
    c.className = c.className.replace(' flash', '').replace(' sel', '');
  });
  el.className += ' sel flash';
  if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  if (st._flashT) clearTimeout(st._flashT);
  st._flashT = setTimeout(function () {
    el.className = el.className.replace(' flash', '');
  }, 1100);
}

/* ===== ⑤ 各点の K・U の表 ===== */
function renderPtab(d, s) {
  var el = $('ptab');
  if (!el) return;
  var v = V(s), ps = ptsOf(d, v), us = !!d.hasUs;
  var key = ps.map(function (p) { return p.name + p.jp; }).join('|') + (us ? '|us' : '');
  el.className = us ? 'ptab wide' : 'ptab';   /* ばねがあるときは5列。少し細くして収める */
  if (el._key !== key) {
    el._key = key;
    var head = '<tr><th>点</th><th class="ck">運動エネルギー $K$</th><th class="cu">重力による位置エネルギー $U_g$</th>' +
      (us ? '<th class="cu">弾性力による位置エネルギー $U_k$</th>' : '') + '<th class="ce">合計 $E$</th></tr>';
    var body = ps.map(function (p) {
      return '<tr><td class="pn">' + p.name + '<span class="pj">' + p.jp + '</span></td>' +
        '<td class="ck"><span class="sym"></span><span class="num"></span></td>' +
        '<td class="cu"><span class="sym"></span><span class="num"></span></td>' +
        (us ? '<td class="cu"><span class="sym"></span><span class="num"></span></td>' : '') +
        '<td class="ce"><span class="num"></span></td></tr>';
    }).join('');
    el.innerHTML = mathHtml('<caption>各点の運動エネルギーと位置エネルギー（' +
      (d.datum || '基準面') + 'を基準面にとる）</caption>') + mathHtml(head) + body;
    renderMath(el);
  }
  /* 記号の式（KaTeX）は中身が変わったときだけ組み直す */
  var symKey = ps.map(function (p) { return [p.sym.K, p.sym.Ug, p.sym.Us].join(','); }).join('|');
  var rows = el.querySelectorAll('tr');
  if (el._sym !== symKey) {
    el._sym = symKey;
    ps.forEach(function (p, i) {
      var tr = rows[i + 1];
      if (!tr) return;
      var syms = tr.querySelectorAll('.sym');
      var list = us ? [p.sym.K || '0', p.sym.Ug || '0', p.sym.Us || '0'] : [p.sym.K || '0', p.sym.Ug || '0'];
      list.forEach(function (x, j) {
        if (syms[j]) syms[j].innerHTML = '<span class="tex">' + escTex(x) + '</span>';
      });
    });
    renderMath(el);
  }
  ps.forEach(function (p, i) {
    var tr = rows[i + 1];
    if (!tr) return;
    var ns = tr.querySelectorAll('.num');
    var list = us ? [p.m.K, p.m.Ug, p.m.Us, p.m.E] : [p.m.K, p.m.U, p.m.E];
    list.forEach(function (x, j) { if (ns[j]) setText(ns[j], fmtE(x)); });
  });
}

function renderReadout(d, s, t) {
  var el = $('readout');
  if (!el || !d.info) return;
  var rows = d.info(s, t), i;
  var keys = rows.map(function (r) { return r[0]; }).join('|');
  if (el._keys !== keys) {
    el.innerHTML = rows.map(function (r) {
      return '<tr><td class="k">' + mathHtml(r[0]) + '</td><td class="v"></td></tr>';
    }).join('');
    el._keys = keys;
    renderMath(el);
  }
  var tds = el.querySelectorAll('td.v');
  for (i = 0; i < rows.length; i++) if (tds[i]) setText(tds[i], rows[i][1]);
}

function renderEq(d, s) {
  var el = $('eqbox');
  if (!el) return;
  if (!d.eq) { el.style.display = 'none'; return; }
  el.style.display = '';
  var src = d.eq(s);
  if (src === s._eq) return;
  s._eq = src;
  el.textContent = '';
  if (window.katex) {
    try { window.katex.render(src, el, { throwOnError: false, displayMode: false }); }
    catch (e) { el.textContent = src; }
  } else el.textContent = src;
}

/* ===== 図の中の力を「クリックできる」ようにする（仕事の分析モード）★第5回★ =====
   ・当たり判定は、力の矢印と力の名前（label）から自動でできている（_forceHit）。
   ・いま出ている力のうち、d.forces にあるものだけをクリックできるようにする。 */
function activeForceHits(d, s, t) {
  if (!st.workMode || !s._wkReady) return [];
  var keys = {}, hits = forceHits(), out = [], i;
  forcesOf(d, V(s), eqPairOf(d, s)).forEach(function (f) { keys[f.key] = 1; });
  for (i = 0; i < hits.length; i++) if (keys[hits[i].key]) out.push(hits[i]);
  return out;
}

/* 図の上に、クリックできる場所の合図（うすい枠）と、ホバー中の指差しマークを描く */
function drawForceHints(ctx, d, s, t) {
  var hits = activeForceHits(d, s, t);
  SIMST()._fHits = hits;
  if (!hits.length) return;
  var i, hv = SIMST()._fHover, sel = SIMST()._fSel;
  for (i = 0; i < hits.length; i++) {
    var b = hits[i], on = (b.key === hv), pick = (b.key === sel);
    ctx.save();
    /* ★選ばれている力（右の欄でクリックされた力）はオレンジで太く囲む★（第7回） */
    ctx.strokeStyle = pick ? COL.acc : (on ? COL.acc : fade(COL.eE, 0.26));
    ctx.fillStyle = pick ? fade(COL.acc, 0.18) : (on ? fade(COL.acc, 0.14) : fade(COL.eE, 0.035));
    ctx.lineWidth = pick ? 3 : (on ? 2 : 1);
    if (!on && !pick) ctx.setLineDash([2, 4]);
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(b.x, b.y, b.w, b.h, 6);
    else ctx.rect(b.x, b.y, b.w, b.h);
    ctx.fill(); ctx.stroke();
    if (pick) {                       /* 外がわにもう1本、うすい輪を出して目立たせる */
      ctx.strokeStyle = fade(COL.acc, 0.45); ctx.lineWidth = 2; ctx.setLineDash([]);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 9);
      else ctx.rect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
      ctx.stroke();
    }
    ctx.restore();
    if (on) pointerIcon(ctx, b.x + b.w - 4, b.y + b.h - 2, 1.15);
  }
}

/* canvas の上の座標（px）→ 図の論理座標 */
function cvPoint(cv, d, s, e) {
  var r = cv.getBoundingClientRect();
  if (!(r.width > 0)) return null;
  var k = d.cw / r.width;
  return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
}
function hitAt(pt) {
  var hits = SIMST()._fHits || [], i;
  for (i = 0; i < hits.length; i++) {
    var b = hits[i];
    if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) return b;
  }
  return null;
}

function chOf(d, s) {
  return (typeof d.ch === 'function') ? Math.round(d.ch(V(s))) : d.ch;
}

function renderActive() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  var cv = $('mainCv');
  if (!cv) return;
  var T = d.tEnd(V(s));
  if (s.t > T) s.t = T;
  var ch = chOf(d, s);
  if (endOn(d, s, s.t)) s._wkReady = true;
  preparePtBubbles(d, s, s.t);        /* 先に吹きだしの大きさを決めてから図を描く */
  var ctx = prep(cv, d.cw, ch);
  deferVec(true);                     /* ★ベクトルは最後にまとめて描く（前面に出す）★ */
  d.draw(ctx, s, s.t, d.cw, ch);
  flushVec(ctx);                      /* drawPts が呼ばれなかったとき（運動のとちゅう）用 */
  drawEqualTicks(ctx);
  /* ★「仕事の分析」モードのときだけ、力を「クリックできる」ように見せる★ */
  drawForceHints(ctx, d, s, s.t);
  placePtBubbles(d, ch);
  drawStep($('stepCv'));
  renderStepCase(d, s);
  /* ★グラフは「ほんとうの運動のあいだ」だけ描く★（第14回）
     2-4 は「止まったあと、もう一度はじめから再生して点 B で止める」ので、
     アニメの長さ（tEnd）はくり返しのぶんだけ長い。そのまま横軸にすると
     グラフが途中でもどってしまうので、d.tGraph があればそちらを使う。 */
  var TG = (d.tGraph ? d.tGraph(V(s)) : T);
  /* グラフのカーソル（いまの時刻の点）も、グラフの横軸に合わせた時刻で打つ。
     2-4 の「2回目の再生」では、カーソルがグラフを右から左へもどる＝
     「いま見ているのは、はじめの所をもう一度」が目で分かる。 */
  var TC = (d.tCursor ? d.tCursor(V(s), s.t) : Math.min(s.t, TG));
  renderGraphs(d, s, TG, TC);
  renderFormulas(d, s);
  renderFigHint(d, s, s.t);
  renderResult(d, s, s.t);
  renderEqZone(d, s, s.t);
  renderWorkPanel(d, s, s.t);
  renderPtab(d, s);
  refreshActs();
  renderReadout(d, s, s.t);
  renderEq(d, s);
  var tkE = $('tk_eq');
  if (tkE) tkE.classList.toggle('cue', endOn(d, s, s.t) && !s.pane);
  var bar = $('tBar');
  if (bar) {
    var mx = T.toFixed(2);
    if (bar.max !== mx) bar.max = mx;
    var val = s.t.toFixed(2);
    if (bar.value !== val) bar.value = val;
    setText($('tVal'), fmt(s.t, 2) + ' s');
  }
}

/* .tex の中身を KaTeX で組む（1度だけ） */
function renderMath(root) {
  if (!root || !window.katex) return;
  Array.prototype.forEach.call(root.querySelectorAll('.tex'), function (el) {
    if (el.getAttribute('data-done')) return;
    el.setAttribute('data-done', '1');
    var src = el.textContent;
    el.textContent = '';
    try { window.katex.render(src, el, { throwOnError: false }); }
    catch (e) { el.textContent = src; }
  });
}

/* ===== 画面の切りかえ（ハッシュ #m1-3）★第29回★ =====
   ★アドレスは前からの「#m1-1」のまま★（千葉さんの指示・第29回）。
   第27回にいったん「#1-1」に変えたが、配ったリンクの書き方は変えない方針にもどした。
   新しく作った「#1-1」の形も読めるようにしてあるので、第27〜28回のあいだに
   コピーされたリンクも開ける（開いたあと、アドレス欄だけ #m1-1 の形にそろえる）。 */
function hashOf() { return st.view || st.cur; }
function parseHash(h) {
  h = (h || '').replace('#', '');
  var i = h.search(/[!?]/);
  if (i >= 0) h = h.slice(0, i);
  var m1 = /^(\d)$/.exec(h);
  if (m1) { for (var k = 0; k < MODES.length; k++) if (MODES[k].n === +m1[1]) return { id: MODES[k].ids[0], mode: true }; }
  var m = /^(\d+)-(\d+)$/.exec(h);
  if (m) {
    for (var j = 0; j < MODES.length; j++) {
      if (MODES[j].n === +m[1]) {
        var id = MODES[j].ids[+m[2] - 1];
        if (id) return { id: id };
      }
    }
  }
  /* 古い書き方（#m1-1）。DEFS 自身のキーだけを通す（#constructor などで止まらないように） */
  return { id: Object.prototype.hasOwnProperty.call(DEFS, h) ? h : '' };
}
function syncHash() {
  var want = '#' + hashOf();
  if (location.hash !== want) {
    st._skipHash = true;
    location.hash = want;
  }
}

/* ★第27回★ 図（アニメーション）の所まで運ぶ。上に貼りついたタブの帯に隠れないよう、
   帯の高さぶん下げた位置で止める。描き直すと高さが変わるので、rAF 2 回＋少し遅れてもう一度そろえる。 */
function scrollSimIntoView() {
  var go = function () {
    var el = $('simhost');
    if (!el) return;
    var hh = navBottom();
    var y = el.getBoundingClientRect().top +
      (window.pageYOffset || document.documentElement.scrollTop || 0) - hh - 6;
    window.scrollTo(0, Math.max(0, y));
  };
  go();
  if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(go); });
  setTimeout(go, 120);
}

/* ===== コンテンツ一覧（モードとセクションの題名・リンク）★第27回★ =====
   ★目次の文字列は手で書かない★ MODES と DEFS[].title からそのまま作る。
   ページを増やしても、ここを直す必要がないようにしておく。 */
function buildToc() {
  var p = $('tocpanel'), b = $('bToc');
  if (!p || !b) return;
  var h = '<div class="tochead"><b>コンテンツ一覧</b>' +
    '<button type="button" class="tocx" aria-label="閉じる">×</button></div>';
  MODES.forEach(function (M) {
    h += '<div class="tocmode">' + CIRC[M.n - 1] + ' ' + mathHtml(M.name) + '</div><ul>';
    M.ids.forEach(function (id, k) {
      var d = DEFS[id];
      if (!d) return;
      var adr = M.n + '-' + (k + 1);      /* 目次の見出し用の番号（アドレスは #m1-1 のまま） */
      var ttl = String(d.title).replace(/<br>/g, '　').replace(/<[^>]+>/g, '');
      h += '<li><a href="#' + id + '" data-toc="' + id + '" data-adr="' + adr + '">' +
        mathHtml(ttl) + '</a></li>';
    });
    h += '</ul>';
  });
  p.innerHTML = h;
  renderMath(p);
  function close() { p.hidden = true; b.setAttribute('aria-expanded', 'false'); }
  b.addEventListener('click', function (ev) {
    ev.stopPropagation();
    p.hidden = !p.hidden;
    b.setAttribute('aria-expanded', p.hidden ? 'false' : 'true');
  });
  p.querySelector('.tocx').addEventListener('click', close);
  /* パネルの外をクリック／Esc でも閉じる */
  document.addEventListener('click', function (ev) {
    if (!p.hidden && !p.contains(ev.target) && ev.target !== b) close();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
  Array.prototype.forEach.call(p.querySelectorAll('[data-toc]'), function (a) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      close();                                  /* ① 閉じる */
      gotoSim(a.getAttribute('data-toc'));      /* ② 切りかえ ③ アドレス（syncHash） */
      scrollSimIntoView();                      /* ④ 図の所へ */
    });
  });
}

function gotoSim(id) {
  if (!DEFS[id]) return;
  if (!st.shown || st.shown.indexOf(id) < 0) showMode(DEFS[id].mode, id);
  st.focus = id; st.view = id;
  useSim(id);
  buildTabs();
  scrollSimIntoView();
  syncHash();
}

/* ===== アニメーション =====
   ★第32回★ 動いているもの（再生中）があるときだけ毎フレーム回す。
   何も動いていないのに requestAnimationFrame を回しつづけると、それだけで CPU を使う（basics で 30% ほど）。
   動き出すところ（▶ スタート）で wakeTick() を呼ぶ。 */
var lastTs = null, tickOn = false;
function wakeTick() {
  if (tickOn) return;
  tickOn = true; lastTs = null;
  requestAnimationFrame(tick);
}
function tick(ts) {
  if (lastTs === null) lastTs = ts;
  var dt = Math.min(0.033, (ts - lastTs) / 1000);
  lastTs = ts;
  var any = false;
  (st.shown || []).forEach(function (id) {
    var s = st.sims[id], d = DEFS[id];
    if (!s || !s.playing) return;
    useSim(id); any = true;
    var T = d.tEnd(V(s));
    var rate = d.rate ? d.rate(V(s)) : 1;
    s.t = Math.min(T, s.t + dt * rate * (s.slow ? 0.25 : 1));
    if (s.t >= T - 1e-9) {
      if (d.loop) { s.t = 0; }
      else { s.playing = false; setPlayLabel(); }
    }
    renderActive();
  });
  if (any && st.focus) useSim(st.focus);
  if (any) requestAnimationFrame(tick);
  else { tickOn = false; lastTs = null; }
}

