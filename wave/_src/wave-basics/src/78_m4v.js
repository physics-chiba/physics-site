/* =====================================================================
   ④-3 歌声の原理（27 回目に作り、28 回目に独立した節 ④-2 にした。36 回目から ④-3。id は m4v。custom の節で、Sim は使わない）
   ・顔を横から切った図（解剖図）：肺からの息 → 声帯（喉頭の中）→ 咽頭・口腔（声道）で共鳴 → 口から声
   ・声の種類（地声・裏声・合唱の声・オペラの声・ハスキーボイス・ウィスパーボイス）ごとに、
     喉頭の高さ・軟口蓋・咽頭の広さ・口の開き・舌の位置・声帯の振動のしかたを変えて描く（切りかえるとなめらかに変わる）
   ・右上：声帯を上から見た図、その下：声帯のすき間（声門）の広さの時間変化。どちらも実際よりずっとゆっくり描く
   ・音：🔊 で、その声の種類の「あ」を鳴らす（m3SungBuf：声帯の音を、声道の共鳴〈フォルマント〉に通す）
   ・合唱のための声：4 人で歌ったときの声の高さ（ビブラート）の重なりをアニメーションで比べる
   ・数値は、声の科学で知られているおよその傾向を、見て分かるように大きめに描いたもの
   ===================================================================== */
var M4V_SET_A = [[800, 90, 1], [1200, 110, 0.55], [2600, 160, 0.12], [3300, 200, 0.07], [4000, 250, 0.04]];   /* 話し声の「あ」 */
var M4V_SET_C = M3_CHOIR.hi;  /* 合唱の声の「あ」（のどを開いて少し響きを足す） */
/* 声の種類。lar：喉頭を下げる量、vel：軟口蓋を上げる量（0〜1）、phar：咽頭を広げる量、jaw：口の開き、tng：舌を下げる量（0〜1）
   fold：声帯の厚さ（図）、cq：1 回の振動で閉じている時間の割合、gap：閉じきらないすき間（後ろの方）、amp：開く大きさ、vibr：振動するか
   snd：鳴らす音（m3SungBuf の o） */
var M4V_TYPES = [
  { k: 'chest', nm: '地声', lar: 0, vel: 0.35, phar: 0, jaw: 7, tng: 0.1, fold: 1, cq: 0.5, gap: 0, amp: 1, vibr: true, loud: 0.8,
    snd: { f0: 220, tilt: 1.0, vib: 0.004, vr: 5.5, set: M4V_SET_A, noise: 0.03 } },
  { k: 'head', nm: '裏声', lar: -2, vel: 0.5, phar: 1, jaw: 9, tng: 0.25, fold: 0.45, cq: 0.08, gap: 0.12, amp: 0.7, vibr: true, loud: 0.55,
    snd: { f0: 523, tilt: 1.9, vib: 0.008, vr: 5.5, set: M4V_SET_A, noise: 0.08 } },
  { k: 'choir', nm: '合唱の声', aim: 1, lar: 5, vel: 1, phar: 5, jaw: 13, tng: 0.7, fold: 0.65, cq: 0.3, gap: 0.03, amp: 0.85, vibr: true, loud: 0.75,
    snd: { f0: 392, tilt: 1.3, vib: 0.007, vr: 5.5, set: M4V_SET_C, noise: 0.05 } },
  { k: 'opera', nm: 'オペラの声', lar: 12, vel: 1, phar: 9, jaw: 17, tng: 0.85, fold: 0.9, cq: 0.45, gap: 0, amp: 1, vibr: true, loud: 1,
    snd: { f0: 440, tilt: 0.6, vib: 0.035, vr: 5.5, set: M3_OPERA.hi, noise: 0.04 } },
  { k: 'husky', nm: 'ハスキーボイス', lar: 0, vel: 0.35, phar: 0, jaw: 7, tng: 0.1, fold: 0.9, cq: 0, gap: 0.35, amp: 0.85, vibr: true, loud: 0.6,
    snd: { f0: 220, tilt: 1.3, vib: 0.004, vr: 5.5, set: M4V_SET_A, noise: 0.6 } },
  { k: 'whisper', nm: 'ウィスパーボイス', lar: 0, vel: 0.35, phar: 0, jaw: 6, tng: 0.1, fold: 0.8, cq: 0, gap: 0.6, amp: 0, vibr: false, loud: 0.35,
    snd: { f0: 0, set: M4V_SET_A, noise: 1 } }
];
var M4V_BY = {}; M4V_TYPES.forEach(function (v) { M4V_BY[v.k] = v; });
var M4V_FSHOW = 1.1;   /* 声帯の動きを描く速さ〔回/s〕（実際は f0 回/s） */
/* 出し方の説明（右のカード） */
var M4V_HOW = {
  chest: [['声帯', '厚いまま振動し、1 回ごとにしっかり閉じる（閉じている時間が長い）'], ['のど', 'ふだん話すときと同じ位置'], ['口', 'ふつうに開く'],
    ['特徴', '倍音が多く、力強い声。高い音を無理に出すと、のどをしめつけやすい']],
  head: [['声帯', '引きのばされて薄くなり、ふちだけが振動する。閉じきらない'], ['のど', '少し上がりやすい。力を抜く'], ['口', 'ふつうに開く'],
    ['特徴', '倍音が少なく、やわらかく細い声。高い音が楽に出せる']],
  choir: [['声帯', '裏声のような軽い使い方に、地声のしっかりした閉じ方を少し混ぜる'], ['のど', 'あくびの始めのように奥を広げる（軟口蓋を上げる）。息（響き）を軟口蓋に当てるようにする。喉頭はふだんより少し低め'],
    ['口', '縦に開け、舌の先は下の前歯の裏に置く'], ['特徴', 'やわらかく響き、まわりの声と溶け合いやすい。ビブラートは小さい']],
  opera: [['声帯', 'しっかり閉じ、強い息の圧力を、おなかで支える'], ['のど', '喉頭を下げ、咽頭を大きく広げる。軟口蓋を高く上げる'], ['口', '縦に大きく開け、舌を下げる'],
    ['特徴', '2.5〜3.5 kHz に強い共鳴（歌手のフォルマント）ができ、オーケストラの中でも遠くまで届く。ビブラートが大きい（1 秒に 5〜7 回）']],
  husky: [['声帯', '振動はしているが、後ろの方にすき間が残り、閉じきらない'], ['のど', 'ふだんの位置'], ['口', 'ふつうに開く'],
    ['特徴', 'すき間からもれる息のノイズ（サー）が音に混ざった、かすれた声。声帯が疲れて腫れたとき（声がれ）にもなる']],
  whisper: [['声帯', '振動させない。すき間を開けたまま息を通す'], ['のど', 'ふだんの位置'], ['口', '小さめに開く'],
    ['特徴', '狭いすき間を通る息の乱れ（ノイズ）が、口の形で「あ」の響きになる。声帯が振動しないので、音の高さはない。声帯側が少し開いているので、共鳴はふつうの声より高め']]
};

DEFS.m4v = {
  id: 'm4v', mode: 'mode4', num: 3, custom: true,
  title: '歌声の原理', short: '歌声の原理',
  html: function () { return '<div class="voxhost"></div>'; },
  build: function (art) { var host = art.querySelector('.voxhost'); M4V_S = {}; m4vBuild(M4V_S, host); }
};
var M4V_S = null;
/* ---------- 部品を作る ---------- */
function m4vBuild(s, art) {
  if (!art) return;
  var V = { cur: 'chest', p: m4vParam(M4V_BY.chest), from: null, tSw: 0, t: 0, choir: 'choir' };
  s.vox = V;
  var box = el('div', 'voxsec');
  box.innerHTML = mathify('<p class="voxlead">肺からの息で<b>声帯</b>（のどの奥にある 2 枚のひだ）が振動して音が生まれ、のど・口の中の空間（<b>声道</b>）で共鳴して声になる。' +
    '音の高さは声帯の振動数で、声の種類や母音（音色）は、声帯の振動のしかたと声道の形で決まる。</p>' +
    '<p class="todo voxtodo">声の種類を選んで、のど・口の形と声帯の動きの違いを見よう。🔊 でその声の「あ」が鳴る。</p>');
  var ctl = el('div', 'voxctl'), seg = el('div', 'seg voxseg'); V.btns = {};
  M4V_TYPES.forEach(function (v) {
    var b = el('button', 'b', v.nm); b.type = 'button';
    b.addEventListener('click', function () { m4vSel(s, v.k); });
    seg.appendChild(b); V.btns[v.k] = b;
  });
  /* 34 回目：左から ▶ スタート・🐢 スロー・↺ リセット｜🔊 声を鳴らす・音量｜声の種類 */
  V.run = false; V.slowM = false;
  var bp = el('button', 'b play', '▶ スタート'), bsl = el('button', 'b', '🐢 スロー'), brs = el('button', 'b', '↺ リセット');
  [bp, bsl, brs].forEach(function (b) { b.type = 'button'; ctl.appendChild(b); });
  bp.addEventListener('click', function () { V.run = !V.run; m4vSync(s); m4vLoop(s); });
  bsl.addEventListener('click', function () { V.slowM = !V.slowM; m4vSync(s); });
  brs.addEventListener('click', function () { V.run = false; V.t = 0; m4vSync(s); m4vDraw(s); });
  V.bp = bp; V.bsl = bsl;
  var spk = el('button', 'b spk voxspk', '🔊 声を鳴らす'); spk.type = 'button';
  spk.addEventListener('click', function () { if (AUDIO.owner() === 'm4v') { AUDIO.stop(); return; } m4vSound(s); });
  ctl.appendChild(spk); V.spk = spk; spkVol(spk, 'm4v');
  var kind = el('div', 'voxkind'), lb = el('span', 'seglbl', '声の種類'); kind.appendChild(lb); kind.appendChild(seg); ctl.appendChild(kind);   /* 「声の種類」の右に必ずボタンが来るように、ひとまとまりにする（37 回目） */
  box.appendChild(ctl);
  /* 右の顔に描く定在波（第 1〜3 共鳴）を選ぶ（32 回目）。34 回目：図の中（右上、狭い画面では右の顔の上）に置く */
  var msel = el('div', 'voxmsel'), seg2 = el('div', 'seg'); V.swm = 1; V.mbtns = [];
  [1, 2, 3].forEach(function (m) { var b = el('button', 'b', '第 ' + m + ' 共鳴'); b.type = 'button'; b.addEventListener('click', function () { V.swm = m; m4vSync(s); m4vDraw(s); }); seg2.appendChild(b); V.mbtns.push(b); });
  V.mlbl = el('span', 'seglbl', '左の顔の定在波'); msel.appendChild(V.mlbl); msel.appendChild(seg2); V.msel = msel;
  /* 31 回目：図は横長に 1 つ（左：声を出している顔、右：① 振動体の振動・② 声道の定在波）。出し方はその下に横長に */
  var body = el('div', 'voxone'), L = el('div', 'voxL'), R = el('div', 'voxR voxhowR'), cw = el('div', 'cvwrap'), cv = el('canvas');
  cw.appendChild(cv); cw.appendChild(V.msel); L.appendChild(cw); L.appendChild(el('p', 'voxslow', '')); body.appendChild(L); body.appendChild(R); box.appendChild(body);
  V.cv = cv; V.R = R; V.slow = L.querySelector('.voxslow');
  /* 声の振動体と定在波（30 回目） */
  var sw = el('div', 'voxsw');
  sw.innerHTML = mathify('<h4 class="voxh4">声のどこが振動して、どこに定在波ができるのか</h4>' +
    '<p class="voxlead">声では、<b>振動体</b>（音のもと）と、<b>定在波ができる管</b>が別々にある。振動体の声帯が音の高さを決め、声道（声帯からくちびるまで、大人で約 17 cm の管）にできる定在波が、音色（母音）を決める。上の図の ①・② がそれぞれにあたる。</p>');
  var sR = el('div', 'voxR'); sw.appendChild(sR);   /* 定在波の図は、上の図の右側（② 声道の定在波）に入れた（31 回目） */
  sR.innerHTML = mathify('<div class="qcard"><p class="qt">主な声・音と、振動体・定在波</p><table class="reltab grid1 voxtab"><thead><tr><th>声・音</th><th>振動体（音のもと）</th><th>定在波ができる所</th></tr></thead><tbody>' +
    '<tr><th>ふつうの声（母音）</th><td class="l">声帯</td><td class="l">声道（声帯〜くちびる）。声帯側はほぼ閉じ、口側は開いた<b>閉管</b>に近い</td></tr>' +
    '<tr><th>オペラの声</th><td class="l">声帯</td><td class="l">声道に加えて、声帯のすぐ上の小さな部屋（喉頭腔）。約 3 kHz の共鳴（歌手のフォルマント）</td></tr>' +
    '<tr><th>「ん」「ま」・鼻声</th><td class="l">声帯</td><td class="l">声道と鼻腔（軟口蓋を下げて、鼻へも息を通す）</td></tr>' +
    '<tr><th>ささやき声</th><td class="l">なし（声帯のすき間を通る息の乱れ＝ノイズ）</td><td class="l">声道（だから母音は分かる）。ただし雑音で不規則にゆすられ、決まった形の定在波がずっと続くわけではない。声帯側が少し開いているので、共鳴はふつうの声より高い（第 1 共鳴で約 1.45 倍）</td></tr>' +
    '<tr><th>「す」「し」</th><td class="l">なし（歯と舌のすき間を通る息の乱れ）</td><td class="l">口の前の方の小さな空間</td></tr>' +
    '</tbody></table>' +
    '<p class="qnote">リコーダーなどの管楽器では、管の定在波が音の高さを決める。声では、高さは声帯の振動数で決まり、声道の定在波は「どの倍音を強めるか」（音色）を決める。だから、同じ高さのまま「あ」「い」「う」と母音だけを変えられる。</p>' +
    '<p class="qnote">声帯は、弦のように張りを強くするほど速く振動する（高い声）。ただし、弦のように定在波で振動するのではなく、息の流れで開いたり閉じたりをくり返して振動する。</p></div>');
  box.appendChild(sw);
  /* 合唱のための声 */
  var ch = el('div', 'voxchoir');
  ch.innerHTML = mathify('<h4 class="voxh4">合唱のための声：4 人で同じ高さを歌うと</h4>' +
    '<p class="voxlead">合唱では、ひとりで目立つ声よりも、まわりと<b>溶け合う</b>声がよい。4 人の声の高さ（ビブラートによる揺れ）を重ねて比べよう。</p>');
  var cctl = el('div', 'voxctl'), cseg = el('div', 'seg'); V.cbtns = {};
  [['choir', '4 人とも合唱の声'], ['opera', '4 人ともオペラの声（大きなビブラート）']].forEach(function (q) {
    var b = el('button', 'b', q[1]); b.type = 'button';
    b.addEventListener('click', function () { V.choir = q[0]; m4vSync(s); if (AUDIO.owner() === 'm4vc') m4vChoirSound(s); });
    cseg.appendChild(b); V.cbtns[q[0]] = b;
  });
  cctl.appendChild(el('span', 'seglbl', '歌い方')); cctl.appendChild(cseg);
  var cspk = el('button', 'b spk voxspk', '🔊 4 人の声を鳴らす'); cspk.type = 'button';
  cspk.addEventListener('click', function () { if (AUDIO.owner() === 'm4vc') { AUDIO.stop(); return; } m4vChoirSound(s); });
  cctl.appendChild(cspk); V.cspk = cspk; spkVol(cspk, 'm4vc');
  ch.appendChild(cctl);
  var cbody = el('div', 'voxbody'), cL = el('div', 'voxL'), cR = el('div', 'voxR'), ccw = el('div', 'cvwrap'), ccv = el('canvas');
  ccw.appendChild(ccv); cL.appendChild(ccw); cbody.appendChild(cL); cbody.appendChild(cR); ch.appendChild(cbody);
  V.ccv = ccv; V.cR = cR;
  box.appendChild(ch);
  /* いい歌声のためのコツ */
  var tips = el('div', 'qcard voxtips');
  tips.innerHTML = mathify('<p class="qt">いい歌声のためのコツ</p><ol class="voxol">' +
    '<li><b>姿勢</b>：頭のてっぺんからかかとまでまっすぐ。首・肩の力を抜き、あごを前に出さない。</li>' +
    '<li><b>呼吸</b>：おなか（横隔膜）を使って吸い、吐く息の量を一定に保つ（息の支え）。声帯に届く息が安定すると、声も安定する。</li>' +
    '<li><b>のどを開く</b>：あくびの始めの形で、口の奥（軟口蓋）を上げる。共鳴する空間が広がり、響きが増す。</li>' +
    '<li><b>声帯をしめつけない</b>：のどに力を入れて押し出さず、息の流れに声をのせる。しめつけると声帯が疲れて、かすれ声の原因になる。</li>' +
    '<li><b>口は縦に</b>：「あ」でも口を縦に開けると、口の中が広がって響きがそろう。</li>' +
    '<li><b>響きを感じる</b>：鼻の付け根やほおのあたりに声が響く感じを探す（感じ方の目安）。</li></ol>');
  box.appendChild(tips);
  art.appendChild(box); V.box = box;
  AUDIO.onChange(function () { m4vSync(s); });
  m4vSync(s);
  /* アニメーション：見えているときだけ動かす */
  V.vis = true;
  if ('IntersectionObserver' in window) { V.vis = false; new IntersectionObserver(function (es) { V.vis = es[0].isIntersecting; if (V.vis) m4vLoop(s); }).observe(box); }
  window.addEventListener('resize', function () { m4vDraw(s); });
  m4vLoop(s);
}
/* wsp：ささやき声（声帯側が少し開いている）。共鳴が高くなり、定在波の節が口の方へずれる（37 回目） */
var M4V_WSP = [1.45, 1.09, 1.05];   /* 共鳴の振動数の比（ささやき声 ÷ ふつうの声）：第 1〜3 共鳴（Swerdlin ほか 2010 の平均） */
function m4vParam(v) { return { wsp: v.k === 'whisper' ? 1 : 0, aim: v.aim || 0, lar: v.lar, vel: v.vel, phar: v.phar, jaw: v.jaw, tng: v.tng, fold: v.fold, cq: v.cq, gap: v.gap, amp: v.amp, loud: v.loud }; }
function m4vSel(s, k) {
  var V = s.vox; V.from = V.p; V.tSw = V.rt || 0; V.cur = k; m4vSync(s);
  if (AUDIO.owner() === 'm4v') m4vSound(s);
}
function m4vSound(s) { var v = M4V_BY[s.vox.cur]; AUDIO.play('m4v', [{ f: v.snd.f0 || 300, data: m3SungBuf(v.snd), sr: M3_OPSR }], 0.8); }
/* 4 人の声：高さを少しずつずらし、ビブラートの速さと位相も人ごとに違う */
var M4V_SING = [[0, 5.0, 0], [4, 5.5, 1.7], [-3, 5.75, 3.1], [6, 5.25, 4.6]];   /* [セント, ビブラートの速さ, 位相] */
function m4vChoirO(k, i) {
  var q = M4V_SING[i], op = k === 'opera';
  return { f0: 392, cents: op ? q[0] * 2 : q[0] * 0.4, tilt: op ? 0.6 : 1.3, vib: op ? 0.035 : 0.004, vr: q[1], vph: q[2], set: op ? M3_OPERA.hi : M4V_SET_C, noise: 0.04, seed: 1000 + i * 77, raw: true };
}
function m4vChoirSound(s) {
  var k = s.vox.choir, key = '4_' + k;
  if (!m4vChoirSound[key]) {
    var bs = [0, 1, 2, 3].map(function (i) { return m3SungBuf(m4vChoirO(k, i)); }), L = bs[0].length, out = new Float32Array(L), mx = 0, j;
    var g = bs.map(function (b) { var m = 0; for (j = 0; j < L; j++) m = Math.max(m, Math.abs(b[j])); return 1 / m; });
    for (j = 0; j < L; j++) { var y = 0; for (var i = 0; i < 4; i++) y += bs[i][j] * g[i]; out[j] = y; mx = Math.max(mx, Math.abs(y)); }
    for (j = 0; j < L; j++) out[j] = out[j] / mx * 0.9;
    m4vChoirSound[key] = out;
  }
  AUDIO.play('m4vc', [{ f: 392, data: m4vChoirSound[key], sr: M3_OPSR }], 0.8);
}
function m4vSync(s) {
  var V = s.vox; if (!V) return;
  M4V_TYPES.forEach(function (v) { V.btns[v.k].classList.toggle('on', V.cur === v.k); V.btns[v.k].setAttribute('aria-pressed', V.cur === v.k ? 'true' : 'false'); });
  Object.keys(V.cbtns).forEach(function (k) { V.cbtns[k].classList.toggle('on', V.choir === k); });
  if (V.mbtns) V.mbtns.forEach(function (b, i) { b.classList.toggle('on', V.swm === i + 1); });
  if (V.bp) { V.bp.textContent = V.run ? '❚❚ 一時停止' : '▶ スタート'; V.bsl.classList.toggle('on', !!V.slowM); }
  var on = AUDIO.owner() === 'm4v', con = AUDIO.owner() === 'm4vc';
  V.spk.textContent = on ? '■ 音を止める' : '🔊 声を鳴らす'; V.spk.classList.toggle('on', on); V.spk.classList.toggle('glow', !on);
  V.cspk.textContent = con ? '■ 音を止める' : '🔊 4 人の声を鳴らす'; V.cspk.classList.toggle('on', con); V.cspk.classList.toggle('glow', !con);
  var v = M4V_BY[V.cur], h = '<div class="qcard"><p class="qt">' + v.nm + 'の出し方</p><div class="voxhow">';
  M4V_HOW[V.cur].forEach(function (r) { h += '<div class="voxhowi"><p class="voxhowt">' + r[0] + '</p><p>' + r[1] + '</p></div>'; });
  h += '</div>' + (v.snd.f0 ? '<p class="qnote">🔊 の音：' + v.snd.f0 + ' Hz の「あ」' + (v.k === 'opera' ? '（ソプラノ）' : '') + '</p>' : '<p class="qnote">🔊 の音：ささやき声の「あ」（音の高さはない）</p>') + '</div>';
  V.R.innerHTML = mathify(h);
  var c = '<div class="qcard"><p class="qt">' + (V.choir === 'choir' ? '合唱の声で歌うと' : 'オペラの声で歌うと') + '</p>' +
    (V.choir === 'choir' ? '<p>ビブラートが小さいので、4 人の高さがほぼそろう。高さがそろうと、うなりが少なく、声が溶け合って 1 つの響きに聞こえる。</p>'
      : '<p>1 人ずつは美しい声でも、ビブラートの速さ・タイミングがばらばらなので、4 人の高さがいつもずれる。ずれた音が重なると<b>うなり</b>が起き、和音がにごって聞こえる。</p>') +
    '<p class="qnote">合唱に向く声：のどを開いた「合唱の声」で、軽く、やわらかく。ビブラートは小さく、母音の口の形をそろえ、まわりの声を聞きながら歌う。</p></div>';
  V.cR.innerHTML = mathify(c);
}
function m4vLoop(s) {
  var V = s.vox; if (V.raf) return;
  var last = performance.now();
  var step = function (now) {
    V.raf = null;
    if (!V.vis || document.hidden) return;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    V.rt = (V.rt || 0) + dt; if (V.run) V.t += dt * (V.slowM ? 0.3 : 1);   /* 形の切りかえは止めていても進める（V.rt） */
    m4vDraw(s);
    V.raf = requestAnimationFrame(step);
  };
  V.raf = requestAnimationFrame(step);
}
/* 切りかえのとき、0.7 s でなめらかに変える */
function m4vCurP(s) {
  var V = s.vox, to = m4vParam(M4V_BY[V.cur]); if (!V.from) return (V.p = to);
  var u = clamp(((V.rt || 0) - V.tSw) / 0.7, 0, 1), e = u * u * (3 - 2 * u), o = {};
  Object.keys(to).forEach(function (k) { o[k] = V.from[k] + (to[k] - V.from[k]) * e; });
  if (u >= 1) V.from = null;
  return (V.p = o);
}
/* 声帯のすき間の広さ（0〜1）：phase は 1 回の振動の中の位置（0〜1） */
function m4vOpen(p, phase) {
  var op = 1 - p.cq, a = phase < op ? Math.sin(Math.PI * phase / op) : 0;
  return p.gap + (1 - p.gap) * a * p.amp * 0.8;
}
function m4vDraw(s) {
  var V = s.vox, cv = V.cv; if (!cv || !cv.offsetParent) return;
  var W = Math.max(280, Math.floor(cv.parentNode.clientWidth || 300)), p = m4vCurP(s), v = M4V_BY[V.cur], ph = (V.t * M4V_FSHOW) % 1, m = V.swm || 1;
  /* 32 回目：顔を 2 つ（左：息の流れと声、右：振動体と定在波）。その下（広い画面では右）に ① 声帯の振動、② 定在波（まっすぐな管）とスペクトル */
  var lay = W >= 1000 ? 3 : (W >= 600 ? 2 : 1), GH = 150, GR = 118, TH = 3 * (W < 560 ? 84 : 70) + 44, SH = 150, k, f1, f2, H, L = {}, ms;
  var TOP = 24;
  /* 34 回目：上の段＝顔 2 つ（と「右の顔の定在波」）、下の段＝① 振動体｜② まっすぐな管｜③ スペクトル */
  if (lay === 1) {
    k = Math.min((W - 10) / 300, 1.2); ms = [8, TOP - 16, W - 16]; f2 = [(W - 300 * k) / 2, TOP + 84]; f1 = [(W - 300 * k) / 2, f2[1] + 345 * k + 34];   /* 37 回目：定在波の顔を先（上）に */
    var yb = f1[1] + 345 * k + 26; L.h1 = [8, W - 16, yb]; L.g = [8, yb + 16, W - 16]; L.gr = [8, yb + 16 + GH + 14, W - 16];
    var y3 = yb + 16 + GH + 14 + GR + 32; L.h2 = [8, W - 16, y3]; L.t = [8, y3 + 16, W - 16]; var y5 = y3 + 16 + TH + 22; L.h3 = [8, W - 16, y5]; L.sp = [8, y5 + 16, W - 16]; H = L.sp[1] + SH + 8;
  } else if (lay === 2) {
    k = Math.min((W - 30) / 600, 1.2); f2 = [W / 2 - 300 * k - 8, TOP]; f1 = [W / 2 + 8, TOP];   /* 37 回目：定在波の顔を左に */ ms = [8, TOP + 345 * k + 10, W - 16];
    var yb2 = TOP + 345 * k + 80, c1w = Math.round((W - 24) * 0.42), c2x = 16 + c1w, c2w = W - c2x - 8;
    L.h1 = [8, c1w, yb2]; L.g = [8, yb2 + 16, c1w]; L.gr = [8, yb2 + 16 + GH + 14, c1w];
    L.h2 = [c2x, c2w, yb2]; L.t = [c2x, yb2 + 16, c2w];
    var y6 = Math.max(yb2 + 16 + GH + 14 + GR, yb2 + 16 + TH) + 22; L.h3 = [8, W - 16, y6]; L.sp = [8, y6 + 16, W - 16]; H = L.sp[1] + SH + 8;
  } else {
    k = Math.min((W * 0.66 - 24) / 600, 1.25); f2 = [6, TOP]; f1 = [6 + 300 * k + 12, TOP];   /* 37 回目：定在波の顔を左に */
    var rx = f1[0] + 300 * k + 18; ms = [rx, TOP + 40, W - rx - 8];
    var yb3 = TOP + 345 * k + 26, cw1 = Math.round((W - 32) * 0.28), cw3 = Math.round((W - 32) * 0.3), cw2 = W - 32 - cw1 - cw3, x2 = 8 + cw1 + 8, x3 = x2 + cw2 + 8;
    L.h1 = [8, cw1, yb3]; L.g = [8, yb3 + 16, cw1]; L.gr = [8, yb3 + 16 + GH + 14, cw1];
    L.h2 = [x2, cw2, yb3]; L.t = [x2, yb3 + 16, cw2];
    L.h3 = [x3, cw3, yb3]; L.sp = [x3, yb3 + 22, cw3];
    H = Math.max(L.gr[1] + GR + 8, L.t[1] + TH + 8, L.sp[1] + SH + 8);
  }
  /* 「右の顔の定在波」の操作を図の中に置く（canvas のまわりのすき間を足す） */
  V.msel.style.left = (cv.offsetLeft + ms[0]) + 'px'; V.msel.style.top = (cv.offsetTop + ms[1]) + 'px'; V.msel.style.width = ms[2] + 'px';
  V.msel.classList.toggle('side', lay === 3);
  var mt = lay === 1 ? '上の顔の定在波' : '左の顔の定在波'; if (V.mlbl.textContent !== mt) V.mlbl.textContent = mt;
  var ctx = prep(cv, W, H); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  label(ctx, '息の流れと声', f1[0] + 150 * k, f1[1] - 12, { size: 12, bold: true, color: '#2d63b8' });
  label(ctx, (v.vibr ? '振動体と定在波（第 ' : '音のもとと共鳴（第 ') + m + ' 共鳴）', f2[0] + 150 * k, f2[1] - 12, { size: 12, bold: true, color: '#c9670c' });
  m4vAnat(ctx, p, v, ph, V.t, f1[0], f1[1], k, 0);
  m4vAnat(ctx, p, v, ph, V.t, f2[0], f2[1], k, m);
  var hd = function (tx, h, col) { var y = h[2]; ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.1; rrect(ctx, h[0], y - 9, h[1], 19, 6); ctx.fill(); ctx.restore(); label(ctx, tx, h[0] + h[1] / 2, y, { size: 11.5, bold: true, color: col }); };
  hd(lay === 3 ? '① 振動体（声帯）の振動' : '① 振動体（声帯）の振動をくわしく', L.h1, '#c0262d');
  hd('② 声道を、まっすぐな管（閉管）として見ると', L.h2, '#c9670c');
  hd(lay === 3 ? '③ 声のスペクトル' : '③ 声のスペクトル（声帯の音 × 声道の共鳴）', L.h3, '#1f7a52');
  m4vGlottis(ctx, p, v, ph, L.g[0], L.g[1], L.g[2], GH);
  m4vGraph(ctx, p, v, V.t, L.gr[0], L.gr[1], L.gr[2], GR);
  m4vTubes(ctx, p, V.t, L.t[0], L.t[1], L.t[2], W < 560, m);
  m4vSpec(ctx, v, L.sp[0], L.sp[1], L.sp[2], SH);
  var sl = (v.snd.f0 ? '声帯の動きは、実際の約 1/' + Math.round(v.snd.f0 / M4V_FSHOW / 10) * 10 + ' の速さで描いている（' + v.snd.f0 + ' Hz の声のとき）。' : 'ささやき声では、声帯は振動しない（すき間の広さが少し揺れるだけ）。') + '定在波もゆっくり描き、振れ幅は大きくしている。';
  if (V.slow.textContent !== sl) V.slow.textContent = sl;
  m4vChoirDraw(s);
}
/* ---------- 顔を横から切った図（左向き）。単位：横 300・縦 345 ---------- */
function m4vAnat(ctx, p, v, ph, t, ax, ay, k, sw) {   /* sw：0＝息の流れの図、1〜3＝振動体と定在波（第 sw 共鳴）の図（32 回目） */
  var P = function (x, y) { return [ax + x * k, ay + y * k]; };
  var j = p.jaw, L = p.lar, F = p.phar;
  ctx.save(); ctx.translate(ax, ay); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  /* 頭と首（皮ふ） */
  ctx.beginPath(); ctx.moveTo(200, 4);
  ctx.bezierCurveTo(140, 2, 100, 20, 92, 52); ctx.bezierCurveTo(90, 60, 86, 66, 84, 70); ctx.lineTo(80, 76);
  ctx.bezierCurveTo(74, 86, 60, 96, 52, 104); ctx.bezierCurveTo(49, 108, 54, 112, 64, 112);
  ctx.bezierCurveTo(67, 115, 66, 119, 64, 122); ctx.bezierCurveTo(62, 126, 63, 128, 66, 129);
  ctx.lineTo(67, 131 + j); ctx.bezierCurveTo(62, 134 + j, 63, 140 + j, 68, 142 + j);
  ctx.bezierCurveTo(70, 150 + j, 72, 160 + j, 82, 168 + j * 0.8); ctx.bezierCurveTo(95, 176 + j * 0.5, 115, 178 + j * 0.3, 126, 186);
  ctx.bezierCurveTo(134, 205, 128, 222 + L, 136, 232 + L); ctx.bezierCurveTo(140, 240 + L, 132, 250 + L, 132, 262 + L);   /* のどぼとけ */
  ctx.bezierCurveTo(132, 290, 130, 320, 130, 345); ctx.lineTo(236, 345);
  ctx.bezierCurveTo(234, 290, 236, 230, 248, 196); ctx.bezierCurveTo(278, 150, 284, 90, 270, 50); ctx.bezierCurveTo(256, 20, 230, 6, 200, 4); ctx.closePath();
  ctx.fillStyle = '#f4d3c2'; ctx.fill(); ctx.strokeStyle = '#b07d66'; ctx.lineWidth = 1.6; ctx.stroke();
  /* 空気の通り道（声道・鼻腔・気管） */
  var air = '#fffaf2', gy = 232 + L;                                            /* gy：声帯の高さ */
  var tract = function () {                                                      /* 口腔＋咽頭＋喉頭 */
    ctx.beginPath(); ctx.moveTo(66, 130 + j * 0.5);
    ctx.lineTo(70, 121); ctx.bezierCurveTo(90, 113, 120, 112, 145, 114);                      /* 上：かたい口がい */
    ctx.bezierCurveTo(160, 117 - p.vel * 6, 172, 112 - p.vel * 8, 180 + F * 0.4, 106);        /* 上：やわらかい口がい（上げると奥が広がる） */
    ctx.bezierCurveTo(186 + F * 0.6, 140, 184 + F * 0.6, 190, 180 + F * 0.4, gy - 18);      /* 後ろ：咽頭のかべ */
    ctx.lineTo(176, gy); ctx.lineTo(158, gy);
    ctx.lineTo(160, gy - 22); ctx.bezierCurveTo(158 - F * 0.4, 200, 160 - F * 0.4, 175, 158 - F * 0.3, 160);   /* 前：舌の根もと */
    ctx.bezierCurveTo(150, 142 + p.tng * 10, 115, 132 + p.tng * 14 + j * 0.5, 74, 136 + j * 0.8);              /* 下：舌の上の面 */
    ctx.closePath();
  };
  tract(); ctx.fillStyle = air; ctx.fill();
  /* 共鳴する空間をうすく光らせる（声の強さで脈打つ） */
  var pulse = 0.5 + 0.5 * Math.sin(TAU * t * 1.6);
  tract(); ctx.fillStyle = 'rgba(255,170,60,' + (0.1 + 0.22 * p.loud * (0.6 + 0.4 * pulse)) + ')'; ctx.fill();
  /* 鼻腔 */
  ctx.beginPath(); ctx.moveTo(62, 109); ctx.bezierCurveTo(72, 94, 100, 84, 140, 84); ctx.bezierCurveTo(160, 86, 172, 92, 178, 104);
  ctx.bezierCurveTo(170, 108, 160, 110, 145, 110); ctx.lineTo(72, 110); ctx.closePath(); ctx.fillStyle = air; ctx.fill();
  /* 気管（喉頭の下） */
  ctx.fillStyle = air; ctx.fillRect(158, gy, 18, 345 - gy);
  ctx.strokeStyle = 'rgba(176,125,102,.55)'; ctx.lineWidth = 1.2;
  for (var ry = gy + 22; ry < 343; ry += 9) { ctx.beginPath(); ctx.moveTo(158, ry); ctx.lineTo(176, ry); ctx.stroke(); }
  /* 舌 */
  ctx.beginPath(); ctx.moveTo(74, 137 + j * 0.8); ctx.bezierCurveTo(115, 133 + p.tng * 14 + j * 0.5, 150, 143 + p.tng * 10, 158 - F * 0.3, 161);
  ctx.bezierCurveTo(160 - F * 0.4, 175, 158 - F * 0.4, 200, 160, gy - 24);
  ctx.bezierCurveTo(140, gy - 30, 110, 175 + j * 0.6, 84, 160 + j * 0.8); ctx.bezierCurveTo(76, 152 + j, 72, 144 + j, 74, 137 + j * 0.8); ctx.closePath();
  ctx.fillStyle = '#e48d93'; ctx.fill(); ctx.strokeStyle = '#b75b63'; ctx.lineWidth = 1.2; ctx.stroke();
  /* 歯 */
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#9aa1ab'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.rect(68, 117, 6, 9); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.rect(70, 133 + j * 0.8, 6, 8); ctx.fill(); ctx.stroke();
  /* くちびる */
  ctx.strokeStyle = '#d4767e'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(64, 121); ctx.bezierCurveTo(61, 125, 62, 128, 67, 130); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(67, 132 + j); ctx.bezierCurveTo(62, 135 + j, 63, 140 + j, 68, 142 + j); ctx.stroke();
  /* かたい口がい（骨）とやわらかい口がい（軟口蓋） */
  ctx.strokeStyle = '#e9dfcc'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(72, 113); ctx.bezierCurveTo(95, 109, 120, 109, 145, 111); ctx.stroke();
  ctx.strokeStyle = '#c96f78'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(145, 112);
  var uvx = 166 + p.vel * 6, uvy = 133 - p.vel * 17; ctx.quadraticCurveTo(160, 114 - p.vel * 3, uvx, uvy); ctx.stroke();
  ctx.fillStyle = '#c96f78'; ctx.beginPath(); ctx.arc(uvx, uvy, 3, 0, TAU); ctx.fill();
  /* 喉頭蓋 */
  ctx.strokeStyle = '#e2c27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(161, gy - 22); ctx.quadraticCurveTo(164, gy - 36, 171, gy - 40); ctx.stroke();
  /* 甲状軟骨（のどぼとけ）と声帯 */
  ctx.strokeStyle = '#d7b98a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(148, gy - 16); ctx.lineTo(141, gy - 2); ctx.lineTo(148, gy + 16); ctx.stroke();
  var op = v.k === 'whisper' ? p.gap * 0.7 : m4vOpen(p, ph), th = 3 + p.fold * 3;
  ctx.fillStyle = '#d23c43';
  ctx.beginPath(); ctx.moveTo(158, gy - th); ctx.lineTo(167 - op * 4, gy); ctx.lineTo(158, gy + th); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(176, gy - th); ctx.lineTo(167 + op * 4, gy); ctx.lineTo(176, gy + th); ctx.closePath(); ctx.fill();
  if (!sw) {
  /* 息の流れ（下から上へ、口から外へ） */
  var am = p.aim || 0;   /* 合唱の声：息（響き）を軟口蓋に当てるように、のどから上へ向かい、軟口蓋のあたりを通って口へ（34 回目） */
  var path = [[167, 345], [167, gy + 4], [167, gy - 8], [172 + F * 0.2, 190], [170 + am * 2, 150 - am * 24], [140 + am * 12, 128 + p.tng * 6 - am * 10], [100, 126 + j * 0.4 - am * 3], [68, 131 + j * 0.5], [30, 131 + j * 0.5]];
  var segL = [], tot = 0; for (var i = 1; i < path.length; i++) { var d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segL.push(d); tot += d; }
  var nP = 14, sp = 70 * (v.k === 'whisper' || v.k === 'husky' ? 1.25 : 1);
  ctx.fillStyle = 'rgba(70,130,220,.75)';
  for (var q = 0; q < nP; q++) {
    var dd = ((t * sp + q * tot / nP) % tot), ii = 0; while (ii < segL.length - 1 && dd > segL[ii]) { dd -= segL[ii]; ii++; }
    var u = dd / segL[ii], x = path[ii][0] + (path[ii + 1][0] - path[ii][0]) * u, y = path[ii][1] + (path[ii + 1][1] - path[ii][1]) * u;
    if (ii >= 2) y += (v.k === 'whisper' || v.k === 'husky' ? Math.sin(q * 7.3 + t * 9) * 1.6 : 0);
    ctx.beginPath(); ctx.arc(x, y, 1.9, 0, TAU); ctx.fill();
  }
  }
  ctx.restore();
  if (sw) m4vAnatSW(ctx, p, v, ph, t, ax, ay, k, sw, gy, j, F);
  /* 口から出る声（音波） */
  var m = P(60, 131 + j * 0.5);
  for (var r = 0; r < 3; r++) {
    var rr = ((t * 0.9 + r / 3) % 1), R = (10 + rr * 40) * k;
    ctx.save(); ctx.strokeStyle = 'rgba(224,123,24,' + ((1 - rr) * 0.8 * p.loud) + ')'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(m[0], m[1], R, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke(); ctx.restore();
  }
  /* 名前（引き出し線つき） */
  var lab = function (tx, x, y, lx, ly, o) {
    var a = P(x, y), b = P(lx, ly);
    ctx.save(); ctx.strokeStyle = 'rgba(60,66,76,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.fillStyle = '#3a414c'; ctx.beginPath(); ctx.arc(a[0], a[1], 2, 0, TAU); ctx.fill(); ctx.restore();
    label(ctx, tx, b[0], b[1] - 7, Object.assign({ size: 10.5, bold: true, color: '#2a2f37' }, o || {}));
  };
  var inl = function (tx, x, y) { var a = P(x, y); label(ctx, tx, a[0], a[1], { size: 10.5, bold: true, color: '#2a2f37' }); };
  if (!sw) {
  inl('鼻腔', 118, 98);
  inl('口腔', 108, 122 + j * 0.45);
  lab('舌', 118, 150 + j * 0.5, 105, 205);
  lab('軟口蓋', uvx - 6, uvy - 6, 215, 92);
  lab('咽頭', 178 + F * 0.4, 165, 228, 150);
  lab('喉頭蓋', 170, gy - 38, 228, 196);
  lab('声帯', 172, gy, 228, gy + 6, { color: '#c0262d' });
  lab('のどぼとけ（喉頭）', 140, gy, 70, gy + 28);
  lab('気管', 167, 300, 226, 300);
  label(ctx, '↑ 肺からの息', P(196, 336)[0], P(196, 336)[1], { size: 10.5, bold: true, color: '#2d63b8' });
  }
  /* その声の特徴の矢印 */
  var note = [];
  if (p.lar > 4) note.push(['喉頭を下げる ↓', 70, gy + 52]);
  if (p.vel > 0.8) note.push(['軟口蓋を上げる ↑', 215, 62]);
  if (am > 0.5) note.push(['息を軟口蓋に当てる ↘', 112, 74]);
  if (p.jaw > 12) note.push(['口を縦に開く ↕', 34, 205]);
  if (!sw) note.forEach(function (n) { var a = P(n[1], n[2]); label(ctx, n[0], a[0], a[1], { size: 10.5, bold: true, color: '#c9670c' }); });
}
/* ---------- 2 つ目の顔：振動体（声帯）と、声道の中の定在波 ----------
   声道の中心線（声帯 → 咽頭 → 口の中 → くちびる）にそって、空気の変位の定在波を描く。声帯側は節、くちびる側は腹（閉管） */
function m4vAnatSW(ctx, p, v, ph, t, ax, ay, k, m, gy, j, F) {
  var P = function (x, y) { return [ax + x * k, ay + y * k]; };
  /* 中心線を細かく区切る */
  var pts = [], i, N = 60, q = function (a, c, b, u) { return (1 - u) * (1 - u) * a + 2 * (1 - u) * u * c + u * u * b; };
  var A0 = [167, gy - 4], A1 = [171 + F * 0.2, 190], C1 = [177, 135], A2 = [150, 128 + p.tng * 6], C2 = [110, 124 + j * 0.4], A3 = [72, 131 + j * 0.5];
  for (i = 0; i <= 20; i++) pts.push([A0[0] + (A1[0] - A0[0]) * i / 20, A0[1] + (A1[1] - A0[1]) * i / 20]);
  for (i = 1; i <= N; i++) pts.push([q(A1[0], C1[0], A2[0], i / N), q(A1[1], C1[1], A2[1], i / N)]);
  for (i = 1; i <= N; i++) pts.push([q(A2[0], C2[0], A3[0], i / N), q(A2[1], C2[1], A3[1], i / N)]);
  var len = [0]; for (i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  var S = len[len.length - 1], nrm = pts.map(function (pt, i) {
    var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    return [-dy / d, dx / d];
  });
  var w = p.wsp || 0, u0 = w * (1 - 1 / M4V_WSP[m - 1]);   /* ささやき声：節が口の方へ u0 だけずれる（声帯の所は少し動く） */
  var amp = function (i) { return Math.sin((2 * m - 1) * Math.PI / 2 * (len[i] / S - u0) / (1 - u0)); }, A = 6.5;
  var c = Math.cos(TAU * 0.5 * (2 * m - 1) * t) * (1 - w + w * (0.25 + 0.75 * Math.abs(Math.sin(t * 2.3) * Math.sin(t * 1.7 + 1))));   /* ささやき声：雑音でゆすられるので、大きさが不規則に変わる */
  ctx.save(); ctx.translate(ax, ay); ctx.scale(k, k); ctx.lineJoin = 'round';
  /* 包み線（点線）といまの形（太線） */
  ctx.setLineDash([2.5, 2]); ctx.strokeStyle = 'rgba(224,123,24,.75)'; ctx.lineWidth = 1.1;
  [-1, 1].forEach(function (sg) { ctx.beginPath(); pts.forEach(function (pt, i) { var a = sg * A * amp(i); if (i) ctx.lineTo(pt[0] + nrm[i][0] * a, pt[1] + nrm[i][1] * a); else ctx.moveTo(pt[0], pt[1]); }); ctx.stroke(); });
  ctx.setLineDash([]); ctx.strokeStyle = '#e07b18'; ctx.lineWidth = 2.4; ctx.beginPath();
  pts.forEach(function (pt, i) { var a = A * amp(i) * c; if (i) ctx.lineTo(pt[0] + nrm[i][0] * a, pt[1] + nrm[i][1] * a); else ctx.moveTo(pt[0], pt[1]); }); ctx.stroke();
  /* 振動体（声帯）：赤く光らせ、振動の印 */
  var op = v.vibr ? m4vOpen(p, ph) : 0;
  ctx.fillStyle = 'rgba(210,60,67,' + (0.18 + 0.25 * op) + ')'; ctx.beginPath(); ctx.arc(167, gy, 13, 0, TAU); ctx.fill();
  if (v.vibr) { ctx.strokeStyle = '#d23c43'; ctx.lineWidth = 1.4; [-1, 1].forEach(function (sd) { for (var r = 0; r < 2; r++) { var x = 167 + sd * (17 + r * 4 + op * 2); ctx.beginPath(); ctx.moveTo(x, gy - 4); ctx.quadraticCurveTo(x + sd * 2, gy, x, gy + 4); ctx.stroke(); } }); }
  ctx.restore();
  /* 節と腹 */
  var at = function (u) { var target = u * S, i = 0; while (i < len.length - 1 && len[i] < target) i++; return i; };
  for (var n = 0; n <= 2 * m - 1; n++) {
    var u = u0 + (1 - u0) * n / (2 * m - 1), ii = at(u), pt = pts[ii], tg = nrm[ii], isN = n % 2 === 0, vert = Math.abs(tg[0]) > Math.abs(tg[1]);
    var sp = P(pt[0], pt[1]); ctx.save(); ctx.fillStyle = isN ? '#3a414c' : '#c9670c'; ctx.beginPath(); ctx.arc(sp[0], sp[1], 3, 0, TAU); ctx.fill(); ctx.restore();
    if (n === 0 && !w) continue;   /* 声帯の所の節は、下の「振動体」の名前で示す */
    var lp = vert ? P(pt[0] + 16, pt[1]) : P(pt[0], pt[1] - 13);
    label(ctx, isN ? '節' : '腹', lp[0], lp[1], { size: 10.5, bold: true, color: isN ? '#3a414c' : '#c9670c' });
  }
  var g1 = P(186, gy + 4), g2 = P(186, gy + 18), g3 = P(18, 232), g4 = P(18, 246), g5 = P(18, 260);
  if (v.vibr) {
    label(ctx, '振動体：声帯', g1[0], g1[1], { size: 11, bold: true, color: '#c0262d', align: 'left' });
    label(ctx, '（ここで音が生まれる。節）', g2[0], g2[1], { size: 9.5, color: '#c0262d', align: 'left' });
    label(ctx, '定在波：声道の中', g3[0], g3[1], { size: 11, bold: true, color: '#c9670c', align: 'left' });
    label(ctx, '声帯側＝節、くちびる側＝腹', g4[0], g4[1], { size: 9.5, color: '#c9670c', align: 'left' });
  } else {   /* ささやき声：振動体はない。音のもとは息の乱れ（雑音） */
    label(ctx, '振動体はない', g1[0], g1[1], { size: 11, bold: true, color: '#c0262d', align: 'left' });
    label(ctx, '（すき間を通る息の乱れ＝雑音）', g2[0], g2[1], { size: 9.5, color: '#c0262d', align: 'left' });
    label(ctx, '共鳴：声道の中', g3[0], g3[1], { size: 11, bold: true, color: '#c9670c', align: 'left' });
    label(ctx, '雑音で不規則にゆすられる', g4[0], g4[1], { size: 9.5, color: '#c9670c', align: 'left' });
    label(ctx, '声帯側が開き、節が口側へずれる', g5[0], g5[1], { size: 9.5, color: '#c9670c', align: 'left' });
  }
}
/* ---------- 声帯を上から見た図（上が前＝のどぼとけ側） ---------- */
function m4vGlottis(ctx, p, v, ph, x, y, w, h) {
  var cx = x + w / 2, top = y + 30, bot = y + h - 12, len = bot - top;
  label(ctx, '声帯を上から見た図', cx, y + 8, { size: 11.5, bold: true, color: '#2a2f37' });
  ctx.save();
  ctx.fillStyle = '#f2c2bd'; ctx.beginPath(); ctx.ellipse(cx, (top + bot) / 2, Math.min(w / 2 - 4, 70), len / 2 + 10, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2b1b1d';
  var op = v.k === 'whisper' ? 0 : m4vOpen(p, ph) - p.gap, half = function (u) {   /* u：前（0）〜後ろ（1） */
    var base = u * 26 * op * (v.vibr ? 1 : 0), post = (v.k === 'whisper' ? p.gap * 30 : p.gap * 22) * Math.pow(u, 2.2);
    return base + post + (v.k === 'whisper' ? Math.sin(ph * TAU * 3) * 0.6 : 0);
  };
  ctx.beginPath(); var N = 24, i, u;
  for (i = 0; i <= N; i++) { u = i / N; ctx.lineTo(cx - half(u), top + u * len); }
  for (i = N; i >= 0; i--) { u = i / N; ctx.lineTo(cx + half(u), top + u * len); }
  ctx.closePath(); ctx.fill();
  /* 声帯（白いひだ。厚い声ほど太く） */
  var fw = 8 + p.fold * 12;
  [-1, 1].forEach(function (sd) {
    ctx.beginPath();
    for (i = 0; i <= N; i++) { u = i / N; ctx.lineTo(cx + sd * half(u), top + u * len); }
    for (i = N; i >= 0; i--) { u = i / N; ctx.lineTo(cx + sd * (half(u) + fw * (0.5 + 0.5 * u)), top + u * len); }
    ctx.closePath(); ctx.fillStyle = '#fbf3ee'; ctx.fill(); ctx.strokeStyle = '#c99a94'; ctx.lineWidth = 1; ctx.stroke();
  });
  ctx.restore();
  label(ctx, '前（のどぼとけ側）', cx, top - 8, { size: 9.5, color: '#5b6470' });
  label(ctx, '後ろ', cx, bot + 6, { size: 9.5, color: '#5b6470' });
}
/* ---------- 声帯のすき間の広さの時間変化 ---------- */
function m4vGraph(ctx, p, v, t, x, y, w, h) {
  label(ctx, '声帯のすき間の広さ（時間変化）', x + w / 2, y + 2, { size: 11, bold: true, color: '#2a2f37' });
  var gx0 = x + 8, gx1 = x + w - 8, gy0 = y + 18, gy1 = y + h - 18, span = 3 / M4V_FSHOW;
  ctx.save(); ctx.fillStyle = '#f7f9fb'; ctx.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
  ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx0, gy1 + 0.5); ctx.lineTo(gx1, gy1 + 0.5); ctx.stroke();
  var Y = function (o) { return gy1 - o * (gy1 - gy0 - 6); }, t0 = t - span;
  /* 閉じている時間をうすく塗る */
  if (v.vibr && p.gap < 0.02) {
    ctx.fillStyle = 'rgba(210,60,67,.12)';
    for (var c = Math.floor(t0 * M4V_FSHOW) - 1; c <= Math.ceil(t * M4V_FSHOW); c++) {
      var a0 = (c + 1 - p.cq) / M4V_FSHOW, a1 = (c + 1) / M4V_FSHOW, X0 = gx0 + (a0 - t0) / span * (gx1 - gx0), X1 = gx0 + (a1 - t0) / span * (gx1 - gx0);
      X0 = clamp(X0, gx0, gx1); X1 = clamp(X1, gx0, gx1); if (X1 > X0) ctx.fillRect(X0, gy0, X1 - X0, gy1 - gy0);
    }
  }
  ctx.strokeStyle = '#d23c43'; ctx.lineWidth = 2.2; ctx.beginPath();
  for (var i = 0; i <= 200; i++) {
    var tt = t0 + span * i / 200, o = v.vibr ? m4vOpen(p, ((tt * M4V_FSHOW) % 1 + 1) % 1) : p.gap * 0.8 + 0.03 * Math.sin(tt * 37) * Math.sin(tt * 13);
    var X = gx0 + (gx1 - gx0) * i / 200; if (i) ctx.lineTo(X, Y(o)); else ctx.moveTo(X, Y(o));
  }
  ctx.stroke(); ctx.restore();
  label(ctx, '0（閉じている）', gx0 + 2, gy1 + 9, { size: 9.5, color: '#5b6470', align: 'left' });
  label(ctx, '時間 →', gx1, gy1 + 9, { size: 9.5, color: '#5b6470', align: 'right' });
  if (v.vibr && p.gap < 0.02) label(ctx, '赤い帯：閉じている時間', gx1, gy0 - 8 + 18, { size: 9.5, color: '#b0262d', align: 'right' });
}
/* ---------- 4 人の声の高さ（合唱） ---------- */
function m4vChoirDraw(s) {
  var V = s.vox, cv = V.ccv; if (!cv || !cv.offsetParent) return;
  var W = Math.max(280, Math.floor(cv.parentNode.clientWidth || 300)), H = W < 560 ? 250 : 260, ctx = prep(cv, W, H);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  var x0 = 54, x1 = W - 12, y0 = 26, y1 = H - 42, span = 2, t = V.t, CM = 80;   /* 縦：±80 セント */
  label(ctx, '4 人の声の高さ（ビブラートによる揺れ）', (x0 + x1) / 2, 10, { size: 11.5, bold: true, color: '#2a2f37' });
  var Y = function (c) { return (y0 + y1) / 2 - c / CM * (y1 - y0) / 2; };
  ctx.save(); ctx.strokeStyle = '#e1e5ea'; ctx.lineWidth = 1;
  [-60, -30, 0, 30, 60].forEach(function (c) { ctx.beginPath(); ctx.moveTo(x0, Y(c) + 0.5); ctx.lineTo(x1, Y(c) + 0.5); ctx.stroke(); });
  ctx.restore();
  [-60, 0, 60].forEach(function (c) { label(ctx, (c > 0 ? '+' : c < 0 ? '−' : '') + Math.abs(c), x0 - 6, Y(c), { size: 9.5, color: '#5b6470', align: 'right' }); });
  label(ctx, 'セント', 8, y0 - 6, { size: 9.5, color: '#5b6470', align: 'left' });
  label(ctx, '時間 →（2 秒）', x1, y1 + 14, { size: 9.5, color: '#5b6470', align: 'right' });
  var cols = ['#2f6fd0', '#d23c43', '#2e9a5a', '#c9670c'];
  for (var i = 0; i < 4; i++) {
    var o = m4vChoirO(V.choir, i);
    ctx.save(); ctx.strokeStyle = cols[i]; ctx.lineWidth = 2; ctx.beginPath();
    for (var n = 0; n <= 240; n++) {
      var tt = t - span + span * n / 240, dv = o.vib * (1 + 0.12 * Math.sin(TAU * 0.5 * tt + o.vph));
      var rel = 1 + dv * Math.sin(TAU * o.vr * tt + o.vph) + 0.003 * Math.sin(TAU * 1.25 * tt + 1 + o.vph), c = o.cents + 1200 * Math.log2(rel);
      var X = x0 + (x1 - x0) * n / 240; if (n) ctx.lineTo(X, Y(c)); else ctx.moveTo(X, Y(c));
    }
    ctx.stroke(); ctx.restore();
  }
  label(ctx, '4 人の声を 4 色で表示。線がそろうほど、声が溶け合う', (x0 + x1) / 2, y1 + 32, { size: 9.5, color: '#5b6470' });
}
/* ---------- 声のスペクトル：声帯の音の倍音 × のど・口の共鳴（フォルマント） ---------- */
function m4vSpec(ctx, v, x, y, w, h) {
  var o = v.snd, R = m3BankRes(o.f0, o.set), FM = 5000, fx0 = x + 10, fx1 = x + w - 10, fy0 = y + 26, fy1 = y + h - 18;
  ctx.save(); ctx.fillStyle = '#0d1a14'; rrect(ctx, x, y, w, h, 8); ctx.fill(); ctx.restore();
  label(ctx, w < 480 ? '緑：声に含まれる音　オレンジ：のど・口の共鳴' : '緑の線：声に含まれる音　オレンジ：のど・口の共鳴（② の定在波で強まる振動数）', x + 8, y + 12, { size: 9, color: 'rgba(190,240,215,.75)', align: 'left', halo: false });
  var XF = function (f) { return fx0 + f / FM * (fx1 - fx0); }, env = [], mx = 0, i;
  for (i = 0; i <= 200; i++) { var g = m3OpGain(R, FM * i / 200 + 1); env.push(g); mx = Math.max(mx, g); }
  ctx.save(); ctx.strokeStyle = 'rgba(255,170,60,.9)'; ctx.lineWidth = 1.6; ctx.beginPath();
  env.forEach(function (g, i) { var X = XF(FM * i / 200), Y = fy1 - g / mx * (fy1 - fy0); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke();
  if (!o.f0) { ctx.fillStyle = 'rgba(125,255,180,.35)'; ctx.lineTo(XF(FM), fy1); ctx.lineTo(XF(0), fy1); ctx.closePath(); ctx.fill(); }   /* ささやき声：とびとびではなく、すべての振動数 */
  ctx.restore();
  if (o.f0) {
    var bars = [], bm = 0;
    for (var n = 1; n * o.f0 <= FM; n++) { var a = Math.pow(n, -o.tilt) * m3OpGain(R, n * o.f0); bars.push([n * o.f0, a]); bm = Math.max(bm, a); }
    ctx.save(); ctx.strokeStyle = '#7dffb4'; ctx.lineWidth = 2.4; ctx.shadowColor = '#7dffb4'; ctx.shadowBlur = 5;
    bars.forEach(function (b) { var X = Math.round(XF(b[0])) + 0.5; ctx.beginPath(); ctx.moveTo(X, fy1); ctx.lineTo(X, fy1 - b[1] / bm * (fy1 - fy0)); ctx.stroke(); });
    ctx.restore();
  }
  ctx.save(); ctx.strokeStyle = 'rgba(120,220,170,.35)'; ctx.beginPath(); ctx.moveTo(fx0, fy1 + 0.5); ctx.lineTo(fx1, fy1 + 0.5); ctx.stroke(); ctx.restore();
  [0, 1000, 2000, 3000, 4000].forEach(function (f) { label(ctx, String(f), XF(f), fy1 + 9, { size: 9, color: 'rgba(190,240,215,.8)', halo: false }); });
  label(ctx, '5000 Hz', fx1 + 4, fy1 + 9, { size: 9, color: 'rgba(190,240,215,.8)', align: 'right', halo: false });
}
/* ---------- 声道を、まっすぐな閉管として描く（声帯側＝閉じた端、くちびる側＝開いた端） ---------- */
/* 空気の変位の定在波：閉じた端は節、開いた端は腹。第 m 共鳴：L = (2m − 1)λ/4、f = (2m − 1)V/(4L)。V = 340 m/s、L = 0.17 m */
var M4V_TUBE = { L: 0.17, V: 340 };
function m4vTubes(ctx, p, t, x, y, w, nar, sel) {
  /* 33 回目：顔の図と同じ向きに。左＝くちびる側（開いた端＝自由端）、右＝声帯側（閉じた端＝固定端） */
  var Lm = M4V_TUBE.L + p.lar * 0.001, rowH = nar ? 84 : 70, x0 = x + (nar ? 10 : 70), x1 = x + w - (nar ? 10 : 64);   /* 喉頭を下げると声道が長くなる（1 単位 ≒ 1 mm） */
  var sh = nar || w < 520;
  label(ctx, sh ? 'くちびる側（自由端）' : 'くちびる側（開いた端＝自由端）', x0, y + 6, { size: 9.5, bold: true, color: '#2d63b8', align: 'left' });
  label(ctx, sh ? '声帯側（固定端）' : '声帯側（閉じた端＝固定端）', x1, y + 6, { size: 9.5, bold: true, color: '#c0262d', align: 'right' });
  for (var m = 1; m <= 3; m++) {
    var wq = p.wsp || 0, u0 = wq * (1 - 1 / M4V_WSP[m - 1]), cy = y + 20 + rowH * (m - 1) + rowH / 2 - 6, hh = 17, f = (2 * m - 1) * M4V_TUBE.V / (4 * Lm) * (1 + wq * (M4V_WSP[m - 1] - 1));   /* ささやき声は共鳴が高い */
    if (m === sel) { ctx.save(); ctx.fillStyle = 'rgba(224,123,24,.1)'; rrect(ctx, x + 2, cy - hh - 16, w - 4, 2 * hh + (nar ? 40 : 30), 6); ctx.fill(); ctx.restore(); }   /* 顔の図に描いている共鳴 */
    ctx.save(); ctx.fillStyle = '#fffaf2'; ctx.fillRect(x0, cy - hh, x1 - x0, 2 * hh);
    ctx.strokeStyle = '#b07d66'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, cy - hh); ctx.lineTo(x1, cy - hh); ctx.lineTo(x1, cy + hh); ctx.lineTo(x0, cy + hh); ctx.stroke();
    ctx.fillStyle = '#d23c43'; if (wq > 0.5) { ctx.fillRect(x1, cy - hh, 5, hh * 0.6); ctx.fillRect(x1, cy + hh * 0.4, 5, hh * 0.6); } else ctx.fillRect(x1, cy - hh, 5, 2 * hh); ctx.restore();   /* 声帯は右の端（ささやき声は少し開いている） */
    var A = hh * 0.82, kx = function (xx) { return (2 * m - 1) * Math.PI / 2 * ((x1 - xx) / (x1 - x0) - u0) / (1 - u0); }, c = Math.cos(TAU * 0.5 * (2 * m - 1) * t) * (1 - wq + wq * (0.25 + 0.75 * Math.abs(Math.sin(t * 2.3) * Math.sin(t * 1.7 + 1))));   /* 右の端からの距離で：右＝節、左＝腹 */
    ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = 'rgba(224,123,24,.55)'; ctx.lineWidth = 1.2;
    [-1, 1].forEach(function (sg) { ctx.beginPath(); for (var i = 0; i <= 120; i++) { var xx = x0 + (x1 - x0) * i / 120, yy = cy - sg * A * Math.sin(kx(xx)); if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke(); });
    ctx.setLineDash([]); ctx.strokeStyle = '#e07b18'; ctx.lineWidth = 2.4; ctx.beginPath();
    for (var i = 0; i <= 120; i++) { var xx = x0 + (x1 - x0) * i / 120, yy = cy - A * c * Math.sin(kx(xx)); if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
    ctx.stroke(); ctx.restore();
    for (var j = 0; j < m; j++) { var xn = x1 - (x1 - x0) * (u0 + (1 - u0) * (2 * j) / (2 * m - 1)); label(ctx, '節', xn - (j || wq > 0.5 ? 0 : 9), cy + hh + 8, { size: 9, bold: true, color: '#5b6470' }); }
    for (j = 0; j < m; j++) { var xa = x1 - (x1 - x0) * (u0 + (1 - u0) * (2 * j + 1) / (2 * m - 1)); label(ctx, '腹', xa + (j === m - 1 ? 8 : 0), cy - hh - 7, { size: 9, bold: true, color: '#5b6470' }); }
    var nm = ['第 1 共鳴', '第 2 共鳴', '第 3 共鳴'][m - 1], q = ['λ/4', '3λ/4', '5λ/4'][m - 1];
    if (nar) label(ctx, nm + '：L = ' + q + '　f ≈ ' + Math.round(f / 10) * 10 + ' Hz', x0 + 18, cy + hh + 21, { size: 9, bold: true, color: '#c9670c', align: 'left' });
    else { label(ctx, nm, x + 34, cy - 7, { size: 10.5, bold: true, color: '#2a2f37' }); label(ctx, 'L = ' + q, x + 34, cy + 8, { size: 9.5, color: '#5b6470' }); label(ctx, '≈ ' + Math.round(f / 10) * 10 + ' Hz', x1 + 36, cy, { size: 10.5, bold: true, color: '#c9670c' }); }
  }
  label(ctx, (p.wsp > 0.5 ? 'ささやき声：声帯側が少し開いているので、共鳴は高め（第 1 共鳴で約 1.45 倍）' : '空気の変位の定在波。L ≈ ' + Math.round(Lm * 100) + ' cm、音速 340 m/s、f = (2m − 1)V/(4L)'), x + w / 2, y + 20 + rowH * 3 + 4, { size: nar ? 8.5 : 9.5, color: '#5b6470' });
}
