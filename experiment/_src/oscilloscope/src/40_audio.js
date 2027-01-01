/* ===== 40_audio.js … マイクの入力。音は端末の中のメモリにだけ置く（12 秒分を順に上書き） ===== */
var A = { ctx: null, stream: null, node: null, src: null, fs: 48000, ring: null, size: 0, total: 0, state: 'off', frozen: false, hold: false, last: 0, level: 0, clipT: -1e9, rec: null, agc: null, x1: 0, y1: 0, sess: 0, onchunk: null, onstate: null, epoch: 0, zero: 0 };
function aget(i) { return i < 0 || i >= A.total || i < A.total - A.size ? 0 : A.ring[i % A.size]; }
function aclear() { if (A.ring) A.ring.fill(0); A.total = 0; A.epoch++; }   /* epoch：入れ直すたびに変わる番号。古い計算を使い回さないため */
function aalloc(fs) { A.fs = fs; A.size = Math.ceil(12 * fs); A.ring = new Float32Array(A.size); A.total = 0; A.epoch++; }
var WORKLET = 'class P extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){var c=i[0]&&i[0][0];if(c)for(var k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===1024){this.port.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(1024);this.n=0}}return true}}registerProcessor("osc-tap",P)';
function amuted() { var t = A.stream && A.stream.getAudioTracks()[0]; return !t || t.muted || t.readyState !== 'live'; }
function apush(x) {
  A.last = performance.now(); if (A.state === 'lost' && !amuted()) setState('on');
  var pk = 0, clip = 0, r = 1 - 2 * Math.PI * 4 / A.fs, i, v, y, keep = !A.frozen && !A.hold;
  for (i = 0; i < x.length; i++) {
    v = x[i]; var a = Math.abs(v); if (a > pk) pk = a; if (a >= 0.985) clip++;
    y = v - A.x1 + r * A.y1; A.x1 = v; A.y1 = y;                      /* 直流のずれだけを取る（4 Hz より下） */
    if (keep) { A.ring[A.total % A.size] = y; A.total++; }
    if (A.rec && !A.hold && A.rec.n < A.rec.buf.length) A.rec.buf[A.rec.n++] = y;
  }
  A.zero = pk === 0 ? A.zero + x.length / A.fs : 0;                       /* まったく 0 の音が続いた秒数 */
  if (A.hold) A.level = 0; else { A.level = Math.max(pk, A.level * 0.85); if (clip >= 3) A.clipT = A.last; }
  if (A.rec && A.rec.n >= A.rec.buf.length) { var R = A.rec; A.rec = null; R.done(R.buf); }
  if (A.onchunk) A.onchunk();
}
function setState(s) { A.state = s; if (A.onstate) A.onstate(); }
function aclose() {
  A.sess++;
  if (A.stream) A.stream.getTracks().forEach(function (t) { t.onended = t.onmute = null; t.stop(); });
  if (A.node) { if (A.node.port) A.node.port.onmessage = null; A.node.onaudioprocess = null; try { A.node.disconnect(); A.src.disconnect(); } catch (e) { } }
  A.stream = A.node = A.src = null; A.level = 0; A.rec = null;
}
/* マイクを開く。失敗したら { name } のある例外を投げる。ボタンを押した処理の中で呼ぶこと */
async function aopen(keep) {   /* keep：静止中のデータを残す */
  if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: 'Unsupported' };
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw { name: 'Unsupported' };
  aclose(); var me = A.sess;
  if (!A.ctx || A.ctx.state === 'closed') A.ctx = new AC({ latencyHint: 'interactive' });
  var rs = A.ctx.resume();                                            /* iPad：押した処理の中で始めておく */
  var st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 1 } }, video: false });
  if (me !== A.sess) { st.getTracks().forEach(function (t) { t.stop(); }); return false; }
  A.stream = st; await rs; if (A.ctx.state !== 'running') await A.ctx.resume();
  if (!A.ring || A.fs !== A.ctx.sampleRate) aalloc(A.ctx.sampleRate); else if (!keep) aclear();
  A.x1 = A.y1 = 0;
  var tr = st.getAudioTracks()[0], s = tr.getSettings ? tr.getSettings() : {}; A.agc = [s.autoGainControl, s.noiseSuppression, s.echoCancellation];
  tr.onended = function () { if (me === A.sess) setState('lost'); };
  tr.onmute = function () { if (me === A.sess && A.state === 'on') setState('lost'); };
  A.zero = 0; A.src = A.ctx.createMediaStreamSource(st);
  var mute = A.ctx.createGain(); mute.gain.value = 0; mute.connect(A.ctx.destination);   /* スピーカーには出さない */
  var node = null;
  if (A.ctx.audioWorklet && window.AudioWorkletNode) {
    try {
      if (!A.ctx.__tap) { var u = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' })); await A.ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u); A.ctx.__tap = 1; }
      node = new AudioWorkletNode(A.ctx, 'osc-tap', { channelCount: 1, channelCountMode: 'explicit' });
      node.port.onmessage = function (e) { if (me === A.sess) apush(e.data); };
    } catch (e) { node = null; }
  }
  if (me !== A.sess) return false;
  if (!node) { node = A.ctx.createScriptProcessor(2048, 1, 1); node.onaudioprocess = function (e) { if (me === A.sess) apush(new Float32Array(e.inputBuffer.getChannelData(0))); }; }
  A.node = node; A.src.connect(node); node.connect(mute);
  A.last = performance.now(); return true;
}
/* 録音：sec 秒分たまったら done(buf) */
function arecord(sec, done) { A.rec = { buf: new Float32Array(Math.round(sec * A.fs)), n: 0, done: done }; return A.rec; }
/* 再生：鳴っている間は入力を取り込まない。tick(秒)、end() */
var PL = null, PAU = null;      /* PAU：一時停止した所（pos 秒） */
function aplay(buf, tick, end, from) {
  from = from || 0;
  astop();
  var mx = 0; for (var i = 0; i < buf.length; i++) mx = Math.max(mx, Math.abs(buf[i]));
  var b = A.ctx.createBuffer(1, buf.length, A.fs); b.getChannelData(0).set(buf);
  var s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = b; g.gain.value = mx > 0 ? Math.min(30, 0.7 / mx) : 0; s.connect(g); g.connect(A.ctx.destination);
  if (A.ctx.state !== 'running') A.ctx.resume();
  var P = PL = { s: s, t0: A.ctx.currentTime + 0.05 - from, end: end, tick: tick, dur: buf.length / A.fs, buf: buf }; A.hold = true; s.start(P.t0 + from, from);
  s.onended = function () { if (PL === P) astop(); };
}
function astop() {
  var had = PAU; PAU = null; if (!PL) { if (had) unhold(); return; } var P = PL; PL = null; P.s.onended = null; try { P.s.stop(); } catch (e) { }
  unhold(); if (P.end) P.end();
}
/* 鳴り終わりの響きを拾わないよう、少し待ってから入力を取り込む */
function unhold() { setTimeout(function () { if (!PL && !PAU) { A.hold = false; if (!A.frozen) aclear(); } }, 250); }
function apause() { if (!PL) return; var P = PL, t = Math.max(0, Math.min(P.dur, A.ctx.currentTime - P.t0)); astop(); PAU = { buf: P.buf, tick: P.tick, end: P.end, pos: t, hide: false }; if (P.end) P.end(); }
function aresume() { var Q = PAU; if (Q) { aplay(Q.buf, Q.tick, Q.end, Math.min(Q.pos, Q.buf.length / A.fs - 0.01)); if (Q.end) Q.end(); } }
