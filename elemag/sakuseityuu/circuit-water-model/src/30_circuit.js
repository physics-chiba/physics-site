/* 30_circuit.js  ── 純粋な回路ソルバ（描画・DOM を一切含まない）
 *
 * 方針：修正節点解析(MNA) を土台にする。
 *   - 直流の定常解     : solveDC()   … R, 電圧源, 非直線(ニュートン法)
 *   - 過渡・交流の時間刻み: 後の段階で solveTransient() を追加する
 *
 * ネットリストの形（配列）:
 *   { id, type, a, b, value, ... }
 *     type : 'R' 抵抗 / 'V' 直流電源 / 'VAC' 交流電源 / 'C' コンデンサー
 *            'L' コイル / 'SW' スイッチ / 'DIODE' ダイオード / 'BULB' 豆電球
 *     a, b : ノード名（文字列でも数でも可）。基準ノードは 'GND'。
 *            電源では a を +（高電位側）とする。
 *     value: 主パラメータ（R:Ω, V:V, C:F, L:H）
 *   スイッチ・導線の短絡やノードの併合は 40_grid.js 側で処理し、
 *   ソルバには R/V/VAC/C/L/DIODE/BULB だけを渡す前提。
 */
(function (global) {
  'use strict';

  var GMIN = 1e-9;      // 浮遊ノード対策の極小コンダクタンス（SPICE と同じ手口）
  var VT = 0.02585;     // 熱電圧 kT/q（室温）

  // ---- 線形ソルバ：部分ピボット付きガウス消去 ----
  // A: N×N（数値配列の配列）, b: 長さ N。解 x を返す。特異なら null。
  function solveLinear(A, b) {
    var n = b.length;
    // 破壊しないよう複製
    var M = new Array(n), x = new Array(n).fill(0), i, j, k;
    for (i = 0; i < n; i++) { M[i] = A[i].slice(); M[i].push(b[i]); }
    for (k = 0; k < n; k++) {
      // ピボット選択
      var p = k, max = Math.abs(M[k][k]);
      for (i = k + 1; i < n; i++) {
        var v = Math.abs(M[i][k]);
        if (v > max) { max = v; p = i; }
      }
      if (max < 1e-15) return null; // 特異
      if (p !== k) { var t = M[p]; M[p] = M[k]; M[k] = t; }
      var piv = M[k][k];
      for (i = k + 1; i < n; i++) {
        var f = M[i][k] / piv;
        if (f === 0) continue;
        for (j = k; j <= n; j++) M[i][j] -= f * M[k][j];
      }
    }
    // 後退代入
    for (i = n - 1; i >= 0; i--) {
      var s = M[i][n];
      for (j = i + 1; j < n; j++) s -= M[i][j] * x[j];
      x[i] = s / M[i][i];
    }
    return x;
  }

  // ---- 非直線素子の I(V) と dI/dV ----
  // ダイオード：区分線形モデル（順方向は Von+微小 Ron、逆方向は高抵抗）。
  // ショックレー式より収束が安定で、高校の学習には十分。Von は素子ごとに指定可（LED は大きめ）。
  function diodeIV(v, p) {
    var Von = (p && p.Von != null) ? p.Von : 0.65; // 理想ダイオードの Von=0 を 0.65 に潰さない
    var Ron = (p && p.Ron != null) ? p.Ron : (Von <= 0 ? 0.001 : 10); // Von=0（理想）は Ron≈0（ほぼ導線）
    var Roff = (p && p.Roff) || 1e9;
    if (v > Von) {
      return { I: (v - Von) / Ron, g: 1 / Ron };
    }
    return { I: v / Roff, g: 1 / Roff };
  }
  // 豆電球：冷えているとき抵抗は小さく、温まると大きくなる（電流は電圧に比例しない）。
  // R(V)=Rcold + k·|V|^p として、原点で傾きが有限（＝発散しない）ようにする。
  // 教科書 例題9 の2点（V=1.0→0.19A, 直列5Ω→0.14A）に一致させた係数。
  function bulbIV(v, p) {
    var Rcold = (p && p.Rcold) || 24;
    var k = (p && p.k) || 4;
    var pw = (p && (p.pw !== undefined ? p.pw : p.p)) || 1;  // pw を読む（旧 el.p も一応拾う）
    var av = Math.abs(v);
    var R = Rcold + k * Math.pow(av, pw);
    var Rp = av < 1e-9 ? 0 : k * pw * Math.pow(av, pw - 1) * Math.sign(v);
    var I = v / R;
    var g = (R - v * Rp) / (R * R); // dI/dV。原点では 1/Rcold（有限）
    if (g < GMIN) g = GMIN;
    return { I: I, g: g };
  }

  function nonlinModel(type) {
    if (type === 'DIODE') return diodeIV;
    if (type === 'BULB') return bulbIV;
    return null;
  }

  // ---- ノード索引づけ ----
  function indexNodes(elements) {
    var map = {}, list = [], i, e;
    function add(nd) {
      if (nd === 'GND' || nd === 0 || nd === '0') return;
      if (!(nd in map)) { map[nd] = list.length; list.push(nd); }
    }
    for (i = 0; i < elements.length; i++) {
      e = elements[i]; add(e.a); add(e.b);
    }
    return { map: map, list: list, n: list.length };
  }
  function idx(map, nd) {
    if (nd === 'GND' || nd === 0 || nd === '0') return -1;
    return map[nd];
  }

  /* 直流の定常解を求める。
   * 返り値: { ok, nodeV:{node:V}, elemI:{id:I}, elemV:{id:V}, reason }
   *   elemI は a→b 向きの電流を正とする。
   *   非直線素子があればニュートン反復する。
   */
  function solveDC(elements) {
    var ni = indexNodes(elements);
    var n = ni.n;
    // 電圧源（V）を数える。VAC は直流解では振幅の瞬時値=0 として扱う（t=0）。
    var vsrc = [];
    for (var i = 0; i < elements.length; i++) {
      var e = elements[i];
      if (e.type === 'V') vsrc.push({ e: e, val: e.value });
      else if (e.type === 'VAC') vsrc.push({ e: e, val: 0 }); // 直流成分なし
    }
    var m = vsrc.length;
    var N = n + m;
    if (N === 0) return { ok: false, reason: 'empty' };

    // ニュートン反復（非直線が無ければ 1 回で収束）
    var prevV = new Array(N).fill(0);
    var sol = null;
    var maxIt = 60;
    for (var it = 0; it < maxIt; it++) {
      var A = [];
      for (var r = 0; r < N; r++) A.push(new Array(N).fill(0));
      var b = new Array(N).fill(0);

      // gmin を全ノード→GND に
      for (var g0 = 0; g0 < n; g0++) A[g0][g0] += GMIN;

      // 素子スタンプ
      for (var k = 0; k < elements.length; k++) {
        var el = elements[k];
        var ia = idx(ni.map, el.a), ib = idx(ni.map, el.b);
        if (el.type === 'R') {
          var g = 1 / Math.max(el.value, 1e-6); // 0Ω は短絡（極小抵抗で近似）
          stampG(A, ia, ib, g);
        } else if (el.type === 'C') {
          // 直流定常：開放（何もしない）
        } else if (el.type === 'L') {
          // 直流定常：短絡＝0V 電圧源として電流を未知数に加えたいが、
          // ここでは併合済み前提。万一来たら大コンダクタンスで近似短絡。
          stampG(A, ia, ib, 1e6);
        } else if (el.type === 'DIODE' || el.type === 'BULB') {
          var va = ia < 0 ? 0 : prevV[ia];
          var vb = ib < 0 ? 0 : prevV[ib];
          var vd = va - vb;
          var mdl = nonlinModel(el.type);
          var r0 = mdl(vd, el);
          // コンパニオン：コンダクタンス g と 等価電流源 Ieq = I(vd) - g·vd
          stampG(A, ia, ib, r0.g);
          var Ieq = r0.I - r0.g * vd;
          // Ieq は a→b に流れる電流。ノード方程式の右辺へ
          if (ia >= 0) b[ia] -= Ieq;
          if (ib >= 0) b[ib] += Ieq;
        }
      }
      // 電圧源スタンプ
      for (var s = 0; s < m; s++) {
        var vs = vsrc[s], row = n + s;
        var pa = idx(ni.map, vs.e.a), pb = idx(ni.map, vs.e.b);
        if (pa >= 0) { A[pa][row] += 1; A[row][pa] += 1; }
        if (pb >= 0) { A[pb][row] -= 1; A[row][pb] -= 1; }
        b[row] += vs.val;
      }

      sol = solveLinear(A, b);
      if (!sol) return { ok: false, reason: 'singular' };

      // 収束判定
      var diff = 0;
      for (var q = 0; q < N; q++) diff = Math.max(diff, Math.abs(sol[q] - prevV[q]));
      prevV = sol;
      // 非直線が無いなら 1 回で終了
      var hasNonlin = elements.some(function (x) { return x.type === 'DIODE' || x.type === 'BULB'; });
      if (!hasNonlin || diff < 1e-9) break;
    }

    // 結果の組み立て
    var nodeV = { GND: 0 };
    for (var t = 0; t < ni.list.length; t++) nodeV[ni.list[t]] = sol[t];
    var elemI = {}, elemV = {};
    var srcCurrent = {}; // 電圧源の枝電流（id→I, a→b 向き=電源から見た流出）
    for (var u = 0; u < m; u++) srcCurrent[vsrc[u].e.id] = sol[n + u];

    for (var w = 0; w < elements.length; w++) {
      var e2 = elements[w];
      var Va = e2.a === 'GND' ? 0 : nodeV[e2.a];
      var Vb = e2.b === 'GND' ? 0 : nodeV[e2.b];
      var dv = Va - Vb;
      elemV[e2.id] = dv;
      if (e2.type === 'R') elemI[e2.id] = dv / Math.max(e2.value, 1e-6);
      else if (e2.type === 'C') elemI[e2.id] = 0;                 // 定常で電流0
      else if (e2.type === 'L') elemI[e2.id] = 0;                 // 併合前提。表示用
      else if (e2.type === 'DIODE' || e2.type === 'BULB') elemI[e2.id] = nonlinModel(e2.type)(dv, e2).I;
      else if (e2.type === 'V' || e2.type === 'VAC') {
        // 電圧源電流：MNA の枝電流は a→b（電源内部を + から - へ）向き。
        // 外部回路へ流れ出す電流はその符号で表す。
        elemI[e2.id] = -srcCurrent[e2.id];
      }
    }
    return { ok: true, nodeV: nodeV, elemI: elemI, elemV: elemV };
  }

  function stampG(A, ia, ib, g) {
    if (ia >= 0) A[ia][ia] += g;
    if (ib >= 0) A[ib][ib] += g;
    if (ia >= 0 && ib >= 0) { A[ia][ib] -= g; A[ib][ia] -= g; }
  }

  // 電源の時刻 t での値。直流は一定、交流は振幅×sin(2πft+φ)
  function srcValue(e, t) {
    if (e.type === 'VAC') return (e.amp !== undefined ? e.amp : e.value) * Math.sin(2 * Math.PI * (e.freq || 0.5) * t + (e.phase || 0));
    return e.value;
  }

  /* 過渡・交流の 1 タイムステップ（台形則＝エネルギー保存がよく、LC 振動も減衰しにくい）。
   *   elements: ネットリスト（R/V/VAC/C/L/DIODE/BULB）
   *   dt: 刻み幅[s] / tNow: このステップ終端の時刻[s]
   *   state: { vcap:{id:V}, icap:{id:I}, iind:{id:I}, vind:{id:V} } … 前ステップの値
   * 返り値: { ok, nodeV, elemI, elemV, state(次ステップ用) }
   * 台形則コンパニオン：
   *   C: i_n = (2C/dt)(v_n - v_{n-1}) - i_{n-1}
   *   L: i_n = i_{n-1} + (dt/2L)(v_n + v_{n-1})
   */
  // コンデンサーの微小直列抵抗(ESR)。無抵抗でコンデンサーを電源に直結したときの
  // 台形則の (-1)^n 数値振動を数ステップで減衰させ、電流が滑らかに0へ収束するようにする。
  // 十分小さいので定常電圧・電荷（RC時定数）へはほぼ影響しない。
  var C_ESR = 0.05;
  function solveTransient(elements, dt, state, tNow) {
    state = state || {};
    var vcap = state.vcap || {}, icap = state.icap || {}, iind = state.iind || {}, vind = state.vind || {};
    // 最初の1ステップだけ後退オイラー（初期電流の不整合で台形則が数値振動するのを防ぐ）
    var first = !state.started;
    var ni = indexNodes(elements), n = ni.n;
    var vsrc = [];
    for (var i = 0; i < elements.length; i++) { var e = elements[i]; if (e.type === 'V' || e.type === 'VAC') vsrc.push(e); }
    var m = vsrc.length, N = n + m;
    if (N === 0) return { ok: false, reason: 'empty', state: state };
    var hasNonlin = elements.some(function (x) { return x.type === 'DIODE' || x.type === 'BULB'; });
    var prevV = new Array(N).fill(0), sol = null;
    for (var it = 0; it < (hasNonlin ? 60 : 1); it++) {
      var A = []; for (var r = 0; r < N; r++) A.push(new Array(N).fill(0));
      var b = new Array(N).fill(0);
      for (var g0 = 0; g0 < n; g0++) A[g0][g0] += GMIN;
      for (var k = 0; k < elements.length; k++) {
        var el = elements[k], ia = idx(ni.map, el.a), ib = idx(ni.map, el.b), Ieq;
        if (el.type === 'R') { stampG(A, ia, ib, 1 / Math.max(el.value, 1e-6)); }
        else if (el.type === 'C') {
          // 理想Cと直列ESRの合成コンパニオン。vcap には内部（理想C両端）電圧 Vc を保持。
          var kC = (first ? 1 : 2) * el.value / dt;     // 台形/後退オイラーの素の係数
          var aC = 1 + kC * C_ESR, gcE = kC / aC; stampG(A, ia, ib, gcE);
          Ieq = first ? (-gcE * (vcap[el.id] || 0))                              // 後退オイラー
                      : (-(gcE * (vcap[el.id] || 0) + (icap[el.id] || 0) / aC)); // 台形則
          if (ia >= 0) b[ia] -= Ieq; if (ib >= 0) b[ib] += Ieq;
        } else if (el.type === 'L') {
          var gl = dt / ((first ? 1 : 2) * (el.value || 1e-9)); stampG(A, ia, ib, gl);
          Ieq = first ? (iind[el.id] || 0)                               // 後退オイラー
                      : ((iind[el.id] || 0) + gl * (vind[el.id] || 0));  // 台形則
          if (ia >= 0) b[ia] -= Ieq; if (ib >= 0) b[ib] += Ieq;
        } else if (el.type === 'DIODE' || el.type === 'BULB') {
          var va = ia < 0 ? 0 : prevV[ia], vb = ib < 0 ? 0 : prevV[ib], vd = va - vb;
          var r0 = nonlinModel(el.type)(vd, el);
          stampG(A, ia, ib, r0.g); Ieq = r0.I - r0.g * vd;
          if (ia >= 0) b[ia] -= Ieq; if (ib >= 0) b[ib] += Ieq;
        }
      }
      for (var sI = 0; sI < m; sI++) {
        var vs = vsrc[sI], row = n + sI, pa = idx(ni.map, vs.a), pb = idx(ni.map, vs.b);
        if (pa >= 0) { A[pa][row] += 1; A[row][pa] += 1; }
        if (pb >= 0) { A[pb][row] -= 1; A[row][pb] -= 1; }
        b[row] += srcValue(vs, tNow);
      }
      sol = solveLinear(A, b);
      if (!sol) return { ok: false, reason: 'singular', state: state };
      var diff = 0; for (var q = 0; q < N; q++) diff = Math.max(diff, Math.abs(sol[q] - prevV[q]));
      prevV = sol; if (!hasNonlin || diff < 1e-9) break;
    }
    var nodeV = { GND: 0 };
    for (var t2 = 0; t2 < ni.list.length; t2++) nodeV[ni.list[t2]] = sol[t2];
    var elemI = {}, elemV = {}, srcCurrent = {}, newState = { vcap: {}, icap: {}, iind: {}, vind: {}, started: true };
    for (var u = 0; u < m; u++) srcCurrent[vsrc[u].id] = sol[n + u];
    for (var w = 0; w < elements.length; w++) {
      var e2 = elements[w], Va = e2.a === 'GND' ? 0 : nodeV[e2.a], Vb = e2.b === 'GND' ? 0 : nodeV[e2.b], dv = Va - Vb;
      elemV[e2.id] = dv;
      if (e2.type === 'R') elemI[e2.id] = dv / Math.max(e2.value, 1e-6);
      else if (e2.type === 'C') {
        var kC2 = (first ? 1 : 2) * e2.value / dt, aC2 = 1 + kC2 * C_ESR, gcE2 = kC2 / aC2;
        var inew = first ? gcE2 * (dv - (vcap[e2.id] || 0))
                         : (gcE2 * (dv - (vcap[e2.id] || 0)) - (icap[e2.id] || 0) / aC2);
        var vcNew = dv - inew * C_ESR;   // 内部電圧 Vc = 端子電圧 - i*ESR
        elemI[e2.id] = inew; newState.vcap[e2.id] = vcNew; newState.icap[e2.id] = inew;
      } else if (e2.type === 'L') {
        var gl2 = dt / ((first ? 1 : 2) * (e2.value || 1e-9));
        var iL = first ? ((iind[e2.id] || 0) + gl2 * dv) : ((iind[e2.id] || 0) + gl2 * (dv + (vind[e2.id] || 0)));
        elemI[e2.id] = iL; newState.iind[e2.id] = iL; newState.vind[e2.id] = dv;
      } else if (e2.type === 'DIODE' || e2.type === 'BULB') elemI[e2.id] = nonlinModel(e2.type)(dv, e2).I;
      else if (e2.type === 'V' || e2.type === 'VAC') elemI[e2.id] = -srcCurrent[e2.id];
    }
    return { ok: true, nodeV: nodeV, elemI: elemI, elemV: elemV, state: newState };
  }

  // ---- 交流の定常解（位相子＝複素インピーダンス法）----
  // 角周波数 omega での正弦波定常状態を、複素 MNA を実数 2N 系に変換して解く。
  // 返り値：交流電源を流れる電流の振幅 srcAmp（共振グラフ用）と各素子電流の振幅 elemAmp。
  function solveAC(elements, omega) {
    var ni = indexNodes(elements), n = ni.n;
    var vsrc = [];
    for (var i = 0; i < elements.length; i++) { var e = elements[i]; if (e.type === 'V' || e.type === 'VAC') vsrc.push(e); }
    var m = vsrc.length, N = n + m;
    if (N === 0) return { ok: false, reason: 'empty' };
    if (omega <= 0) omega = 1e-6;
    // 複素成分を別々の実数行列 Ar, Ai に積む
    var Ar = [], Ai = [], br = new Array(N).fill(0), bi = new Array(N).fill(0), r, c;
    for (r = 0; r < N; r++) { Ar.push(new Array(N).fill(0)); Ai.push(new Array(N).fill(0)); }
    for (var g0 = 0; g0 < n; g0++) Ar[g0][g0] += GMIN;
    function stampY(ia, ib, yr, yi) {
      if (ia >= 0) { Ar[ia][ia] += yr; Ai[ia][ia] += yi; }
      if (ib >= 0) { Ar[ib][ib] += yr; Ai[ib][ib] += yi; }
      if (ia >= 0 && ib >= 0) { Ar[ia][ib] -= yr; Ai[ia][ib] -= yi; Ar[ib][ia] -= yr; Ai[ib][ia] -= yi; }
    }
    for (var k = 0; k < elements.length; k++) {
      var el = elements[k], ia = idx(ni.map, el.a), ib = idx(ni.map, el.b);
      if (el.type === 'R') stampY(ia, ib, 1 / Math.max(el.value, 1e-6), 0);
      else if (el.type === 'C') stampY(ia, ib, 0, omega * el.value);                       // jωC
      else if (el.type === 'L') stampY(ia, ib, 0, -1 / (omega * Math.max(el.value, 1e-9))); // 1/(jωL)=-j/(ωL)
      else if (el.type === 'DIODE' || el.type === 'BULB') stampY(ia, ib, 1 / Math.max(el.value || 100, 1e-6), 0); // 小信号近似（RLCでは通常無い）
    }
    for (var sI = 0; sI < m; sI++) {
      var vs = vsrc[sI], row = n + sI, pa = idx(ni.map, vs.a), pb = idx(ni.map, vs.b);
      if (pa >= 0) { Ar[pa][row] += 1; Ar[row][pa] += 1; }
      if (pb >= 0) { Ar[pb][row] -= 1; Ar[row][pb] -= 1; }
      br[row] += (vs.type === 'VAC') ? (vs.value || 0) : 0; // 直流電源は交流的に短絡（振幅0）
    }
    // 複素系 (Ar+jAi)(xr+jxi)=(br+jbi) を実数 2N 系にする： [Ar -Ai; Ai Ar][xr;xi]=[br;bi]
    var A2 = [], b2 = new Array(2 * N).fill(0);
    for (r = 0; r < 2 * N; r++) A2.push(new Array(2 * N).fill(0));
    for (r = 0; r < N; r++) {
      for (c = 0; c < N; c++) {
        A2[r][c] = Ar[r][c]; A2[r][c + N] = -Ai[r][c];
        A2[r + N][c] = Ai[r][c]; A2[r + N][c + N] = Ar[r][c];
      }
      b2[r] = br[r]; b2[r + N] = bi[r];
    }
    var sol = solveLinear(A2, b2);
    if (!sol) return { ok: false, reason: 'singular' };
    function amp(reArr, i0) { return Math.hypot(sol[i0], sol[i0 + N]); }
    var nodeAmp = {}; for (var t = 0; t < ni.list.length; t++) nodeAmp[ni.list[t]] = amp(sol, t);
    var srcAmp = m ? amp(sol, n) : 0; // 最初の交流電源を流れる電流の振幅
    // 各素子電流の振幅（|V_ab|/|Z| 相当を複素電圧差から）
    function vc(pid) { var ix = idx(ni.map, pid); return ix < 0 ? [0, 0] : [sol[ix], sol[ix + N]]; }
    var elemAmp = {}, elemIph = {}, nodeVph = {};
    for (var nv = 0; nv < ni.list.length; nv++) nodeVph[ni.list[nv]] = vc(ni.list[nv]); // 各ノードの複素電位
    elements.forEach(function (e2) {
      var va = vc(e2.a), vb = vc(e2.b), dr = va[0] - vb[0], di = va[1] - vb[1];
      var y = [0, 0];
      if (e2.type === 'R') y = [1 / Math.max(e2.value, 1e-6), 0];
      else if (e2.type === 'C') y = [0, omega * e2.value];
      else if (e2.type === 'L') y = [0, -1 / (omega * Math.max(e2.value, 1e-9))];
      // I = Y * V（複素）
      var ir = y[0] * dr - y[1] * di, ii = y[0] * di + y[1] * dr;
      elemAmp[e2.id] = Math.hypot(ir, ii); elemIph[e2.id] = [ir, ii];
    });
    // 電圧源はアドミタンスを持たないので上式では電流が求まらない。MNA の分岐電流（追加未知数）から取る。
    // 過渡ソルバの elemI[source] = −srcCurrent に符号を合わせる。
    for (var si2 = 0; si2 < m; si2++) {
      var vsr = vsrc[si2], rw = n + si2;
      elemIph[vsr.id] = [-sol[rw], -sol[rw + N]];
      elemAmp[vsr.id] = Math.hypot(sol[rw], sol[rw + N]);
    }
    return { ok: true, srcAmp: srcAmp, nodeAmp: nodeAmp, elemAmp: elemAmp, elemIph: elemIph, nodeVph: nodeVph };
  }
  // 交流の「定常状態」を t=0（電源 sin のゼロ位相）で評価し、各素子の初期状態を返す。
  // 電源投入時の過渡（コイル電流の直流オフセット等）を飛ばして、いきなり定常の交流を見せるため。
  // 瞬時値 x(t)=Im{X e^{jωt}}（電源が V·sin(ωt) なので）→ x(0)=虚部。
  function acInitState(elements, omega) {
    var r = solveAC(elements, omega);
    if (!r.ok) return null;
    var vcap = {}, iind = {};
    elements.forEach(function (e) {
      if (e.type === 'C') {
        var va = r.nodeVph[e.a] || [0, 0], vb = r.nodeVph[e.b] || [0, 0];
        vcap[e.id] = va[1] - vb[1]; // v_C(0)=Im{V_a−V_b}
      } else if (e.type === 'L') {
        var iph = r.elemIph[e.id] || [0, 0];
        iind[e.id] = iph[1]; // i_L(0)=Im{I_L}
      }
    });
    return { vcap: vcap, iind: iind, elemIph: r.elemIph };
  }

  var api = {
    solveLinear: solveLinear,
    solveDC: solveDC,
    solveTransient: solveTransient,
    solveAC: solveAC,
    acInitState: acInitState,
    srcValue: srcValue,
    diodeIV: diodeIV,
    bulbIV: bulbIV,
    _indexNodes: indexNodes
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.CircuitSolver = api;
})(typeof window !== 'undefined' ? window : this);
