# -*- coding: utf-8 -*-
"""第32回：80_ui.js・90_boot.js をデザイン移植に合わせて直す（basics-of-motion-on-plane の 80_ui.js の直しをこのページに当てはめる）"""
import re
P = 'src/80_ui.js'
s = open(P, encoding='utf-8').read()
def rep(o, n, cnt=1):
    global s
    c = s.count(o); assert c == cnt, (c, o[:90]); s = s.replace(o, n)
def cut(a_mark, b_mark, new):
    """a_mark から b_mark の直前までを new に置きかえる（どちらも 1 回だけ出てくること）"""
    global s
    assert s.count(a_mark) == 1 and s.count(b_mark) == 1, (a_mark[:60], b_mark[:60])
    a = s.index(a_mark); b = s.index(b_mark); assert a < b
    s = s[:a] + new + s[b:]

# (a) スクロールの追従：タブ列は #tabs。シミュレーションのタブのかわりに節へのピルを光らせる
rep("  var tb = document.getElementById('tabbar'), line = (tb ? tb.getBoundingClientRect().bottom : 0) + 90;",
    "  var line = navBottom() + 90;")
cut("function markSimTab() {", "\nfunction graphsOf(d, s) {",
    "function markSimTab() { markSecLink(st.view); }\n")

# (b) タブ列・章の扉・節へのピル
cut("/* ===== タブ ===== */\nfunction buildTabs() {", "\nfunction updateUrlBar() {",
r"""/* ===== タブ列・章の扉・節へのピル（★第32回★ デザイン統一キットの形。basics-of-motion-on-plane と同じ） =====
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
""")
cut("function placeModeTip() {", "\n/* ===== パネルの組み立て =====",
    "/* 章のひとこと（#modetip）は章の扉のリードに移したので、もう何もしない（呼んでいる所のために残す） */\nfunction placeModeTip() { }\n")

# (c) グラフの大きさ：上に残るタブ列のぶん
rep("  var tb = $('tabbar'), tbH = tb ? tb.offsetHeight : 0;\n  var first = secs[0]",
    "  var tbH = navBottom();\n  var first = secs[0]")

# (d) ▶ スタートを押したら、スタートの帯をタブ列のすぐ下へ
cut("/* 「スタート」を押したら、図と、開いているグラフがぜんぶ見える位置まで少しだけスクロールする */\nfunction scrollToStage() {",
    "\n/* いまの状態がすでに条件を満たしているボタンを、少し濃く見せる。",
r"""/* ★「スタート」を押したら、▶ スタートの帯（再生ボタンの行）が、上に固定したタブ列のすぐ下に来るまでスクロールする★
   （第32回・千葉さん。前は「図と開いているグラフがぜんぶ見える位置」まで smooth で送っていた）
   一気に動かす（smooth は使わない：スキル physics-sim-page §3.5）。 */
function scrollToStage() {
  var b = $('bPlay'), row = b && (b.closest('.ctrl') || b);
  if (!row) return;
  var dy = row.getBoundingClientRect().top - (navBottom() + 8);
  if (Math.abs(dy) < 2) return;
  window.scrollTo({ top: Math.max(0, Math.round(window.scrollY + dy)), behavior: 'auto' });
}
""")

# (e) ホイールでの拡大縮小をなくす（スキル §3.5）。説明の文からもその部分だけ消す
cut("  cv.addEventListener('wheel', function (e) {\n    if (!cv._map) return;", "  cv.addEventListener('dblclick', function () {",
    "  /* ホイールでの拡大縮小はつけない（授業中にページをスクロールしただけで図が変わるため：スキル §3.5・第32回） */\n")
rep("（ドラッグ＝移動／目盛りの上でドラッグ＝その軸だけ拡大縮小／ホイール＝拡大縮小／ダブルクリック＝自動）",
    "（ドラッグ＝移動／目盛りの上でドラッグ＝その軸だけ拡大縮小／ダブルクリック＝自動）")

# (f) 最後まで行って止まったら「▶ 最初から」
rep("  if (s.playing) { setText(b, '❚❚ 一時停止'); setCls(b, ''); return; }\n  setText(b, '▶ スタート');",
    "  if (s.playing) { setText(b, '❚❚ 一時停止'); setCls(b, ''); return; }\n"
    "  /* ★第32回★ 最後まで行って止まったら「▶ 最初から」（スキル §3.5） */\n"
    "  var Tend = DEFS[st.cur].tEnd(V(s));\n"
    "  setText(b, (Tend > 0 && s.t >= Tend - 1e-9) ? '▶ 最初から' : '▶ スタート');")

# (g) 3 段の式：縮めるのは 0.82 倍まで。それより縮めないと入らない式は 2 行に折り返す
cut("function fitFormula(box) {", "\nfunction refitFormulas() {",
r"""/* ★第32回★ 縮めるのは 0.82 倍まで。それより縮めないと入らない式は、縮めずに 2 行に折り返す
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
""")

# (h) 図の所まで運ぶ：タブ列の下はしで止める
rep("    var tb = $('tabbar'), hh = tb ? tb.getBoundingClientRect().height : 0;\n    var y = el.getBoundingClientRect().top +",
    "    var hh = navBottom();\n    var y = el.getBoundingClientRect().top +")

# (j) 目次の章の名前：①＋名前
rep("    h += '<div class=\"tocmode\">' + mathHtml(M.label) + '</div><ul>';",
    "    h += '<div class=\"tocmode\">' + CIRC[M.n - 1] + ' ' + mathHtml(M.name) + '</div><ul>';")

# (i) 何も動いていないときは requestAnimationFrame を止める
rep("  if (s.playing) requestAnimationFrame(scrollToStage);\n",
    "  if (s.playing) { wakeTick(); requestAnimationFrame(scrollToStage); }\n")
rep("/* ===== アニメーション ===== */\nvar lastTs = null;\nfunction tick(ts) {",
r"""/* ===== アニメーション =====
   ★第32回★ 動いているもの（再生中）があるときだけ毎フレーム回す。
   何も動いていないのに requestAnimationFrame を回しつづけると、それだけで CPU を使う（basics で 30% ほど）。
   動き出すところ（▶ スタート）で wakeTick() を呼ぶ。 */
var lastTs = null, tickOn = false;
function wakeTick() {
  if (tickOn) return;
  tickOn = true; lastTs = null;
  requestAnimationFrame(tick);
}
function tick(ts) {""")
rep("  if (any && st.focus) useSim(st.focus);\n  requestAnimationFrame(tick);\n}",
    "  if (any && st.focus) useSim(st.focus);\n  if (any) requestAnimationFrame(tick);\n  else { tickOn = false; lastTs = null; }\n}")

# (l) 章だけのアドレス（#1・#2・#3）は、その章の最初のシミュレーション（要点カード・フッターから来るとき用）
rep("  var m = /^(\\d+)-(\\d+)$/.exec(h);\n  if (m) {",
    "  var m1 = /^(\\d)$/.exec(h);\n  if (m1) { for (var k = 0; k < MODES.length; k++) if (MODES[k].n === +m1[1]) return { id: MODES[k].ids[0], mode: true }; }\n  var m = /^(\\d+)-(\\d+)$/.exec(h);\n  if (m) {")
open(P, 'w', encoding='utf-8').write(s)

B = 'src/90_boot.js'
s = open(B, encoding='utf-8').read()
rep("  initState();\n  drawLegend();", "  initState();\n  buildHero();                           /* ★第32回★ ヒーロー（82_page.js）。コンテンツ一覧のボタン（#bToc）はこの中 */\n  drawLegend();")
rep("  if (hadHash && st.shown[0] !== hp.id) scrollSimIntoView();",
    "  if (hadHash && hp.mode) setTimeout(function () { window.scrollTo({ top: contentTop(), behavior: 'auto' }); }, 0);\n  else if (hadHash) scrollSimIntoView();")
rep("  requestAnimationFrame(tick);\n\n  /* ===== 自動テスト用のフック ===== */", "  wakeTick();\n\n  /* ===== 自動テスト用のフック ===== */")
open(B, 'w', encoding='utf-8').write(s)
print('ok')
