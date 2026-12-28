/* 44_shared.js  ── 全モジュール共通の設定・定数・整形ヘルパー */
(function (global) {
  'use strict';

  var FONT = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic Medium","Yu Gothic",Meiryo,sans-serif';   /* 光電効果ページと同じ書体（2026-10-27） */

  // 部品メタ。color は回路図・立体図で共通に使う。
  var PARTS = {
    V:     { label: '電池', jp: '直流電源', unit: 'V', def: 3, min: 0.5, max: 10, step: 0.5, color: '#c2249a', source: true },
    R:     { label: '抵抗', jp: '抵抗', unit: 'Ω', def: 5, min: 0, max: 10, step: 0.5, color: '#e07b18' },
    BULB:  { label: '豆電球', jp: '豆電球', unit: '', def: 0, color: '#e0a800', nonlin: true },
    DIODE: { label: 'ダイオード', jp: 'ダイオード', unit: '', def: 0, color: '#2a7de1', nonlin: true, Von: 0.65 },
    IDEALDIODE: { label: 'ダイオード（整流作用のみ）', jp: 'ダイオード（整流作用のみ）', unit: '', def: 0, color: '#1c6fb0', nonlin: true, Von: 0, Ron: 0.001, ideal: true },
    C:     { label: 'コンデンサ', jp: 'コンデンサー', unit: 'F', def: 0.5, min: 0.01, max: 10, step: 0.01, color: '#6d4c41' },
    L:     { label: 'コイル', jp: 'コイル', unit: 'H', def: 1.0, min: 0.5, max: 10, step: 0.5, color: '#8b3fa8' },
    VAC:   { label: '交流電源', jp: '交流電源', unit: 'V', def: 5, min: 1, max: 10, step: 1, color: '#c2249a', source: true, ac: true, freq: 0.5 },
    WIRE:  { label: '導線', jp: '導線', unit: '', color: '#2b3038' },
    SW:    { label: 'スイッチ', jp: 'スイッチ', unit: '', color: '#2b3038', closed: true }
  };

  // モードごとに出す部品（左から並ぶ順）
  //   dc=抵抗の直流回路（交流電源/コンデンサー/コイル なし）
  //   cl=コンデンサー・コイルの直流回路（交流電源/豆電球/ダイオード なし）
  //   ac=交流回路（電池/豆電球/ダイオード なし）
  var PALETTE = {
    dc: ['V', 'R', 'BULB', 'DIODE', 'IDEALDIODE', 'WIRE', 'SW'],
    cl: ['V', 'R', 'C', 'L', 'BULB', 'DIODE', 'IDEALDIODE', 'WIRE', 'SW'],
    ac: ['VAC', 'R', 'C', 'L', 'DIODE', 'IDEALDIODE', 'WIRE', 'SW']
  };

  // 数値整形：適切な補助単位で（電流・電圧・電荷）
  function fmtVal(x, unit) {
    if (x === null || x === undefined || isNaN(x)) return '—';
    var a = Math.abs(x), s = x < 0 ? '-' : '';
    var v, u;
    if (unit === 'A') {
      if (a >= 1) { v = a; u = 'A'; }
      else if (a >= 1e-3) { v = a * 1e3; u = 'mA'; }
      else if (a >= 1e-6) { v = a * 1e6; u = 'µA'; }
      else { return '0 A'; }
    } else if (unit === 'C') {
      if (a >= 1) { v = a; u = 'C'; }
      else if (a >= 1e-3) { v = a * 1e3; u = 'mC'; }
      else if (a >= 1e-6) { v = a * 1e6; u = 'µC'; }
      else { return '0 C'; }
    } else if (unit === 'V') {
      if (a === 0) { return '0 V'; }           // 0 は「0 V」で表示（電流の「0 A」と揃える）
      if (a >= 1) { v = a; u = 'V'; }
      else { v = a * 1e3; u = 'mV'; }
    } else { v = a; u = unit || ''; }
    var digits = v >= 100 ? 0 : v >= 10 ? 1 : v >= 1 ? 2 : 3;
    return s + v.toFixed(digits) + ' ' + u;
  }

  // 部品パラメータの表示用（10 Ω / 1.5 V / 0.05 F など）
  function fmtParam(part) {
    var m = PARTS[part.type];
    if (!m || !m.unit) return m ? m.label : '';
    if (part.type === 'C') return part.value + ' F';
    if (part.type === 'VAC') return part.value + ' V / ' + (part.freq) + ' Hz';
    return part.value + ' ' + m.unit;
  }

  // 豆電球・ダイオードの I-V 特性バリエーション（クリックで選べる）
  // 豆電球：フィラメントは温度が上がると抵抗が増える。R = Rcold + k·|V| とし、
  // I=V/R は「上に反った（上に凸＝傾きがだんだん小さくなる）」曲線になる（高校物理の標準的な形）。
  // 標準は提示グラフに一致：R=24+4|V| → (1.5V,0.05A)(4.5V,0.11A)(9V,0.15A)。明るい＝低抵抗、暗い＝高抵抗。
  var BULB_VARIANTS = [
    { name: '標準の豆電球', Rcold: 24, k: 4, pw: 1 },
    { name: '明るい（低抵抗）', Rcold: 12, k: 2, pw: 1 },
    { name: '暗い（高抵抗）', Rcold: 48, k: 8, pw: 1 }
  ];
  var DIODE_VARIANTS = [
    { name: 'シリコン（Vf≈0.65V）', Von: 0.65 },
    { name: 'ゲルマニウム（Vf≈0.3V）', Von: 0.30 },
    { name: '発光ダイオード（Vf≈1.8V）', Von: 1.8 }
  ];

  // コンデンサー容量スライダーの刻み：0.01（ほぼ空）→ 0.5 → 以降 0.5 刻みで 10 まで
  function snapC(v) {
    if (v <= 0.25) return 0.01;
    return Math.max(0.5, Math.min(10, Math.round(v / 0.5) * 0.5));
  }

  global.CFG = {
    FONT: FONT, PARTS: PARTS, PALETTE: PALETTE, fmtVal: fmtVal, fmtParam: fmtParam,
    BULB_VARIANTS: BULB_VARIANTS, DIODE_VARIANTS: DIODE_VARIANTS, snapC: snapC
  };
})(typeof window !== 'undefined' ? window : this);
