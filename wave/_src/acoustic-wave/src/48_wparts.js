/* ===== 48_wparts.js ===== */
/* =========================================================================
   48_wparts.js … 波の図の小さな部品（wave-basics の 50_m1.js・52_m1s2.js から写した。直すときは両方を見る）
   ========================================================================= */
'use strict';
var DEFS = {};
var WCOL = { wave: '#7a3b12', yt: '#1c6b8f', A: '#1663b5', B: '#c9670c', dim: '#14171c', circ: '#8d9097', src: '#2b323c', cut: '#e07b18' };
/* 有効数字 n けた */
function sig(x, n) {
  if (!isFinite(x)) return '—';
  if (x === 0) return '0';
  n = n || 2;
  var e = Math.floor(Math.log(Math.abs(x)) / Math.LN10), d = Math.max(0, n - 1 - e);
  return x.toFixed(Math.min(6, d));
}
/* 寸法（横）。両矢印＋名前 */
function dimH(ctx, x1, x2, y, col, name, opt) {
  opt = opt || {};
  if (Math.abs(x2 - x1) < 8) return null;
  var a = Math.min(x1, x2), b = Math.max(x1, x2);
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(a + 1, y); ctx.lineTo(b - 1, y); ctx.stroke();
  [[a, 1], [b, -1]].forEach(function (q) { ctx.beginPath(); ctx.moveTo(q[0], y); ctx.lineTo(q[0] + 7 * q[1], y - 3.6); ctx.lineTo(q[0] + 7 * q[1], y + 3.6); ctx.closePath(); ctx.fill(); });
  if (opt.ticks !== false) { ctx.setLineDash([2, 3]); ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(a, y - 6); ctx.lineTo(a, opt.y2 !== undefined ? opt.y2 : y + 6); ctx.moveTo(b, y - 6); ctx.lineTo(b, opt.y2 !== undefined ? opt.y2 : y + 6); ctx.stroke(); }
  ctx.restore();
  return sym(ctx, name, (a + b) / 2, opt.below ? y + 12 : y - 11, { size: 15, color: col });
}
/* 寸法（縦） */
function dimV(ctx, x, y1, y2, col, name, side) {
  if (Math.abs(y2 - y1) < 8) return null;
  var a = Math.min(y1, y2), b = Math.max(y1, y2);
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(x, a + 1); ctx.lineTo(x, b - 1); ctx.stroke();
  [[a, 1], [b, -1]].forEach(function (q) { ctx.beginPath(); ctx.moveTo(x, q[0]); ctx.lineTo(x - 3.6, q[0] + 7 * q[1]); ctx.lineTo(x + 3.6, q[0] + 7 * q[1]); ctx.closePath(); ctx.fill(); });
  ctx.restore();
  return sym(ctx, name, x + (side || 1) * 11, (a + b) / 2, { size: 15, color: col });
}
/* 媒質の点（玉） */
/* 青い矢印と言葉。右向き（dir 1）は「→ 波の進む向き」、左向き（−1）は「波の進む向き ←」の順（2026-12-27 千葉さん）。(x, y) は全体の中央 */
function goTag(ctx, x, y, dir, sz) {
  sz = sz || 13; ctx.save(); ctx.font = '700 ' + sz + 'px ' + FONT; var w = ctx.measureText('波の進む向き').width, a = sz * 2.6, l = x - (a + 7 + w) / 2; ctx.restore();
  if (dir > 0) arrow(ctx, l, y, l + a, y, 'vel', COL.vel); else arrow(ctx, l + w + 7 + a, y, l + w + 7, y, 'vel', COL.vel); label(ctx, '波の進む向き', dir > 0 ? l + a + 7 : l, y, { size: sz, bold: true, color: COL.vel, align: 'left' });
}
/* 小さな玉。1 度だけ描いた絵を覚えて、はりつける（毎コマ 100 個ものグラデーションを作ると重い。2026-12-27） */
var _bead = {};
function bead(ctx, x, y, r, col) {
  var k = r + col, c = _bead[k], q = 3, R = Math.ceil(r + 1.5);
  if (!c) {
    c = _bead[k] = document.createElement('canvas'); c.width = c.height = 2 * R * q; var g = c.getContext('2d'); g.scale(q, q); g.translate(R, R);
    var gr = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.35, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(20,23,28,.35)'; g.lineWidth = 0.8; g.stroke();
  }
  ctx.drawImage(c, x - R, y - R, 2 * R, 2 * R);
}
/* 山の位置 */
function crestsOf(f, x0, x1, dx, amin) {
  var out = [], y0 = f(x0), y1 = f(x0 + dx);
  for (var x = x0 + dx; x < x1 - dx; x += dx) {
    var y2 = f(x + dx);
    if (y1 >= y0 && y1 > y2 && y1 >= amin) {
      var den = y0 - 2 * y1 + y2, off = den !== 0 ? 0.5 * (y0 - y2) / den : 0;   /* 放物線でなめらかに */
      out.push(x + off * dx);
    }
    y0 = y1; y1 = y2;
  }
  return out;
}
/* ★ の印 */
function starShape(ctx, x, y, r, col) {
  ctx.save(); ctx.beginPath();
  for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
}
/* 数の書き方：有効数字 2 けた以上で、書いた数が本当の値と同じになるだけのけた数（0.50、1.0、1.25、0.80） */
function num2(x) { var s = sig(x, 2), n = 2; while (Math.abs(parseFloat(s) - x) > 1e-9 && n < 6) s = sig(x, ++n); return s; }
/* 「1 つだけ選ぶ」ボタンの組。items：[[値, 文字], …]。get() と同じ値のボタンに印 */
function segBtns(host, name, items, get, set) {
  var sg = el('div', 'seg'); sg.setAttribute('role', 'group'); sg.setAttribute('aria-label', name);
  var bs = items.map(function (it) { var b = el('button', 'b', mathify(it[1])); b.type = 'button'; b.addEventListener('click', function () { set(it[0]); }); sg.appendChild(b); return b; });
  host.appendChild(sg);
  sg.sync = function () { bs.forEach(function (b, i) { var on = get() === items[i][0]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); };
  sg.sync(); return sg;
}
/* 立体の図の枠の右下に、小さく（2026-12-27 千葉さん）。せまくて入らない幅のときだけ、枠の下に出す（19_wave2.css） */
function dragNote(box, blank) { box.classList.add('hasnote'); if (blank) box.classList.add('blank'); box.appendChild(el('p', 'dragnote', blank ? '' : 'ドラッグして<wbr>視点を動かせます')); }      /* blank：となりの図と高さをそろえるための空き */
/* 「表示」のパネル（2026-12-28 千葉さん）：図に何を描くかを選ぶボタンを、種類ごとの組にまとめ、▶ スタートの行のすぐ上に置く。▶ スタートの行は、いつも図のすぐ上。
   groups：[[組の名前, [ボタン…]], …]。「すべて最初の設定に戻す」はパネルの右下 */
function viewPanel(s, groups) {
  var p = el('div', 'vpanel'), b = el('div', 'vpb'); p.setAttribute('role', 'group'); p.setAttribute('aria-label', '図に表示するもの'); p.appendChild(el('span', 'vph', '<i>表</i><i>示</i>')); p.appendChild(b);
  s.vpg = groups.map(function (g) { var d = el('div', 'vpg'), r = el('span', 'vpr'); if (g[0]) d.appendChild(el('span', 'vpl', g[0])); g[1].forEach(function (x) { r.appendChild(x); }); d.appendChild(r); b.appendChild(d); return d; });
  b.appendChild(s.bDef); s.row1b.hidden = true; s.L.querySelector('.playbar').insertAdjacentElement('beforebegin', p); return p;
}
/* 中のボタンが全部かくれている組は、名前もかくす */
function vpSync(s) { (s.vpg || []).forEach(function (d) { d.hidden = ![].some.call(d.querySelector('.vpr').children, function (c) { return c.style.display !== 'none' && !c.hidden; }); }); }
/* 「すべて最初の設定に戻す」を、▶ スタートの行の右端に（「表示」のない節） */
function defAtEnd(s) { s.L.querySelector('.playbar').appendChild(s.bDef); s.row1b.hidden = true; }
function setChk(b, on) { b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
/* 図の下（欄外）：ゆっくり描く倍率 */
function slowSet(p, text) {      /* 「実際の約 1/〇 の速さ」の文だけは小さく、うしろに。波面の色などの説明は、読める大きさのまま前に */
  var m = /^※ ([^。]*実際の[^。]*速さで描いている。)(.*)$/.exec(text); p.classList.toggle('only', !!m && !m[2]); p.innerHTML = m ? (m[2] ? '※ ' + m[2] + '　<span class="spd">' + m[1] + '</span>' : '<span class="spd">※ ' + m[1] + '</span>') : text; return p;
}
function slowNote(s, text) { var p = slowSet(el('p', 'slownote', ''), text); s.cw.insertAdjacentElement('afterend', p); return p; }
/* 物理基礎のページへのリンク */
function basicLink(addr, name) { return '<p class="qnote">物理基礎では → <a class="xlink" href="wave-basics.html#' + addr + '">「波の基礎」 ' + name + '</a></p>'; }
