/* 状態 st と DOM。render は st だけから描く。 */
'use strict';

var st = { cur: 'm1-1', sims: {}, qmode: false, bigFml: false };

/* 表示チェックボックスの既定（力は最初オフ） */
var VIS_LABEL = { F: '力を表示', Fm: '運動方向の力のみ表示', Fc: '分解した力を表示', V: '速度を表示', Vc: '分解した速度を表示' };
var VIS_DEF = { F: false, Fm: false, Fc: false, V: true, Vc: false };
var QLETTER = ['ア', 'イ', 'ウ'];

/* 変数（v）と表示オプション（o）をまとめて物理へ渡す */
function V(s) {
  var o = {}, k;
  for (k in s.v) o[k] = s.v[k];
  for (k in s.o) o[k] = s.o[k];
  return o;
}

/* 要素を id で探す。
   ★モード 1〜4 では同じ作りのセクションが縦に並ぶので、mainCv・bPlay・readout などの id は
   セクションごとに同じものがある★ そこで「いま扱っているセクション（st.root）」の中から探す。
   見つからなければ、セクションの外にある要素（タブの帯・問題モードのスイッチなど）だけを返す
   （となりのセクションの要素をまちがって書きかえないように）。 */
function $(id) {
  var r = st.root;
  if (r) {
    var e = r.querySelector('#' + id);
    if (e) return e;
  }
  var g = document.getElementById(id);
  return (g && !(g.closest && g.closest('.simsec'))) ? g : null;
}

/* ===== セクションの切りかえ（どのセクションを「いま扱っている」ことにするか） =====
   st.cur  … いま扱っているシムの中の名前（m1-3 など）
   st.root … そのセクションの <article>
   st.focus … 生徒が最後にさわった（またはタブ・目次で選んだ）セクション
   st.shown … いま画面に並んでいるセクション（上から順）
   st.view … アドレス欄に出すセクション（縦に並ぶモードでは、画面の上にあるもの） */
function secEl(id) { return document.querySelector('.simsec[data-sim="' + id + '"]'); }
function useSim(id) { st.cur = id; st.root = secEl(id); }
function eachShown(fn) {
  var keep = st.focus;
  (st.shown || []).forEach(function (id) { useSim(id); fn(id); });
  if (keep) useSim(keep);
}

/* 画面に出す番号（2-1 など）は MODES の順から決める。中の名前（m1-9 など）は変えない。 */
var NUM = {}, BYNUM = {};
function numberSims() {
  MODES.forEach(function (M) {
    M.ids.forEach(function (id, k) {
      if (!DEFS[id]) return;
      DEFS[id].mode = M.n;
      NUM[id] = M.n + '-' + (k + 1);
      BYNUM[NUM[id]] = id;
    });
  });
}
function modeDef(n) {
  var r = MODES[0];
  MODES.forEach(function (M) { if (M.n === n) r = M; });
  return r;
}

/* モードを開く：そのモードのセクションを並べて、ひとつずつ組み立てる */
function showMode(n, focusId) {
  var M = modeDef(n);
  (st.shown || []).forEach(function (id) { if (st.sims[id]) st.sims[id].playing = false; });
  st.mode = M.n;
  var ids = M.stack ? M.ids.filter(function (id) { return !!DEFS[id]; })
                    : [(focusId && DEFS[focusId]) ? focusId : M.ids[0]];
  var box = document.getElementById('secstack');
  box.innerHTML = ids.map(function (id) {
    return '<article class="simsec" data-sim="' + id + '">' +
      '<div class="card" id="simhost"></div>' +
      '<div class="card longbox" id="longbox" style="display:none"></div></article>';
  }).join('');
  st.shown = ids;
  /* セクションの中をさわったら、そのセクションを「いま扱っている」ことにする。
     capture（外がわが先）なので、中のボタンの処理より前に切りかわる。 */
  var EVS = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'mousedown', 'touchstart',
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
  /* 3次元の図の操作の説明は、3次元の図が画面にあるときだけ */
  var h3d = $('hint3d');
  if (h3d) h3d.style.display = ids.some(function (id) { return !!DEFS[id].drag3d; }) ? '' : 'none';
}

/* いま表示するグラフだけを返す。
   グラフに when(v) を書くと、その条件のときだけ出る（4-2 の観測者切りかえで使う）。 */
function graphsOf(d, s) {
  var list = d.graphs || [];
  if (!s) return list;
  var v = V(s);
  return list.filter(function (g) { return !g.when || g.when(v); });
}

var FREE_AXES = [
  { k: 't', label: 't [s]' }, { k: 'x', label: 'x [m]' }, { k: 'y', label: 'y [m]' },
  { k: 'vx', label: 'vx [m/s]' }, { k: 'vy', label: 'vy [m/s]' },
  { k: 'v', label: '速さ v [m/s]' }, { k: 'ay', label: 'ay [m/s²]' }
];
function quant(m, t, k) { return k === 't' ? t : m[k]; }

function initState() {
  Object.keys(DEFS).forEach(function (id) {
    var d = DEFS[id];
    var s = {
      v: {}, o: {}, t: 0, playing: false, slow: false, sign: 1,
      open: {}, gview: {}, quiz: null, view: null, _eq: null,
      qphase: 3, qpick: null
    };
    d.vars.forEach(function (vd) { s.v[vd.k] = vd.def; });
    (d.toggles || []).forEach(function (td) { s.o[td.k] = td.def; });
    (d.selects || []).forEach(function (sd) { s.o[sd.k] = sd.def; });
    (d.vis || []).forEach(function (k) {
      s.o['show' + k] = (d.visDef && d.visDef[k] !== undefined) ? d.visDef[k] : VIS_DEF[k];
    });
    if (d.consts) Object.keys(d.consts).forEach(function (k) { s.o[k] = d.consts[k]; });
    (d.graphs || []).forEach(function (g) { s.open[g.key] = !!g.open; });
    if (d.freeGraph) { s.fx = d.freeGraph.defX; s.fy = d.freeGraph.defY; s.open._free = true; }
    if (d.cam3d) s.cam = { az: d.cam3d.az, el: d.cam3d.el, zoom: d.cam3d.zoom || 1 };
    st.sims[id] = s;
  });
}

/* ===== タブ列・章の扉・節へのピル（デザイン統一キットの形：2026-12-13） =====
   タブ列（#tabs）には ホーム・ページ一覧・章のタブ だけを入れる（82_page.js の buildNav で 1 度だけ作る）。
   章の扉（丸の中の章番号・英語の副題・大見出し・リード）と節へのピルは #modehost に、章を開くたびに作る。
   章 1〜4 のピル＝そこまでスクロール、章 5 のピル＝切りかえ。 */
function buildTabs() {
  buildNav();
  var M = modeDef(st.mode), here = st.view || st.cur;
  Array.prototype.forEach.call(document.querySelectorAll('#tabs .tab'), function (b) {
    var on = +b.getAttribute('data-mode') === M.n;
    b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  showNavTab();
  var host = document.getElementById('modehost');
  if (host && host._mode !== M.n) { host._mode = M.n; host.innerHTML = modeHeadHtml(M); renderMath(host); wireSecLinks(host); }
  markSecLink(here);
  syncQSwitch();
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
  var M = modeDef(n), id = M.ids[0];
  if (st.mode !== M.n) showMode(M.n, id);
  st.focus = st.shown[0]; st.view = st.shown[0];
  useSim(st.focus);
  buildTabs();
  syncHash();
  updateUrlBar();
  window.scrollTo({ top: Math.min(window.pageYOffset, contentTop()), behavior: 'auto' });
  setTimeout(function () { glowStart(st.focus); }, 160);
}
function contentTop() { var h = document.getElementById('hero'); return h ? h.offsetTop + h.offsetHeight : 0; }
/* ヒーローの右上の「問題モード」のスイッチ */
function syncQSwitch() {
  var b = document.getElementById('qswitch');
  if (!b) return;
  b.setAttribute('aria-pressed', st.qmode ? 'true' : 'false');
  var v = b.querySelector('.swv'); if (v) v.textContent = st.qmode ? 'ON' : 'OFF';
}

function centerTab(box, b) {
  if (!box || !b) return;
  if (box.scrollWidth <= box.clientWidth + 1) { box.scrollLeft = 0; return; }
  var r = b.getBoundingClientRect(), br = box.getBoundingClientRect();
  box.scrollLeft += (r.left - br.left) - (box.clientWidth - r.width) / 2;
}

/* ページ下の「このシミュレーションのURL」欄は外した（ハッシュ自体は今までどおり働く）。
   欄が無くても落ちないように、あるときだけ書きかえる。 */
function updateUrlBar() {
  var box = $('urltext');
  if (!box) return;
  var h = '#' + hashOf();
  box.textContent = (location.protocol === 'file:' || location.origin === 'null')
    ? (location.pathname.split('/').pop() + h)
    : (location.origin + location.pathname + h);
  var msg = $('urlmsg');
  if (msg) msg.textContent = '';
}

/* 画面の高さが低いとき（スマホを横向きにしたときなど）に、図がまるごと1画面に入るよう
   図の列の幅に上限をかける。縦横比は保たれるので高さもいっしょに縮み、
   オレンジの帯や図の上にのせるカードも列といっしょに縮むので、ずれない。 */
function fitStageHeight() {
  var host0 = $('simhost'), col = host0 && host0.querySelector('.cv'), cv = $('mainCv');
  if (!col || !cv) return;
  var vh = window.innerHeight, vw = window.innerWidth;
  var key = vh + 'x' + vw + '|' + (cv.style.aspectRatio || '');
  if (col._fitKey === key) return;
  col._fitKey = key;
  col.style.maxWidth = '';
  if (vh > 900 || vw < 600) return;          /* 縦に十分広い画面・狭い画面はそのまま */
  var r = cv.getBoundingClientRect();
  if (r.width < 1 || r.height < 1) return;
  var tbH = bandH();                         /* 上に残るタブの帯のぶん */
  var stg0 = col.querySelector('.cvstage');
  var avail = vh - tbH - 20 - (stg0 ? stg0.getBoundingClientRect().top - col.getBoundingClientRect().top : 0);   /* スタートの帯のぶんを空ける */
  /* 高さから決まる幅。ただし小さくしすぎると図が読めなくなるので 420px は確保し、
     右のグラフ列を残すための横の上限（画面幅 − 268px）を超えないようにする。 */
  var byH = avail * (r.width / r.height);
  var maxW = Math.min(vw - 268, Math.max(400, byH));
  if (maxW < 340) maxW = 340;
  if (r.width > maxW) col.style.maxWidth = Math.round(maxW) + 'px';
}

/* 章のひとこと（#modetip）は章の扉のリードに移したので、もう何もしない（呼んでいる所のために残す） */
function placeModeTip() { }

/* 各シミュレーションの「見ること」（1 行）。画面の番号で引く。 */
var ASK = {
  '1-1': 'なめらかな水平面を滑る物体の速さは、変わる？ 変わらない？',
  '1-2': '斜面を滑りおりる物体の速さは、どんな増え方をする？',
  '1-3': '落ちる物体の速さは、1 秒ごとにどれだけ増える？',
  '1-4': 'いちばん高い点で、速度と加速度はそれぞれどうなっている？',
  '1-5': '一定の力で引きつづけると、速さはどう変わる？',
  '1-6': '摩擦力がはたらくと、$v$–$t$ 図の傾きはどう変わる？',
  '1-7': '押す力を変えていくと、加速度の向きはどこで入れかわる？',
  '1-8': '的にピタリと止めるには、初速度をいくつにすればよい？',
  '2-1': '糸でつないだ 2 つの物体の加速度は、同じ？ 違う？',
  '2-2': '糸の張力は、つるした B にはたらく重力と比べて大きい？ 小さい？',
  '2-3': 'おもりの加速度は、$g$ と比べて大きい？ 小さい？',
  '2-4': '板の上を滑る物体と板の速度は、やがてどうなる？',
  '3-1': '2 つの運動で、同じ時刻の高さは同じ？ 違う？',
  '3-2': '水平に投げた物体は、鉛直方向にはどんな運動をしている？',
  '3-3': '斜めに投げると、$v_x$–$t$ 図と $v_y$–$t$ 図はそれぞれどんな形になる？',
  '3-4': '原点を変えると、どの式が変わり、どの式が変わらない？',
  '3-5': 'かごに入る $v_0$、$\\theta$ の組み合わせを探そう',
  '4-1': 'A と B がぶつかる時刻は、何で決まる？',
  '4-2': '台車から真上に発射した小球は、台車にもどってくる？',
  '4-3': '猿に当てるには、どこをねらえばよい？',
  '5-1': '観測者を切りかえると、$v_y$–$t$ 図はどう変わる？',
  '5-2': '飛距離が最大になる角 $\Phi$ は、45° より大きい？ 小さい？',
  '5-3': '斜面の上から見ると、小球の運動はどう見える？'
};
/* ===== パネルの組み立て ===== */
function buildPanel() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  /* 組み立てた瞬間を覚えておく（図の中の「ここを操作してね」を数秒ピカピカさせるため） */
  s._hintT0 = (window.performance && performance.now) ? performance.now() : Date.now();
  if (d.hintFlash) wakeTick();
  s._eq = null;                       /* DOM を作り直すのでキャッシュを捨てる */
  var h = [];
  /* ===== 新レイアウト（2026-11 試作 2）：見ること → 動かす → 図 ／ 右の列は 条件の例・グラフ ／ 下に 考える ===== */
  var ttl0 = String(d.title), mno = ttl0.match(/^(\d+-\d+)[\s　]+([\s\S]*)$/);
  h.push('<div class="simhead">' + (mno ? '<span class="simno">' + mno[1] + '</span>' : '') +
    '<div class="simtitle">' + (mno ? mno[2] : ttl0) + '</div></div>');
  var ask = ASK[NUM[st.cur]];
  if (ask) h.push('<p class="simask"><span class="asktxt">' + mathHtml(ask) + '</span></p>');
  h.push('<div class="simgrid"><div class="cv">');
  var mainKeys = mainVarKeys(d);
  var mainList = [];
  mainKeys.forEach(function (k) {
    d.vars.forEach(function (vd) { if (vd.k === k) mainList.push(vd); });
  });
  var topSel = d.mainOpts ? (d.selects || []) : [];
  var topTog = d.mainOpts ? (d.toggles || []) : [];
  /* --- 動かす：スタートと時間バー --- */
  h.push('<div class="ctrl playctrl">');
  h.push('<div class="btnrow">');
  h.push('<button id="bPlay">▶ スタート</button>');
  h.push('<button id="bSlow" class="sub">スロー再生</button>');
  h.push('<button id="bReset" class="sub">↺ リセット</button>');
  h.push('<span class="tspan"><label>時間 t</label><input type="range" id="tBar" min="0" max="1" step="0.01" value="0"><span class="tval" id="tVal">0.00 s</span></span>');
  h.push('</div>');
  h.push('<div class="mini" id="qhint" style="display:none"></div>');
  h.push('</div>');
  /* --- 見る：図（左上に値、右上に矢印の出し入れ。もとの小さい並べ方） --- */
  h.push('<div class="cvstage nobar">');
  h.push('<canvas id="mainCv"' + (d.drag || d.drag3d ? ' class="dragcv"' : '') + '></canvas>');
  h.push('<div class="cvtop" id="cvtop"><div class="cvvars' + (mainList.length > 3 ? ' two' : '') + '" id="cvvars">');
  mainList.forEach(function (vd) {
    h.push(varRowHtml(vd, 'a', focusOn(d, s, vd), d.mainVarFocus === vd.k));
  });
  h.push('</div><div class="cvside">');
  if (topSel.length || topTog.length) {
    h.push('<div class="cvopts">');
    topSel.forEach(function (sd) {
      h.push('<label class="cvsel">' + sd.label + '<select data-sel="' + sd.k + '">' +
        sd.options.map(function (o) { return '<option value="' + o.v + '"' + (o.v === s.o[sd.k] ? ' selected' : '') + '>' + o.label + '</option>'; }).join('') +
        '</select></label>');
    });
    topTog.forEach(function (td) {
      h.push('<label><input type="checkbox" data-tog="' + td.k + '"' + (s.o[td.k] ? ' checked' : '') + '> ' + mathHtml(td.label) + '</label>');
    });
    if (d.optSlider && s.o[d.optSlider.when]) {
      var sv = null;
      d.vars.forEach(function (x) { if (x.k === d.optSlider.k) sv = x; });
      if (sv) {
        h.push('<span class="optsl"><input type="range" class="vsl" data-vsl="' + sv.k + '" ' +
          'min="' + sv.min + '" max="' + sv.max + '" step="' + sv.step + '">' +
          '<span class="vval" data-vval="' + sv.k + '"></span></span>');
      }
    }
    h.push('</div>');
  }
  if (d.vis && d.vis.length) {
    h.push('<div class="opts">');
    d.vis.forEach(function (k) {
      var fl = (d.visFlash === k && !s.o['show' + k]) ? ' class="vflash"' : '';
      h.push('<label' + fl + '><input type="checkbox" data-vis="show' + k + '"' +
        (s.o['show' + k] ? ' checked' : '') + '> ' + VIS_LABEL[k] + '</label>');
    });
    h.push('</div>');
  }
  h.push('</div></div></div>');
  h.push('</div><div class="side">');

  /* --- 右の列のいちばん上：ほかの値・条件の例（開いたまま） --- */
  var more = [];
  var mrows = [], mopts = [];
  d.vars.forEach(function (vd) { if (mainKeys.indexOf(vd.k) < 0) mrows.push(varRowHtml(vd, 'a')); });
  (d.mainOpts ? [] : (d.selects || [])).forEach(function (sd) {
    mopts.push('<div class="row"><label>' + sd.label + '</label><select data-sel="' + sd.k + '">' +
      sd.options.map(function (o) { return '<option value="' + o.v + '"' + (o.v === s.o[sd.k] ? ' selected' : '') + '>' + o.label + '</option>'; }).join('') +
      '</select></div>');
  });
  (d.mainOpts ? [] : (d.toggles || [])).forEach(function (td) {
    mopts.push('<div class="row"><label><input type="checkbox" data-tog="' + td.k + '"' + (s.o[td.k] ? ' checked' : '') + '> ' + td.label + '</label></div>');
  });
  if (d.actions && d.actions.length) {
    var a2 = ['<div class="cvbar"><div class="acts n' + Math.min(5, d.actions.length) + '">'];
    d.actions.forEach(function (a, i) { a2.push('<button class="warm" data-act="' + i + '" id="act_' + i + '">' + a.label + '</button>'); });
    a2.push('</div></div>');
    more.push('<div class="morerow"><span class="morelab">条件の例</span>' + a2.join('') + '</div>');
  }
  if (mrows.length || mopts.length) {
    more.push('<div class="morerow"><span class="morelab">ほかの値</span><div class="morevals">' +
      (mrows.length ? '<div class="cvvars morevars">' + mrows.join('') + '</div>' : '') +
      (mopts.length ? '<div class="moreopts">' + mopts.join('') + '</div>' : '') + '</div></div>');
  }
  if (more.length) h.push('<div class="morebox">' + more.join('') + '</div>');

  if (d.quiz) {
    h.push('<div class="quiz"><b>クイズ</b>：' + d.quiz.q + '<div class="qbtns">');
    d.quiz.choices.forEach(function (c, i) { h.push('<button data-q="' + i + '">' + c + '</button>'); });
    h.push('</div><div class="ans" id="quizans">まず3つの中から予想を選ぼう。選んでから「スタート」！</div></div>');
  }
  if (!d.game) h.push('<div class="gquiz" id="gquiz" style="display:none"><b>問題</b>：' + mathHtml(quizName(d)) +
    ' はどれ？<span class="qsign" id="qsign"></span>' +
    '<div class="gqrow" id="gqrow">');
  if (!d.game) for (var qi = 0; qi < 3; qi++) {
    h.push('<div class="gqopt" data-gq="' + qi + '"><canvas id="gq_' + qi + '"></canvas><div class="lb">' + QLETTER[qi] + '</div></div>');
  }
  if (!d.game) h.push('</div><div class="gqmsg" id="gqmsg"></div></div>');

  /* --- グラフ：もとのまま、右の列に縦に並べる --- */
  h.push('<div class="btnrow openrow"><button class="warm" id="bOpenAll">' + openAllLabel() + '</button>' +
    '<button class="sub" id="bBigFml">' + bigFmlLabel() + '</button></div>');
  graphsOf(d, s).forEach(function (g) {
    h.push('<div class="gsec"><button class="ghead" data-g="' + g.key + '"><span class="tri">' +
      (s.open[g.key] ? '▼' : '▶') + '</span>' + mathHtml(g.title) + '</button>' +
      '<div class="gbody' + (s.open[g.key] ? '' : ' hide') + (st.bigFml ? ' bigf' : '') + '" id="gb_' + g.key + '">' +
      '<div class="gleft"><canvas id="gc_' + g.key + '"></canvas></div>' +
      (g.fml ? '<div class="gform" id="gf_' + g.key + '"></div>' : '') +
      '</div></div>');
  });
  if (d.freeGraph) {
    h.push('<div class="gsec"><button class="ghead" data-g="_free"><span class="tri">' +
      (s.open._free ? '▼' : '▶') + '</span>縦軸・横軸を自由に選べるグラフ</button>' +
      '<div class="gbody' + (s.open._free ? '' : ' hide') + (st.bigFml ? ' bigf' : '') + '" id="gb__free"><div class="gleft"><div class="gsel">' +
      '縦軸<select id="selFy">' + FREE_AXES.map(function (a) { return '<option value="' + a.k + '"' + (a.k === s.fy ? ' selected' : '') + '>' + a.label + '</option>'; }).join('') + '</select>' +
      '横軸<select id="selFx">' + FREE_AXES.map(function (a) { return '<option value="' + a.k + '"' + (a.k === s.fx ? ' selected' : '') + '>' + a.label + '</option>'; }).join('') + '</select>' +
      '</div><canvas id="gc__free"></canvas></div></div></div>');
  }
  h.push('<div class="ghint1 ghintb"><button type="button" class="sub greset" id="bGReset">スケールをリセット</button>' +
    '<span>グラフは ドラッグ＝移動／目盛りの上でドラッグ＝軸の拡大縮小</span></div>');
  h.push('</div></div>');

  /* --- 考える：選んだ 1 つだけを開く --- */
  var panes = [['note', '見るポイント'], ['exp', '式と解説'], ['num', '数値']];
  if (d.answer) panes.push(['ans', '正解']);          /* 3-5 かご：いまのかごに入る v₀・θ の組み合わせ */
  if (s.pane && !panes.some(function (p) { return p[0] === s.pane; })) s.pane = null;
  h.push('<div class="think"><div class="thinkbar"><span class="thinklab">クリックしよう→</span>');
  panes.forEach(function (p) {
    h.push('<button class="tk' + (s.pane === p[0] ? ' on' : '') + '" data-pane="' + p[0] + '"' +
      (p[0] === 'note' ? ' id="tkNote"' : '') + '>' + p[1] + '</button>');
  });
  h.push('</div>');
  function paneOpen(k) { return '<div class="thinkpane' + (s.pane === k ? '' : ' hide') + '" data-pane="' + k + '">'; }
  h.push(paneOpen('note') + '<div class="note" id="notebox">' + mathHtml(d.note) + '</div></div>');
  h.push(paneOpen('exp') + '<div class="eqwrap"><div class="eqttl" id="eqttl" style="display:none"></div>' +
    '<div class="eq" id="eqbox"></div></div>' + (d.sub ? '<p class="cvsub">' + mathHtml(d.sub) + '</p>' : '') + '</div>');
  h.push(paneOpen('num') + '<table class="read" id="readout"></table></div>');
  if (d.answer) h.push(paneOpen('ans') + '<div class="note ansbox" id="ansbox"></div></div>');
  h.push('</div>');
  $('simhost').innerHTML = h.join('');
  /* 「考える」のタブ：押したものだけ開く（もう一度押すと閉じる） */
  function applyPane() {
    Array.prototype.forEach.call($('simhost').querySelectorAll('.tk'), function (x) {
      x.className = 'tk' + (x.getAttribute('data-pane') === s.pane ? ' on' : '');
    });
    Array.prototype.forEach.call($('simhost').querySelectorAll('.thinkpane'), function (x) {
      x.className = 'thinkpane' + (x.getAttribute('data-pane') === s.pane ? '' : ' hide');
    });
  }
  Array.prototype.forEach.call($('simhost').querySelectorAll('.tk'), function (bt) {
    bt.addEventListener('click', function () {
      var k = bt.getAttribute('data-pane');
      s.pane = (s.pane === k) ? null : k;
      applyPane();
      Array.prototype.forEach.call($('simhost').querySelectorAll('.gform'), function (g) { g._key = null; });
      renderActive();
    });
  });
  /* くわしい解説は、パネルを差しかえた「あと」に出す
     （中で renderActive() が走るので、先に呼ぶと運動方程式の欄が空になる） */
  renderLong(d);

  /* --- イベント --- */
  if (d.game) {
    $('mainCv').addEventListener('dblclick', function () { resetSim(); renderActive(); });
  }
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
  $('bOpenAll').addEventListener('click', function () { toggleAllGraphs(); });
  $('bBigFml').addEventListener('click', function () { toggleBigFml(); });
  $('bGReset').addEventListener('click', function () { s.gview = {}; renderActive(); });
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
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-ga]'), function (b) {
    b.addEventListener('click', function () { delete s.gview[b.getAttribute('data-ga')]; renderActive(); });
  });

  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-act]'), function (b) {
    b.addEventListener('click', function () {
      d.actions[+b.getAttribute('data-act')].fn(s);
      if (!d.cam3d) resetSim();
      syncVarVals(); renderActive();
    });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-sel]'), function (el) {
    el.addEventListener('change', function () {
      var sk = el.getAttribute('data-sel');
      s.o[sk] = el.value;
      if (d.onSelect) d.onSelect(s, sk, el.value);   /* 視点を切りかえるなど */
      resetSim();
      /* 選択でグラフの顔ぶれが変わるシム（4-2）は、パネルを作り直す */
      if ((d.graphs || []).some(function (g) { return !!g.when; })) buildPanel();
      renderActive();
    });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-tog]'), function (el) {
    el.addEventListener('change', function () {
      var k = el.getAttribute('data-tog');
      s.o[k] = el.checked;
      if (d.optSlider && d.optSlider.when === k) { buildPanel(); }   /* スライダーを出し入れ */
      renderActive();
    });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-vis]'), function (el) {
    el.addEventListener('change', function () {
      var key = el.getAttribute('data-vis');
      s.o[key] = el.checked;
      if (el.checked && el.parentNode) el.parentNode.classList.remove('vflash');   /* 押されたら光りをやめる */
      /* 「力を表示」と「運動方向の力のみ表示」は同時にはチェックできない */
      if (el.checked && (key === 'showF' || key === 'showFm')) {
        var other = (key === 'showF') ? 'showFm' : 'showF';
        if (s.o[other]) {
          s.o[other] = false;
          var ob = $('simhost').querySelector('[data-vis="' + other + '"]');
          if (ob) ob.checked = false;
        }
      }
      renderActive();
    });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-vsl]'), function (r) {
    r.addEventListener('input', function () { setVar(r.getAttribute('data-vsl'), +r.value); });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-var]'), function (b) {
    b.addEventListener('click', function () { stepVar(b.getAttribute('data-var'), +b.getAttribute('data-dir')); });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-q]'), function (b) {
    b.addEventListener('click', function () {
      s.quiz = +b.getAttribute('data-q');
      Array.prototype.forEach.call($('simhost').querySelectorAll('[data-q]'), function (x) {
        x.className = (+x.getAttribute('data-q') === s.quiz) ? 'on' : '';
      });
      var ok = s.quiz === d.quiz.answer;
      var el = $('quizans');
      el.className = 'ans ' + (ok ? 'ok' : 'ng');
      el.innerHTML = (ok ? '正解！ ' : 'ざんねん… 正解は「' + d.quiz.choices[d.quiz.answer] + '」。 ') + d.quiz.explain +
        '<br>「スタート」で確かめよう。';
      setPlayLabel();
      syncSimQuiz();
    });
  });
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-gq]'), function (b) {
    b.addEventListener('click', function () { pickGraphQuiz(+b.getAttribute('data-gq')); });
  });
  if (d.freeGraph) {
    $('selFx').addEventListener('change', function (e) { s.fx = e.target.value; delete s.gview._free; renderActive(); });
    $('selFy').addEventListener('change', function (e) { s.fy = e.target.value; delete s.gview._free; renderActive(); });
  }
  graphsOf(d, s).forEach(function (g) { attachGraphDrag($('gc_' + g.key), g.key); });
  if (d.freeGraph) attachGraphDrag($('gc__free'), '_free');
  if (d.drag) attachSimDrag(d, s);
  if (d.drag3d) attach3dDrag(d, s);

  setPlayLabel();
  $('bSlow').className = s.slow ? '' : 'sub';
  $('bSlow').textContent = s.slow ? 'スロー再生 中' : 'スロー再生';
  syncVarVals();
  syncQuiz();
  renderMath($('simhost'));
}

/* 「よく変える変数」＝再生ボタンの右に置くもの */
function mainVarKeys(d) {
  if (d.mainVars === '*') return d.vars.map(function (x) { return x.k; });
  if (d.mainVars) return d.mainVars;
  return d.vars.slice(0, 2).map(function (x) { return x.k; });
}

/* いちばん先に試してほしい変数（d.mainVarFocus）を目立たせるか。
   まだ既定値のままのあいだだけ光らせ、動かしたら静かになる。 */
function focusOn(d, s, vd) {
  return !!(d.mainVarFocus && d.mainVarFocus === vd.k && Math.abs(s.v[vd.k] - vd.def) < 1e-9);
}

function varRowHtml(vd, tag, focus, focusable) {
  /* 図の上のカードでは（かっこ書き）を落として短く見せる */
  var lab = (tag === 'a') ? vd.label.replace(/（[^）]*）/g, '') : vd.label;
  if (focusable) lab += ' <span class="tryme"' + (focus ? '' : ' style="display:none"') + '>変えてみよう</span>';
  var h = '<div class="vrow' + (focus ? ' focus' : '') + '" data-vrow="' + vd.k + '">' +
    '<span class="vlab">' + mathHtml(lab) + '</span>' +
    '<button class="stp" data-var="' + vd.k + '" data-dir="-1">−</button>' +
    '<span class="vval" data-vval="' + vd.k + '"></span>' +
    '<button class="stp" data-var="' + vd.k + '" data-dir="1">＋</button>';
  if (tag === 'a') {                     /* メイン値はスライドでも変えられる */
    h += '<input type="range" class="vsl" data-vsl="' + vd.k + '" ' +
      'min="' + vd.min + '" max="' + vd.max + '" step="' + vd.step + '">';
  }
  return h + '</div>';
}

/* ゲーム3種（1-6 カーリング／2-4 かご／3-3 モンキー）は問題モードでも「問題なし」 */
function quizOn(id) { return st.qmode && !DEFS[id || st.cur].game; }

/* 問題モードの入り切り（ゲーム以外のすべてのシミュレーションに効く） */
function setQmode(on) {
  hideQNotice();                       /* 自分で切りかえたら、お知らせは役目を終える */
  st.qmode = !!on;
  Object.keys(st.sims).forEach(function (id) {
    var x = st.sims[id];
    x.qphase = quizOn(id) ? 0 : 3;
    x.qpick = null;
    x.t = 0; x.playing = false; x.gview = {};
  });
  buildTabs();
  eachShown(function () { buildPanel(); renderActive(); });
  syncHash();
  updateUrlBar();
  placeQNotice();                      /* タブ列を作り直すとボタンの位置が変わる */
}

/* 図の中の「ここを操作してね」のまばたきの強さ（0〜1）。
   シムを選んでから 2.6 秒だけピカピカして、そのあとは光ったまま落ち着く。 */
function flashK() {
  var s0 = st.sims[st.cur], t0 = s0 && s0._hintT0;
  if (!t0) return 1;
  var now = (window.performance && performance.now) ? performance.now() : Date.now();
  var e = now - t0;
  if (e > 2600) return 1;
  return Math.abs(Math.sin(e / 250));
}

/* ===== 「…!q」で開いたときの大きなお知らせ =====
   リンクから問題モードで入ってきた生徒に、「いまは問題モードだよ／戻すならこのボタン」を
   矢印つきで大きく知らせる。自分でスイッチを押した人には出さない。 */
function placeQNotice() {
  var el = $('qnotice');
  if (!el || el.hidden) return;
  var sw = $('qswitch'), card = $('qncard'), hole = $('qnhole'), arw = $('qnarrow');
  if (!sw || !card) return;
  var r = sw.getBoundingClientRect(), pad = 8, VH = window.innerHeight;
  hole.style.left = Math.round(r.left - pad) + 'px';
  hole.style.top = Math.round(r.top - pad) + 'px';
  hole.style.width = Math.round(r.width + pad * 2) + 'px';
  hole.style.height = Math.round(r.height + pad * 2) + 'px';
  /* ふきだしを先に横だけ決めて、高さをはかる */
  card.style.right = Math.round(Math.max(10, window.innerWidth - r.right)) + 'px';
  card.style.left = 'auto';
  card.style.top = '0px';
  var ch = card.getBoundingClientRect().height;
  if (card.getBoundingClientRect().left < 8) { card.style.right = 'auto'; card.style.left = '8px'; }
  /* 画面からはみ出さない範囲で、ボタンの下に置く（矢印のぶんだけあける） */
  var wantTop = r.bottom + 112;
  var top = Math.max(8, Math.min(wantTop, VH - ch - 10));
  card.style.top = Math.round(top) + 'px';
  /* 矢印は「ボタンの左下 → ボタン」。すきまが足りないときは小さくし、
     どうしても入らないときは出さない（ふきだしだけにする） */
  var room = top - r.bottom - 10;
  var k = clamp(room / 106, 0.42, 1);
  if (room < 26) { arw.style.display = 'none'; return; }
  arw.style.display = '';
  arw.style.width = Math.round(140 * k) + 'px';
  arw.style.height = Math.round(110 * k) + 'px';
  arw.style.left = Math.round(Math.max(4, r.right - 24 - 124 * k)) + 'px';
  arw.style.top = Math.round(r.bottom + 8 - 10 * k) + 'px';
}
function showQNotice() {
  var el = $('qnotice');
  if (!el) return;
  el.hidden = false;
  /* せまい画面ではボタンがずっと下にあるので、まずボタンが上のほうに来るまでスクロールする
     （そうしないと、ふきだしがボタンを隠してしまう） */
  var sw0 = $('qswitch'), card0 = $('qncard');
  if (sw0 && card0) {
    card0.style.top = '0px';
    var ch0 = card0.getBoundingClientRect().height;
    var r0 = sw0.getBoundingClientRect();
    if (r0.bottom + 130 + ch0 > window.innerHeight) {
      var want = Math.max(8, window.innerHeight * 0.08);
      if (r0.top > want) window.scrollBy(0, r0.top - want);
    }
  }
  placeQNotice();
  var ok = $('qnok');
  if (ok && !ok._wired) {
    ok._wired = true;
    ok.addEventListener('click', function (e) { e.stopPropagation(); hideQNotice(); });
  }
  if (!el._wired) {
    el._wired = true;
    /* カード以外のどこを押しても消す（ボタンを押した場合はそのまま切りかわる） */
    document.addEventListener('click', function () { hideQNotice(); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideQNotice(); });
    window.addEventListener('resize', placeQNotice);
    window.addEventListener('scroll', placeQNotice, { passive: true });
  }
}
function hideQNotice() {
  var el = $('qnotice');
  if (el && !el.hidden) {
    el.hidden = true;
    /* アドレスで節を指定して来ていたら、お知らせを閉じたあとでその節へ送る */
    var go = st._qnGo; st._qnGo = null;
    if (go === '#top') window.scrollTo({ top: contentTop(), behavior: 'auto' });
    else if (go) scrollToSec(go);
  }
}

/* 入試物理の「くわしい解説」（ページの下・矢印の凡例の上） */
function renderLong(d) {
  var box = $('longbox');
  if (!box) return;
  if (!d.long) { box.style.display = 'none'; box.innerHTML = ''; return; }
  box.style.display = '';
  box.innerHTML = mathHtml(d.long);
  renderMath(box);
  refitFormulas();
}

/* ===== 再生ボタン（問題モードの流れもここで処理） ===== */
function onPlay() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  if (d.quiz && s.quiz === null) { $('quizans').textContent = 'まずクイズに答えよう！'; return; }
  if (quizOn() && s.qphase === 2) { s.qphase = 3; s.t = 0; syncQuiz(); }
  var T = d.tEnd(V(s));
  if (s.t >= T - 1e-9) s.t = 0;
  s.playing = !s.playing;
  if (s.playing) wakeTick();
  if (s.playing && s.t < 1e-9 && d.startSfx) sfx(d.startSfx);
  setPlayLabel();
  renderActive();
  if (s.playing) { var sc0 = st.cur; requestAnimationFrame(function () { if (st.cur === sc0) scrollToStage(); }); }
}


/* 右の列で開いているグラフが、図といっしょに 1 画面に入るように、グラフの大きさを決める。
   （開いている数が多いほど、1 つあたりを低く・横長にする。字の大きさはなるべく保つ） */
function fitGraphs() {
  var host = $('simhost');
  var grid = host && host.querySelector('.simgrid'), side = host && host.querySelector('.side');
  if (!grid || !side) return false;
  var secs = side.querySelectorAll('.gsec');
  if (!secs.length) return false;
  var open = [];
  Array.prototype.forEach.call(secs, function (sec) {
    var b = sec.querySelector('.gbody'), cv = sec.querySelector('.gleft canvas');
    if (b && cv && cv.id !== 'gc__free' && b.className.indexOf('hide') < 0) open.push(cv);
  });
  var vh = window.innerHeight, vw = window.innerWidth;
  var key = vh + 'x' + vw + '|' + side.clientWidth + '|' + open.map(function (c) { return c.id; }).join(',');
  if (side._gKey === key) return false;
  side._gKey = key;
  if (!open.length) return false;
  var gr = grid.getBoundingClientRect(), sr = side.getBoundingClientRect();
  var twoCol = (sr.top - gr.top) < 40;                 /* 図の右にグラフの列がある並び */
  var tbH = bandH();
  var first = secs[0].getBoundingClientRect(), last = secs[secs.length - 1].getBoundingClientRect();
  var sumCv = 0;
  open.forEach(function (cv) { sumCv += cv.offsetHeight; });
  var fixed = (last.bottom - first.top) - sumCv;       /* 見出しや余白など、グラフ以外の高さ */
  var over = first.top - gr.top;                       /* 列の上（条件の例・ボタン）のぶん */
  var each = (vh - tbH - 18 - over - fixed) / open.length;
  /* それでも入りきらないときは、スタートの帯のぶんだけ上へ送る前提で考える（scrollToStage と対） */
  var stage = host.querySelector('.cvstage');
  var lift = stage ? Math.max(0, Math.min(stage.getBoundingClientRect().top, first.top) - gr.top) : 0;
  var each2 = (vh - tbH - 18 - (over - lift) - fixed) / open.length;
  var changed = false;
  open.forEach(function (cv) {
    var cssW = Math.min(390, cv.parentNode.clientWidth || 300);
    var W = 320, H = 174, mw = '';
    if (twoCol && !st.bigFml) {
      var HMIN = 108;
      W = clamp(Math.round(cssW / 0.94), 250, 320);
      var e = each;
      if (e / (cssW / W) < 125) e = each2;             /* 低くなりすぎるなら、帯のぶんも使う */
      H = Math.round(e / (cssW / W));
      if (H < HMIN) {                                  /* まだ足りなければ、幅もつめる */
        H = HMIN;
        var w2 = Math.max(215, Math.floor(e * W / H));
        if (w2 < cssW) mw = w2 + 'px';
      }
      H = clamp(H, HMIN, 174);
    }
    if (cv.style.maxWidth !== mw) cv.style.maxWidth = mw;
    if (cv._W !== W || cv._H !== H) { cv._W = W; cv._H = H; changed = true; }
  });
  return changed;
}
var _renderGraphs0 = renderGraphs;
renderGraphs = function (d, s, T, t) {
  _renderGraphs0(d, s, T, t);
  if (fitGraphs()) _renderGraphs0(d, s, T, t);
};

/* ★「スタート」を押したら、▶ スタートの帯（再生ボタンの行）が、上に固定したタブ列のすぐ下に来るまでスクロールする★
   （2026-12-13 千葉さん。前は「図と開いているグラフがぜんぶ見える位置」まで送っていた）
   一気に動かす（smooth は使わない：スキル physics-sim-page §3.5）。 */
function navBottom() {
  var tb = document.getElementById('tabs') || document.getElementById('tabbar');
  if (!tb) return 0;
  var cs = getComputedStyle(tb);
  if (cs.position !== 'sticky' && cs.position !== 'fixed') return 0;
  return Math.max(0, tb.getBoundingClientRect().bottom);
}
function scrollToStage() {
  var b = $('bPlay'), row = b && (b.closest('.ctrl') || b);
  if (!row) return;
  var dy = row.getBoundingClientRect().top - (navBottom() + 8);
  if (Math.abs(dy) < 2) return;
  window.scrollTo({ top: Math.max(0, Math.round(window.scrollY + dy)), behavior: 'auto' });
}

/* 問題モードの表示を state に合わせる */
function syncQuiz() {
  var s = st.sims[st.cur];
  var gq = $('gquiz'), hint = $('qhint'), play = $('bPlay');
  if (!gq) { setPlayLabel(); return; }
  gq.className = 'gquiz';
  setPlayLabel();
  if (!quizOn()) {
    gq.style.display = 'none'; hint.style.display = 'none';
    return;
  }
  if (s.qphase === 0) {
    gq.style.display = 'none';
    hint.style.display = '';
    hint.innerHTML = '<span class="nextmark">① まず「スタート」</span>：運動のようすだけを見てみよう（グラフはまだ出ません）。';
  } else if (s.qphase === 1) {
    gq.style.display = ''; $('gqmsg').textContent = ''; $('gqmsg').className = 'gqmsg';
    hint.style.display = '';
    hint.innerHTML = '<span class="nextmark">② 下の3つから選ぼう</span>：運動は「スタート」で何度でも見られます。';
    gq.className = 'gquiz pulse';
  } else if (s.qphase === 2) {
    gq.style.display = '';
    hint.style.display = '';
    hint.innerHTML = '<span class="nextmark">③ もう一度「スタート」</span>：運動といっしょに、本当のグラフが出ます。';
  } else {
    gq.style.display = s.qpick === null ? 'none' : '';
    hint.style.display = 'none';
  }
}

/* 問題文に「正の向き」を書き添える（向きを変えたらすぐ直る） */
/* いまの状態がすでに条件を満たしているボタンを、少し濃く見せる */
function refreshActs() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  if (!d.actions) return;
  d.actions.forEach(function (a, i) {
    var b = $('act_' + i);
    if (!b) return;
    var on = a.is ? !!a.is(V(s), s) : false;
    /* next(s,t) を書いておくと、「次はこれを押す」ときにオレンジで点滅する */
    var nx = (!on && a.next) ? !!a.next(s, s.t, V(s)) : false;
    b.className = 'warm' + (on ? ' on' : '') + (nx ? ' pulse' : '');
  });
}

function renderQuizSign() {
  var el = $('qsign');
  if (!el) return;
  var d = DEFS[st.cur], s = st.sims[st.cur], g = quizGraph(d);
  var txt = (g && g.signed) ? ('ただし' + d.signLabels[s.sign > 0 ? 0 : 1] + 'とする。') : '';
  if (el.textContent !== txt) el.textContent = txt;
}

/* 3択の答え合わせ */
function pickGraphQuiz(i) {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  if (!quizOn() || s.qphase < 1) return;
  s.qpick = i;
  s.qphase = 2;
  sfx('pico');
  var correct = quizCorrectIndex(d);
  Array.prototype.forEach.call($('simhost').querySelectorAll('[data-gq]'), function (x) {
    x.className = 'gqopt' + (+x.getAttribute('data-gq') === i ? ' on' : '');
  });
  var msg = $('gqmsg');
  if (i === correct) {
    msg.className = 'gqmsg ok';
    msg.textContent = '正解！　「スタート」を押して、グラフが本当にこの形になるか確かめよう。';
  } else {
    msg.className = 'gqmsg ng';
    msg.textContent = 'ざんねん。正解は「' + QLETTER[correct] + '」。「スタート」を押して確かめよう。';
  }
  syncQuiz();
  renderActive();
}

/* 3択の正解の位置（シムごとに固定＝毎回同じ） */
function quizCorrectIndex(d) {
  var s = 0;
  for (var i = 0; i < d.id.length; i++) s += d.id.charCodeAt(i);
  return s % 3;
}

/* 問題に使うグラフ（def の quizKey で指定。なければ v–t を優先） */
function quizGraph(d) {
  var s = st.sims[d.id], list = graphsOf(d, s);
  var key = (typeof d.quizKey === 'function') ? d.quizKey(V(s)) : d.quizKey;
  var g = null;
  if (key) list.forEach(function (x) { if (x.key === key) g = x; });
  if (!g) list.forEach(function (x) { if (!g && (x.key === 'v' || x.key === 'vy')) g = x; });
  if (!g) g = list[0];
  return g;
}

/* 問題の言い方（どの物体の・どの向きのグラフかをはっきりさせる） */
function quizName(d) {
  if (typeof d.quizName === 'function') return d.quizName(V(st.sims[d.id]));
  if (d.quizName) return d.quizName;
  var g = quizGraph(d);
  return (g && g.short) ? g.short : '$v$–$t$ 図';
}

/* 3択のグラフの点列をつくる（本物・一定・傾きが逆。本物が横一直線のときは別の2つを出す）。
   ★2物体のシムのように線が2本あるグラフでは、2本とも作る★
   （1-12 は「板 A と物体 B の v–t 図」を聞いているので、A だけ描いてはいけない） */
function quizOptionPts(d, s, T, which) {
  var g = quizGraph(d), N = 60, out = [];
  (g.series || []).forEach(function (se) {
    var vals = [], i;
    for (i = 0; i <= N; i++) vals.push(se.f(d.sample(V(s), T * i / N)) * (g.signed ? s.sign : 1));
    var v0 = vals[0], amp = 0, sum = 0;
    for (i = 0; i <= N; i++) { amp = Math.max(amp, Math.abs(vals[i] - v0)); sum += vals[i]; }
    var flat = amp < 1e-6;                       /* 本物が横一直線か */
    var mean = sum / (N + 1);
    var base = Math.abs(v0) > 1e-6 ? v0 : (Math.abs(mean) > 1e-6 ? mean : 1);
    var lvl = Math.abs(mean) > 1e-6 ? mean : base;   /* 「ずっと一定」の高さ（0 の線にしない） */
    var pts = [];
    for (i = 0; i <= N; i++) {
      var t = T * i / N, f = i / N;
      if (which === 'true') pts.push([t, vals[i]]);
      else if (which === 'const') pts.push([t, flat ? base * (0.2 + 1.6 * f) : lvl]);
      else pts.push([t, flat ? base * (1.8 - 1.6 * f) : 2 * v0 - vals[i]]);
    }
    out.push({ color: se.color || COL.vel, name: se.name || '', pts: pts });
  });
  return out;
}

/* ===== 「まだ閉じているグラフ」をまとめて開くボタン ===== */
function openAllLabel() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  var closed = [];
  graphsOf(d, s).forEach(function (g) { if (!s.open[g.key]) closed.push(g.short || g.title); });
  if (d.freeGraph && !s.open._free) closed.push('自由軸グラフ');
  if (!closed.length) return '最初の表示にもどす（v–t 図だけにする）';
  return mathHtml(closed.join('・') + ' をまとめて開く');
}

function bigFmlLabel() { return st.bigFml ? '式をもとの大きさに' : '式を拡大'; }

/* 「公式・代入・数値」の3段を大きく見せる（式が細かくて読みにくいときに） */
function toggleBigFml() {
  st.bigFml = !st.bigFml;
  /* 「式を拡大」はページ全体の設定なので、並んでいるセクションすべてに効かせる */
  Array.prototype.forEach.call(document.querySelectorAll('.simsec .gbody'), function (b) {
    b.className = b.className.replace(' bigf', '') + (st.bigFml ? ' bigf' : '');
  });
  eachShown(function () {
    var bt = $('bBigFml');
    if (bt) { bt.textContent = bigFmlLabel(); bt.className = st.bigFml ? '' : 'sub'; }
    refitFormulas();
  });
}

function toggleAllGraphs() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  var closed = graphsOf(d, s).some(function (g) { return !s.open[g.key]; }) || (d.freeGraph && !s.open._free);
  /* 観測者を切りかえても「まとめて開いた」状態が続くよう、見えていないグラフも一緒に開閉する */
  (d.graphs || []).forEach(function (g) { s.open[g.key] = closed ? true : !!g.open; });
  if (d.freeGraph) s.open._free = true;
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
  /* ホイールでの拡大縮小はつけない（授業中にページをスクロールしただけで図が変わるため：スキル §3.5） */
  cv.addEventListener('dblclick', function () {
    delete st.sims[st.cur].gview[key];
    renderActive();
  });
}

/* ===== 本体キャンバスのドラッグ（かご・銃） ===== */
function attachSimDrag(d, s) {
  var cv = $('mainCv'), dragging = false;
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (d.dragUp && d.dragUp(s)) {           /* はなしたら動き出すシム（1-6 など） */
      s.t = 0; s.playing = true; wakeTick();
      if (d.startSfx) sfx(d.startSfx);
      setPlayLabel();
    }
    renderActive();
  }
  function toWorld(ev) {
    var r = cv.getBoundingClientRect();
    var lx = (ev.clientX - r.left) / r.width * d.cw;
    var pd = cv._pad || 0;
    var ly = (ev.clientY - r.top) / r.height * ((cv._ch || d.ch) + pd) - pd;
    if (!s.view) return null;
    return { x: s.view.invX(lx), y: s.view.invY(ly), lx: lx, ly: ly };
  }
  cv.addEventListener('pointerdown', function (ev) {
    var w = toWorld(ev); if (!w) return;
    if (d.dragDown && !d.dragDown(s, w.x, w.y, w.lx, w.ly)) return;
    dragging = true; cv.setPointerCapture(ev.pointerId);
    d.drag(s, w.x, w.y, w.lx, w.ly); resetSim(); syncVarVals(); renderActive(); ev.preventDefault();
  });
  cv.addEventListener('pointermove', function (ev) {
    if (!dragging) return;
    var w = toWorld(ev); if (!w) return;
    d.drag(s, w.x, w.y, w.lx, w.ly); resetSim(); syncVarVals(); renderActive(); ev.preventDefault();
  });
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);
}

/* ===== 3次元の視点操作 ===== */
function attach3dDrag(d, s) {
  var cv = $('mainCv'), last = null;
  cv.addEventListener('pointerdown', function (ev) {
    last = { x: ev.clientX, y: ev.clientY };
    cv.setPointerCapture(ev.pointerId); ev.preventDefault();
  });
  cv.addEventListener('pointermove', function (ev) {
    if (!last) return;
    var dx = ev.clientX - last.x, dy = ev.clientY - last.y;
    last = { x: ev.clientX, y: ev.clientY };
    s.cam.az = (s.cam.az - dx * 0.32 + 540) % 360 - 180;
    s.cam.el = clamp(s.cam.el - dy * 0.26, 0, 88);
    renderActive(); ev.preventDefault();
  });
  function end() { last = null; }
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  /* ホイールでの拡大縮小はつけない（スキル §3.5） */
}

/* 「グラフで正とする向き」の切りかえは、先生の指示でなくした（2026-10）。
   正の向きは各シミュレーションの signLabels[0] のまま固定（s.sign はいつも +1）。 */

function setPlayLabel() {
  var s = st.sims[st.cur], d = DEFS[st.cur], b = $('bPlay');
  if (!b) return;
  b.disabled = false;
  b.removeAttribute('data-why');
  if (s.playing) { b.textContent = '❚❚ 一時停止'; b.className = ''; return; }
  if (d.dragStart && s.t < 1e-9) {          /* ドラッグでスタートするゲーム */
    b.textContent = '▶ ドラッグでスタート';
    b.className = ''; b.disabled = true;
    b.setAttribute('data-why', '図の中の物体をドラッグして放すと、スタートします。');
    return;
  }
  /* 最後まで行って止まったら「▶ 最初から」（スキル §3.5。値は tick で入れてから、ここでラベルを決める） */
  var Tend = d.tEnd(V(s)), atEnd = Tend > 0 && s.t >= Tend - 1e-9;
  b.textContent = (quizOn() && s.qphase === 2) ? '▶ スタートしてグラフを見る' : (atEnd ? '▶ 最初から' : '▶ スタート');
  /* 問題モードでは「次に押すところ」を光らせる */
  b.className = (quizOn() && (s.qphase === 0 || s.qphase === 2)) ? 'pulse' : '';
  /* このシムだけのクイズ（3-2）でも、同じように次に押すところへ誘導する */
  if (d.quiz && !quizOn()) {
    b.className = (s.quiz !== null && s.t < 1e-9) ? 'pulse' : '';
  }
}

/* シムごとのクイズ（3-2）の誘導：まだ答えていなければ3択を光らせる */
function syncSimQuiz() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  var host0 = $('simhost'), box = host0 && host0.querySelector('.quiz');
  if (!box || !d.quiz) return;
  var need = (s.quiz === null);
  box.className = 'quiz' + (need ? ' pulse' : '');
  Array.prototype.forEach.call(box.querySelectorAll('[data-q]'), function (x) {
    var on = (+x.getAttribute('data-q') === s.quiz);
    x.className = on ? 'on' : (need ? 'pulse' : '');
  });
}

function resetSim() {
  var s = st.sims[st.cur];
  s.t = 0; s.playing = false; s.gview = {}; s._sfx = null;
  if (quizOn()) { s.qphase = 0; s.qpick = null; syncQuiz(); } else { s.qphase = 3; s.qpick = null; syncQuiz(); }
  setPlayLabel();
}

/* スライダーなどから値を直接セットする */
function setVar(k, val) {
  var d = DEFS[st.cur], s = st.sims[st.cur], vd = null;
  d.vars.forEach(function (x) { if (x.k === k) vd = x; });
  if (!vd) return;
  var nv = clamp(Math.round(val / vd.step) * vd.step, vd.min, vd.max);
  if (Math.abs(nv - s.v[k]) < 1e-9) return;
  s.v[k] = +nv.toFixed(6);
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
  resetSim(); syncVarVals(); renderActive();
}

function syncVarVals() {
  var d = DEFS[st.cur], s = st.sims[st.cur], host = $('simhost');
  if (!host) return;
  d.vars.forEach(function (vd) {
    var txt = fmt(s.v[vd.k], vd.dec) + vd.unit;
    Array.prototype.forEach.call(host.querySelectorAll('[data-vval="' + vd.k + '"]'), function (el) {
      el.textContent = txt;
    });
    Array.prototype.forEach.call(host.querySelectorAll('[data-vsl="' + vd.k + '"]'), function (r) {
      if (+r.value !== s.v[vd.k]) r.value = s.v[vd.k];
    });
    /* 「変えてみよう」の強調は、その変数を動かしたら消す（もどせばまた出る） */
    if (d.mainVarFocus === vd.k) {
      var on = focusOn(d, s, vd);
      Array.prototype.forEach.call(host.querySelectorAll('[data-vrow="' + vd.k + '"]'), function (row) {
        row.className = 'vrow' + (on ? ' focus' : '');
        var tip = row.querySelector('.tryme');
        if (tip) tip.style.display = on ? '' : 'none';
      });
    }
  });
}

/* ===== 描画 ===== */
function seriesPts(d, s, g, T) {
  var N = 160, out = [], i, v = V(s);
  g.series.forEach(function () { out.push([]); });
  for (i = 0; i <= N; i++) {
    var t = T * i / N;
    var m = d.sample(v, t);
    g.series.forEach(function (se, j) {
      out[j].push([t, se.f(m, v, t) * (g.signed ? s.sign : 1)]);
    });
  }
  return out;
}

/* 横軸の右端。目盛りの間隔のちょうど整数倍まで伸ばして、
   「運動が終わる時刻」に必ず目盛りが届くようにする（届かないと t が読めない）。 */
function niceXMax(T) {
  var Tx = Math.max(0.2, T);
  var st2 = niceStep(Tx, 6);
  var xm = Math.ceil(Tx / st2 - 1e-9) * st2;
  return (xm < Tx * (1 + 1e-9)) ? xm + st2 : xm;
}

function graphsHidden(s) { return quizOn() && s.qphase < 3; }

function renderGraphs(d, s, T, t) {
  var m = d.sample(V(s), t);
  var hide = graphsHidden(s);
  graphsOf(d, s).forEach(function (g) {
    if (!s.open[g.key]) return;
    var cv = $('gc_' + g.key);
    if (!cv) return;
    var pts = seriesPts(d, s, g, T);
    var lo = Infinity, hi = -Infinity;
    pts.forEach(function (p) { p.forEach(function (q) { if (isFinite(q[1])) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); } }); });
    if (!isFinite(lo)) { lo = -1; hi = 1; }
    var r = niceRange(lo, hi);
    plot(cv, {
      xlabel: 't [s]', ylabel: g.ylabel,
      note: g.signed ? DEFS[st.cur].signLabels[s.sign > 0 ? 0 : 1] : '',
      xmin: 0, xmax: niceXMax(d.tAxis || T), xstep: niceStep(Math.max(0.2, d.tAxis || T), 6), ymin: r.lo, ymax: r.hi,
      view: s.gview[g.key], hide: hide,
      series: g.series.map(function (se, j) { return { color: se.color, dash: se.dash, width: se.width, area: se.area, pts: pts[j] }; }),
      band: g.band ? { i: g.band.i, j: g.band.j, color: g.band.color } : null,
      cursors: g.series.map(function (se) { return { color: se.color, x: t, y: se.f(m) * (g.signed ? s.sign : 1) }; }),
      legend: g.legend ? g.series.map(function (se) { return { name: se.name, color: se.color }; }) : null
    });
  });
  if (d.freeGraph && s.open._free) {
    var cv2 = $('gc__free');
    if (cv2) {
      var N = 160, pts2 = [], i, xlo = Infinity, xhi = -Infinity, ylo = Infinity, yhi = -Infinity;
      for (i = 0; i <= N; i++) {
        var tt = T * i / N, mm = d.sample(V(s), tt);
        var X = quant(mm, tt, s.fx), Y = quant(mm, tt, s.fy);
        if (s.fy !== 't' && s.fy !== 'x' && s.fy !== 'vx') Y = Y * s.sign;
        if (s.fx !== 't' && s.fx !== 'x' && s.fx !== 'vx') X = X * s.sign;
        pts2.push([X, Y]);
        xlo = Math.min(xlo, X); xhi = Math.max(xhi, X); ylo = Math.min(ylo, Y); yhi = Math.max(yhi, Y);
      }
      var mc = d.sample(V(s), t);
      var cx = quant(mc, t, s.fx), cy = quant(mc, t, s.fy);
      if (s.fy !== 't' && s.fy !== 'x' && s.fy !== 'vx') cy = cy * s.sign;
      if (s.fx !== 't' && s.fx !== 'x' && s.fx !== 'vx') cx = cx * s.sign;
      var rx = niceRange(xlo, xhi), ry = niceRange(ylo, yhi);
      var lx = '', ly = '';
      FREE_AXES.forEach(function (a) { if (a.k === s.fx) lx = a.label; if (a.k === s.fy) ly = a.label; });
      plot(cv2, {
        xlabel: lx, ylabel: ly, xmin: rx.lo, xmax: rx.hi, ymin: ry.lo, ymax: ry.hi,
        view: s.gview._free, hide: hide,
        series: [{ color: COL.acc, pts: pts2 }], cursors: [{ color: COL.acc, x: cx, y: cy }]
      });
    }
  }
  /* 3択の小さいグラフ */
  if (quizOn() && s.qphase >= 1 && s.qphase <= 3 && $('gq_0')) {
    var correct = quizCorrectIndex(d);
    var sets = [], qlo = Infinity, qhi = -Infinity, qi;
    for (qi = 0; qi < 3; qi++) {
      var kind = qi === correct ? 'true' : (((qi - correct + 3) % 3) === 1 ? 'const' : 'rev');
      var qp = quizOptionPts(d, s, T, kind);
      qp.forEach(function (se) {
        se.pts.forEach(function (p) { qlo = Math.min(qlo, p[1]); qhi = Math.max(qhi, p[1]); });
      });
      sets.push(qp);
    }
    var qr = niceRange(qlo, qhi);      /* 3つとも同じ目盛りにして見くらべやすくする */
    for (qi = 0; qi < 3; qi++) plotMini($('gq_' + qi), sets[qi], T, qr.lo, qr.hi);
  }
}

/* 3択用の小さなグラフ（series＝[{color, name, pts}]。2物体なら2本描く） */
function plotMini(cv, series, T, lo, hi) {
  if (!cv) return;
  var W = 150, H = 100, ctx = prep(cv, W, H);
  var pad = { l: 16, r: 8, t: 8, b: 14 };
  var gw = W - pad.l - pad.r, gh = H - pad.t - pad.b;
  function X(x) { return pad.l + gw * x / Math.max(1e-6, T); }
  function Y(y) { return pad.t + gh * (hi - y) / Math.max(1e-6, hi - lo); }
  ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.strokeStyle = AX.col; ctx.lineWidth = 1.2;
  var yz = (lo <= 0 && hi >= 0) ? Y(0) : pad.t + gh;
  ctx.beginPath(); ctx.moveTo(pad.l, yz); ctx.lineTo(pad.l + gw, yz); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, pad.t + gh); ctx.stroke();
  ctx.restore();
  arrowHead(ctx, pad.l + gw + 7, yz, 1, 0, AX.col);
  arrowHead(ctx, pad.l, pad.t - 7, 0, -1, AX.col);
  label(ctx, 't', pad.l + gw + 2, yz + 9, { size: 9.5, color: AX.col });
  label(ctx, 'v', pad.l + 8, pad.t - 2, { size: 9.5, color: AX.col });
  series.forEach(function (se) {
    ctx.save();
    ctx.strokeStyle = se.color || COL.vel; ctx.lineWidth = 2.4;
    ctx.beginPath();
    se.pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(X(p[0]), Y(p[1])); else ctx.lineTo(X(p[0]), Y(p[1])); });
    ctx.stroke(); ctx.restore();
  });
  /* 線が2本以上あるときは、どちらがどちらか分かるように名前を小さく出す */
  if (series.length > 1) {
    var ly = pad.t + 1;
    series.forEach(function (se) {
      if (!se.name) return;
      label(ctx, se.name, pad.l + gw - 2, ly, { size: 9, color: se.color, align: 'right' });
      ly += 11;
    });
  }
}

/* 各グラフの右に出す3段の式 */
function renderFormulas(d, s) {
  graphsOf(d, s).forEach(function (g) {
    if (!g.fml || !s.open[g.key]) return;
    var box = $('gf_' + g.key);
    if (!box) return;
    var arr = g.fml(V(s), s.sign);
    /* 式の3行の下に出す解説（あれば）。2-2 の vy–t 図の「面積」の話などに使う */
    var fn = g.fnote ? (typeof g.fnote === 'function' ? g.fnote(V(s), s) : g.fnote) : '';
    var key = arr.join('|') + '||' + fn;
    var bw = box.clientWidth;
    if (box._key === key && box._bw === bw) return;
    box._key = key; box._bw = bw;
    var names = ['公式', '代入', '数値'];
    box.innerHTML = arr.map(function (x, i) {
      return '<div class="fl f' + (i + 1) + '"><span class="fk">' + names[i] + '</span><span class="fv"><span class="tex">' + x + '</span></span></div>';
    }).join('') + (fn ? (g.fnoteFold
      ? '<details class="fnbox"' + (s.fnOpen && s.fnOpen[g.key] ? ' open' : '') + '><summary>' + g.fnoteFold + '</summary><div class="fnote">' + mathHtml(fn) + '</div></details>'
      : '<div class="fnote">' + mathHtml(fn) + '</div>') : '');
    var fnb = box.querySelector('details.fnbox');
    if (fnb) fnb.addEventListener('toggle', function () { s.fnOpen = s.fnOpen || {}; s.fnOpen[g.key] = fnb.open; });
    renderMath(box);
    fitFormula(box);
    /* KaTeX のフォントが読み込まれたあとに幅が変わることがあるので、次のフレームでもう一度そろえる */
    requestAnimationFrame(function () { fitFormula(box); });
  });
}

/* 式がはみ出すときは、切らずに縮めて全部見せる（何度呼んでも同じ結果になる） */
/* ★2026-12-13：縮めるのは 0.82 倍まで。それより縮めないと入らない式は、縮めずに 2 行に折り返す★
   （前は 0.5 倍まで縮めて、それでも入らない分は切れていた。千葉さんの指摘：3-2 の a–t 図の「代入」） */
var FML_MINK = 0.82;
function fitFormula(box) {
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
      fv.style.fontSize = '';
      var sw = fv.scrollWidth;
      if (sw > avail + 1) fv.style.fontSize = Math.max(0.55, (avail - 2) / sw).toFixed(3) + 'em';
    }
  });
}

/* すべての式を組み直して幅をそろえ直す */
function refitFormulas() {
  Array.prototype.forEach.call(document.querySelectorAll('.gform'), function (b) { b._key = null; });
  renderActive();
}

function renderReadout(d, s, t) {
  var el = $('readout');
  if (!el) return;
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
  for (i = 0; i < rows.length; i++) if (tds[i]) tds[i].textContent = rows[i][1];
}

function renderEq(d, s) {
  var el = $('eqbox');
  if (!el) return;
  var src = d.eq(s);
  if (src === s._eq) return;
  s._eq = src;
  /* 「運動方程式をたてると」の見出し。運動方程式を書いている式だけに出す */
  var ttl = $('eqttl'), head = '';
  if (src.indexOf(EQM) === 0) { head = '運動方程式をたてると'; src = src.slice(EQM.length); }
  else if (src.indexOf(EQBAL) === 0) { head = '力のつり合いを考えると'; src = src.slice(EQBAL.length); }
  else if (d.eqHead) head = d.eqHead;
  if (ttl) {
    ttl.textContent = head;
    ttl.style.display = head ? '' : 'none';
  }
  el.textContent = '';
  if (window.katex) {
    try { window.katex.render(src, el, { throwOnError: false, displayMode: false }); }
    catch (e) { el.textContent = src; }
  } else el.textContent = src;
}

/* キャンバスの高さ（def の ch は関数でもよい：斜面の角度で高さを変えるため） */
function chOf(d, s) {
  return (typeof d.ch === 'function') ? Math.round(d.ch(V(s))) : d.ch;
}

/* 図の上に空ける帯の高さ（「よく変える値」のカードがのる場所） */
function cvTopPad(d, cv, ch) {
  var el = $('cvtop');
  if (!el) return 0;
  var wcss = cv.clientWidth || d.cw;
  var hpx = el.offsetHeight;
  if (!hpx) return 0;
  /* 画面が狭いときはカードが図の下に出るので、帯は空けない */
  if (window.getComputedStyle(el).position !== 'absolute') return 0;
  return Math.min(Math.round(ch * 0.45), Math.round((hpx + 16) * (d.cw / wcss)));
}

function renderActive() {
  var d = DEFS[st.cur], s = st.sims[st.cur];
  var cv = $('mainCv');
  if (!cv) return;
  var T = d.tEnd(V(s));
  if (s.t > T) s.t = T;
  var ch = chOf(d, s);
  var pad = cvTopPad(d, cv, ch);
  cv._pad = pad; cv._ch = ch;
  var ctx = prep(cv, d.cw, ch + pad);
  ctx.save();
  ctx.translate(0, pad);
  ctx.beginPath(); ctx.rect(0, 0, d.cw, ch); ctx.clip();   /* 絵が値のカードの帯にはみ出さないように */
  d.draw(ctx, s, s.t, d.cw, ch);
  drawEqualTicks(ctx);                       /* 同じ大きさの力・速度に「｜」印 */
  if (d.win) {                               /* ゲームに成功したら1回だけ音を鳴らす */
    if (s.t < T - 1e-9) s._sfx = null;
    else if (d.win(s, s.t) && s._sfx !== 'win') { s._sfx = 'win'; sfx('win'); }
  }
  if (d.game) label(ctx, '画面をダブルクリックでリセット', d.cw - 10, ch - 9,
    { align: 'right', size: 10.5, color: COL.sub });
  ctx.restore();
  var Tg = d.tGraph ? d.tGraph(V(s)) : T;
  renderGraphs(d, s, Tg, Math.min(s.t, Tg));
  renderFormulas(d, s);
  renderQuizSign();
  refreshActs();
  syncSimQuiz();
  renderReadout(d, s, s.t);
  renderEq(d, s);
  var bar = $('tBar');
  if (bar) {
    var mx = T.toFixed(2);
    if (bar.max !== mx) bar.max = mx;
    bar.value = s.t.toFixed(2);
    $('tVal').textContent = fmt(s.t, 2) + ' s';
  }
  renderMath($('notebox'));
  var ab = d.answer && $('ansbox');
  if (ab) {
    var vv = V(s), akey = vv.bx + ',' + vv.by;
    if (ab._k !== akey) { ab._k = akey; ab.innerHTML = mathHtml(d.answer(vv)); renderMath(ab); }
  }
  var tkN = $('tkNote');
  if (tkN) tkN.classList.toggle('cue', T > 0 && s.t >= T - 1e-9 && !s.pane);
  fitStageHeight();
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

/* ===== 画面の切りかえ ===== */
/* アドレスの形（2026-10 にモードを 5 つに分けて、画面の番号と同じ形にした）
     #2-1    … 2-1 のセクション（縦に並ぶモードでは、そこまでスクロール）
     #2-1!q  … 問題モードで開く
     #3      … モード 3 のいちばん上
   ★前のアドレス（#m1-9 など、中の名前そのまま）もそのまま使える★
   （配ったリンクがこわれないように。#m1-9 は 2-1 に、#m2-1 は 3-1 に開く）。 */
function hashOf() {
  var id = st.view || st.cur;
  return (NUM[id] || id) + (st.qmode ? '!q' : '');
}
function parseHash(h) {
  h = (h || '').replace(/^#/, '');
  var q = false, i = h.indexOf('!');
  if (i < 0) i = h.indexOf('?');
  if (i >= 0) { q = /^[!?]q/i.test(h.slice(i)); h = h.slice(0, i); }
  var has = Object.prototype.hasOwnProperty, id = null;
  if (has.call(BYNUM, h)) id = BYNUM[h];                      /* 新しい形 #2-1 */
  else if (has.call(DEFS, h) && DEFS[h] && DEFS[h].id === h) id = h;   /* 前の形 #m1-9 */
  else if (/^[1-9]$/.test(h) && modeDef(+h).n === +h) id = modeDef(+h).ids[0];   /* #3 */
  return { id: id, quiz: q };
}
/* スクロールしただけのときは、履歴を増やさずにアドレスだけ書きかえる */
function replaceHash() {
  var want = '#' + hashOf();
  if (location.hash === want) return;
  try { history.replaceState(null, '', want); } catch (e) { /* 書きかえられない環境では何もしない */ }
}
function syncHash() {
  var want = '#' + hashOf();
  if (location.hash !== want) {
    st._skipHash = true;
    location.hash = want;
  }
}

/* セクションの頭が、上に貼りついたタブの帯のすぐ下に来るまでスクロールする。
   図を描き直すと高さが変わるので、描いたあと（rAF 2回＋少し遅れてもう一度）そろえ直す。 */
function bandH() {
  var tb = document.getElementById('tabs');
  return (tb && getComputedStyle(tb).position === 'sticky') ? tb.offsetHeight : 0;
}
function scrollToSec(id) {
  var go = function () {
    var el = secEl(id);
    if (!el) return;
    var y = window.scrollY + el.getBoundingClientRect().top - bandH() - 8;
    window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'auto' });
  };
  go();
  if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(go); });
  setTimeout(go, 120);
}

/* 縦に並ぶモードで、いま画面の上にあるセクションのタブを青くする（アドレスもそれに合わせる） */
function spySection() {
  if (!st.shown || st.shown.length < 2) return;
  var lim = bandH() + 70, cur = st.shown[0];
  st.shown.forEach(function (id) {
    var el = secEl(id);
    if (el && el.getBoundingClientRect().top <= lim) cur = id;
  });
  if (cur === st.view) return;
  st.view = cur;
  markSecLink(cur);
  replaceHash();
}

/* 共通フッターの「スタートを光らせる」しくみは、ページのいちばん上の ▶スタート を光らせる。
   タブや目次で下のセクションへ飛んだときは、そのセクションの ▶スタート に光を移す
   （フッターは書きかえない。光の付け外しだけをする）。 */
function glowStart(id) {
  var sec = secEl(id), mine = sec && sec.querySelector('#bPlay');
  if (!mine || mine.disabled || /一時停止/.test(mine.textContent)) return;
  Array.prototype.forEach.call(document.querySelectorAll('#bPlay'), function (b) {
    b.__sgKnown = 1; b.__sgVisible = true;           /* フッターの見張り役に「新しいボタン」と思わせない */
    if (b !== mine) b.classList.remove('sg-glow');
  });
  if (!mine.__sgDone) mine.classList.add('sg-glow');
}

/* ===== コンテンツ一覧（モードとセクションの題名・リンク） =====
   題名は手で書かない。MODES と DEFS から自動で作る。
   小項目を足したくなったら、ここに「シムの id → 小項目の名前の配列」を書くだけでよい
   （いまのページには小項目はないので空）。リンクのアドレスは画面の番号（#2-1 など）。 */
var TOC_SUBS = {};

function buildToc() {
  var p = $('tocpanel'), b = $('bToc');
  if (!p || !b) return;
  var h = '<div class="tochead"><b>コンテンツ一覧</b><button type="button" class="tocx" aria-label="閉じる">×</button></div>';
  MODES.forEach(function (m) {
    h += '<div class="tocmode">' + CIRC[m.n - 1] + ' ' + m.name + '</div><ul>';
    m.ids.forEach(function (id) {
      var d = DEFS[id];
      if (!d) return;                       /* まだ作っていない番号は飛ばす */
      var t = String(d.title || d.tab).replace(/<br\s*\/?>/gi, '　').replace(/<[^>]+>/g, '');
      h += '<li><a href="#' + NUM[id] + '" data-toc="' + id + '">' + NUM[id] + '　' + mathHtml(t.replace(/^\d+-\d+[\s　]+/, '')) + '</a></li>';
      (TOC_SUBS[id] || []).forEach(function (st2, j) {
        h += '<li class="tocsub"><a href="#' + NUM[id] + '" data-toc="' + id + '" data-tocsub="' + (j + 1) + '">' + mathHtml(st2) + '</a></li>';
      });
    });
    h += '</ul>';
  });
  p.innerHTML = h;
  renderMath(p);

  function close() { p.hidden = true; b.setAttribute('aria-expanded', 'false'); }
  /* パネルは「コンテンツ一覧」ボタンのすぐ下に開く。
     CSS の top は 70px だが、それだとボタンの上にかぶさって
     「もう一度押して閉じる」ができなくなるので、開くときに高さをそろえ直す。 */
  function place() {
    var row = document.querySelector('#hero .introrow'), w = document.querySelector('#hero .hero-in');
    if (!row || !w) return;
    p.style.top = Math.max(70, Math.round(row.getBoundingClientRect().bottom - w.getBoundingClientRect().top) + 8) + 'px';
    /* 下がはみ出さないように、残りの高さで打ち止めにする（あふれた分は中でスクロール） */
    p.style.maxHeight = '';
    var vt = p.getBoundingClientRect().top;
    p.style.maxHeight = Math.max(160, Math.round(window.innerHeight - vt - 14)) + 'px';
  }
  b.addEventListener('click', function (ev) {
    ev.stopPropagation();
    p.hidden = !p.hidden;
    if (!p.hidden) place();
    b.setAttribute('aria-expanded', p.hidden ? 'false' : 'true');
  });
  window.addEventListener('resize', function () { if (!p.hidden) place(); });
  p.querySelector('.tocx').addEventListener('click', close);
  document.addEventListener('click', function (ev) {
    if (!p.hidden && !p.contains(ev.target) && ev.target !== b) close();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
  Array.prototype.forEach.call(p.querySelectorAll('[data-toc]'), function (a) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      close();
      /* パネルを閉じる → そのセクションへ（モードを開く・アドレスを書きかえる・図までスクロール） */
      gotoSim(a.getAttribute('data-toc'));
    });
  });
}

/* そのセクションへ行く：ちがうモードならモードを開き、タブとアドレスを合わせて、そこまでスクロール */
function gotoSim(id, noScroll) {
  if (!DEFS[id]) return;
  var M = modeDef(DEFS[id].mode);
  if (st.mode !== M.n || (!M.stack && (!st.shown || st.shown[0] !== id))) showMode(M.n, id);
  st.focus = id; st.view = id;
  useSim(id);
  buildTabs();
  syncHash();
  updateUrlBar();
  if (!noScroll) scrollToSec(id);
  setTimeout(function () { glowStart(id); }, 160);
}

/* ===== アニメーション ===== */
/* 動いているもの（再生中・まばたき中）があるときだけ毎フレーム回す。
   何も動いていないのに requestAnimationFrame を回しつづけると、それだけで CPU を 30% ほど使っていた（2026-12-13）。
   動き出すところ（▶ スタート・ドラッグで放す・セクションを組み立てた直後のまばたき）で wakeTick() を呼ぶ。 */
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
  var now = (window.performance && performance.now) ? performance.now() : Date.now();
  var keep = st.focus, moved = false;
  /* 並んでいるセクションのうち、動いているもの（とまばたき中のもの）だけを進めて描く */
  (st.shown || []).forEach(function (id) {
    var s = st.sims[id], d = DEFS[id];
    if (!s || !d) return;
    /* 止まっていても、組み立てた直後だけは「ここを操作してね」をまばたきさせる */
    var blink = !s.playing && d.hintFlash && s._hintT0 && now - s._hintT0 < 2700 &&
      (!s._hintLast || ts - s._hintLast > 55);
    if (!s.playing && !blink) return;
    useSim(id); moved = true;
    if (blink) s._hintLast = ts;
    if (s.playing) {
      var T = d.tEnd(V(s));
      s.t = Math.min(T, s.t + dt * (s.slow ? 0.25 : 1));
      if (s.t >= T - 1e-9) {
        s.playing = false;
        if (quizOn() && s.qphase === 0) { s.qphase = 1; sfx('pico'); syncQuiz(); }
        setPlayLabel();
      }
    }
    renderActive();
  });
  if (moved && keep) useSim(keep);
  var busy = (st.shown || []).some(function (id) {
    var s = st.sims[id], d = DEFS[id];
    return s && d && (s.playing || (d.hintFlash && s._hintT0 && now - s._hintT0 < 2800));
  });
  if (busy) requestAnimationFrame(tick);
  else { tickOn = false; lastTs = null; }
}

