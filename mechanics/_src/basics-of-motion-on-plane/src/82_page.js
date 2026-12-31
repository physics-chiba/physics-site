/* ===== 82_page.js：ヒーロー・タブ列・章の扉（デザイン統一キットの骨組み。simple-harmonic-motion.html の 80_page.js が見本） =====
   ・ヒーロー（黒の地 × 青）：パンくず・問題モードのスイッチ・大見出し・副題・リード・コンテンツ一覧・ステージ（アニメ）・要点カード 3 枚
   ・タブ列：ホーム・ページ一覧・章のタブ（＋読み進みの線）だけ。説明の文や大きなスイッチは帯の外に置く
   ・章の扉：丸の中の章番号・「Chapter 0N — 英語の副題」・大見出し・リード（MODES の tip）＋ 節へのピル */
var CIRC = '①②③④⑤⑥⑦⑧⑨';
var ATOM_SVG = '<svg class="atom" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#3ea0e0" stroke-width="2"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#7b5bd6" stroke-width="2" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#e07b18" stroke-width="2" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="3.6" fill="#5aa7ff"/></svg>';
var HOME_URL = 'https://physics-chiba.github.io/physics-site/';

function buildHero() {
  var hero = document.getElementById('hero');
  if (!hero) return;
  hero.innerHTML =
    '<div class="hero-in">' +
      '<div class="hero-top">' +
        '<nav class="crumbs" aria-label="現在地"><a class="crumb-home" href="' + HOME_URL + '" title="楽楽（らくらく）高校物理のトップページへ">' + ATOM_SVG + '<span>楽楽（らくらく）高校物理</span></a>' +
          '<span class="cs" aria-hidden="true">/</span><a class="crumb" href="' + HOME_URL + '#sec-mechanics">力学</a>' +
          '<span class="cs" aria-hidden="true">/</span><span class="crumb now" aria-current="page">一次元運動と平面運動</span>' +
          '<span class="kdot"></span><span class="en">Motion in One and Two Dimensions</span></nav>' +
        '<div class="topbtns" role="group" aria-label="ページ全体の表示">' +
          '<button id="qswitch" type="button" aria-pressed="false" title="入れると、どのシミュレーションも「運動を見る → v–t 図の形を3択で当てる → グラフが出る」の順になる">' +
          '<span class="sw" aria-hidden="true"><i></i></span>問題モード<span class="swv">OFF</span></button></div>' +
      '</div>' +
      '<h1 class="hero-title"><span class="t1"><span class="nb" data-sh="一次元運動と">一次元運動と</span><span class="nb" data-sh="平面運動">平面運動</span></span>' +
        '<span class="t2">〜グラフで見る等加速度運動〜</span></h1>' +
      '<div class="introrow">' +
        '<p class="lead2">物理の基本中の基本「等加速度直線運動・運動方程式・平面内の運動」を、自分で数値を変えながら動かして確かめるページ。運動の様子とグラフを見くらべて、グラフがなぜその形になるのかを考えよう。</p>' +
        '<button id="bToc" class="tocbtn" type="button" aria-haspopup="true" aria-expanded="false"><span class="ti" aria-hidden="true"></span>コンテンツ一覧</button>' +
      '</div>' +
      '<div id="tocpanel" class="tocpanel" hidden></div>' +
      '<figure class="stage" aria-label="左：斜面をすべり上がってもどってくる物体。右：斜めに投げた物体。運動を見せたあと、力を表示してもう一度動かす">' +
        '<canvas id="heroCv"></canvas>' +
        '<figcaption class="stagecap"><span class="live" aria-hidden="true"></span><span class="sct">左は斜面をすべり上がってもどってくる物体、右は斜めに投げた物体。どちらも物体にはたらく力が一定なので、加速度ベクトル $\\vec{a}$ も一定（等加速度運動）になる。</span>' +
        '<span class="stagectl" role="group" aria-label="アニメの操作"><button type="button" class="slow" aria-pressed="false" title="ゆっくり再生">🐢 スロー</button><button type="button" class="pp" aria-label="一時停止"><i></i></button></span></figcaption>' +
      '</figure>' +
      '<ol class="ideas">' +
        '<li><a href="#1"><span class="in" aria-label="1"><b>1</b></span><span class="ie">$v=v_0+at$</span><span class="ij">$v$–$t$ 図の傾きが加速度、面積が変位</span><span class="ia" aria-hidden="true">→</span></a></li>' +
        '<li><a href="#1-5"><span class="in" aria-label="2"><b>2</b></span><span class="ie">$ma=F$</span><span class="ij">加速度を生むのは力</span><span class="ia" aria-hidden="true">→</span></a></li>' +
        '<li><a href="#3"><span class="in" aria-label="3"><b>3</b></span><span class="ie">投射された運動では $a_x=0$、$a_y=-g$</span><span class="ij">平面の運動はこのように $x$ と $y$ に分けて考える</span><span class="ia" aria-hidden="true">→</span></a></li>' +
      '</ol>' +
    '</div>';
  Array.prototype.forEach.call(hero.querySelectorAll('.ideas .ie, .ideas .ij, .stagecap .sct'), function (e) { e.innerHTML = mathHtml(e.innerHTML); });
  renderMath(hero);
  var q = document.getElementById('qswitch');
  if (q) q.addEventListener('click', function () { setQmode(!st.qmode); });
}

/* タブ列（1 度だけ作る） */
function buildNav() {
  var nav = document.getElementById('tabs');
  if (!nav || nav._built) return;
  nav._built = true;
  nav.innerHTML = '<div class="tabs-in"><div class="navsite"><a class="navhome" href="' + HOME_URL + '" aria-label="ホーム（楽楽高校物理のトップページ）" title="ホーム（楽楽高校物理のトップページ）"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.8 12 4l8.5 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></a>' +
    '<button class="navpages" id="bPages" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="siteDrawer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor"/></svg><span>ページ一覧</span></button></div>' +
    MODES.map(function (M) { return '<button class="tab" type="button" data-mode="' + M.n + '"><span class="tn">' + CIRC[M.n - 1] + '</span><span class="tl">' + M.name + '</span></button>'; }).join('') +
    '</div><span class="tprog" aria-hidden="true"></span>';
  Array.prototype.forEach.call(nav.querySelectorAll('.tab'), function (b) {
    b.addEventListener('click', function () { gotoMode(+b.getAttribute('data-mode')); });
  });
}

/* 章の扉と節へのピル */
function modeHeadHtml(M) {
  var ids = M.ids.filter(function (id) { return !!DEFS[id]; });
  var h = '<header class="modehead"><div class="mh-num" aria-hidden="true"><span>' + M.n + '</span></div><div class="mh-body">' +
    '<p class="mh-en">Chapter ' + (M.n < 10 ? '0' : '') + M.n + ' — ' + M.en + '</p>' +
    '<h2><span class="mh-c">' + CIRC[M.n - 1] + '</span>' + M.name + (M.kiso ? '<span class="mh-tag">物理基礎</span>' : '') + '</h2>' +
    '<p class="mh-lead">' + M.tip + '</p></div></header>';
  if (ids.length > 1) {
    h += '<nav class="seclinks' + (M.stack ? '' : ' swsel') + '" aria-label="' + M.name + 'の節">' + ids.map(function (id) {
      var t = String(DEFS[id].tab || DEFS[id].title).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/^\d+-\d+[\s　]+/, '');
      return '<a href="#' + NUM[id] + '" data-toc="' + id + '"' + (DEFS[id].game ? ' class="game"' : '') + '><b>' + NUM[id] + '</b>' + mathHtml(t) + '</a>';
    }).join('') + '</nav>';
  }
  return h;
}
