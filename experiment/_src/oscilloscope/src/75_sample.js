/* ===== 75_sample.js … サンプル音（計算で作った音）を鳴らして、マイクの代わりに入れる =====
   スピーカーから出す音と、グラフに入れる音は同じ数値。音量は、スピーカーから出す大きさだけを変える（グラフの振幅は変わらない）。 */
var SMP = { k: null, f1: 440, f2: 444, vol: 60, src: null, gain: null, d: null, t0: 0, done: 0, tm: 0 };
function smpVowels(fs) {                                   /* 5 秒分の「あ・い・う・え・お」 */
  var x = new Float32Array(5 * fs), bw = [80, 100, 140, 220], P2 = 2 * Math.PI;
  VOWELS.forEach(function (v, k) {
    var F = FORM[v][0].concat(3600), n = Math.round(0.75 * fs), s = Math.round((k + 0.12) * fs);
    for (var h = 1; h * 130 < 5000; h++) { var f = h * 130, a = 0.02 * (1 + f / 800) / h; F.forEach(function (c, j) { a *= c * c / Math.hypot(c * c - f * f, bw[j] * f); }); for (var i = 0; i < n; i++) x[s + i] += a * Math.sin(P2 * f * i / fs + h * h * 0.7) * Math.min(1, i / 1500, (n - i) / 1500); }
  });
  return x;
}
function smpData(k, fs) {                                  /* くり返して鳴らす 1 回分 */
  var P2 = 2 * Math.PI, x, i, ph = 0;
  if (k === 'aiueo' || k === 'voice') { x = smpVowels(fs); if (k === 'aiueo') return x; i = Math.round(0.25 * fs); return x.slice(i, i + Math.round(0.5 * fs)); }   /* 声「あ」は、130 Hz のちょうど 65 周期 */
  if (k === 'sweep') {                                     /* 440 Hz を 1 秒 → 1 秒に 40 Hz ずつ、なめらかに上げる → 880 Hz を 2 秒 */
    x = new Float32Array(14 * fs); for (i = 0; i < x.length; i++) { x[i] = 0.3 * Math.sin(ph) * Math.min(1, i / 500, (x.length - i) / 500); ph += P2 * Math.min(880, 440 + 40 * Math.max(0, i / fs - 1)) / fs; } return x;
  }
  x = new Float32Array(fs); for (i = 0; i < fs; i++) x[i] = k === 'tone' ? 0.3 * Math.sin(P2 * 440 * i / fs) : 0.2 * Math.sin(P2 * SMP.f1 * i / fs) + 0.2 * Math.sin(P2 * SMP.f2 * i / fs); return x;
}
function smpPlay() {
  if (SMP.src) try { SMP.src.stop(); } catch (e) { }
  var b = A.ctx.createBuffer(1, SMP.d.length, A.fs); b.getChannelData(0).set(SMP.d);
  SMP.src = A.ctx.createBufferSource(); SMP.src.buffer = b; SMP.src.loop = true; SMP.gain = A.ctx.createGain(); SMP.gain.gain.value = SMP.vol / 100; SMP.src.connect(SMP.gain); SMP.gain.connect(A.ctx.destination);
  SMP.t0 = A.ctx.currentTime + 0.02; SMP.done = 0; SMP.src.start(SMP.t0);
}
function smpQuiet() { clearInterval(SMP.tm); if (SMP.src) try { SMP.src.stop(); } catch (e) { } SMP.src = null; SMP.k = null; }
function smpStart(k) {
  cancelV(); astop(); smpQuiet(); aclose(); A.hold = false; $('err').hidden = true;
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; if (!A.ctx) A.ctx = new AC(); A.ctx.resume().catch(function () { });
  var fs = A.ctx.sampleRate; if (!A.ring || A.fs !== fs) aalloc(fs); else aclear();
  A.x1 = A.y1 = 0; A.zero = 0; A.agc = null; A.frozen = tab === 2; hadData = false; V1.prev = null; wasLive = true; recd = false; S1.at = 1; S1.sel = null; S2.t = null; S2.box = null;
  SMP.k = k; SMP.d = smpData(k, fs); A.last = performance.now(); smpPlay(); var me = A.sess, top = false; setState('on');
  SMP.tm = setInterval(function () {
    if (me !== A.sess) { smpQuiet(); sync(); return; }
    A.last = performance.now();
    if (A.rec && !A.rec.n && !top) { top = true; smpPlay(); } if (!A.rec) top = false;       /* ③ の録音の始まりに、音の頭をそろえる */
    SMP.gain.gain.value = A.hold ? 0 : SMP.vol / 100;                                       /* 録音を聞いている間は消す */
    var n = Math.floor((A.ctx.currentTime - SMP.t0) * fs); if (n <= SMP.done) return; if (n - SMP.done > 0.3 * fs) SMP.done = n - Math.round(0.3 * fs);
    var x = new Float32Array(n - SMP.done); for (var i = 0; i < x.length; i++) x[i] = SMP.d[(SMP.done + i) % SMP.d.length] + (Math.random() - 0.5) * 4e-4; SMP.done = n; apush(x);
  }, 20);
}
function smpUI() {
  var s = srcSel === 'smp', p = s && !!SMP.k; $('smp').hidden = !s; $('smpOn').hidden = !p; $('beatF').hidden = SMP.k !== 'beat';
  document.querySelectorAll('#smp [data-k]').forEach(function (b) { var o = p && b.dataset.k === SMP.k; b.classList.toggle('on', o); b.setAttribute('aria-pressed', String(o)); });
  $('vR').value = SMP.vol; $('vR').style.setProperty('--p', SMP.vol + '%');
}
(function () {
  document.querySelectorAll('#smp [data-k]').forEach(function (b) { b.onclick = function () { smpStart(b.dataset.k); kick(); }; });
  $('bSmp').onclick = function () { var was = srcSel === 'smp'; srcStop(); srcSel = was ? null : 'smp'; $('err').hidden = true; sync(); kick(); };
  $('bQuiet').onclick = function () { srcStop(); kick(); };
  var vol = function (v) { SMP.vol = Math.max(0, Math.min(100, v)); smpUI(); }; $('vR').oninput = function () { vol(+this.value); }; $('vM').onclick = function () { vol(SMP.vol - 5); }; $('vP').onclick = function () { vol(SMP.vol + 5); };
  ['f1', 'f2'].forEach(function (k) { var s = $(k); for (var f = 440; f <= 450; f++) s.add(new Option(f + ' Hz', f)); s.value = SMP[k]; s.onchange = function () { SMP[k] = +s.value; if (SMP.k === 'beat') { SMP.d = smpData('beat', A.fs); smpPlay(); } }; });
})();
