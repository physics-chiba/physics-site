/* ===== 73_m3air.js ===== */
/* =========================================================================
   ③-1 の図の下「音の振動数・波長と可聴域」（2027-01-01 千葉さん：左下の空いた所に、①-4 の音と可聴域をうつす）
   ・①-4 の音の段と同じ図・同じスライダー（M4Sec の部品をそのまま使う）。値は上の図とも ①-4 とも別
   ・🔊 も上とは別（持ち主の名前 m3air）。同時に鳴るのは 1 つだけ
   ========================================================================= */
'use strict';
function M3Air(host) {
  this.mode = 'mode3'; this.own = 'm3air'; this.playing = false; this.ended = false; this.t = 0;
  this.st = { f: { sound: M4K.sound.f.def }, tc: M4K.sound.tc.def };
  var self = this;
  this.build(host);
  SIMS.push(this);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && self.playing) { self.playing = false; self.syncPlayLabel(); } }); }).observe(host);
  AUDIO.onChange(function () { self.syncSpk(); });
  this.resize(); this.changed('sound');                              /* 最初から、波が図の右はしまで届いた所を見せる（上の図と同じ） */
}
M3Air.prototype = Object.create(M4Sec.prototype);
M3Air.prototype.constructor = M3Air;
M3Air.prototype.build = function (host) {
  var self = this, on = function () { self.changed('sound'); };
  host.classList.add('airbox');
  host.appendChild(el('p', 'airh', '音の振動数・波長と可聴域'));
  host.appendChild(el('p', 'aird secdesc', '人に聞こえる音（<b>可聴音</b>）は、およそ 20〜20000 Hz。<span class="todo">振動数を変えて音を鳴らし、聞こえる範囲を確かめよう。</span>'));
  var bar = el('div', 'airbtns'), cvw = el('div', 'aircv'), cv = el('canvas'), side = el('div', 'm4side airside'), vb = el('div', 'varbox m4vb');
  this.rows = { sound: { row: host, cv: cv, side: side, tl: 0, on: false } };
  this.rowPlayBtn('sound', bar);
  var sb = el('button', 'b spk', '🔊 音を鳴らす'), msg = el('span', 'spkmsg', '人の耳には聞こえない（およそ 20〜20000 Hz の外）'); sb.type = 'button';
  sb.addEventListener('click', function () { self.sound(false); });
  bar.appendChild(sb); bar.appendChild(msg); this.spk = sb; this.spkMsg = msg; spkVol(sb, this.own);
  cvw.appendChild(cv); side.appendChild(vb);
  host.appendChild(bar); host.appendChild(cvw); host.appendChild(side);
  var fo = M4K.sound.f;
  var fsl = m4Slider({ label: '振動数 $f$（音の高さ）', lo: fo.lo, hi: fo.hi, stops: fo.stops, log: fo.log, value: fo.def, tickFmt: m4SndTick, fmt: function (v) { return fTxt(v); },
    onChange: function (v) { self.st.f.sound = v; fsl.onExtra(v); on(); } });
  vb.appendChild(fsl.row); this.rows.sound.fsl = fsl; this.st.f.sound = fsl.get();
  this.soundSliders(vb, fsl, on);
  var dv = el('div', 'm4dep'); vb.appendChild(dv); this.rows.sound.dep = dv;
  this.cv = cv;
  this.lamIcon(); this.syncDep(); this.syncSpk();
};
M3Air.prototype.togglePlay = function () { this.toggleRow('sound'); };
M3Air.prototype.syncPlayLabel = function () {
  var r = this.rows.sound; if (!this.playing) r.on = false;
  var tx = r.on ? '❚❚ 一時停止' : '▶ スタート'; if (r.pb.textContent !== tx) r.pb.textContent = tx; r.pb.classList.toggle('on', r.on);
};
