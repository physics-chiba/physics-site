/* 40_grid.js  ── グリッド配置 → ネットリスト解析（純粋・DOM なし）
 *
 * 部品の置き方モデル：
 *   格子点(lattice point) を (x,y) 整数座標で表す。x:0..cols, y:0..rows。
 *   部品は 1 つの格子辺を占める。dir='h' なら (x,y)-(x+1,y)、'v' なら (x,y)-(x,y+1)。
 *   part = { id, type, x, y, dir, value, plus, closed, Von, ... }
 *     type : 'WIRE' 導線 / 'R' / 'V' 直流電源 / 'VAC' 交流電源 /
 *            'C' / 'L' / 'SW' スイッチ / 'DIODE' / 'BULB'
 *     plus : 電源で '+' 端子がどちらの端点か（'p1' or 'p2'）
 *     closed: スイッチの開閉（true=閉）
 *
 * build() は同じ格子点を共有する部品どうしを電気的に接続し、
 * 導線・閉じたスイッチはノードを併合して、ソルバ用のネットリストを作る。
 */
(function (global) {
  'use strict';

  function pid(x, y) { return x + '_' + y; }
  function endpoints(p) {
    var x2 = p.dir === 'h' ? p.x + 1 : p.x;
    var y2 = p.dir === 'v' ? p.y + 1 : p.y;
    return [pid(p.x, p.y), pid(x2, y2)];
  }

  // Union-Find
  function makeUF() {
    var parent = {};
    function find(a) {
      if (!(a in parent)) parent[a] = a;
      while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; }
      return a;
    }
    function union(a, b) { var ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; }
    return { find: find, union: union, has: function (a) { return a in parent; } };
  }

  var SOLVE_TYPES = { R: 1, V: 1, VAC: 1, C: 1, L: 1, DIODE: 1, IDEALDIODE: 1, BULB: 1 };

  /* parts:[part]. 返り値:
   *  { ok, reason, elements, netOfPoint:{pid:netIdx}, groundNet, points:{pid:{x,y}} }
   *  reason: 'empty' 'no_source' 'open' の時 ok=false
   */
  function build(parts, groundPid) {
    if (!parts || parts.length === 0) return { ok: false, reason: 'empty' };

    var uf = makeUF();
    var points = {};
    var i, p, e;

    // すべての端点を登録し、導線・閉スイッチで併合
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      e = endpoints(p);
      uf.find(e[0]); uf.find(e[1]);
      points[e[0]] = ptOf(e[0]);
      points[e[1]] = ptOf(e[1]);
      if (p.type === 'WIRE' || (p.type === 'SW' && p.closed)) uf.union(e[0], e[1]);
    }

    // ネット番号づけ
    var rootToNet = {}, netOfPoint = {}, nNet = 0;
    for (var key in points) {
      var r = uf.find(key);
      if (!(r in rootToNet)) rootToNet[r] = nNet++;
      netOfPoint[key] = rootToNet[r];
    }

    // 電源の有無。電源が無くても、コンデンサー／コイル（初期エネルギー）があれば過渡で解ける（LC振動など）
    var hasSource = parts.some(function (q) { return q.type === 'V' || q.type === 'VAC'; });
    var hasReactive = parts.some(function (q) { return q.type === 'C' || q.type === 'L'; });
    if (!hasSource && !hasReactive) return { ok: false, reason: 'no_source', netOfPoint: netOfPoint, points: points };

    // 接地ネット：呼び出し側が固定のアース点(groundPid)を指定すればその点のネット。
    // 指定が無ければ最初の電源の '-' 端子のネット。
    var groundNet = 0;
    if (groundPid !== undefined && groundPid !== null && (groundPid in netOfPoint)) {
      groundNet = netOfPoint[groundPid];
    } else {
      for (i = 0; i < parts.length; i++) {
        p = parts[i];
        if (p.type === 'V' || p.type === 'VAC') {
          e = endpoints(p);
          var minusPid = (p.plus === 'p1') ? e[1] : e[0];
          groundNet = netOfPoint[minusPid];
          break;
        }
      }
    }

    // ソルバ用ネットリスト（'GND' は接地ネット）
    function netName(n) { return n === groundNet ? 'GND' : ('n' + n); }
    var elements = [];
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (p.type === 'SW') {
        // 閉スイッチは併合済み（導線）。開スイッチは超高抵抗として入れる
        // （＝電流ほぼ0。回路を「切れている」エラーにせず、水門が閉じた状態として解く）
        if (!p.closed) {
          e = endpoints(p);
          elements.push({ id: p.id, type: 'R', a: netName(netOfPoint[e[0]]), b: netName(netOfPoint[e[1]]), value: 1e12, isSwitch: true });
        }
        continue;
      }
      if (!SOLVE_TYPES[p.type]) continue; // WIRE は除外
      e = endpoints(p);
      var na = netOfPoint[e[0]], nb = netOfPoint[e[1]];
      var a, b;
      if (p.type === 'V' || p.type === 'VAC') {
        // a を '+' に
        if (p.plus === 'p1') { a = na; b = nb; } else { a = nb; b = na; }
      } else if ((p.type === 'DIODE' || p.type === 'IDEALDIODE') && p.rev) {
        a = nb; b = na; // 逆向きに置いたダイオード
      } else { a = na; b = nb; }
      // 電源の ＋ と − が導線（閉スイッチ含む）で直結＝ショートしているとき。
      // ＋と−が同じ網になり ideal 電源だと特異になる。微小な内部抵抗を直列に挟むことで、
      // 「回路がループしていません」で止めず、大電流の「短絡」として解けるようにする。
      // （正常な回路では内部抵抗 1e-4Ω は無視できるので結果は変わらない。）
      if ((p.type === 'V' || p.type === 'VAC') && a === b) {
        var intN = 'vi_' + p.id;
        var elS = { id: p.id, type: p.type, a: netName(a), b: intN, value: p.value };
        if (p.type === 'VAC') { elS.amp = p.value; elS.freq = p.freq; elS.phase = p.phase || 0; }
        elements.push(elS);
        elements.push({ id: p.id + '_ri', type: 'R', a: intN, b: netName(b), value: 1e-4, internalSrc: true });
        continue;
      }
      // 整流作用のみ（IDEALDIODE）はソルバ上は DIODE として扱う（Von=0, Ron≈0）
      var el = { id: p.id, type: (p.type === 'IDEALDIODE' ? 'DIODE' : p.type), a: netName(a), b: netName(b), value: p.value };
      if (p.type === 'VAC') { el.amp = p.value; el.freq = p.freq; el.phase = p.phase || 0; }
      if (p.type === 'DIODE' || p.type === 'IDEALDIODE') { el.Von = p.Von; el.Ron = p.Ron; el.Roff = p.Roff; }
      if (p.type === 'BULB') { el.Rcold = p.Rcold; el.k = p.k; el.pw = p.pw; }
      elements.push(el);
    }

    // 閉ループ判定：電源を除いた素子で電源の 2 ネットがつながっているか
    var conn = connectivityWithoutSources(elements);
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (p.type === 'V' || p.type === 'VAC') {
        e = endpoints(p);
        var A = netName(netOfPoint[e[0]]), B = netName(netOfPoint[e[1]]);
        // A===B（＋と−が同じ網＝ショート）は上で微小内部抵抗を挟んで解けるので弾かない。
        // ここでは「＋から−まで導線でつながっていない（＝輪になっていない）」場合だけを弾く。
        if (!conn.same(A, B)) {
          return { ok: false, reason: 'open', netOfPoint: netOfPoint, points: points, groundNet: groundNet };
        }
      }
    }

    return {
      ok: true, elements: elements, netOfPoint: netOfPoint,
      groundNet: groundNet, points: points, netName: netName
    };

    function ptOf(id) { var s = id.split('_'); return { x: +s[0], y: +s[1] }; }
  }

  // 電源(V/VAC)を除いた素子だけで、ネット間の連結性を判定
  function connectivityWithoutSources(elements) {
    var uf = makeUF();
    for (var i = 0; i < elements.length; i++) {
      var el = elements[i];
      if (el.type === 'V' || el.type === 'VAC') continue;
      uf.find(el.a); uf.find(el.b);
      uf.union(el.a, el.b);
    }
    return { same: function (a, b) { return uf.has(a) && uf.has(b) && uf.find(a) === uf.find(b); } };
  }

  /* 各部品を流れる電流を、向き付きで求める（導線・閉スイッチも含む）。
   * 素子は解の elemI から、導線は格子点での電流保存(KCL)を全域木でたどって決める。
   * 返り値: { partId: e0→e1 方向を正とした電流 }
   */
  function branchCurrents(parts, b, elemI) {
    var elA = {};
    b.elements.forEach(function (el) { elA[el.id] = el.a; });
    var known = {}, nodeLeave = {}, wires = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], e = endpoints(p);
      if (p.type === 'WIRE' || (p.type === 'SW' && p.closed)) { wires.push({ p: p, e: e }); continue; }
      if (!(p.id in elemI)) continue;
      var e0net = b.netName(b.netOfPoint[e[0]]);
      var sign = (elA[p.id] === e0net) ? 1 : -1;
      var br = (p.type === 'V' || p.type === 'VAC') ? -sign * elemI[p.id] : sign * elemI[p.id];
      known[p.id] = br;
      nodeLeave[e[0]] = (nodeLeave[e[0]] || 0) + br;
      nodeLeave[e[1]] = (nodeLeave[e[1]] || 0) - br;
    }
    // 導線（＋閉スイッチ）の隣接
    var adj = {};
    wires.forEach(function (w) {
      (adj[w.e[0]] = adj[w.e[0]] || []).push({ other: w.e[1], w: w });
      (adj[w.e[1]] = adj[w.e[1]] || []).push({ other: w.e[0], w: w });
    });
    var wireCur = {}, visited = {};
    Object.keys(adj).forEach(function (root) {
      if (visited[root]) return;
      var stack = [root], order = [], parentEdge = {};
      visited[root] = true;
      while (stack.length) {
        var n = stack.pop(); order.push(n);
        adj[n].forEach(function (a) {
          if (!visited[a.other]) { visited[a.other] = true; parentEdge[a.other] = { node: n, w: a.w }; stack.push(a.other); }
        });
      }
      var subLeave = {};
      for (var i2 = order.length - 1; i2 >= 0; i2--) {
        var nn = order[i2];
        subLeave[nn] = (subLeave[nn] || 0) + (nodeLeave[nn] || 0);
        var pe = parentEdge[nn];
        if (pe) {
          var flow = subLeave[nn];            // 親→子（pe.node→nn）に流れる電流
          var w = pe.w, cur = (w.e[0] === pe.node) ? flow : -flow;
          wireCur[w.p.id] = cur;
          subLeave[pe.node] = (subLeave[pe.node] || 0) + subLeave[nn];
        }
      }
    });
    var out = {};
    for (var k in known) out[k] = known[k];
    for (var k2 in wireCur) out[k2] = wireCur[k2];
    return out;
  }

  var reasonText = {
    empty: '部品がありません。左のパレットから部品をグリッドに置いてください。',
    no_source: '電源がありません。電池（直流電源）または交流電源を置いてください。',
    open: '回路が輪になっていません。電源の＋から－まで、導線で一周つないでください。'
  };

  var api = { build: build, pid: pid, endpoints: endpoints, reasonText: reasonText, branchCurrents: branchCurrents };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.Netlist = api;
})(typeof window !== 'undefined' ? window : this);
