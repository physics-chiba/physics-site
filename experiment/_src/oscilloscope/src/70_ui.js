/* ===== 70_ui.js … 状態と操作 ===== */
var $ = function (id) { return document.getElementById(id); };
var tab = 1, S1, S2, V1, V2, V3 = { G: null, segs: null, buf: null, big: '', recT: null, busy: false }, USER = {}, UKEY = 'oscilloscope.vowels.v1', regNow = -1, saveSeq = 0;
var SCALES = [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
function init1() { S1 = { span: 0.02, auto: true, fmax: 3000, N: 8192, at: 1, z: null, cur: [0.005, 0.015], recs: [], sel: null, act: 1 }; V1 = { has: false, pos: 0, ymax: 0.1, sp: null, ref: 1, N: 8192, nb: 0, sfs: 48000, prev: null, lowT: 0 }; }
function init2() { S2 = { span: 5, fmax: 4000, N: 2048, depth: 50, t: null, f: 0, har: true, box: null }; V2 = { G: null, last: 0 }; }
init1(); init2();

/* ---------- 計算（画面 1 枚分） ---------- */
/* ① の録音：recd は「いまのデータは［録音する］で取ったもの」。最後の 10 秒分を使う。画面に出す所の終わりの番号を返す（再生中は音の位置に合わせる） */
var recd = false;
function recOn() { return recd && A.frozen && A.total > 0; }
function rec0() { return Math.max(0, A.total - 10 * A.fs); }
function viewEnd() {
  var len = S1.span * A.fs, hi = A.total - Math.max(0, Math.ceil((V1N() - len) / 2)); if (!recOn()) return hi;
  var lo = Math.min(hi, rec0() + Math.ceil(len + 0.04 * A.fs) + 2);
  if (PL && hi > lo) S1.at = Math.max(0, Math.min(1, (rec0() + playT() * A.fs + len / 2 - lo) / (hi - lo)));
  return Math.round(lo + (hi - lo) * S1.at);
}
function calc1() {
  if (!A.ring || !A.total) { V1.has = false; return; }
  V1.e = viewEnd();
  if (!A.frozen || V1.key !== viewKey()) {
    if (!A.frozen || V1.tk !== viewKey()) {
      /* スペクトルは、左の波形のまん中を中心にした N 個から求める（左右が同じ時刻の音になる）。そのため、波形は少し前の音を描く */
      var T = findTrigger(aget, V1.e, A.fs, S1.span, V1.prev); V1.pos = T.pos; V1.tk = viewKey();
      var pn = Math.round(Math.min(S1.span, 0.01) * A.fs), i, pv = new Float32Array(pn), mx = 0, n = Math.ceil(S1.span * A.fs), s = Math.floor(T.pos) + 1;
      for (i = 0; i < pn; i++) pv[i] = aget(s + i); V1.prev = T.ok ? pv : null;
      for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(aget(s + i)));
      S1.recs.forEach(function (r) { if (r.show) for (i = Math.min(r.n, Math.ceil(S1.span * r.fs)) - 1; i >= 0; i--) mx = Math.max(mx, Math.abs(r.a[i])); });   /* 重ねた記録も枠に入れる */
      if (S1.auto) {
        var k = SCALES.length - 1; while (k > 0 && SCALES[k] < mx * 1.05) k--; var now = performance.now();   /* 小さい音は 0.01 より細かくは拡大しない */
        if (SCALES[k] > V1.ymax || !V1.has) { V1.ymax = SCALES[k]; V1.lowT = now; } else if (SCALES[k] < V1.ymax) { if (now - V1.lowT > 900 || A.frozen && !PL) V1.ymax = SCALES[k]; } else V1.lowT = now;
      }
    }
    var N = V1N(), tn = performance.now();
    if (A.frozen || V1.N !== N || !V1.sp || N <= 8192 || tn - V1.spT > 120) {      /* 長いデータは計算が重いので、1 秒に約 8 回 */
      V1.N = N; V1.pad = N <= 8192 ? 32768 / N : 2; V1.sfs = A.fs; V1.nb = Math.min(N * V1.pad / 2, Math.ceil(8000 * N * V1.pad / A.fs) + 2); V1.spT = tn;
      if (!V1.sp || V1.sp.length !== V1.nb) V1.sp = new Float64Array(V1.nb);
      ampSpectrum(aget, Math.min(A.total, Math.round(V1.pos + (S1.span * A.fs + N) / 2)) - N, N, V1.sp, V1.nb, V1.pad);
    }
    V1.key = viewKey(); V1.has = true;
  }
  V1.ref = specRef(V1, S1.fmax);
}
function V1N() { return S1.N; }
function viewKey() { return [S1.span, S1.N, A.total, A.epoch, V1.e].join('/'); }
function calc2() {
  if (!A.ring) return false;
  var N = S2.N;
  if (!V2.G || V2.G.fs !== A.fs || V2.G.N !== N || V2.G.span !== S2.span || V2.ver !== A.epoch) V2.G = new Sgram(A.fs, N, S2.span);
  V2.ver = A.epoch; V2.last = Math.floor((A.total - N / 2) / V2.G.hop);
  return V2.G.fill(aget, A.total, Math.max(0, V2.last - NCOL + 1), V2.last, 80, false);
}
/* ---------- 描く ---------- */
var raf = 0, lastDraw = 0;
function kick() { if (!raf) raf = requestAnimationFrame(loop); }
function live() { return A.state === 'on' && !A.frozen && !A.hold && tab < 3 || !!PL || tab === 3 && !!A.rec && V3.busy; }
function loop(ts) {
  raf = 0; if (document.hidden) return;
  if (live() && ts - lastDraw < 30) { kick(); return; }                  /* 1 秒に約 30 回まで */
  lastDraw = ts; var more = render(); if (more || live()) kick();
}
function playT() { return PL ? Math.max(0, Math.min(PL.dur, A.ctx.currentTime - PL.t0)) + PL.tick : null; }
function playP() { return PL ? playT() : PAU && !PAU.hide ? PAU.pos + PAU.tick : null; }      /* 図にかく再生の線（一時停止中もかく） */
function render() {
  var F, more = false; if (tab > 3) return false; if (tab === 1) status();
  if (tab === 1) { calc1(); V1.top = A.frozen && !PL ? 10 : 1; F = fit($('cvW')); V1.BW = drawWave(F.c, 0, 0, F.w, F.h, TH.screen, S1, V1); F = fit($('cvS')); V1.BS = drawSpec(F.c, 0, 0, F.w, F.h, TH.screen, S1, V1); }
  else if (tab === 2) { more = calc2(); F = fit($('cvG')); V2.L = drawGram(F.c, 0, 0, F.w, F.h, TH.screen, S2, V2.G || (V2.G = new Sgram(48000, 2048, 5)), V2.last, playP()); }
  else {
    if (V3.busy && A.rec && V3.G) { V3.recT = A.rec.n / A.fs; var b = A.rec.buf; more = V3.G.fill(function (i) { return b[i] || 0; }, A.rec.n, 0, NCOL - 1, 60, false); }
    F = fit($('cvV')); drawVowel(F.c, 0, 0, F.w, F.h, TH.screen, V3, playP());
  }
  reads(); if (tab > 1) status(); return more;
}
/* グラフの中の赤い字。右上に出す */
function status() {
  var on = A.state === 'on', s = PL ? '録音再生中' : PAU ? '一時停止中' : tab === 3 ? '' : on && recd && !A.frozen ? '録音中' : tab === 1 && A.frozen && A.total ? '画面静止中' : '';
  var put = function (id, t, B) { var e = $(id); if (e.textContent !== t) e.textContent = t; e.hidden = !t || !B; if (!e.hidden) { e.style.left = B.x + B.w - 4 + 'px'; e.style.top = B.y + 4 + 'px'; } return e.hidden ? 0 : e.offsetWidth + 8; };
  if (tab === 1) { put('stW', PAU ? s + '（クリックで再開）' : s === '画面静止中' && on && !recd ? '画面静止中（クリックで再開）' : s, V1.BW || box1(0, 0, $('cvW').clientWidth, $('cvW').clientHeight)); V1.rsv = put('stS', s, V1.BS || box1(0, 0, $('cvS').clientWidth, $('cvS').clientHeight)); var h = !(on && !A.frozen && !recd); document.querySelectorAll('.hh').forEach(function (e) { e.hidden = h; }); }
  else if (tab === 2) put('stG', s, V2.L && V2.L.G); else { if (PAU) s += '（クリックで再開）'; var w = $('cvV').clientWidth, k = $('cvV').clientHeight, tp = Math.max(70, Math.min(120, k * 0.24)); put('stV', s, { x: 46, y: tp + 28, w: w - 62 }); }
}
function reads() {
  $('pos1').hidden = !recOn(); if (recOn()) { $('aR').value = Math.round(S1.at * 1000); $('aR').style.setProperty('--p', S1.at * 100 + '%'); $('aT').textContent = (Math.max(0, V1.pos - rec0()) / A.fs).toFixed(2) + ' s から表示（録音は ' + ((A.total - rec0()) / A.fs).toFixed(1) + ' s）'; }
  var d = Math.abs(S1.cur[1] - S1.cur[0]); $('rDt').textContent = 'Δt ＝ ' + (d * 1000).toFixed(wv(S1).sp > 0.05 ? 0 : wv(S1).sp > 0.004 ? 1 : 2) + ' ms';
  $('rF').textContent = S1.sel === null ? 'グラフをクリック' : 'f ＝ ' + fTxt(S1.sel, S1.selD); $('rFs').textContent = S1.sel === null ? '' : '（分解能 ' + S1.selD.toFixed(1) + ' Hz）';
  $('gRead').hidden = S2.t === null; var hi = $('gHint'); hi.hidden = !(tab === 2 && A.frozen && A.total && !PL && !PAU && S2.t === null && !S2.box); if (!hi.hidden && V2.L) { hi.style.left = V2.L.G.x + V2.L.G.w / 2 + 'px'; hi.style.top = V2.L.G.y + V2.L.G.h * 0.4 + 'px'; }
  $('gT').textContent = S2.t === null ? '' : 't ＝ ' + S2.t.toFixed(2) + ' s'; $('gF').textContent = S2.t === null ? '' : 'f ＝ ' + Math.round(S2.f) + ' Hz'; $('gM').hidden = $('gP').hidden = S2.t === null;
  $('gBox').hidden = !S2.box; if (S2.box) $('gBox').querySelector('b').textContent = 'Δt ＝ ' + Math.abs(S2.box.t1 - S2.box.t0).toFixed(2) + ' s　Δf ＝ ' + Math.round(Math.abs(S2.box.f1 - S2.box.f0)) + ' Hz';
}
function fTxt(f, d) { return (d >= 1 ? Math.round(f) : f.toFixed(1)) + ' Hz'; }

/* ---------- ボタンの状態 ---------- */
function en(b, ok, why) { b.disabled = !ok; if (ok) delete b.dataset.why; else b.dataset.why = why; }
var W_MIC = '', srcSel = null, recN = 5, first = true;      /* srcSel：音の入力（'mic'・'smp'・null）、recN：①② の録音の秒数 */
function sync() {
  W_MIC = A.state === 'lost' ? 'さきに［マイクを再開する］を押す。' : srcSel === 'smp' ? 'さきに、鳴らすサンプル音を選ぶ。' : 'さきに［マイクの音］か［サンプル音］を選ぶ。';
  var on = A.state === 'on', has = A.total > 0, m = $('bMic'), idle = !V3.busy && regNow < 0;
  var mi = srcSel === 'mic', sm = srcSel === 'smp'; m.textContent = A.state === 'lost' ? 'マイクを再開する' : A.state === 'asking' ? '許可を待っています' : 'マイクの音 ' + (mi && on ? 'ON' : 'OFF');
  m.classList.toggle('on', mi && on); m.disabled = A.state === 'asking'; m.setAttribute('aria-pressed', String(mi && on)); $('bSmp').textContent = 'サンプル音 ' + (sm ? 'ON' : 'OFF'); $('bSmp').classList.toggle('on', sm); $('bSmp').setAttribute('aria-pressed', String(sm)); smpUI();
  if (srcSel) first = false; $('micHint').hidden = !first; m.classList.toggle('pushme', first); $('srcNote').hidden = !!srcSel || A.state !== 'off'; document.body.classList.toggle('t4', tab > 3);
  $('bFreeze').hidden = tab !== 1; $('bRec2').hidden = tab === 3; $('bRec5').hidden = tab !== 3;  $('bKeep').hidden = tab !== 1;
  $('bFreeze').textContent = A.frozen ? '画面を再開' : '画面を静止'; var rec = on && !A.frozen && recd; $('bFreeze').classList.toggle('on', A.frozen); en($('bFreeze'), on && !rec, on ? 'さきに［録音を止める］を押す。' : W_MIC);
  $('bRec2').textContent = rec ? '録音を止める' : (tab === 2 ? S2.span : 5) + ' 秒録音する'; $('bRec2').classList.toggle('rec', rec); $('bRec2').classList.toggle('pushme', tab === 2 && on && A.frozen && !has); en($('bRec2'), on, W_MIC);
  $('bRec5').classList.toggle('rec', V3.busy); $('bRec5').classList.toggle('pushme', on && !V3.buf && !V3.busy && regNow < 0);
  $('bRec5').textContent = V3.busy ? '中止する' : '5 秒録音する'; en($('bRec5'), on && regNow < 0, on ? '声の登録が終わってから押す。' : W_MIC);
  var any = on || has || !!V3.buf; en($('bReset'), any, W_MIC); en($('bSave'), tab === 3 ? !!V3.segs : has, tab === 3 && on ? 'さきに［5 秒録音する］を押す。' : W_MIC);
  $('bKeep').textContent = '画面を記録 ' + S1.recs.length + '/3'; en($('bKeep'), has && S1.recs.length < 3, has ? '記録は 3 つまで。× でどれかを消すと、また記録できる。' : W_MIC);
  $('bListen').textContent = PL ? '再生を止める' : PAU ? '続きを聞く' : '録音を聞く'; if (tab < 3) en($('bListen'), A.frozen && has && !!A.ctx && (tab === 2 || recd), !on ? W_MIC : rec ? 'さきに［録音を止める］を押す。' : 'さきに［' + $('bRec2').textContent + '］を押す。'); else en($('bListen'), !!V3.segs && idle, on ? 'さきに［5 秒録音する］を押す。' : W_MIC);
  var got = tab < 3 ? !rec && recd && A.frozen && has : tab === 3 && !!V3.segs && !V3.busy; $('bRec2').classList.toggle('pale', got); $('bRec5').classList.toggle('pale', got); $('bListen').classList.toggle('hot', got && !$('bListen').disabled);
  en($('bTo2'), !!V3.segs && idle, 'さきに［5 秒録音する］を押す。');
  en($('bUser'), !V3.busy, '録音が終わってから押す。');
  var n = Object.keys(USER).length; $('vState').textContent = n === 5 ? '登録した声で判定中' : '一般的な値で判定中。声を登録すると当たりやすくなります';
  sets(); note(); recsUI(); regUI(); drawTms(); $('info').textContent = infoTxt();
}
function infoTxt() {
  if (!A.ctx || !A.total && A.state !== 'on') return ''; var N = tab === 1 ? S1.N : tab === 2 ? S2.N : pow2near(0.04 * A.fs);
  return '音声記録の回数は 1 秒間に ' + A.fs + ' 回　　スペクトルの振動数分解能 ' + resF(N);
}
function sets() {
  var v = { span: S1.span, auto: S1.auto ? 1 : 0, fmax: S1.fmax, gspan: S2.span, gf: S2.fmax };
  Object.keys(v).forEach(function (k) { document.querySelectorAll('[data-set="' + k + '"] button').forEach(function (b) { var o = b.dataset.v === String(v[k]); b.classList.toggle('on', o); b.setAttribute('aria-pressed', String(o)); }); });
  resUI($('res1'), 'スペクトルの分解能', [2048, 4096, 8192, 16384, 32768], S1); resUI($('res2'), '分解能', [1024, 2048, 4096, 8192, 16384], S2);
  var full = S1.cur.slice().sort(function (a, b) { return a - b; }), q = wv(S1); $('bUnz').hidden = !S1.z;
  en($('bZoom'), full[1] - full[0] > 0.0004 && full[1] - full[0] < q.sp * 0.985, S1.z && full[1] - full[0] >= q.sp * 0.985 ? 'オレンジの線を内側に動かすと、さらに拡大できる。' : 'オレンジの線 2 本の間を、広げるか、せまくしてから押す。'); $('bHar').classList.toggle('on', S2.har); $('bHar').setAttribute('aria-checked', String(S2.har));
  $('kR').value = S2.depth; $('kR').style.setProperty('--p', S2.depth + '%');
}
/* 分解能：使うデータの数 N で、時間（N/fs）と振動数（fs/N）が同時に決まる。どちらのボタンを選んでも、もう片方が合わせて変わる */
function resT(N) { var t = N / A.fs; return t.toFixed(2) + ' s'; }
function resF(N) { var f = A.fs / N; return (f < 10 ? f.toFixed(1) : Math.round(f)) + ' Hz'; }
function resUI(h, name, Ns, S) {
  if (!h.firstChild) {
    h.innerHTML = '<b></b><span class="grp"><span class="lb">時間</span></span><span class="grp"><span class="lb">振動数</span></span>'; h.firstChild.textContent = name;
    [1, 2].forEach(function (g) { Ns.forEach(function (N) { var b = document.createElement('button'); b.className = 'b'; b.type = 'button'; b.dataset.n = N; b.onclick = function () { if (S === S1) { S1.N = N; S1.sel = null; } else { astop(); S2.N = N; } sync(); kick(); }; h.children[g].appendChild(b); }); });
    if (S === S1) { var q = document.createElement('button'); q.className = 'b'; q.type = 'button'; q.id = 'bRes'; q.textContent = '分解能の意味'; q.setAttribute('aria-expanded', 'false'); q.setAttribute('aria-controls', 'resHelp'); q.onclick = function () { var e = $('resHelp'); e.hidden = !e.hidden; q.setAttribute('aria-expanded', String(!e.hidden)); q.classList.toggle('on', !e.hidden); }; h.appendChild(q); $('bResX').onclick = q.onclick; }
  }
  if (S === S1) { $('rhT').textContent = resT(S.N); $('rhF').textContent = resF(S.N); }
  h.querySelectorAll('button[data-n]').forEach(function (b) { var N = +b.dataset.n, o = N === S.N; b.textContent = b.parentNode === h.children[1] ? resT(N) : resF(N); b.classList.toggle('on', o); b.setAttribute('aria-pressed', String(o)); });
}
/* 1 行の案内。注意があるときは注意を優先する */
var noteNow = '';
function note() {
  var s = '', w = false;
  if (A.state === 'on' && performance.now() - A.clipT < 2500) { s = '音が大きすぎます。マイクから離してください'; w = true; }
  else if (A.state === 'lost') { s = '音の入力が止まっています。［マイクを再開する］を押してください。'; w = true; }
  else if (A.state === 'on' && A.zero > 3) { s = '音がまったく入っていません。マイクの消音を解くか、［マイクの音］を 2 回押して入れ直してください。'; w = true; }
  else if (A.state === 'on' && A.agc && A.agc.indexOf(true) >= 0) { s = 'この端末では音の自動調整を切れません。振幅の比較は正確でないことがあります'; w = true; }
  else if (A.state === 'off') s = srcSel === 'smp' ? '鳴らすサンプル音を選んでください。' : '';
  else if (A.state === 'on') s = tab === 1 ? (recd && !A.frozen ? '録音中　あと ' + Math.max(1, Math.ceil(recN - A.total / A.fs)) + ' 秒' : A.frozen ? 'オレンジの縦線 2 本を左右に動かして、波の 1 周期の両はしに合わせると、Δt が周期 T を表すことになるので、周期を読み取れる。' : '') : tab === 2 ? recd && !A.frozen ? '録音中　あと ' + Math.max(1, Math.ceil(recN - A.total / A.fs)) + ' 秒' : !A.total ? '［' + S2.span + ' 秒録音する］を押すと、録音が始まる。' : '' : '［5 秒録音する］を押すと、3、2、1 の合図のあとに録音が始まる。';
  if (s !== noteNow) { noteNow = s; $('note').textContent = s; $('note').classList.toggle('warn', w); }
}
A.onstate = function () { if (A.state === 'lost') cancelV(); sync(); kick(); };
var mt = 0;
A.onchunk = function () {
  var n = performance.now(); if (n - mt < 60) return; mt = n; var p = Math.max(0, Math.min(1, 1 + dB(A.level) / 60)), m = $('meter');
  m.querySelector('b').style.transform = 'scaleX(' + p.toFixed(3) + ')'; m.querySelector('i').setAttribute('aria-valuenow', Math.round(p * 100)); m.classList.toggle('over', n - A.clipT < 600); note();
  if (recd && !A.frozen && A.state === 'on' && A.total >= recN * A.fs) { A.total = recN * A.fs; freeze(true); }   /* 決めた秒数で止める */
  S1.recs.forEach(function (r) { if (r.ep === A.epoch && r.n < r.a.length) for (; r.n < r.a.length && r.s + r.n < A.total; r.n++) r.a[r.n] = aget(r.s + r.n); });   /* 記録は、描き始めから 1 秒分になるまで足す */
  if (!hadData && A.total) { hadData = true; sync(); } if (live()) kick();
};
var hadData = false;
/* 別のアプリから戻ったとき、入力が止まっていないかを見る */
setInterval(function () { if (A.state === 'on' && !document.hidden && performance.now() - A.last > 1800) setState('lost'); }, 600);
document.addEventListener('visibilitychange', function () { if (!document.hidden) { A.last = Math.max(A.last, performance.now() - 600); if (A.state === 'on' && A.ctx.state !== 'running') A.ctx.resume().catch(function () { }); kick(); } });

/* ---------- マイク ---------- */
var ERR = {
  no: ['マイクの使用が許可されませんでした。', 'ブラウザのアドレス欄のそばにあるマーク（サイトの設定）を開き、マイクを「許可」にしてから、もう一度［マイクの音］を押してください。変わらないときは、端末の設定（Windows は［プライバシーとセキュリティ］の［マイク］）でも許可されているか確かめてください。学校の端末で変えられないときは、先生に知らせてください。'],
  none: ['マイクが見つかりません。', 'マイクをつなぐか、端末の設定でマイクが有効になっているかを確かめてから、もう一度［マイクの音］を押してください。'],
  busy: ['マイクを使えません。', 'ほかのアプリ（ビデオ会議など）がマイクを使っていないか確かめ、閉じてから、もう一度［マイクの音］を押してください。'],
  way: ['この開き方ではマイクを使えません。', '公開ページ（https://physics-chiba.github.io/physics-site/experiment/oscilloscope.html）を、Chrome・Edge・Safari で開いてください。']
};
/* 入力を止める。取りこんだデータは、静止した画面として残す */
function srcStop() { cancelV(); astop(); smpQuiet(); aclose(); A.frozen = A.total > 0; setState('off'); $('meter').querySelector('b').style.transform = 'scaleX(0)'; }
async function micClick() {
  if (srcSel === 'mic' && A.state === 'on') { srcSel = null; srcStop(); return; }
  if (srcSel === 'smp') srcStop(); srcSel = 'mic';
  var keep = A.state === 'lost' && A.frozen; $('err').hidden = true; astop(); A.hold = false; setState('asking');
  try { if (await aopen(keep)) { wasLive = !keep; if (!keep) { recd = false; S1.at = 1; } A.frozen = keep && A.total > 0 || tab === 2; hadData = false; V1.prev = null; setState('on'); } }
  catch (e) {
    var n = e && e.name, k = n === 'NotAllowedError' || n === 'SecurityError' ? 'no' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'none' : n === 'Unsupported' || n === 'TypeError' ? 'way' : 'busy';
    srcSel = null; aclose(); setState('off'); $('err').innerHTML = '<b></b><span></span>'; $('err').firstChild.textContent = ERR[k][0]; $('err').lastChild.textContent = ERR[k][1]; $('err').hidden = false;
  }
}
function freeze(f, r) {          /* r：［録音する］から呼んだとき */
  if (A.state !== 'on') return; if (f === A.frozen) return; astop();
  if (f) { if (recd && tab === 2) { S2.t = null; S2.box = null; } render(); A.frozen = true; V1.tk = V1.key = ''; }   /* 止めたら、止めた波形に合わせて縦軸を決め直す */
  else { aclear(); V1.prev = null; hadData = false; A.frozen = false; recd = !!r; S1.at = 1; S1.sel = null; recN = tab === 2 ? S2.span : 5; if (r) { wasLive = false; S2.t = null; S2.box = null; } } sync(); kick();
}
/* ② は［録音する］を押すまで動かさない。① にもどったら、前に動いていたときは動かす。② で録音したときは、録音を消さないように止めたままにする */
var wasLive = true;
function go(n) {
  if (n === tab) return; cancelV(); astop(); if (tab === 1) { if (!A.frozen && recd) { render(); A.frozen = true; } wasLive = !A.frozen; } if (tab === 2 || n === 2) A.frozen = true; if (n > 3 && srcSel === 'smp' && SMP.k) srcStop();
  if (n === 1 && wasLive && A.state === 'on') { aclear(); V1.prev = null; hadData = false; A.frozen = false; recd = false; }
  tab = n; [1, 2, 3, 4, 5].forEach(function (k) { $('p' + k).hidden = k !== n; }); document.querySelectorAll('.tab').forEach(function (b) { var o = +b.dataset.tab === n; b.classList.toggle('on', o); if (o) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); window.scrollTo({ top: 0, behavior: 'auto' }); try { history.replaceState(null, '', '#' + n); } catch (e) { } sync(); kick(); drawMinis(); drawFigs(); }
document.querySelectorAll('.tab').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.tab); }); });
$('bMic').onclick = micClick; $('bFreeze').onclick = function () { freeze(!A.frozen); };
$('bRec2').onclick = function () { if (!A.frozen && recd) freeze(true); else { if (!A.frozen) freeze(true); freeze(false, true); } };
$('bReset').onclick = function () {                                    /* いまのタブだけを最初の状態にする。マイクと登録した声はそのまま */
  cancelV(); astop(); recd = false; if (tab === 1) init1(); else if (tab === 2) init2(); else { V3 = { G: null, segs: null, buf: null, big: '', recT: null, busy: false }; $('vRes').textContent = ''; $('minis').innerHTML = ''; }
  if (A.state === 'on') { A.frozen = tab === 2; aclear(); hadData = false; } else if (tab < 3) { aclear(); A.frozen = false; } sync(); kick();
};

/* ---------- ① ---------- */
function onSet(k, f) { document.querySelectorAll('[data-set="' + k + '"] button').forEach(function (b) { b.addEventListener('click', function () { f(isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v); sets(); kick(); }); }); }
onSet('span', function (v) { var d = Math.abs(S1.cur[1] - S1.cur[0]); S1.span = v; S1.z = null; if (Math.max(S1.cur[0], S1.cur[1]) > v || d < v * 0.03) S1.cur = [v / 4, v * 3 / 4]; });      /* はじめは、横軸の 1/4 と 3/4 の所（20 ms なら 5 と 15） */
/* 縦線は、横軸の 1/50 ずつ動く */
function snap(t) { var w = wv(S1), q = w.sp / 50; return w.a + Math.max(0, Math.min(50, Math.round((t - w.a) / q))) * q; }
function cx(t) { var w = wv(S1); return V1.BW.x + (t - w.a) / w.sp * V1.BW.w; }
onSet('auto', function (v) { S1.auto = !!v; V1.tk = V1.key = ''; }); onSet('fmax', function (v) { S1.fmax = v; if (S1.sel > v) S1.sel = null; });
$('bZoom').onclick = function () { S1.z = S1.cur.slice().sort(function (a, b) { return a - b; }); sets(); kick(); }; $('bUnz').onclick = function () { S1.z = null; sets(); kick(); };
(function () {
  var cv = $('cvW'), d = null, near = function (x, r) { var B = V1.BW; if (!B) return -1; var a = S1.cur.map(function (t) { return Math.abs(cx(t) - x); }), k = a[0] === a[1] ? S1.act : a[0] < a[1] ? 0 : 1; return a[k] <= r ? k : -1; };
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', function (e) { if (e.button) return; var x = e.offsetX; d = { x: x, y: e.offsetY, k: near(x, e.pointerType === 'mouse' ? 9 : 24), mv: false, id: e.pointerId }; if (d.k >= 0) { d.dx = x - cx(S1.cur[d.k]); S1.act = d.k; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', function (e) {
    if (!d) { cv.style.cursor = near(e.offsetX, 9) >= 0 ? 'ew-resize' : A.state === 'on' ? 'pointer' : 'default'; return; }
    if (Math.hypot(e.offsetX - d.x, e.offsetY - d.y) > (d.k >= 0 ? 3 : 8)) d.mv = true;
    if (d.k >= 0 && d.mv) { var B = V1.BW; var w = wv(S1); S1.cur[d.k] = snap(w.a + (e.offsetX - d.dx - B.x) / B.w * w.sp); sets(); kick(); }
  });
  cv.addEventListener('pointerup', function (e) { if (d && !d.mv) { var B = V1.BW; if (B && e.offsetX >= B.x && e.offsetX <= B.x + B.w && e.offsetY >= B.y && e.offsetY <= B.y + B.h) { if (PL) apause(); else if (PAU) aresume(); else if (recd) toast(A.frozen ? '［画面を再開］を押すと、録音を消して動き始める。' : 'さきに［録音を止める］を押す。'); else freeze(!A.frozen); } } d = null; });
  cv.addEventListener('pointercancel', function () { d = null; });
  cv.addEventListener('keydown', function (e) { var s = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (s) { e.preventDefault(); S1.cur[S1.act] = snap(S1.cur[S1.act] + s * wv(S1).sp / 50); sets(); kick(); } });
  var cs = $('cvS'); cs.style.cursor = 'pointer';
  cs.addEventListener('click', function (e) {
    var B = V1.BS, L = V1.BL, iny = function (b) { return e.offsetY >= b.y && e.offsetY <= b.y + b.h; }; if (!B || !V1.has || e.offsetX < B.x - 6 || e.offsetX > B.x + B.w + 6 || !iny(B) && !iny(L)) return;
    if (PL) { apause(); return; } if (A.state === 'on' && !A.frozen) { if (recd) { toast('さきに［録音を止める］を押す。'); return; } freeze(true); calc1(); }      /* 動いているときは、まず静止する */
    var step = V1.sfs / V1.N, df = step / V1.pad, f = Math.max(0, Math.min(1, (e.offsetX - B.x) / B.w)) * S1.fmax, r = 14 / B.w * S1.fmax, k = peakNear(V1.sp, Math.round((f - r) / df), Math.min(Math.round((f + r) / df), Math.floor(S1.fmax / df))); S1.sel = k === null || k < 1 ? f : topK(V1.sp, k) * df; S1.selD = step; kick();   /* 山の上に書く値と同じにする */
  });
})();
function atSet(v) { astop(); S1.at = Math.max(0, Math.min(1, v)); S1.sel = null; kick(); }
$('aR').oninput = function () { atSet(this.value / 1000); }; $('aM').onclick = function () { atSet(S1.at - 0.01); }; $('aP').onclick = function () { atSet(S1.at + 0.01); };
$('bKeep').onclick = function () {
  calc1(); var s = Math.floor(V1.pos), a = new Float32Array(Math.ceil(1.01 * A.fs)), n = Math.min(A.total - s, a.length), used = S1.recs.map(function (r) { return r.col; }), col = [0, 1, 2].filter(function (k) { return used.indexOf(k) < 0; })[0]; if (col === undefined) return;
  for (var i = 0; i < n; i++) a[i] = aget(s + i); S1.recs.push({ a: a, n: n, s: s, ep: A.epoch, off: V1.pos - s, fs: A.fs, show: true, col: col, sp: { sp: Float64Array.from(V1.sp), N: V1.N, pad: V1.pad, nb: V1.nb, sfs: V1.sfs } }); S1.recs.sort(function (p, q) { return p.col - q.col; }); sync(); kick();
};
function recsUI() {
  var h = $('recs'); h.hidden = !S1.recs.length; h.innerHTML = '';
  if (S1.recs.length) h.appendChild(document.createTextNode('記録した画面'));
  S1.recs.forEach(function (r) {
    var s = document.createElement('span'), i = document.createElement('i'), b = document.createElement('button'), x = document.createElement('button'); s.className = 'rc'; i.className = 'sw'; i.style.background = r.show ? TH.print.rec[r.col] : '#cfc9bd';
    b.textContent = '記録 ' + (r.col + 1) + (r.show ? '：表示中' : '：非表示'); b.setAttribute('aria-pressed', String(r.show)); b.onclick = function () { r.show = !r.show; sync(); kick(); };
    x.textContent = '×'; x.setAttribute('aria-label', '記録 ' + (r.col + 1) + ' を削除'); x.onclick = function () { S1.recs.splice(S1.recs.indexOf(r), 1); sync(); kick(); }; s.appendChild(i); s.appendChild(b); s.appendChild(x); h.appendChild(s);
  });
}

/* ---------- ② ---------- */
onSet('gspan', function (v) { astop(); var o = S2.span; S2.span = v; S2.box = null; if (S2.t !== null) { S2.t = S2.t + v - o; if (S2.t < 0) S2.t = null; } sync(); });   /* 右はしをそろえたまま幅を変える */
onSet('gf', function (v) { S2.fmax = v; S2.box = null; if (S2.f > v) S2.t = null; }); 
$('bHar').onclick = function () { S2.har = !S2.har; sets(); kick(); };
function depth(v) { S2.depth = Math.max(0, Math.min(100, v)); sets(); kick(); } $('kR').oninput = function () { depth(+this.value); }; $('kM').onclick = function () { depth(S2.depth - 5); }; $('kP').onclick = function () { depth(S2.depth + 5); };
['gM', 'gP'].forEach(function (id) { var tm = 0, st = function (n) { S2.f = Math.max(10, Math.min(S2.fmax, Math.round(S2.f) + (id === 'gP' ? 1 : -1))); kick(); tm = setTimeout(st, n ? 60 : 400, 1); }, b = $(id); b.addEventListener('pointerdown', function (e) { if (!e.button) { clearTimeout(tm); st(0); } }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { clearTimeout(tm); }); }); b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); st(0); clearTimeout(tm); } }); });
(function () {
  var cv = $('cvG'), d = null, at = function (e) { var B = V2.L.G; return { t: Math.max(0, Math.min(1, (e.offsetX - B.x) / B.w)) * S2.span, f: Math.max(0, Math.min(1, 1 - (e.offsetY - B.y) / B.h)) * S2.fmax }; }, inB = function (e) { var B = V2.L && V2.L.G; return B && e.offsetX >= B.x && e.offsetX <= B.x + B.w && e.offsetY >= B.y && e.offsetY <= B.y + B.h; };
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', function (e) { if (e.button || !inB(e) || !A.total) return; d = { x: e.offsetX, y: e.offsetY, p: at(e), mv: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) { if (!d) { cv.style.cursor = inB(e) ? 'crosshair' : 'default'; return; } if (Math.hypot(e.offsetX - d.x, e.offsetY - d.y) > 8) d.mv = true; if (d.mv) { var q = at(e); S2.box = { t0: d.p.t, f0: d.p.f, t1: q.t, f1: q.f }; kick(); } });
  cv.addEventListener('pointerup', function () { if (d && !d.mv && PL) apause(); else if (d && !d.mv) { if (PAU) PAU.hide = true; S2.t = d.p.t; S2.f = Math.max(10, d.p.f); S2.box = null; kick(); } d = null; });
  cv.addEventListener('pointercancel', function () { d = null; });
  cv.addEventListener('touchstart', function (e) { var r = cv.getBoundingClientRect(), t = e.touches[0]; if (e.touches.length === 1 && inB({ offsetX: t.clientX - r.left, offsetY: t.clientY - r.top })) e.preventDefault(); }, { passive: false });   /* 図の中のドラッグは、ページを動かさずに囲みに使う */
})();
$('bListen').onclick = function () {
  if (PL) { astop(); return; } if (PAU) { aresume(); return; } if (tab === 3) { aplay(V3.buf, 0, function () { sync(); kick(); }); sync(); kick(); return; } calc2(); var h = V2.G.hop, a = Math.round((V2.last - NCOL + 0.5) * h), b = Math.min(A.total, Math.round((V2.last + 0.5) * h)), s = Math.max(0, a, A.total - A.size), x = new Float32Array(Math.max(1, b - s)); for (var i = 0; i < x.length; i++) x[i] = aget(s + i);
  if (tab === 1) { s = Math.round(rec0()); x = new Float32Array(Math.max(1, A.total - s)); for (i = 0; i < x.length; i++) x[i] = aget(s + i); a = s; }
  aplay(x, (s - a) / A.fs, function () { sync(); kick(); }); sync(); kick();
};

/* ---------- ③ ---------- */
$('cvV').onclick = function () { if (PL) apause(); else if (PAU) aresume(); };
var cdT = 0;
function cancelV() { clearTimeout(cdT); if (V3.busy) { V3.busy = false; V3.big = ''; V3.recT = null; V3.G = null; A.rec = null; } if (regNow >= 0) { regNow = -1; A.rec = null; $('regMsg').textContent = REGMSG; } }
function userT() { return Object.keys(USER).length === 5 ? VOWELS.map(function (v, i) { return { v: i, c: USER[v] }; }) : null; }
$('bRec5').onclick = function () {
  if (V3.busy) { cancelV(); $('vRes').textContent = '録音を中止した。'; sync(); kick(); return; }
  astop(); $('reg').hidden = true; V3 = { G: null, segs: null, buf: null, big: '3', recT: null, busy: true }; $('vRes').textContent = ''; $('minis').innerHTML = ''; sync(); kick();
  var n = 3; (function step() {
    if (n > 0) { V3.big = String(n--); kick(); cdT = setTimeout(step, 800); return; }
    V3.big = '録音中'; V3.G = new Sgram(A.fs, pow2near(0.04 * A.fs), 5);
    arecord(5, function (buf) {
      var g = function (i) { return buf[i] || 0; }; V3.busy = false; V3.big = ''; V3.recT = null; V3.buf = buf; V3.G.fill(g, buf.length, 0, NCOL - 1, 9999, true); judge(); sync(); kick();
    }); kick();
  })();
};
/* 1 文字ごとの波形とスペクトル。判定した文字の数だけ並べる（5 秒の録音で、0.1 秒より長い母音だけなので、多くても 50 文字） */
function minis() {
  var h = $('minis'); h.innerHTML = ''; V3.mini = V3.segs.map(function (s) { var c = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', '「' + s.ch + '」の波形とスペクトル'); h.appendChild(c); var d = miniData(V3.buf, A.fs, s); d.shape = segShape(d.get, s, A.fs, userT()); return d; }); drawMinis();
}
/* 「あいうえお」の見本の形：登録した声が 5 つあればそれを、なければ一般的な値（男声と女声の平均）を出す */
function tmOf() { var u = userT(); return u ? u.map(function (T) { return T.c; }) : VOWELS.map(function (v, i) { var q = generalTemplates().filter(function (T) { return T.v === i; }); return q[0].c.map(function (x, k) { return (x + q[1].c[k]) / 2; }); }); }
function drawTms() {
  if (tab !== 3) return; var h = $('tms'), T = tmOf(); $('tmT').textContent = '「あいうえお」の見本：縦軸を対数にしたスペクトル（' + (userT() ? '登録した声' : '一般的な声') + '）';
  VOWELS.forEach(function (v, i) { var cv = h.children[i]; if (!cv) { cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '「' + v + '」の見本のスペクトル。縦軸は対数'); h.appendChild(cv); } var F = fit(cv); drawTm(F.c, 0, 0, F.w, F.h, TH.screen, v, T[i]); });
}
function drawMinis() { drawTms(); if (V3.mini && tab === 3) [].forEach.call($('minis').children, function (cv, i) { var F = fit(cv); drawMini(F.c, 0, 0, F.w, F.h, TH.screen, V3.mini[i]); }); }
window.addEventListener('resize', function () { drawMinis(); drawFigs(); });
function judge() {
  var b = V3.buf; if (!b) return; var r = judgeVowels(function (i) { return b[i] || 0; }, b.length, A.fs, userT()); V3.segs = r.segs; minis();
  $('vRes').textContent = r.segs.length ? '判定：' + r.segs.map(function (s) { return s.ch; }).join(' ') : r.voiced > 0.1 ? '母音が見つからなかった。1 つの母音を 0.1 秒より長く、ゆっくり言ってみよう。' : '声が見つからなかった。マイクに近づいて、もう一度録音しよう。';
}
$('bTo2').onclick = function () { astop(); wasLive = false; recd = true; S1.at = 1; A.frozen = true; aclear(); for (var i = 0; i < V3.buf.length; i++) A.ring[i] = V3.buf[i]; A.total = V3.buf.length; V2.G = null; S2.span = 5; S2.t = null; S2.box = null; go(2); };
/* 声の登録：声そのものではなく、特徴の数値 12 個だけを端末に保存する */
var REGMSG = '文字を押すと、約 1.5 秒間録音する。すぐに、その音をのばして言う（「あー」）。5 つとも登録すると、判定に使う。声そのものは保存せず、特徴を表す数値だけを、この端末の中に保存する。';
try { var j = JSON.parse(localStorage.getItem(UKEY) || '{}'); VOWELS.forEach(function (v) { if (Array.isArray(j[v]) && j[v].length === VQ.NC && j[v].every(isFinite)) USER[v] = j[v]; }); } catch (e) { }
$('regMsg').textContent = REGMSG;
VOWELS.forEach(function (v, i) {
  var b = document.createElement('button'); b.className = 'b'; b.type = 'button'; $('five').appendChild(b); b.onclick = function () {
    if (regNow >= 0 || A.state !== 'on') return; astop(); regNow = i; $('regMsg').textContent = '「' + v + 'ー」とのばして言う。'; sync();
    cdT = setTimeout(function () { arecord(1.5, function (buf) {
      var c = vowelTemplate(function (k) { return buf[k] || 0; }, buf.length, A.fs), saved = true; regNow = -1;
      if (!c) $('regMsg').textContent = '声が小さいか、短すぎた。マイクに近づいて、もう一度「' + v + '」を押そう。';
      else { USER[v] = c; try { localStorage.setItem(UKEY, JSON.stringify(USER)); } catch (e) { saved = false; } var n = Object.keys(USER).length; $('regMsg').textContent = '「' + v + '」を登録した。' + (n < 5 ? 'あと ' + (5 - n) + ' つ。' : '5 つそろったので、登録した声で判定する。') + (saved ? '' : '（この端末では保存できないので、ページを閉じると消える。）'); judge(); }
      sync(); kick();
    }); }, 300);
  };
});
function regUI() { [].forEach.call($('five').children, function (b, i) { var v = VOWELS[i], d = !!USER[v], n = regNow === i; b.innerHTML = v + '<small>' + (n ? '録音中' : d ? '登録ずみ' : '未登録') + '</small>'; b.classList.toggle('done', d && !n); b.classList.toggle('now', n); b.disabled = A.state !== 'on' || regNow >= 0 && !n; if (b.disabled) b.dataset.why = A.state !== 'on' ? W_MIC : '録音が終わってから押す。'; }); $('bUser').setAttribute('aria-expanded', String(!$('reg').hidden)); $('bUClr').disabled = !Object.keys(USER).length || regNow >= 0; if ($('bUClr').disabled) $('bUClr').dataset.why = regNow >= 0 ? '録音が終わってから押す。' : '登録した声はまだない。'; }
$('bUser').onclick = function () { $('reg').hidden = !$('reg').hidden; sync(); }; $('bUEnd').onclick = function () { if (regNow >= 0) cancelV(); $('reg').hidden = true; sync(); };
$('bUClr').onclick = function () { USER = {}; try { localStorage.removeItem(UKEY); } catch (e) { } $('regMsg').textContent = '登録を消した。' + REGMSG; judge(); sync(); kick(); };

/* ---------- 画像の保存（白い地） ---------- */
/* ① の画像の中身：記録があるときは、重ねた図 → いまの画面 → 記録 1・2・3 の順に、たてに並べる。山の値は、重ねた図のほかに書く */
function pages1() {
  var now = Object.assign({}, V1, { rsv: 0, top: 10 }), own = Object.assign({}, S1, { recs: [] }), o = [], sh = S1.recs.some(function (r) { return r.show; });
  if (sh) o.push({ t: '重ねた図', S: S1, V: Object.assign({}, now, { nomark: true }), all: true });
  o.push({ t: S1.recs.length ? 'いまの画面' : '', S: own, V: now, now: true });
  S1.recs.forEach(function (r) {
    var n = Math.min(r.n, Math.ceil(S1.span * r.fs)), mx = 0, k = SCALES.length - 1; for (var i = 0; i < n; i++) mx = Math.max(mx, Math.abs(r.a[i])); while (k > 0 && SCALES[k] < mx * 1.05) k--;
    o.push({ t: '記録 ' + (r.col + 1), S: Object.assign({}, own, { cur: [], sel: null }), V: Object.assign({ has: true, pos: r.off, ymax: S1.auto ? SCALES[k] : V1.ymax, get: function (j) { return r.a[j] || 0; }, fs: r.fs, tot: r.n, top: 10, col: r.col, ref: specRef(r.sp, S1.fmax) }, r.sp) });
  }); return o;
}
function imageCanvas() {
  var pg = tab === 1 ? pages1() : [], W = tab === 1 ? 1240 : 1100, mr = tab === 3 && V3.mini ? Math.ceil(V3.mini.length / 6) : 0, H = (tab === 1 ? 20 + 620 * pg.length : 640) + (tab === 3 ? mr * 412 + 170 : 0), k = 1.6, cv = document.createElement('canvas'), th = TH.print, c, y; cv.width = W * k; cv.height = H * k; c = cv.getContext('2d'); c.scale(k, k); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  var d = new Date(), z = function (n) { return ('0' + n).slice(-2); }; txt(c, d.getFullYear() + '/' + z(d.getMonth() + 1) + '/' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()), W - 20, 30, 'right', { s: 13 });
  var T = function (s, x, yy, o) { txt(c, s, x, yy, 'left', o || { s: 16, w: 700 }); };
  if (tab === 1) {
    pg.forEach(function (p, i) {
      var y = i * 620, h = { s: 18, w: 800 }, nm = p.t ? p.t + '　' : ''; if (i) { c.fillStyle = '#c9ced5'; c.fillRect(20, y + 2, W - 40, 1); }
      T(nm + '波形（y-t グラフ）', 20, y + 32, h); T('音響スペクトル', 635, y + 32, h); drawWave(c, 20, y + 48, 585, 460, th, p.S, p.V); drawSpec(c, 635, y + 48, 585, 460, th, p.S, p.V);
      if (!p.V.col && p.V.col !== 0) T('2 本の縦線の間　' + $('rDt').textContent, 20, y + 536);
      if (p.all) { var x = 20; S1.recs.forEach(function (r) { if (!r.show) return; c.fillStyle = th.rec[r.col]; c.fillRect(x, y + 560, 24, 5); T('記録 ' + (r.col + 1), x + 32, y + 568, { s: 14, w: 600 }); x += 110; }); c.fillStyle = th.wave; c.fillRect(x, y + 560, 24, 5); T('いまの画面', x + 32, y + 568, { s: 14, w: 600 }); return; }
      if (p.S.sel !== null) T('クリックした点　' + $('rF').textContent + $('rFs').textContent, 20, y + 562);
      var pk = peaksOf(p.V, p.S).slice(0, 10); T(pk.length ? '山の振動数（強い順。かっこの中は、いちばん強い山を 1 とした強さ）' : '目立つ山はない', 635, y + 534, { s: 13, w: 700 });
      pk.forEach(function (q, j) { T(fTxt(q.f, p.V.sfs / p.V.N) + '（' + (q.a / p.V.ref).toFixed(2) + '）', 635 + j % 5 * 117, y + 558 + Math.floor(j / 5) * 22, { s: 14, w: 600 }); });
    });
  } else if (tab === 2) {
    T('スペクトログラム', 20, 32, { s: 18, w: 800 }); drawGram(c, 20, 48, W - 40, 520, th, S2, V2.G, V2.last, null);
    T((S2.t === null ? '' : 'オレンジの線　' + $('gT').textContent + '　' + $('gF').textContent + '　　') + (S2.box ? '囲んだ範囲　' + $('gBox').querySelector('b').textContent : ''), 20, 606);
  } else { T('音声認識を試してみよう', 20, 32, { s: 18, w: 800 }); drawVowel(c, 20, 48, W - 40, 530, th, V3, null); T($('vRes').textContent, 20, 612); (V3.mini || []).forEach(function (m, i) { drawMini(c, 20 + i % 6 * 178, 626 + Math.floor(i / 6) * 412, 170, 406, th, m); }); T($('tmT').textContent, 20, 648 + mr * 412); tmOf().forEach(function (q, i) { drawTm(c, 20 + i * 212, 656 + mr * 412, 204, 130, th, VOWELS[i], q); }); }
  return cv;
}
$('bSave').onclick = function () {
  render(); var cv = imageCanvas(), d = new Date(), z = function (n) { return ('0' + n).slice(-2); }, nm = ['waveform', 'spectrogram', 'vowel'][tab - 1];
  cv.toBlob(function (b) { if (!b) { toast('画像を作れなかった。もう一度押してみよう。'); return; } var a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = nm + '_' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds()) + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 20000); toast('画像を保存した。'); }, 'image/png');
};
/* 押せないボタンを押したら、理由を出す */
var tT = 0; function toast(s) { var e = $('toast'); e.textContent = s; e.classList.add('show'); clearTimeout(tT); tT = setTimeout(function () { e.classList.remove('show'); }, 2600); }
document.addEventListener('pointerdown', function (e) { var b = e.target && e.target.closest && e.target.closest('button'); if (b && b.disabled && b.dataset.why) toast(b.dataset.why); }, true);
