/* ===== 88_slider.js =====
 * スライダー（input[type=range]）を、全ページ同じ形に組みかえる（2026-12-30 千葉さん。見た目は 19_slider.css）。
 *   1 段目：名前と記号 …… 値（右はし） ／ 2 段目：（−） スライダー （＋） ／ 3 段目：目盛り（最後の数字の右に単位）
 * もとの名前・値・スライダー・−／＋ を作り直さずに移動するだけなので、ページの動きはもとのまま。
 * あとから作られたスライダーも自動で組みかえる。全ページ同じ内容で、ページごとの決まりは window.SGS_CFG（88_slider_cfg.js）に書く。
 * ★時間バー（名前が「時間」「時間 t」のもの）だけは組みかえず、もとの 1 行の形のまま残す（2026-12-31 千葉さん「もとの感じがとてもいい」）。
 * 動かせない量（.vrow.meter。ほかの量から決まる周期など）も、もとの形のまま。
 * ★目盛りの数字は、両はしと最初の値だけ（多いと、見る人の気がそれる）。位置は必ず値に比例させる（等間隔に並べると嘘になる）。（2026-12-31 千葉さん）
 *   SGS_CFG = { rules: [ { m:/名前の正規表現/ または 'CSS セレクタ', u:'単位', t:[[値, '文字'], …], f:値から表示の数を出す関数, v:値の文字を作る関数, inc:−＋の幅, skip:true, keep:/いつも残す目盛りの文字/, pos:つまみの位置を決める値の関数 } ] } */
(function () {
  'use strict';
  var HOST = '.sgs-host,.tbox,.tspan,.vrow,.trow,.sl,.slider,.tscale,.scrub,.tb,.optsl';
  var NAME = '.sgs-name,.vl,.vlab,.lbl,.slbl,label', VAL = '.sgs-val,.vv,.vval,.tval,.val,.sval,output', BTN = 'button.nudge,button.stp,button.stepb,button.sgs-nd';
  var TW = 18;      /* つまみの幅（px） */
  var TIME = /^時間(\s*t)?\s*(（.*)?$/;      /* 時間バーの名前 */
  var DEF = {};      /* 最初の値（同じ節に戻って作り直されたスライダーでも、はじめに見た値を使う） */
  var CFG, log = [], uid = 0;
  function mk(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function txt(e) {      /* 見えている文字だけ（KaTeX の読み上げ用の部分は除く） */
    if (!e) return ''; var c = e.cloneNode(true), a = c.querySelectorAll('.katex-mathml,.tryme'), i; for (i = 0; i < a.length; i++) a[i].remove();
    [].forEach.call(c.querySelectorAll('sup'), function (s) { s.textContent = s.textContent.replace(/[-−\d]/g, function (m) { return '⁻⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-−0123456789'.indexOf(m)]; }); });      /* 指数は上つきの字にする */
    var p = e.querySelectorAll('input'), q = c.querySelectorAll('input'); for (i = 0; i < p.length; i++) q[i].replaceWith(p[i].value + ' ');      /* 数を打ちこむ欄 */
    return c.textContent.replace(/[\u200b\s]+/g, ' ').trim();
  }
  function num(s) { var m = String(s).replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : NaN; }
  function dec(x) { var s = String(x), i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; }
  function fx(x, d) { return x.toFixed(d).replace('-', '−'); }
  function nice(raw) { var p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10 + 1e-9)), m = raw / p; return (m <= 1.0001 ? 1 : m <= 2.0001 ? 2 : m <= 5.0001 ? 5 : 10) * p; }
  /* v0〜v1 に、7 つ以内でいちばん細かい、切りのよい目盛り。小数のけたはそろえる（0 は「0」） */
  function niceTicks(v0, v1, st, deg) {
    if (deg && v1 - v0 >= 60) { var D = [10, 15, 30, 45, 60, 90, 180], q = 0; while (q < 6 && (v1 - v0) / D[q] > 6.01) q++; var g = [], x = Math.ceil(v0 / D[q]) * D[q]; for (; x <= v1 + 1e-6; x += D[q]) g.push([x, fx(x, 0)]); return { h: D[q], t: g }; }      /* 角度は 30°・45°・90° などのきざみ */
    var h = nice((v1 - v0) / 12), e = (v1 - v0) * 1e-6, o = [], cnt = function (h) { return Math.floor((v1 + e) / h) - Math.ceil((v0 - e) / h) + 1; };
    while (cnt(h) > 7 || h < st * 0.999) h = nice(h * 1.5);
    if (st && cnt(st) <= 7) h = st;
    var d = dec(+h.toPrecision(6)); for (var i = Math.ceil((v0 - e) / h); i * h <= v1 + e; i++) o.push([i * h, i ? fx(+(i * h).toFixed(8), d) : '0']);
    if (o.length && o[0][0] - v0 > 0.6 * h) o.unshift([v0, fx(v0, Math.min(d + 1, dec(+v0.toPrecision(6))))]);      /* はしが空くときは、はしの値も出す */
    if (o.length && v1 - o[o.length - 1][0] > 0.6 * h) o.push([v1, fx(v1, Math.min(d + 1, dec(+v1.toPrecision(6))))]);
    return { h: h, t: o };
  }
  function need(x) { return Math.min(3, dec(+x.toPrecision(5))); }
  function first(S) {      /* 最初の値（スライダーの中身の数） */
    if (S.d0 == null) {
      var r = S.r, tb = [].map.call(document.querySelectorAll('[aria-selected="true"],[aria-current],.tab.on,.tab.active'), txt).join('/'), k = [location.hash, tb, S.nm, r.id, r.min, r.max].join('|');
      var L = DEF[k] || (DEF[k] = []), e = L.filter(function (q) { return !q.r.isConnected; })[0];      /* 前にあったスライダーが作り直されたもの */
      if (e) e.r = r; else L.push(e = { r: r, x: parseFloat(DV.get.call(r)) }); S.d0 = e.x;
    }
    return S.d0;
  }
  function at(S, q, x) {      /* 値 x の位置（0〜1） */
    var a = parseFloat(S.r.min || 0), b = parseFloat(S.r.max || 100), g = q.pos || function (y) { return y; };
    return (g(x, S.r) - g(a, S.r)) / (g(b, S.r) - g(a, S.r));
  }
  /* 両はしと最初の値だけの目盛り。小数のけたは、最初の値の表示にそろえる（0 は「0」） */
  function ends(S, q, a, b) {
    var f = q.f || function (x) { return x; }, x0 = first(S), xs = x0 > a && x0 < b ? [a, x0, b] : [a, b], v = xs.map(function (x) { return +f(x, S.r).toPrecision(8); });
    var m = txt(S.v).match(/\d+(?:\.(\d+))?/), nd = Math.max.apply(null, v.map(need)), d = m ? Math.min(nd, (m[1] || '').length) : nd;
    return xs.map(function (x, i) { var e = i === 0 || i === xs.length - 1; return [at(S, q, x), v[i] ? fx(v[i], e ? Math.max(d, need(v[i])) : d) : '0']; });
  }
  /* 文字の目盛り（√n・分数・物の名前など）から、両はし・最初の値・keep だけを選ぶ。L＝[[位置, 文字], …] */
  function pick3(S, q, L) {
    var p = at(S, q, first(S)), n = L.length - 1, j = -1;
    L.forEach(function (e, i) { if (Math.abs(e[0] - p) < 0.012 && (j < 0 || Math.abs(e[0] - p) < Math.abs(L[j][0] - p))) j = i; });
    return L.filter(function (e, i) { return i === 0 || i === n || i === j || q.keep && q.keep.test(e[1]); });
  }
  function rule(r, S) {
    var a = CFG.rules || [], n = S ? S.nm : '';
    for (var i = 0; i < a.length; i++) { var q = a[i]; if (typeof q.m === 'string' ? r.matches(q.m) : typeof q.m === 'function' ? q.m(r, n) : q.m.test(n)) return q; }
    return null;
  }
  function tex(s) { return String(s).replace(/\$([^$]+)\$/g, function (_, m) { return window.katex ? katex.renderToString(m, { throwOnError: false }) : m; }); }
  function put(S, list, unit) {      /* list＝[0〜1 の位置, 文字] */
    var k = JSON.stringify([list, unit]); if (S.key === k) return; S.key = k;
    var t = S.t || (S.t = S.w.appendChild(mk('div', 'sgs-t'))); t.setAttribute('aria-hidden', 'true'); t.textContent = '';
    list.forEach(function (q, i) {
      var s = mk('span', '', tex(q[1])), tw = S.r.closest('.meter') ? 9 : TW; s.style.left = 'calc(' + tw / 2 + 'px + (100% - ' + tw + 'px) * ' + q[0].toFixed(4) + ')';
      if (Math.abs(q[0] - at(S, S.r9 || rule(S.r, S) || {}, first(S))) < 0.012) s.className = 'd0';
      if (unit && i === list.length - 1) s.appendChild(mk('i', 'tku', tex(unit)));
      t.appendChild(s);
    });
    thin(S.w); if (RO) { RO.unobserve(S.w); RO.observe(S.w); }
  }
  /* せまくて数字が重なるときは、両はし → 最初の値 → そのほか の順に出し、重なる数字は消す（短いたて線は残す） */
  var RO = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { thin(e.target); }); }) : null;
  function thin(w) {
    var t = w.querySelector('.sgs-t'); if (!t || !w.clientWidth) return;
    var a = [].filter.call(t.children, function (s) { return s.textContent.trim(); }), n = a.length, on = {}, B = a.map(function (s) { var r = s.getBoundingClientRect(); return [r.left, r.right]; });
    var o = a.map(function (s, i) { return [i === n - 1 ? 0 : i === 0 ? 1 : s.className.indexOf('d0') >= 0 ? 2 : 3, i]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; });
    o.forEach(function (q) { var b = B[q[1]], ok = true, k; for (k in on) if (b[0] < B[k][1] + 4 && b[1] > B[k][0] - 4) ok = false; if (ok) on[q[1]] = 1; });
    a.forEach(function (s, i) { s.classList.toggle('hid', !on[i]); });
    var u = t.querySelector('.tku'), nx = w.nextElementSibling;      /* 単位が長くて右の ＋ からはみ出すときは、その分だけスライダーを短くする */
    if (u && nx) { var c = u.getBoundingClientRect().right - w.getBoundingClientRect().right - (nx.getBoundingClientRect().right - w.getBoundingClientRect().right); w.parentElement.style.setProperty('padding-right', Math.max(0, Math.ceil(c)) + 'px', 'important'); }
  }
  function ticks(S) {
    if (S.own) {      /* ページがもともと目盛りを書いているもの：その文字と位置を使う（もとの目盛りは 19_slider.css で隠す） */
      var qo = S.r9 || rule(S.r, S) || {}, uo = qo.u, sp = [].slice.call(S.own.children), oi = S.r.step === '1' && +S.r.max - +S.r.min === sp.length - 1; if (!sp.length) return;
      var Lo = sp.map(function (e, i) {
        var c = e.cloneNode(true), k = c.querySelector('.tku'), l = e.style.left, m = /^calc\(([\d.]+)%/.exec(l); if (k) { if (uo == null) uo = k.innerHTML; k.remove(); }
        return [oi ? at(S, qo, +S.r.min + i) : m ? +m[1] / 100 : i / (sp.length - 1), c.innerHTML];
      });
      if (uo == null && /^[-−＋+]?\s*[\d.]+$/.test(txt(sp[sp.length - 1]))) { uo = txt(S.v).replace(/^[^\d−-]*[-−]?\d+(?:\.\d+)?\s*/, '').replace(/[（(].*$/, '').trim(); if (uo.length > 10) uo = ''; }
      if (qo.t) Lo = qo.t.map(function (e) { return [at(S, qo, e[0]), e[1]]; });
      put(S, pick3(S, qo, Lo), uo); return;
    }
    var r = S.r, a = parseFloat(r.min || 0), b = parseFloat(r.max || 100), st = r.step === 'any' ? 0 : parseFloat(r.step || 1), q = rule(r, S) || {};
    if (!(b > a)) return;
    if (q.t) { var L = typeof q.t === 'function' ? q.t(r) : q.t; if (L) { put(S, pick3(S, q, L.map(function (e) { return [at(S, q, e[0]), e[1]]; })), q.u); return; } }
    var f = q.f, v0 = f ? f(a, r) : a, v1 = f ? f(b, r) : b, u = typeof q.u === 'function' ? q.u(r, S.nm) : q.u, N;
    if (u == null) {
      var s = txt(S.v), n = num(s), x = parseFloat(r.value);
      if (!s) { S.h = niceTicks(v0, v1, f ? 0 : st).h; return; }      /* 値がまだ書かれていない：書かれたときに作る */
      if (!f && (!(n === n) || Math.abs(n - x) > Math.max(st, 0.51 * Math.pow(10, -dec(String(n)))) + 1e-9)) {
        if (s) log.push([S.nm, s, r.min, r.max, r.step, r.value]);
        if (!S.t) S.h = niceTicks(a, b, 0).h;
        if (s) return;
      }
      u = s.replace(/^[^\d−-]*[-−]?\d+(?:\.\d+)?\s*/, '').replace(/[（(].*$/, '').trim(); if (u.length > 10) u = '';
      if (S.u) u = u || S.u; S.u = u;
    }
    N = niceTicks(v0, v1, f ? 0 : st, /^°/.test(u)); S.h = N.h;
    put(S, ends(S, q, a, b), u);
  }
  function step(S, sg) {      /* ページに −／＋ がないスライダー：目盛りのきざみの 1/10（スライダーのきざみより細かくはしない） */
    var r = S.r, a = parseFloat(r.min || 0), b = parseFloat(r.max || 100), st = r.step === 'any' ? 0 : parseFloat(r.step || 1), q = rule(r, S) || {}, x = parseFloat(r.value);
    var g = q.f ? (q.f(b, r) - q.f(a, r)) / (b - a) : 1, h = q.inc || Math.max((S.h || nice((b - a) * g / 5.2)) / g / 10, st); if (r.disabled) return;
    if (!q.inc && !q.f && !q.t) { var m = num(txt(S.v)), p = Math.pow(10, -dec(String((txt(S.v).match(/\d+(?:\.\d+)?/) || [''])[0]))); if (Math.abs(m - x) <= 0.51 * p && p <= (b - a) / 4) h = Math.max(h, p); }      /* 1 回押したら、値の表示が必ず変わるように */
    var y = Math.round(x / h + sg) * h; if (sg > 0 ? y <= x : y >= x) y = x + sg * h; if (Math.abs(y - x) > 1.5 * h) y = x + sg * h;
    r.value = String(Math.min(b, Math.max(a, +y.toFixed(8))));
    r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true }));
  }
  var DV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  function paint(S) {
    var r = S.r, a = parseFloat(r.min || 0), b = parseFloat(r.max || 100), x = parseFloat(DV.get.call(r));
    if (S.P) { DV.set.call(S.P, String(S.pos(x, r))); S.P.style.setProperty('--p', 'calc(' + TW / 2 + 'px + (100% - ' + TW + 'px) * ' + at(S, { pos: S.pos }, x).toFixed(4) + ')'); S.P.disabled = r.disabled; S.P.setAttribute('aria-valuetext', txt(S.v)); }
    if (S.fill) r.style.setProperty('--p', 'calc(' + TW / 2 + 'px + (100% - ' + TW + 'px) * ' + (b > a ? (x - a) / (b - a) : 0).toFixed(4) + ')');
    if (S.vf) { var s = S.vf(x, r); if (S.vs !== s) { S.vs = s; S.v.innerHTML = s; } }
  }
  function up(r) {
    if (r._sgs || !r.isConnected || r.closest('.sgs-off')) return;
    var h = r.closest(HOST); if (!h) { var c = CFG.host && CFG.host(r); if (!c) { r._sgs = { skip: 1 }; log.push(['host なし', r.id, r.parentElement.className]); return; } h = c; }
    var pick = function (sel) { var a = h.querySelectorAll(sel); for (var i = 0; i < a.length; i++) if (!a[i].contains(r) && !a[i].closest('.sgs')) return a[i]; return null; };
    var S = { r: r, n: pick(NAME), v: pick(VAL) }, b = h.querySelectorAll(BTN), bs = [].filter.call(b, function (e) { return !e.closest('.sgs'); });
    if (!S.n && h.tagName === 'LABEL') S.n = [].filter.call(h.children, function (e) { return e !== r && e !== S.v && e.tagName === 'SPAN'; })[0];
    S.nm = txt(S.n); var q = rule(r, S) || {}; if (q.skip || r.closest('.vrow.meter') || TIME.test(S.nm) || r.getAttribute('aria-label') === '時間') { r._sgs = { skip: 1 }; return; }
    r._sgs = S;
    var lb = r.closest('label'); if (lb && !lb.htmlFor) { if (!r.id) r.id = 'sgs-r' + (++uid); lb.htmlFor = r.id; }      /* 名前を押しても − のボタンが動かないように、label の相手をスライダーに決める */
    var g = mk('div', 'sgs'), old = r.closest('.vbar'), hd = h.querySelector('.vhead'); if (old && !h.contains(old)) old = null;
    var first = hd && h.contains(hd) ? hd : S.n && h.contains(S.n) ? S.n : r; while (first.parentElement !== h) first = first.parentElement;
    h.insertBefore(g, first);
    var H = hd || mk('div'), B = old || mk('div'), W = r.parentElement.classList.contains('rw') ? r.parentElement : mk('span');
    H.classList.add('sgs-h'); B.classList.add('sgs-b'); W.classList.add('sgs-w'); g.appendChild(H); g.appendChild(B);
    if (!hd) { if (S.n) H.appendChild(S.n); }
    if (!S.v) { S.v = mk('span', 'sgs-val'); H.appendChild(S.v); } else if (!H.contains(S.v)) H.appendChild(S.v);
    if (q.v) S.vf = q.v;
    if (S.n) S.n.classList.add('sgs-n'); S.v.classList.add('sgs-v');
    if (W !== r.parentElement) { if (old && r.parentElement === old) old.insertBefore(W, r); W.appendChild(r); }
    if (bs.length < 2) {
      bs = [-1, 1].map(function (sg) {
        var e = mk('button', 'sgs-nd sgs-new', sg < 0 ? '−' : '＋'); e.type = 'button'; e.setAttribute('aria-label', (S.nm || r.getAttribute('aria-label') || 'スライダー') + (sg < 0 ? ' を小さくする' : ' を大きくする'));
        e.addEventListener('click', function (ev) { ev.preventDefault(); step(S, sg); }); return e;
      }); S.mine = bs;
    }
    bs[0].classList.add('sgs-nd'); bs[1].classList.add('sgs-nd');
    B.insertBefore(bs[0], B.firstChild); if (W.parentElement !== B) B.insertBefore(W, bs[0].nextSibling); B.insertBefore(bs[1], W.nextSibling);
    S.w = W; S.g = g;
    var ot = g.querySelector('.stoptk:not(.stopnote)') || h.querySelector('.stoptk:not(.stopnote)');
    if (ot) { S.own = ot; ot.classList.add('sgs-own'); }
    if (getComputedStyle(r).webkitAppearance !== 'none' && getComputedStyle(r).appearance !== 'none' || CFG.fill) { S.fill = 1; r.classList.add('sgs-fill'); }
    if (ot && !q.pos && r.step === '1') {      /* 目盛りの数字の間隔がそろっていないとき（2・4・8 など）は、数字に比例した位置にする */
      var vs = [].map.call(ot.children, function (e) { var t = txt(e); return /^[-−＋+]?[\d.]+/.test(t) ? num(t) : NaN; }), n9 = vs.length - 1, ok = n9 > 1 && +r.max - +r.min === n9;
      if (ok && vs.every(function (v) { return v === v; }) && vs.some(function (v, i) { return Math.abs((v - vs[0]) / (vs[n9] - vs[0]) - i / n9) > 0.01; })) { S.r9 = q = Object.assign({}, q, { pos: function (i) { return vs[i - +r.min]; } }); }
    }
    if (q.pos) proxy(S, q, bs);
    if (S.fill || S.vf || q.live || S.P) {
      Object.defineProperty(r, 'value', { configurable: true, get: function () { return DV.get.call(r); }, set: function (x) { DV.set.call(r, x); paint(S); } });
      r.addEventListener('input', function () { paint(S); });
    }
    if (q.cls) g.classList.add(q.cls); if (q.after) q.after(S);
    paint(S); ticks(S); thin(W);
    if (S.mine) dis(S);
    new MutationObserver(function () { if (S.mine) dis(S); paint(S); ticks(S); }).observe(r, { attributes: true, attributeFilter: ['min', 'max', 'step', 'disabled', 'data-k'] });
    if (!S.t) new MutationObserver(function (m, o) { ticks(S); if (S.t) o.disconnect(); }).observe(S.v, { childList: true, subtree: true, characterData: true });
  }
  /* 中身が番号などで、段のあいだが値に比例しないスライダー：値に比例した位置で動く、見せるためのスライダー（S.P）をかぶせる。
   * もとのスライダーは隠して残し、いちばん近い段の番号をわたす（ページの動きはもとのまま） */
  function proxy(S, q, bs) {
    var r = S.r, P = document.createElement('input'), a = parseFloat(r.min), b = parseFloat(r.max), st = parseFloat(r.step) || 1, X = [], x;
    for (x = 0; a + x * st <= b + st * 1e-6; x++) X.push(+(a + x * st).toFixed(6));
    P.type = 'range'; P._sgs = { skip: 1 }; P.className = r.className; P.id = (r.id || 'sgs-r' + (++uid)) + '-p'; P.step = 'any'; P.min = String(q.pos(a, r)); P.max = String(q.pos(b, r));
    P.setAttribute('aria-label', r.getAttribute('aria-label') || S.nm); S.P = P; S.pos = q.pos;
    var L = document.querySelector('label[for="' + r.id + '"]'); if (r.id && L) L.htmlFor = P.id;
    S.w.insertBefore(P, r); r.classList.add('sgs-src'); r.tabIndex = -1;
    P.addEventListener('input', function () {
      var y = parseFloat(DV.get.call(P)), k = X.reduce(function (m, z) { return Math.abs(q.pos(z, r) - y) < Math.abs(q.pos(m, r) - y) ? z : m; });
      if (k !== parseFloat(DV.get.call(r))) { DV.set.call(r, String(k)); r.dispatchEvent(new Event('input', { bubbles: true })); } paint(S);
    });
    P.addEventListener('change', function () { r.dispatchEvent(new Event('change', { bubbles: true })); });
    P.addEventListener('keydown', function (e) { var g = { ArrowLeft: 0, ArrowDown: 0, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (g == null) return; e.preventDefault(); bs[g].click(); paint(S); });
  }
  function dis(S) { S.mine.forEach(function (b) { b.disabled = S.r.disabled; }); }
  function scan() { var a = document.getElementsByTagName('input'); for (var i = 0; i < a.length; i++) if (a[i].type === 'range' && !a[i]._sgs) up(a[i]); }
  function start() {
    CFG = window.SGS_CFG || {}; if (CFG.tw) TW = CFG.tw; if (CFG.hosts) HOST = CFG.hosts + ',' + HOST; scan();
    new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) for (var j = 0, a = m[i].addedNodes; j < a.length; j++) if (a[j].nodeType === 1) { scan(); return; } }).observe(document.body, { childList: true, subtree: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { [].forEach.call(document.querySelectorAll('.sgs-w'), thin); });
  }
  window.SGS = { log: log, scan: scan, refresh: function () { [].forEach.call(document.querySelectorAll('input[type=range]'), function (r) { if (r._sgs && r._sgs.w) { r._sgs.key = null; ticks(r._sgs); } }); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
