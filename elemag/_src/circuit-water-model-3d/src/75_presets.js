/* 75_presets.js  ── モード別プリセット（ボタン1つで回路完成） */
(function (global) {
  'use strict';
  var CFG = global.CFG;

  // [type,x,y,dir,opts] の配列から parts を作る
  function mk(list) {
    var parts = [], counter = {};
    list.forEach(function (a) {
      var type = a[0], o = a[4] || {};
      var m = CFG.PARTS[type] || {};
      counter[type] = (counter[type] || 0) + 1;
      var p = { id: type + counter[type], type: type, x: a[1], y: a[2], dir: a[3] };
      if (m.unit !== undefined && m.def !== undefined) p.value = m.def;
      if (type === 'VAC') p.freq = m.freq;
      if (m.source) p.plus = 'p2';
      if (type === 'SW') p.closed = true;
      if (type === 'DIODE') { p.variant = 0; p.Von = CFG.DIODE_VARIANTS[0].Von; } // 既定＝シリコン
      if (type === 'IDEALDIODE') { p.Von = CFG.PARTS.IDEALDIODE.Von; p.Ron = CFG.PARTS.IDEALDIODE.Ron; } // 整流作用のみ（理想）
      if (type === 'BULB') { var bv0 = CFG.BULB_VARIANTS[0]; p.variant = 0; p.Rcold = bv0.Rcold; p.k = bv0.k; p.pw = bv0.pw; }
      for (var k in o) p[k] = o[k];
      parts.push(p);
    });
    return { parts: parts, nextId: 100 };
  }
  function w(x, y, dir) { return ['WIRE', x, y, dir]; }

  // 長方形ループの周を反時計回りに並べた辺の配列
  function loop(x0, y0, ww, hh) {
    var e = [], i;
    for (i = 0; i < ww; i++) e.push({ x: x0 + i, y: y0, dir: 'h' });          // 上
    for (i = 0; i < hh; i++) e.push({ x: x0 + ww, y: y0 + i, dir: 'v' });     // 右
    for (i = ww - 1; i >= 0; i--) e.push({ x: x0 + i, y: y0 + hh, dir: 'h' }); // 下
    for (i = hh - 1; i >= 0; i--) e.push({ x: x0, y: y0 + i, dir: 'v' });     // 左
    return e;
  }
  // ループの各辺を導線にし、指定した位置(index)だけ部品に置きかえる
  function fillLoop(edges, place) {
    var list = edges.map(function (e) { return ['WIRE', e.x, e.y, e.dir]; });
    place.forEach(function (pl) {
      var e = edges[(pl.at % edges.length + edges.length) % edges.length];
      list[edges.indexOf(e)] = [pl.type, e.x, e.y, e.dir, pl.opts || {}];
    });
    return list;
  }

  var makers = {
    // ---- 直流 ----
    basic: function () { // 下＝電池・上＝抵抗・右＝スイッチ
      var e = loop(2, 2, 3, 2); // top:0,1,2 / right:3,4 / bottom:5,6,7 / left:8,9
      return mk(fillLoop(e, [
        { at: 1, type: 'R', opts: { value: 10 } },       // 上辺の中央
        { at: 3, type: 'SW' },                           // 右辺
        { at: 6, type: 'V', opts: { value: 3, plus: 'p2' } } // 下辺の中央
      ]));
    },
    series2: function () { // 抵抗2つの直列（上に R2つ・下中央に電池・右にスイッチ）
      return mk([
        ['R', 3, 2, 'h', { value: 4 }], w(4, 2, 'h'), ['R', 5, 2, 'h', { value: 6 }],
        w(2, 2, 'h'), w(6, 2, 'h'),
        ['SW', 7, 2, 'v'], w(7, 3, 'v'),               // 右辺にスイッチ
        ['V', 4, 4, 'h', { value: 5, plus: 'p2' }],
        w(2, 4, 'h'), w(3, 4, 'h'), w(5, 4, 'h'), w(6, 4, 'h'),
        w(2, 2, 'v'), w(2, 3, 'v')
      ]);
    },
    parallel2: function () { // 抵抗2つの並列（共有URLから正確に再現：R1=5Ω上・R2=10Ω中・下に電池＋スイッチ）
      return mk([
        w(2, 2, 'v'), w(2, 3, 'v'),
        w(5, 2, 'v'), w(5, 3, 'v'),
        w(2, 0, 'h'), ['R', 3, 0, 'h', { value: 5 }], w(4, 0, 'h'),   // 上の桟：A-R1(5Ω)-B
        w(2, 2, 'h'), ['R', 3, 2, 'h', { value: 10 }], w(4, 2, 'h'),  // 中の桟：A-R2(10Ω)-B
        w(2, 4, 'h'), ['V', 3, 4, 'h', { value: 5, plus: 'p2' }], ['SW', 4, 4, 'h'], // 下の桟：A-電池-スイッチ-B
        w(2, 0, 'v'), w(2, 1, 'v'), w(5, 0, 'v'), w(5, 1, 'v')
      ]);
    },
    combo: function () { // R1 直列 (R2 // R3)。共有URLから正確に再現：R1=5Ω・R2=2Ω・R3=10Ω・電池6V
      return mk([
        ['V', 2, 4, 'h', { value: 6, plus: 'p2' }], ['SW', 4, 4, 'h', { closed: true }],
        ['R', 2, 1, 'h', { value: 5 }], ['R', 5, 2, 'h', { value: 2 }], ['R', 5, 0, 'h', { value: 10 }],
        w(1, 4, 'h'), w(1, 2, 'v'), w(1, 3, 'v'), w(3, 1, 'h'), w(4, 2, 'h'),
        w(7, 2, 'v'), w(7, 3, 'v'), w(7, 0, 'v'), w(4, 0, 'v'), w(6, 4, 'h'),
        w(6, 0, 'h'), w(6, 2, 'h'), w(4, 1, 'v'), w(5, 4, 'h'), w(3, 4, 'h'),
        w(1, 1, 'h'), w(4, 0, 'h'), w(1, 1, 'v'), w(7, 1, 'v')
      ]);
    },
    res3_1: function () { // ３抵抗の回路①（共有URLから再現：R=1/2/3Ω・電池2V/7V）。アースは右下(6,4)。
      var r = mk([
        ['V', 4, 0, 'h', { value: 2, plus: 'p1' }], ['V', 4, 2, 'h', { value: 7, plus: 'p1' }], ['SW', 4, 4, 'h', { closed: true }],
        ['R', 2, 0, 'h', { value: 1 }], ['R', 2, 2, 'h', { value: 2 }], ['R', 2, 4, 'h', { value: 3 }],
        w(1, 4, 'h'), w(1, 2, 'v'), w(6, 3, 'v'), w(3, 0, 'h'), w(6, 1, 'v'), w(3, 2, 'h'), w(1, 3, 'v'),
        w(6, 0, 'v'), w(1, 2, 'h'), w(1, 1, 'v'), w(5, 0, 'h'), w(5, 2, 'h'), w(5, 4, 'h'), w(6, 2, 'v'),
        w(3, 4, 'h'), w(1, 0, 'h'), w(1, 0, 'v')
      ]);
      r.ground = '6_4'; return r;
    },
    res3_2: function () { // ３抵抗の回路②（共有URLから再現：R=6/3Ω＋10Ω→1.5Ω・電池9V/3V）。アースは右下(7,4)。
      var r = mk([
        ['V', 5, 2, 'h', { value: 9, plus: 'p1' }], ['V', 2, 4, 'h', { value: 3, plus: 'p1' }], ['SW', 4, 4, 'h', { closed: true }],
        ['R', 5, 0, 'h', { value: 6 }], ['R', 2, 1, 'h', { value: 3 }], ['R', 4, 2, 'h', { value: 1.5 }],
        w(1, 4, 'h'), w(1, 2, 'v'), w(7, 3, 'v'), w(3, 1, 'h'), w(7, 1, 'v'), w(6, 4, 'h'), w(1, 3, 'v'),
        w(7, 0, 'v'), w(4, 1, 'v'), w(1, 1, 'v'), w(6, 0, 'h'), w(6, 2, 'h'), w(5, 4, 'h'), w(7, 2, 'v'),
        w(3, 4, 'h'), w(1, 1, 'h'), w(4, 0, 'v'), w(4, 0, 'h')
      ]);
      r.ground = '7_4'; return r;
    },
    wheatstone: function () { // ホイートストンブリッジ（平衡：2/3 = 4/6）。抵抗と抵抗の間に導線を入れて中点の電位を見せる
      // 上辺 A-①-[C導線]-②-B / 下辺 A-③-[D導線]-④-B / 橋 C-⑤-D（中央）/ 下に電池⑥＋スイッチ
      return mk([ // 共有URLから正確に再現
        w(1, 1, 'h'), ['R', 2, 1, 'h', { value: 2 }], w(3, 1, 'h'), ['R', 5, 1, 'h', { value: 3 }], w(6, 1, 'h'),
        w(1, 4, 'h'), ['R', 2, 4, 'h', { value: 4 }], w(3, 4, 'h'), ['R', 5, 4, 'h', { value: 6 }], w(6, 4, 'h'),
        w(4, 1, 'v'), ['R', 4, 2, 'v', { value: 10 }], w(4, 3, 'v'),
        w(1, 1, 'v'), w(1, 2, 'v'), w(1, 3, 'v'),
        w(7, 1, 'v'), w(7, 2, 'v'), w(7, 3, 'v'),
        w(1, 4, 'v'), w(7, 4, 'v'),
        w(1, 5, 'h'), ['V', 2, 5, 'h', { value: 12, plus: 'p2' }], w(3, 5, 'h'), w(4, 5, 'h'), ['SW', 5, 5, 'h'], w(6, 5, 'h'),
        w(4, 4, 'h'), w(4, 1, 'h')
      ]);
    },
    internal_r: function () { // 実際の電池＝起電力＋内部抵抗 r を下辺に。上に外部負荷、右にスイッチ
      var e = loop(2, 2, 4, 2); // top 0-3 / right 4,5 / bottom 6-9 / left 10,11
      return mk(fillLoop(e, [
        { at: 1, type: 'R', opts: { value: 2 } },                    // 外部負荷 上中央
        { at: 4, type: 'SW' },                                       // 右
        { at: 8, type: 'V', opts: { value: 1.5, plus: 'p2' } },      // 起電力 下（中央）
        { at: 7, type: 'R', opts: { value: 0.5, internal: true } }   // 内部抵抗 r 下（電池の隣）
      ]));
    },
    bulb_series: function () { // ⑦ 豆電球直列（暗い＋明るいの2球を直列）。共有URLから正確に再現
      return mk([
        w(2, 2, 'h'), ['BULB', 3, 2, 'h', { variant: 2, Rcold: 48, k: 8, pw: 1 }], w(6, 2, 'h'), ['SW', 7, 2, 'v'], w(7, 3, 'v'),
        w(5, 4, 'h'), ['V', 4, 4, 'h', { value: 6, plus: 'p2' }], w(3, 4, 'h'), w(2, 4, 'h'),
        w(2, 3, 'v'), w(2, 2, 'v'), w(4, 2, 'h'), ['BULB', 5, 2, 'h', { variant: 1, Rcold: 12, k: 2, pw: 1 }], w(6, 4, 'h')
      ]);
    },
    bulb_parallel: function () { // ⑧ 豆電球並列（明るい・暗いの2球を並列）。共有URLから正確に再現
      return mk([
        w(3, 0, 'h'), ['BULB', 4, 2, 'h', { variant: 2, Rcold: 48, k: 8, pw: 1 }], w(6, 2, 'h'), ['SW', 7, 2, 'v'], w(7, 3, 'v'),
        w(5, 4, 'h'), ['V', 4, 4, 'h', { value: 6, plus: 'p2' }], w(3, 4, 'h'), w(2, 4, 'h'),
        w(2, 3, 'v'), w(2, 2, 'v'), w(5, 0, 'h'), ['BULB', 4, 0, 'h', { variant: 1, Rcold: 12, k: 2, pw: 1 }], w(6, 4, 'h'), w(6, 0, 'h'), w(5, 2, 'h'),
        w(7, 0, 'v'), w(7, 1, 'v'), w(2, 0, 'h'), w(2, 0, 'v'), w(2, 1, 'v'), w(3, 2, 'h'), w(2, 2, 'h')
      ]);
    },
    diode: function () { // ⑪ ダイオード。共有URLから正確に再現：R10Ω→ダイオード（逆向き・Von0.65V）、右にスイッチ、電池0.5V。アースは左下(1,4)
      var r = mk([
        ['R', 2, 2, 'h', { value: 10 }], ['DIODE', 4, 2, 'h', { value: 0, variant: 0, rev: true, Von: 0.65 }],
        ['SW', 6, 2, 'v', { closed: true }], ['V', 4, 4, 'h', { value: 0.5, plus: 'p2' }],
        w(3, 2, 'h'), w(5, 2, 'h'), w(6, 3, 'v'), w(5, 4, 'h'), w(3, 4, 'h'),
        w(2, 4, 'h'), w(1, 3, 'v'), w(1, 2, 'v'), w(1, 2, 'h'), w(1, 4, 'h')
      ]);
      r.ground = '1_4'; return r;
    },
    idealdiode: function () { // ⑩ 整流ダイオード：⑨を「整流作用のみ」に直したもの。電池0.5V
      var e = loop(2, 2, 4, 2);
      return mk(fillLoop(e, [
        { at: 0, type: 'R', opts: { value: 10 } },
        { at: 2, type: 'IDEALDIODE', opts: { rev: true } },
        { at: 4, type: 'SW' },
        { at: 7, type: 'V', opts: { value: 0.5, plus: 'p2' } } // 電池0.5V（Von=0なので順方向では流れる）
      ]));
    },
    rc: function () { // コンデンサー充放電：放電済みCを電池で充電／スイッチを入れ替えると抵抗で放電
      // 3段の長方形＋中央の枝（左レール TL-ML-BL、右レール TR-MR-BR）。
      //   上辺: スイッチ（放電ループ用。はじめ開）／中央: 導線-R-導線-C-導線（C は放電済み・電荷0）／下辺: 電池5V(＋右)
      //   左レール下部にスイッチ（電池と直列。はじめ閉）。はじめは「上:開・下(左):閉」＝充電の配置。
      return mk([
        // 上辺 y=1（左上→右上、右寄りにスイッチ・はじめ開）
        w(2, 1, 'h'), w(3, 1, 'h'), w(4, 1, 'h'), w(5, 1, 'h'), ['SW', 6, 1, 'h', { closed: false }], w(7, 1, 'h'),
        // 中央の枝 y=3（ML→ 導線 -R- 導線 -C- 導線 →MR）。C は放電済み（初期電荷なし）
        w(2, 3, 'h'), ['R', 3, 3, 'h', { value: 10 }], w(4, 3, 'h'),
        ['C', 5, 3, 'h', { value: 0.05 }], w(6, 3, 'h'), w(7, 3, 'h'),
        // 下辺 y=5（電池5V・＋は右）
        w(2, 5, 'h'), w(3, 5, 'h'), ['V', 4, 5, 'h', { value: 5, plus: 'p2' }], w(5, 5, 'h'), w(6, 5, 'h'), w(7, 5, 'h'),
        // 左レール：TL→ML（導線2本）, ML→BL（スイッチ・はじめ閉＋導線）
        w(2, 1, 'v'), w(2, 2, 'v'), ['SW', 2, 3, 'v'], w(2, 4, 'v'),
        // 右レール：TR→MR→BR（導線4本）
        w(8, 1, 'v'), w(8, 2, 'v'), w(8, 3, 'v'), w(8, 4, 'v')
      ]);
    },
    cap_series: function () { // ③ コンデンサー直列：2F・3F直列＋抵抗5Ω＋電池5V（右にスイッチ）。共有URLから正確に再現。アースは左下(1,4)
      var r = mk([
        ['C', 2, 2, 'h', { value: 2 }], ['C', 4, 2, 'h', { value: 3 }], ['R', 6, 2, 'h', { value: 5 }],
        ['SW', 7, 2, 'v', { closed: true }], ['V', 4, 4, 'h', { value: 5, plus: 'p2' }],
        w(3, 2, 'h'), w(5, 2, 'h'), w(7, 3, 'v'), w(6, 4, 'h'), w(5, 4, 'h'),
        w(3, 4, 'h'), w(2, 4, 'h'), w(1, 3, 'v'), w(1, 2, 'v'), w(1, 2, 'h'), w(1, 4, 'h')
      ]);
      r.ground = '1_4'; return r;
    },
    cap_parallel: function () { // コンデンサー並列（1F・6F）。共有URLから正確に再現
      return mk([
        ['SW', 2, 2, 'v'], ['V', 2, 3, 'v', { value: 1, plus: 'p1' }],
        w(2, 1, 'h'), ['R', 3, 1, 'h', { value: 5 }], w(4, 1, 'h'), w(5, 1, 'h'),
        ['C', 5, 2, 'v', { value: 1 }], w(5, 3, 'v'),
        ['C', 7, 2, 'v', { value: 6 }], w(7, 3, 'v'),
        w(2, 4, 'h'), w(3, 4, 'h'), w(4, 4, 'h'), w(5, 4, 'h'),
        w(6, 1, 'h'), w(7, 1, 'v'), w(5, 1, 'v'), w(6, 4, 'h'), w(2, 1, 'v'), w(6, 5, 'h')
      ]);
    },
    cap_combo: function () { // ⑤ コンデンサー直列＋並列。共有URLから正確に再現：C1=3F直列 →（C2=2F // C3=4F）。R=5Ω・電池10V。アースは右下(8,4)
      var r = mk([
        ['SW', 1, 2, 'v', { closed: true }], ['V', 4, 4, 'h', { value: 10, plus: 'p1' }],
        ['R', 2, 4, 'h', { value: 5 }], ['C', 2, 1, 'h', { value: 3 }],
        ['C', 5, 0, 'h', { value: 2 }], ['C', 5, 2, 'h', { value: 4 }],
        w(1, 1, 'h'), w(3, 1, 'h'), w(4, 2, 'h'), w(4, 1, 'v'), w(7, 1, 'v'),
        w(1, 4, 'h'), w(3, 4, 'h'), w(1, 3, 'v'), w(4, 0, 'h'), w(7, 0, 'v'),
        w(4, 0, 'v'), w(6, 4, 'h'), w(1, 1, 'v'), w(5, 4, 'h'), w(6, 0, 'h'),
        w(6, 2, 'h'), w(7, 1, 'h'), w(8, 1, 'v'), w(8, 2, 'v'), w(8, 3, 'v'), w(7, 4, 'h')
      ]);
      r.ground = '8_4'; return r;
    },
    rc_series: function () { // 抵抗とコンデンサー（直列）。共有URLから正確に再現
      return mk([
        ['C', 2, 2, 'h', { value: 0.05 }], w(3, 2, 'h'), ['R', 4, 2, 'h', { value: 10 }], w(5, 2, 'h'), ['SW', 6, 2, 'v'], w(6, 3, 'v'),
        w(5, 4, 'h'), ['V', 4, 4, 'h', { value: 6, plus: 'p2' }], w(3, 4, 'h'), w(2, 4, 'h'),
        w(1, 3, 'v'), w(1, 2, 'v'), w(1, 4, 'h'), w(1, 2, 'h')
      ]);
    },
    res_cap: function () { // ⑥ コンデンサーのつなぎ替え（レベル２）。共有URLから正確に再現
      return mk([
        ['SW', 1, 2, 'v'], ['V', 1, 3, 'v', { value: 6, plus: 'p1' }], w(1, 4, 'v'),
        w(3, 1, 'h'), w(4, 1, 'h'), w(6, 1, 'h'), w(4, 1, 'v'),
        ['C', 2, 1, 'h', { value: 0.1 }],
        ['C', 4, 3, 'v', { value: 0.2 }], w(4, 2, 'v'), w(4, 4, 'v'),
        ['C', 7, 3, 'v', { value: 0.3 }], w(7, 2, 'v'), w(7, 4, 'v'),
        ['SW', 5, 1, 'h', { closed: false }], // 右上のスイッチは最初は開
        w(1, 5, 'h'), w(2, 5, 'h'), w(3, 5, 'h'), w(4, 5, 'h'), w(6, 5, 'h'),
        w(7, 1, 'v'), w(1, 1, 'v'), w(1, 1, 'h'), w(5, 5, 'h')
      ]);
    },
    cap_reconnect1: function () { // ⑤ コンデンサーのつなぎ替え（レベル１）。共有URLから正確に再現
      return mk([
        ['V', 2, 3, 'v', { value: 6, plus: 'p1' }],
        w(2, 2, 'v'), w(2, 4, 'v'),
        ['R', 3, 1, 'h', { value: 2 }], w(4, 1, 'h'),
        ['SW', 2, 1, 'h'],
        w(5, 2, 'v'), w(2, 1, 'v'),
        w(5, 1, 'h'), ['C', 5, 1, 'v', { value: 1 }], w(5, 3, 'v'),
        ['C', 8, 1, 'v', { value: 2 }],
        ['SW', 5, 3, 'h', { closed: false }], w(7, 3, 'h'), ['R', 6, 3, 'h', { value: 2 }],
        w(2, 5, 'h'), w(3, 5, 'h'), w(4, 5, 'h'),
        w(5, 4, 'v'), w(8, 2, 'v'), w(6, 1, 'h'), w(7, 1, 'h')
      ]);
    },
    cap_dc: function () { // ⑧ コンデンサーと直流回路。共有URLから正確に再現：R1(2Ω)直列 →（R2(3Ω) ∥ C(0.05F)）、電池5V、スイッチは開
      return mk([
        ['R', 2, 2, 'v', { value: 2 }], ['R', 4, 2, 'v', { value: 3 }], ['C', 6, 2, 'v', { value: 0.05 }],
        ['V', 3, 4, 'h', { value: 5, plus: 'p1' }], ['SW', 2, 4, 'h', { closed: false }],
        w(3, 1, 'h'), w(4, 1, 'h'), w(4, 3, 'v'), w(6, 3, 'v'), w(2, 1, 'h'),
        w(2, 3, 'v'), w(4, 4, 'h'), w(2, 1, 'v'), w(5, 4, 'h'), w(6, 1, 'v'),
        w(5, 1, 'h'), w(4, 1, 'v')
      ]);
    },
    ac_diode: function () { // ⑦交流：整流ダイオードと交流電源。共有URLから正確に再現
      return mk([
        w(2, 1, 'h'), w(4, 1, 'h'),
        ['SW', 7, 1, 'v'], w(7, 2, 'v'),
        w(6, 3, 'h'), w(5, 3, 'h'),
        ['VAC', 4, 3, 'h', { value: 5, freq: 0.5, plus: 'p2' }],
        w(3, 3, 'h'), w(2, 3, 'h'),
        w(2, 2, 'v'), w(2, 1, 'v'),
        ['IDEALDIODE', 3, 1, 'h', { rev: true }],
        ['R', 5, 1, 'h', { value: 5 }], w(6, 1, 'h')
      ]);
    },
    cap_switch: function () { // コンデンサーのつなぎ替え：S1で①③を充電→S1開S2閉で②へ電荷再分配
      // ①と③の間に導線（中点B）を入れて、そこの電位を見せる。経路の小抵抗で電流が滑らかに0へ収束する。
      return mk([
        ['V', 2, 3, 'v', { value: 6, plus: 'p1' }],       // ④ 電池6V（+上）(2,3)-(2,4)
        ['SW', 2, 2, 'v'],                                // S1（電池と直列・閉）(2,2)-(2,3)
        ['R', 2, 2, 'h', { value: 2 }],                   // ⑤ 充電経路の小抵抗 (2,2)-(3,2)
        ['C', 3, 2, 'v', { value: 0.1 }],                 // ① (3,2)-(3,3)
        w(3, 3, 'v'),                                     // ①と③の間の導線（中点B）(3,3)-(3,4)
        ['C', 3, 4, 'v', { value: 0.2 }],                 // ③ (3,4)-(3,5)
        ['SW', 3, 3, 'h', { closed: false }],             // S2（中点B→⑥）(3,3)-(4,3)
        ['R', 4, 3, 'h', { value: 2 }],                   // ⑥ 再分配経路の小抵抗 (4,3)-(5,3)
        ['C', 5, 2, 'v', { value: 0.3 }],                 // ② (5,2)-(5,3)
        w(3, 2, 'h'), w(4, 2, 'h'),                       // 上のバス A（①と②の上）(3,2)-(5,2)
        w(2, 4, 'v'), w(2, 5, 'h')                        // ③下(3,5) → 電池−(2,4)
      ]);
    },
    coil_discharge: function () { // コイルと抵抗の並列（自己誘導）：5Ω∥コイル2H を、電池5V＋直列10Ω＋スイッチで駆動
      // コイルは初期電流なし（＝現実のコイル）。スタート直後はコイルが電流を通さず全電流が5Ωへ、
      // 時間がたつとコイルが導線化して5Ωを短絡し、全電流がコイルへ移る。左辺A・右辺Bは通しの導線。
      return mk([
        w(2, 1, 'v'), w(2, 2, 'v'), w(2, 3, 'v'), w(2, 4, 'v'),       // 左辺A（縦・通し）(2,1)-(2,5)
        w(7, 1, 'v'), w(7, 2, 'v'), w(7, 3, 'v'), w(7, 4, 'v'),       // 右辺B（縦・通し）(7,1)-(7,5)
        // 上の枝 y=1：A -導線-導線- 5Ω -導線-導線- B
        w(2, 1, 'h'), w(3, 1, 'h'), ['R', 4, 1, 'h', { value: 5 }], w(5, 1, 'h'), w(6, 1, 'h'),
        // 中の枝 y=3：A -導線- コイル2H -導線-導線-導線- B（初期電流なし）
        w(2, 3, 'h'), ['L', 3, 3, 'h', { value: 2 }], w(4, 3, 'h'), w(5, 3, 'h'), w(6, 3, 'h'),
        // 下の枝 y=5：A -閉スイッチ- 導線 -電池5V(＋右)- 導線 -10Ω- B
        ['SW', 2, 5, 'h'], w(3, 5, 'h'), ['V', 4, 5, 'h', { value: 5, plus: 'p2' }], w(5, 5, 'h'), ['R', 6, 5, 'h', { value: 10 }]
      ]);
    },
    rl: function () { // ⑨ 抵抗とコイル（自己誘導）。共有URLから再現：電池6V - R1(2Ω) - [R2(10Ω) ∥ スイッチ] - コイル1H。スイッチは最初「開」（10Ωが直列）。アースは左下(1,5)
      var r = mk([
        ['R', 2, 3, 'h', { value: 2 }], ['R', 5, 3, 'h', { value: 10 }], ['L', 8, 3, 'h', { value: 1 }],
        ['SW', 5, 2, 'h', { closed: false }], ['V', 4, 5, 'h', { value: 6, plus: 'p2' }],
        w(1, 3, 'v'), w(3, 5, 'h'), w(1, 4, 'v'), w(8, 5, 'h'), w(9, 3, 'v'),
        w(4, 2, 'h'), w(6, 2, 'h'), w(1, 3, 'h'), w(4, 2, 'v'), w(3, 3, 'h'),
        w(4, 3, 'h'), w(6, 3, 'h'), w(7, 2, 'v'), w(7, 3, 'h'), w(9, 4, 'v'),
        w(1, 5, 'h'), w(2, 5, 'h'), w(5, 5, 'h'), w(6, 5, 'h'), w(7, 5, 'h')
      ]);
      r.ground = '1_5'; return r;
    },

    // ---- 交流（ステージ4で求解を実装。回路は表示できる） ----
    ac_r: function () {
      var e = loop(2, 2, 3, 2);
      return mk(fillLoop(e, [
        { at: 1, type: 'R', opts: { value: 10 } },   // 上中央
        { at: 3, type: 'SW' },                       // 右
        { at: 6, type: 'VAC', opts: { value: 5, freq: 0.5 } } // 下中央
      ]));
    },
    ac_c: function () {
      var e = loop(2, 2, 3, 2);
      return mk(fillLoop(e, [
        { at: 1, type: 'C', opts: { value: 0.05 } },
        { at: 3, type: 'SW' },
        { at: 6, type: 'VAC', opts: { value: 5, freq: 0.5 } }
      ]));
    },
    ac_l: function () {
      var e = loop(2, 2, 3, 2);
      return mk(fillLoop(e, [
        { at: 1, type: 'L', opts: { value: 1 } },
        { at: 3, type: 'SW' },
        { at: 6, type: 'VAC', opts: { value: 5, freq: 0.5 } }
      ]));
    },
    rlc_series: function () { // R,L,C 上・スイッチ右・電源 下中央（一行上へ）。素子間には必ず導線を入れる
      var e = loop(2, 1, 5, 2); // top 0-4 / right 5,6 / bottom 7-11 / left 12,13
      return mk(fillLoop(e, [
        { at: 0, type: 'R', opts: { value: 10 } },       // R（上左）
        { at: 2, type: 'L', opts: { value: 1 } },        // L（上中央）… at:1 は自動で導線
        { at: 4, type: 'C', opts: { value: 0.05 } },     // C（上右）… at:3 は自動で導線
        { at: 5, type: 'SW' },
        { at: 9, type: 'VAC', opts: { value: 5, freq: 0.5 } }
      ]));
    },
    rlc_parallel: function () { // R・L・C 並列（桟）、下＝電源＋スイッチ（一行上へ）
      return mk([
        w(2, 1, 'v'), w(2, 2, 'v'), w(2, 3, 'v'),   // 左バス A (2,1)-(2,4)
        w(5, 1, 'v'), w(5, 2, 'v'), w(5, 3, 'v'),   // 右バス B (5,1)-(5,4)
        w(2, 1, 'h'), ['R', 3, 1, 'h', { value: 10 }], w(4, 1, 'h'),
        w(2, 2, 'h'), ['L', 3, 2, 'h', { value: 1 }], w(4, 2, 'h'),
        w(2, 3, 'h'), ['C', 3, 3, 'h', { value: 0.05 }], w(4, 3, 'h'),
        w(2, 4, 'h'), ['VAC', 3, 4, 'h', { value: 5, freq: 0.5 }], ['SW', 4, 4, 'h']
      ]);
    },
    rlc_osc: function () { // 電気振動：LC＋小さな抵抗(1Ω)で減衰振動。コンデンサーに初期電荷。素子間に導線
      var e = loop(2, 2, 4, 2); // top 0-3 / right 4,5 / bottom 6-9 / left 10,11
      return mk(fillLoop(e, [
        { at: 0, type: 'L', opts: { value: 1 } },                       // ① コイル（上左）… at:1 は自動で導線
        { at: 2, type: 'R', opts: { value: 1 } },                       // ③ 抵抗1Ω（上右）… 減衰させて振動を見やすく
        { at: 4, type: 'SW', opts: { closed: false } },                 // 右：スイッチ（はじめ開＝充電済みのまま止まっている）
        { at: 7, type: 'C', opts: { value: 0.05, v0: -4 } }             // ② コンデンサー（下）初期電荷（右側＋に4V）
      ]));
    }
  };

  var GROUPS = {
    dc: [ // ① 抵抗の直流回路（①から連番）
      ['basic', '① 電池と抵抗'], ['series2', '② 直列'], ['parallel2', '③ 並列'],
      ['combo', '④ 直列＋並列'], ['res3_1', '⑤ ３抵抗の回路①'], ['res3_2', '⑥ ３抵抗の回路②'],
      ['wheatstone', '⑦ ホイートストンブリッジ'],
      ['internal_r', '⑧ 電池（内部抵抗あり）'], ['bulb_series', '⑨ 豆電球直列'], ['bulb_parallel', '⑩ 豆電球並列'],
      ['diode', '⑪ ダイオード'], ['idealdiode', '⑫ 整流ダイオード']
    ],
    cl: [ // ② コンデンサー・コイルの直流回路（①から連番）
      ['rc_series', '① 抵抗とコンデンサー'], ['rc', '② コンデンサー充放電'], ['cap_series', '③ コンデンサー直列'],
      ['cap_parallel', '④ コンデンサー並列'], ['cap_combo', '⑤ コンデンサー直列＋並列'],
      ['cap_reconnect1', '⑥ コンデンサーのつなぎ替え（レベル１）'],
      ['res_cap', '⑦ コンデンサーのつなぎ替え（レベル２）'], ['cap_dc', '⑧ コンデンサーと直流回路'],
      ['rl', '⑨ 抵抗とコイル（自己誘導）']
    ],
    ac: [ // ③ 交流回路
      ['ac_r', '① 交流＋抵抗'], ['ac_c', '② 交流＋コンデンサー'], ['ac_l', '③ 交流＋コイル'],
      ['rlc_osc', '④ LC 振動'], ['rlc_series', '⑤ RLC 直列'], ['rlc_parallel', '⑥ RLC 並列'],
      ['ac_diode', '⑦ 整流ダイオードと交流電源']
    ]
  };

  // プリセットごとの推奨グリッド（ホイートストンは広いエリアで／つなぎ替えは最下段を空けるため1行広く）
  var GRID = { wheatstone: { cols: 10, rows: 7 }, cap_switch: { cols: 8, rows: 6 }, rc: { cols: 9, rows: 6 }, rl: { cols: 9, rows: 6 }, coil_discharge: { cols: 9, rows: 6 }, cap_reconnect1: { cols: 9, rows: 6 }, cap_dc: { cols: 8, rows: 5 }, res_cap: { cols: 9, rows: 6 } };
  function gridFor(name) { var g = GRID[name]; return g ? { cols: g.cols, rows: g.rows } : { cols: 8, rows: 5 }; }

  // プリセットを選んだときの解説（受験生向け・回路の特徴と注目点）
  var EXPLAIN = {
    basic: '電池が水をくみ上げるポンプ、抵抗が水車。電流はどこでも同じ大きさで、電池の電圧がまるごと抵抗にかかります。抵抗を変えると電流（水量）がどう変わるか見てみよう。',
    series2: '直列では電流が全抵抗で共通。電圧は抵抗の比で分かれます（大きい抵抗に大きい電圧）。合成抵抗＝和。立体図で「水車が2段」になり、高さの合計が電源電圧になることを確かめよう。',
    parallel2: '並列では各抵抗に同じ電圧がかかり、電流は抵抗に反比例して分かれます（小さい抵抗に多く流れる）。合成抵抗は各抵抗より小さい。枝ごとの水量の違いに注目。',
    combo: '直列と並列の組み合わせ。まず並列部分をまとめ、次に直列で足すのがコツ。どこが同電位（同じ高さ）になるか、立体図で追ってみよう。',
    res3_1: '３抵抗の回路①。抵抗3つ（1Ω・2Ω・3Ω）と電池2つ（2V・7V）を組み合わせた回路です。各点の電位と、抵抗を流れる電流を、キルヒホッフの法則で考えてみよう。',
    res3_2: '３抵抗の回路②。抵抗3つ（6Ω・3Ω・1.5Ω）と電池2つ（9V・3V）の回路です。抵抗値をスライダーで変えると電流や電位がどう変わるか、立体図で確かめよう。',
    wheatstone: 'ブリッジ回路。向かい合う抵抗の比が等しい（2:3＝4:6）と中央の橋に電流が流れず、両端が同電位になります（平衡）。橋の水路が「同じ高さ＝色が同じ」になることに注目。抵抗を変えて平衡を崩してみよう。',
    rc: 'コンデンサーの充電と放電。はじめは「上のスイッチ＝開・下（左）のスイッチ＝閉」で、放電済み（電荷0・電位差0）のコンデンサーが抵抗を通して電池に充電されます（電流は初め大きく、満充電＝5Vに近づくと0へ。時定数τ＝RC）。「充電済みコンデンサ」と表示されたら、上のスイッチを閉じて下（左）を開くと、電池を切り離して充電済みのコンデンサーが抵抗を通して放電します（電流は逆向きに流れ0へ）。立体図のアニメ中でも、左の回路図でスイッチをクリックして切り替えられます。電流–時間グラフのカーブに注目。',
    coil_discharge: 'コイルと抵抗の並列（自己誘導）。5Ωの抵抗とコイル2Hが並列で、電池5V＋直列10Ω＋スイッチで駆動します。スイッチを入れた瞬間は、コイルが電流の変化を嫌う（自己誘導起電力）ので、コイルには電流が流れず、電流はすべて上の5Ωを通ります（＝5÷(10＋5)＝約0.33A）。時間がたつとコイルの電流変化がなくなり誘導起電力が消え、コイルは電位差0の「ただの導線」とみなせるので、5Ωを短絡して電流はすべてコイルへ移ります（＝5÷10＝0.5A）。※現実のコイルは、コンデンサーと違って電流をあらかじめ蓄えておくことはできません。はじめ電流を通さず、あとから通すことに注目。',
    rl: '抵抗とコイル（自己誘導）。電池6V・抵抗2Ω・コイル1H が直列で、10Ω の抵抗にスイッチが並列についています。スイッチは最初「開」なので10Ωも直列に入り、回路の抵抗は合計12Ω。コイルは電流の変化を嫌う（自己誘導）ので、変換した直後は電流が0から始まり、ゆっくり増えて定常値 I＝6V÷12Ω＝0.5A に近づきます（時定数τ＝L／R＝1÷12≒0.083s）。スイッチを閉じると10Ωが短絡されて抵抗が2Ωに下がり、電流はゆっくり増えて6V÷2Ω＝3A に近づきます。コンデンサーとは逆に「電流」がゆっくり変化することに注目。電流–時間グラフのカーブを見よう。',
    cap_series: 'コンデンサーの直列。スイッチを入れると抵抗を通して充電されます。直列では各コンデンサーの電荷が等しく（Q共通）、電圧は容量に反比例して分かれます（2Fに3V・3Fに2V）。合成容量は各容量より小さい（1/Cの和）。満充電で電流が0になると「充電済みコンデンサ」と表示されます。',
    cap_parallel: 'コンデンサーの並列。スイッチを入れると、2つのコンデンサーが抵抗を通して同時に充電されます。並列なので各コンデンサーに同じ電圧がかかり、電荷は容量に比例（合成容量＝和）。充電が終わって電流が0になると「充電済みコンデンサ」と表示されます。容量が大きいほど極板（記号）が長く、たまる電荷（＋−の数）も多いことに注目。',
    cap_combo: 'コンデンサーの直列＋並列。C1（3F）に直列で、C2（2F）とC3（4F）の並列がつながっています。スイッチを入れると抵抗5Ωを通して充電されます。まず並列部（C2 // C3）を合成容量＝和（2＋4＝6F）にまとめ、次にC1（3F）と直列（1/Cの和）で全体の合成容量を求めるのがコツ。直列部分は電荷Qが共通、並列部分は電圧が共通です。満充電（電流0）になったとき、各コンデンサーの電圧・電荷がどう分かれるか、立体図の「高さ」で追ってみよう。',
    internal_r: '本物の電池は内部抵抗 r をもちます。電流が流れると r で電圧が下がり、端子電圧＝起電力−r×電流に。電流を増やすと端子電圧がどう下がるか見てみよう。',
    bulb_series: '豆電球の直列。「暗い（高抵抗）」と「明るい（低抵抗）」の2球を直列につないでいます。直列なので同じ電流が流れ、電圧は抵抗の比で分かれます（抵抗の大きい暗い球に大きな電圧）。豆電球は温度で抵抗が変わる非直線素子で、I-Vグラフは「上に反った」曲線になります。各球をクリックすると標準・明るい・暗いを選べます。2球でどう電圧が分かれるか、I-Vグラフの曲がり方に注目。',
    bulb_parallel: '豆電球の並列。「明るい（低抵抗）」と「暗い（高抵抗）」の2球を並列につないでいます。並列なので各球に同じ電圧がかかり、電流は抵抗に反比例して分かれます（抵抗の小さい明るい球に多くの電流）。豆電球は温度で抵抗が変わる非直線素子です。どちらの球に多く電流が流れるか、明るさ（電力）の違いに注目。',
    diode: 'ダイオードは一方向にだけ電流を通します（順方向で導通、逆方向で遮断）。この回路は電池が0.5V（既定）で、シリコンダイオードの順方向電圧0.65Vより小さいので、順方向でも電流はほとんど流れません。電池の電圧を上げたり、向きを反転して、流れる／流れないが切り替わるのを確かめよう。',
    idealdiode: '整流ダイオード（整流作用のみ）は、順方向では電圧の大きさによらず「抵抗ほぼ0の導線」として電流を通し、逆方向では「断線」として全く通しません（順方向電圧0V＝理想）。向きを反転して、流れる／流れないがはっきり切り替わるのを確かめよう。ふつうのダイオードとの違いに注目。',
    rc_series: '抵抗とコンデンサーの直列回路。スイッチを入れた直後はコンデンサーが空（＝導線と同じ）なので大きな電流が流れ、時間がたつとコンデンサーが満充電（＝開放）になって電流は0に近づきます（時定数τ＝RC）。電流–時間グラフの「減衰カーブ」と、抵抗を変えたときのカーブの変化に注目。',
    cap_reconnect1: 'コンデンサーのつなぎ替え（レベル１）。まず上のスイッチ（閉）で電池が1Fを充電します（右の2Fはつなぎ替えスイッチが開なので切り離されたまま）。「充電済みコンデンサ」と出たら、上のスイッチを開いて電池を切り離し、下（右）のつなぎ替えスイッチを閉じると、1Fにたまった電荷が2Fへ分配されます。電荷保存（Q一定）で、つなぎ替え後の電圧がどうなるか考えてみよう。',
    res_cap: 'コンデンサーのつなぎ替え（レベル２）。電源6Vから上の2Ωを通った先（節点B）に0.1Fと0.3Fがつながり、0.1Fの先（節点M）には0.2Fと「開スイッチ＋2Ω」の枝があります。スイッチを入れた直後はどのコンデンサーも空（＝導線と同じ）なので大きな電流が流れ、時間がたつと満充電（＝開放）になって電流は0に近づきます。中央のスイッチを閉じると2Ωの枝が加わり、電流の流れ方・電荷の分配が変わります。各コンデンサーの充電のようすと電流–時間グラフに注目。',
    cap_dc: 'コンデンサーをふくむ直流回路。電源5Vから2Ω（R1）を直列に通った先で、3Ω（R2）と0.05Fのコンデンサーが並列につながっています。スイッチは最初は開いています。スイッチを入れた直後はコンデンサーが空（＝導線と同じ）なので電流はコンデンサー側にも流れますが、時間がたつと満充電（＝開放）になり、電流はR1とR2の直列だけを流れます。定常状態でのコンデンサーの電圧・電荷と、電流–時間グラフの変化に注目。',
    cap_switch: 'コンデンサーのつなぎ替え（電荷の再分配）。まずスイッチS1が閉・S2が開で、①と③が直列で充電されます（②はまだ充電されない）。次にS1を開いて電池を切り、S2を閉じると、②が①と並列になり電荷が分配されます。①と③の電圧・電荷が「なぜそうなるか」を、電荷保存で考えてみよう。',
    ac_r: '交流＋抵抗。水は行ったり来たりしますが、抵抗では電圧と電流のタイミングがそろいます（同位相、山と山が一致）。グラフで2つの波の位相を確認しよう。',
    ac_c: '交流＋コンデンサー。電流は電圧より90°進みます（電流の山が先）。周波数が高い／容量が大きいほど電流が流れやすい（容量リアクタンス）。2つの波のズレに注目。',
    ac_l: '交流＋コイル。電流は電圧より90°遅れます（電流の山が後）。周波数が高い／インダクタンスが大きいほど電流が流れにくい（誘導リアクタンス）。コンデンサーと逆の関係。',
    rlc_osc: 'LC振動。電池はありません。コンデンサーにためた電荷が、スイッチを入れると L と C の間を行き来して振動します（単振動）。まずスイッチをクリックして閉じ、電流と電位の振動を見よう。周期は T=2π√(LC)。',
    rlc_series: 'RLC直列。コイルとコンデンサーの効果が逆向きなので、ある周波数で打ち消し合い電流最大になります（直列共振）。周波数を変えて電流が最大になる点を探そう。',
    rlc_parallel: 'RLC並列。直列共振とは逆に、共振周波数で全体の電流が最小になります。各枝の電流の分かれ方に注目。',
    ac_diode: '整流ダイオードと交流電源。交流電源に整流ダイオード（整流作用のみ）と抵抗を直列につないだ回路です。ダイオードは順方向にだけ電流を通すので、交流の片側（順方向の半周期）だけ電流が流れ、逆側（逆方向の半周期）は流れません（半波整流）。I-tグラフで、電流が正の半分だけ現れる「整流」の波形に注目。'
  };
  function explainFor(name) { return EXPLAIN[name] || ''; }
  // コラム用：ベクトル（フェーザ）図を SVG で描く。series=true で電圧の合成（直列）、false で電流の合成（並列）。
  function phasorSVG(series) {
    var P = series ? 's' : 'p';
    var cR = '#e07b18', cL = '#8b3fa8', cC = '#6d4c41', cS = '#c2249a', cG = '#9aa5af';
    function M(id, c) { return '<marker id="' + P + id + '" markerWidth="9" markerHeight="9" refX="6" refY="3" orient="auto"><path d="M0,0L7,3L0,6Z" fill="' + c + '"/></marker>'; }
    function A(x1, y1, x2, y2, c, wd, id) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + wd + '" marker-end="url(#' + P + id + ')"/>'; }
    // ラベル（ベクトル）：文字＋添え字＋上に矢印（ベクトル記号）
    function T(x, y, base, subv, c) {
      var bw = 9, ay = y - 13, ax = x + bw;
      var arr = '<line x1="' + x + '" y1="' + ay + '" x2="' + ax + '" y2="' + ay + '" stroke="' + c + '" stroke-width="1.2"/>' +
        '<path d="M' + ax + ',' + ay + ' l-3.5,-2.5 l0,5 z" fill="' + c + '"/>';
      return arr + '<text x="' + x + '" y="' + y + '" font-size="13" font-weight="bold" fill="' + c + '">' + base + (subv ? '<tspan font-size="9" dy="3">' + subv + '</tspan>' : '') + '</text>';
    }
    var defs = '<defs>' + M('R', cR) + M('L', cL) + M('C', cC) + M('S', cS) + M('G', cG) + '</defs>';
    var axis = '<line x1="40" y1="130" x2="348" y2="130" stroke="#e6eaee"/><line x1="60" y1="16" x2="60" y2="206" stroke="#eef1f3"/>';
    var body;
    if (series) { // 基準＝電流。V_R同相・V_L上（進み・長）・V_C下（遅れ・短）・V_電源は右上
      body = A(60, 130, 300, 130, cG, 2, 'G') + T(300, 148, 'I', '', '#7b8792') + '<text x="316" y="134" font-size="11" fill="#7b8792">(基準)</text>' +
        A(60, 130, 232, 130, cR, 3, 'R') + T(138, 148, 'V', 'R', cR) +
        A(60, 130, 60, 52, cL, 3, 'L') + T(28, 58, 'V', 'L', cL) +
        A(60, 130, 60, 178, cC, 3, 'C') + T(28, 190, 'V', 'C', cC) +
        A(60, 130, 232, 92, cS, 4, 'S') + T(238, 86, 'V', '電源', cS) +
        '<line x1="232" y1="130" x2="232" y2="92" stroke="#9aa5af" stroke-dasharray="4 3"/>' +
        '<rect x="224" y="122" width="8" height="8" fill="none" stroke="#9aa5af"/>' +
        '<path d="M104,130 A44,44 0 0,0 100,120" fill="none" stroke="#7b8792"/><text x="106" y="123" font-size="12" fill="#7b8792">φ</text>';
    } else { // 基準＝電圧。I_R同相・I_C上（進み）・I_L下（遅れ）・I_電源は右上（この図は容量性の例）
      body = A(60, 130, 300, 130, cG, 2, 'G') + T(300, 148, 'V', '', '#7b8792') + '<text x="316" y="134" font-size="11" fill="#7b8792">(基準)</text>' +
        A(60, 130, 205, 130, cR, 3, 'R') + T(120, 148, 'I', 'R', cR) +
        A(60, 130, 60, 178, cL, 3, 'L') + T(28, 190, 'I', 'L', cL) +
        A(60, 130, 60, 48, cC, 3, 'C') + T(28, 54, 'I', 'C', cC) +
        A(60, 130, 205, 95, cS, 4, 'S') + T(211, 90, 'I', '電源', cS) +
        '<line x1="205" y1="130" x2="205" y2="95" stroke="#9aa5af" stroke-dasharray="4 3"/>' +
        '<rect x="197" y="122" width="8" height="8" fill="none" stroke="#9aa5af"/>' +
        '<path d="M104,130 A44,44 0 0,0 100,120" fill="none" stroke="#7b8792"/><text x="106" y="123" font-size="12" fill="#7b8792">φ</text>';
    }
    return '<svg viewBox="0 0 360 220" width="100%" style="max-width:380px;display:block;margin:8px auto">' + defs + axis + body + '</svg>';
  }
  // 詳細コラム：ベクトル（フェーザ）と三角関数（瞬時値）の両面からRLC回路を理解する（⑤直列・⑥並列）
  var COLUMN = {
    rlc_series:
      '<div class="col-sec"><b>■ ベクトル（回転する矢印）で理解する</b><br>' +
      '電流 $i$ はどの素子でも共通なので、電流を<b>基準</b>にとります。各素子の電圧は、大きさと向き（位相）をもつ矢印（ベクトル）で表せます。下の図で、電流を横向き（基準）にしたときの各電圧の向きを確かめましょう。' +
      phasorSVG(true) +
      '<ul>' +
      '<li>抵抗：$V_R = RI$（電流と<b>同位相</b>）</li>' +
      '<li>コイル：$V_L = \\omega L\\,I = X_L\\,I$（電流より<b>90°進む</b>）　※ $X_L=\\omega L$：誘導リアクタンス</li>' +
      '<li>コンデンサー：$V_C = \\dfrac{1}{\\omega C}\\,I = X_C\\,I$（電流より<b>90°遅れる</b>）　※ $X_C=\\dfrac{1}{\\omega C}$：容量リアクタンス</li>' +
      '</ul>' +
      '$V_L$ と $V_C$ は正反対の向きなので、たて方向の成分は差 $(X_L-X_C)I$ になります。電源電圧はこれらを合成した<b>直角三角形の斜辺</b>で、' +
      '$$V_0=\\sqrt{(RI)^2+\\Bigl(\\omega L-\\tfrac{1}{\\omega C}\\Bigr)^2 I^2}=ZI,\\qquad Z=\\sqrt{R^2+\\Bigl(\\omega L-\\tfrac{1}{\\omega C}\\Bigr)^2}$$' +
      '電源電圧は電流に対して角 $\\varphi$ だけずれ、$\\displaystyle \\tan\\varphi=\\frac{\\omega L-\\frac{1}{\\omega C}}{R}=\\frac{X_L-X_C}{R}$。上の「ベクトル合成図」がまさにこの三角形です。</div>' +
      '<div class="col-sec"><b>■ 三角関数（瞬時値）で理解する</b><br>' +
      '電流を $i=I_0\\sin\\omega t$ とおくと、各電圧の瞬時値は' +
      '$$v_R=RI_0\\sin\\omega t,\\quad v_L=\\omega L I_0\\sin\\!\\Bigl(\\omega t+\\tfrac{\\pi}{2}\\Bigr)=\\omega L I_0\\cos\\omega t,\\quad v_C=\\frac{I_0}{\\omega C}\\sin\\!\\Bigl(\\omega t-\\tfrac{\\pi}{2}\\Bigr)=-\\frac{I_0}{\\omega C}\\cos\\omega t$$' +
      'キルヒホッフの法則より電源電圧は3つの和：' +
      '$$v=v_R+v_L+v_C=RI_0\\sin\\omega t+\\Bigl(\\omega L-\\tfrac{1}{\\omega C}\\Bigr)I_0\\cos\\omega t$$' +
      '三角関数の合成 $\\bigl(a\\sin\\theta+b\\cos\\theta=\\sqrt{a^2+b^2}\\,\\sin(\\theta+\\varphi)\\bigr)$ を使うと、' +
      '$$v=I_0\\sqrt{R^2+\\Bigl(\\omega L-\\tfrac{1}{\\omega C}\\Bigr)^2}\\,\\sin(\\omega t+\\varphi)=ZI_0\\sin(\\omega t+\\varphi)$$' +
      'ベクトルで求めた式とぴったり一致します。</div>' +
      '<div class="col-sec"><b>■ まとめと共振</b><br>' +
      '・最大値の関係 $V_0=ZI_0$（実効値でも $V_e=ZI_e$）。交流版のオームの法則です。<br>' +
      '・力率 $\\cos\\varphi=\\dfrac{R}{Z}$、消費電力 $P=V_eI_e\\cos\\varphi$（電力を消費するのは抵抗だけ）。<br>' +
      '・<b>直列共振</b>：$\\omega L=\\dfrac{1}{\\omega C}$ すなわち $\\omega=\\dfrac{1}{\\sqrt{LC}}$ のとき $X_L-X_C=0$ で $Z=R$（最小）→ <b>電流が最大</b>、$\\cos\\varphi=1$。上の $I_{\\max}$–$f$ グラフの山がこの共振周波数 $f_0=\\dfrac{1}{2\\pi\\sqrt{LC}}$ です。</div>',
    rlc_parallel:
      '<div class="col-sec"><b>■ ベクトル（回転する矢印）で理解する</b><br>' +
      '並列では各素子に<b>同じ電圧</b>がかかるので、電圧 $v$ を<b>基準</b>にとります。各枝の電流は次のベクトルで表せます（下図は容量性の例）。' +
      phasorSVG(false) +
      '<ul>' +
      '<li>抵抗：$I_R = \\dfrac{V}{R}$（電圧と<b>同位相</b>）</li>' +
      '<li>コイル：$I_L = \\dfrac{V}{\\omega L} = \\dfrac{V}{X_L}$（電圧より<b>90°遅れる</b>）</li>' +
      '<li>コンデンサー：$I_C = \\omega C V = \\dfrac{V}{X_C}$（電圧より<b>90°進む</b>）</li>' +
      '</ul>' +
      '$I_L$ と $I_C$ は正反対の向き。電源電流はこれらを合成した直角三角形の斜辺で、' +
      '$$I_0=\\sqrt{\\Bigl(\\tfrac{V}{R}\\Bigr)^2+\\Bigl(\\omega C-\\tfrac{1}{\\omega L}\\Bigr)^2 V^2}=V\\sqrt{\\Bigl(\\tfrac{1}{R}\\Bigr)^2+\\Bigl(\\omega C-\\tfrac{1}{\\omega L}\\Bigr)^2}$$' +
      '位相差は $\\tan\\varphi=\\bigl(\\omega C-\\tfrac{1}{\\omega L}\\bigr)R$。上の「ベクトル合成図」がこの三角形です（直列と電流・電圧が入れ替わった関係）。</div>' +
      '<div class="col-sec"><b>■ 三角関数（瞬時値）で理解する</b><br>' +
      '電圧を $v=V_0\\sin\\omega t$ とおくと、各枝の電流は' +
      '$$i_R=\\frac{V_0}{R}\\sin\\omega t,\\quad i_L=\\frac{V_0}{\\omega L}\\sin\\!\\Bigl(\\omega t-\\tfrac{\\pi}{2}\\Bigr),\\quad i_C=\\omega C V_0\\sin\\!\\Bigl(\\omega t+\\tfrac{\\pi}{2}\\Bigr)$$' +
      '電源電流は各枝の和（キルヒホッフ）：' +
      '$$i=i_R+i_L+i_C=\\frac{V_0}{R}\\sin\\omega t+\\Bigl(\\omega C-\\tfrac{1}{\\omega L}\\Bigr)V_0\\cos\\omega t=I_0\\sin(\\omega t+\\varphi)$$</div>' +
      '<div class="col-sec"><b>■ まとめと共振</b><br>' +
      '・<b>並列共振</b>：$\\omega C=\\dfrac{1}{\\omega L}$ すなわち $\\omega=\\dfrac{1}{\\sqrt{LC}}$ のとき、コイルとコンデンサーの電流が打ち消し合い、<b>電源から流れる電流が最小</b>になります（直列共振の「電流最大」とちょうど逆）。上の $I_{\\max}$–$f$ グラフの谷がこの周波数です。<br>' +
      '・各枝の中では大きな電流が振動していても、外から見た合計電流は小さくなる――これが並列共振のおもしろさです。</div>'
  };
  function columnFor(name) { return COLUMN[name] || ''; }
  // プリセットの表示名（「① コンデンサー充放電」など）を GROUPS から引く
  function titleFor(name) {
    for (var m in GROUPS) { for (var i = 0; i < GROUPS[m].length; i++) { if (GROUPS[m][i][0] === name) return GROUPS[m][i][1]; } }
    return name;
  }

  function make(name) { return makers[name] ? makers[name]() : null; }
  function buildButtons(container, cb) {
    var mode = (global.ST && global.ST.mode) || 'dc';
    container.innerHTML = '';
    GROUPS[mode].forEach(function (g) {
      var b = document.createElement('button');
      b.className = 'pbtn'; b.textContent = g[1]; b.dataset.preset = g[0];
      if (global.ST && global.ST.activePreset === g[0]) b.classList.add('active');
      b.addEventListener('click', function () { cb(mode, g[0]); });
      container.appendChild(b);
    });
  }

  global.Presets = { make: make, buildButtons: buildButtons, gridFor: gridFor, explainFor: explainFor, titleFor: titleFor, columnFor: columnFor,
    groups: GROUPS };   // groups：ヒーローのコンテンツ一覧がプリセットの並びを読む（読むだけ。2026-10-28）
})(typeof window !== 'undefined' ? window : this);
