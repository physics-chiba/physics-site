/* 70_ui.js  ── 状態 ST・操作・変換・結果表・再生ループ（DOM とのつなぎ） */
(function (global) {
  'use strict';
  var CFG = global.CFG, Draw2D = global.Draw2D, Draw3D = global.Draw3D,
      Netlist = global.Netlist, Solver = global.CircuitSolver;

  // 立体図の「斜め上」（既定）の視点。2026-10-27 千葉さんの指定の角度（もとは az:-0.5, tilt:0.5）
  var VIEW_TOP = { az: -1.45, tilt: 0.42 };
  var ST = {
    mode: 'dc',
    grid: { cols: 8, rows: 5 },   // 既定は小さめ。「広くする」で 10×7 に
    circuits: {
      dc: { parts: [], nextId: 1, solved: null },
      cl: { parts: [], nextId: 1, solved: null },
      ac: { parts: [], nextId: 1, solved: null }
    },
    sel: null,
    tool: null,       // パレットで選んだ配置ツール
    drag: null,
    hoverSwitch: null, // マウスが乗っているスイッチ（クリックを促す）
    activePreset: null,
    solved: null,     // 現在モードの解（cur().solved を指す）
    numbering: {},
    anim: { playing: true, t: 0, speed: 1, last: 0 },
    scale: { time: 1, current: 1, volt: 1 },
    view3: { az: VIEW_TOP.az, tilt: VIEW_TOP.tilt, hPerV: 1 },  // 既定角度（斜め上）：VIEW_TOP
    hist: { u: [], r: [] },  // undo/redo 履歴
    maxParts: 120, // 全部品（導線含む）合計の上限（暴走防止）
    maxActive: 16, // 素子（抵抗・電池・コンデンサー・コイル・ダイオード・豆電球）だけの上限。導線・スイッチは数えない
    simple: false, // 「シンプル回路図」の機能は 2026-10-28 に外した（スイッチなし）。いつも false（回路図の描き方はふだんのまま）
    ground: null,  // アース（電位0の基準）ノード {x,y,v}
    probe: null,   // 立体図に電位を表示するノード {x,y,v}
    probeOverride: null, // ユーザーが○をドラッグして選んだ表示ノード 'x_y'（無ければ右上）
    groundOverride: null, // ユーザーがアース記号をドラッグして選んだ基準ノード 'x_y'（無ければ左下）
    scaleDirty: false, // スケールが最適からずれているか
    // I-t/V-t グラフの軸スケール（軸付近ドラッグ）とパン（本体ドラッグ）。tEnd=null で最新に追従。
    graph: { tSpan: 0, autoSpan: 1, yMulI: 1, yMulV: 1, tEnd: null, yOffI: 0, yOffV: 0 },
    // 過渡・交流（時間領域）の状態
    trans: { dynamic: false, dt: 0.01, simT: 0, state: null, hist: [], acc: 0 }
  };
  global.ST = ST;

  function cur() { return ST.circuits[ST.mode]; }
  function parts() { return cur().parts; }
  var el = {};

  function init() {
    ['palette', 'grid', 'view3d', 'trash', 'editor', 'presetbtns', 'msg',
     'btn-convert', 'btn-convert2', 'clickhint1', 'clickhint2', 'chk-simple', 'btn-clear', 'btn-clearparts', 'btn-expand', 'btn-play', 'btn-reset', 'chk-slow',
     'btn-undo', 'btn-redo', 'btn-side', 'btn-top', 'wirenote',
     'tab-dc', 'tab-cl', 'tab-ac', 'quiz', 'result', 'results-area', 'resreminder', 'thnote', 'preset-explain', 'playbar', 'clock', 'analysis-head', 'itpanel', 'vtpanel', 'phasorpanel', 'sumpanel', 'respanel', 'ivpanel',
     'sc-t', 'sc-i', 'sc-v', 'sv-t', 'sv-i', 'sv-v', 'btn-opt', 'lbl-slow', 'lbl-tscale', 'sc-scrub', 'sv-scrub', 'lbl-scrub',
     'btn-save', 'load-select', 'btn-delsave', 'btn-share', 'btn-plink', 'save-msg'].forEach(function (id) {
      el[id] = document.getElementById(id);
    });

    buildPalette();
    if (global.Presets) global.Presets.buildButtons(el['presetbtns'], applyPresetFromButton);
    bindEvents();
    Draw2D.setup(el['grid']);
    draw2d();
    Draw3D.render(el['view3d'], ST);
    updateScaleLabels();
    refreshLoadSelect();
    if (global.Quiz && el['quiz']) global.Quiz.build(el['quiz']);
    if (global.Supplement) global.Supplement.fill();
    loop();
    exposeTest();
    // URL に共有回路(#c=...) があればそれを、無ければ初期プリセット：電池と抵抗
    var cm = /[#&]c=([^&]+)/.exec(location.hash || '');
    if (cm && loadFromEncoded(cm[1])) { /* 共有回路を読み込んだ */ }
    else if (global.Presets) { applyPreset('dc', 'basic'); }
    ST.hist = { u: [], r: [] }; updateUndoButtons(); // 初期状態は履歴なし
  }

  // ---- パレット ----
  function buildPalette() {
    var box = el['palette']; box.innerHTML = '';
    CFG.PALETTE[ST.mode].forEach(function (type) {
      var m = CFG.PARTS[type];
      var b = document.createElement('button');
      b.className = 'pitem'; b.dataset.type = type;
      var cvs = document.createElement('canvas'); cvs.width = 88; cvs.height = 60;
      var ctx = cvs.getContext('2d'); ctx.scale(2, 2);
      Draw2D.drawSymbol(ctx, sample(type), 6, 15, 38, 15, 30, { showLabel: false });
      var sp = document.createElement('span'); sp.textContent = m.label;
      b.appendChild(cvs); b.appendChild(sp);
      b.addEventListener('pointerdown', function (ev) { startPaletteDrag(ev, type); });
      box.appendChild(b);
    });
  }
  function sample(type) {
    var m = CFG.PARTS[type];
    return { type: type, dir: 'h', value: m.def, plus: 'p2', closed: true, freq: m.freq };
  }
  function highlightTool() {
    [].forEach.call(el['palette'].children, function (c) {
      c.classList.toggle('active', c.dataset.type === ST.tool);
    });
  }

  // ---- 配置・移動（ポインタ） ----
  function startPaletteDrag(ev, type) {
    ev.preventDefault();
    if (blockIfConverted()) return; // 立体図表示中は素子を追加できない
    ST.tool = type; highlightTool();
    ST.drag = { kind: 'new', type: type, moved: false };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }
  // (gx,gy) に最も近いメイン回路の結節点
  // すべての素子の端点（回路が切れた先の点も含む）。プローブ○はここへスナップできる＝切れ目も飛び越せる。
  function allNodes() {
    var nodes = {};
    parts().forEach(function (p) {
      Netlist.endpoints(p).forEach(function (pid) {
        if (!nodes[pid]) { var sp = pid.split('_'); nodes[pid] = { x: +sp[0], y: +sp[1], pid: pid }; }
      });
    });
    return nodes;
  }
  function nearestAnyNode(gx, gy) {
    var nodes = allNodes(), best = null, bd = 1e9;
    for (var k in nodes) { var n = nodes[k], d = Math.hypot(n.x - gx, n.y - gy); if (d < bd) { bd = d; best = n; } }
    return best;
  }
  function gridPointerDown(ev) {
    var pt = canvasPt(el['grid'], ev);
    // アース記号をつかんだら、ドラッグで別の結節点へ移せる（基準点の位置を変えられる）
    if (ST.ground) {
      var gpG = Draw2D.pointToGrid(pt.x, pt.y);
      if (Math.hypot(gpG.gx - ST.ground.x, gpG.gy - ST.ground.y) < 0.45) {
        ST.drag = { kind: 'ground' };
        window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
        return;
      }
    }
    // 表示ノードの○をつかんだら、ドラッグで別の結節点へ移せる
    if (ST.probe) {
      var gp0 = Draw2D.pointToGrid(pt.x, pt.y);
      if (Math.hypot(gp0.gx - ST.probe.x, gp0.gy - ST.probe.y) < 0.4) {
        ST.drag = { kind: 'probe' };
        window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
        return;
      }
    }
    // 巻き戻し中は回路の変更（移動・スイッチ開閉・素子追加・選択）を禁止する
    if (isReviewing()) { blockIfReviewing(); return; }
    var hit = Draw2D.partAtPixel(ST, pt.x, pt.y);
    if (hit) {
      ST.drag = { kind: 'move', partId: hit, moved: false, sx: pt.x, sy: pt.y };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    } else if (ST.tool) {
      var edge = Draw2D.edgeAtPixel(ST, pt.x, pt.y);
      if (edge) placePart(ST.tool, edge);
    } else {
      select(null);
    }
  }
  function onMove(ev) {
    if (!ST.drag) return;
    var pt = canvasPt(el['grid'], ev);
    var overGrid = pt.inside;
    var overTrash = pointerOver(el['trash'], ev);
    el['trash'].classList.toggle('hot', !!overTrash && ST.drag.kind === 'move');
    // 4px 以上動いて初めて「移動」とみなす（タップでスイッチを確実に開閉できるように）
    if (ST.drag.sx != null) {
      if (Math.hypot(pt.x - ST.drag.sx, pt.y - ST.drag.sy) > 4) ST.drag.moved = true;
    } else if (Math.abs(ev.movementX) + Math.abs(ev.movementY) > 0) { ST.drag.moved = true; }
    if (ST.drag.kind === 'probe') {
      if (overGrid) {
        var gp = Draw2D.pointToGrid(pt.x, pt.y), nn = nearestAnyNode(gp.gx, gp.gy);
        if (nn && nn.pid !== ST.probeOverride) { ST.probeOverride = nn.pid; draw2d(); Draw3D.render(el['view3d'], ST); }
      }
      return;
    }
    if (ST.drag.kind === 'ground') {
      if (overGrid) {
        var gpg = Draw2D.pointToGrid(pt.x, pt.y), nng = nearestAnyNode(gpg.gx, gpg.gy);
        if (nng && nng.pid !== ST.groundOverride) {
          ST.groundOverride = nng.pid;
          // 基準（0V点）が変わると各点の電位が付け替わるので、解いてあれば解き直す
          if (cur().solved) convert(true); else { draw2d(); Draw3D.render(el['view3d'], ST); }
        }
      }
      return;
    }
    if (ST.drag.kind === 'new') {
      ST.drag.previewEdge = overGrid ? Draw2D.edgeAtPixel(ST, pt.x, pt.y) : null;
      draw2d();
    } else if (ST.drag.kind === 'move' && ST.drag.moved && overGrid) {
      if (isConverted()) { if (!ST.drag.blocked) { blockIfConverted(); ST.drag.blocked = true; } return; } // 立体図表示中は移動できない
      var mp = find(ST.drag.partId);
      var edge = Draw2D.edgeAtPixel(ST, pt.x, pt.y, mp ? mp.dir : null); // 移動中は向きを変えない
      if (edge) {
        if (!ST.drag.histPushed) { pushUndo(); ST.drag.histPushed = true; } // ドラッグ開始時に一度だけ
        moveTo(ST.drag.partId, edge);
      }
    }
  }
  function onUp(ev) {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    var d = ST.drag; ST.drag = null;
    el['trash'].classList.remove('hot');
    if (!d) return;
    if (d.kind === 'new') {
      var pt = canvasPt(el['grid'], ev);
      if (pt.inside) {
        var edge = Draw2D.edgeAtPixel(ST, pt.x, pt.y);
        if (edge) placePart(d.type, edge);
      }
      if (ST.drag && ST.drag.previewEdge) ST.drag.previewEdge = null;
    } else if (d.kind === 'move') {
      if (pointerOver(el['trash'], ev)) { removePart(d.partId); }
      else if (!d.moved) {
        var pp = find(d.partId);
        if (pp && pp.type === 'SW') toggleSwitch(d.partId); // スイッチはクリックで開閉
        else select(d.partId);
      }
    }
    draw2d();
  }

  function placePart(type, edge) {
    if (blockIfConverted()) return; // 立体図表示中は素子を追加できない
    if (parts().length >= ST.maxParts) { showMsg('部品が多すぎます（導線を減らしてください）。', true); return; }
    // 素子（導線・スイッチ以外）は数を制限。導線・スイッチは数えない。
    if (!isPassiveWire(type)) {
      var nActive = parts().filter(function (p) { return !isPassiveWire(p.type); }).length;
      if (nActive >= ST.maxActive) { showMsg('素子（抵抗・電池・コンデンサー等）は最大 ' + ST.maxActive + ' 個までです。', true); return; }
    }
    // 同じ辺に同種があれば置かない
    var dup = parts().some(function (p) { return p.x === edge.x && p.y === edge.y && p.dir === edge.dir; });
    if (dup) return;
    pushUndo();
    var m = CFG.PARTS[type];
    var p = { id: type + (cur().nextId++), type: type, x: edge.x, y: edge.y, dir: edge.dir };
    if (m.unit !== undefined && m.def !== undefined) p.value = m.def;
    if (type === 'VAC') { p.freq = m.freq; }
    if (m.source) p.plus = 'p2';
    if (type === 'SW') p.closed = true;
    if (type === 'DIODE') { p.variant = 0; p.Von = CFG.DIODE_VARIANTS[0].Von; }
    if (type === 'IDEALDIODE') { p.Von = CFG.PARTS.IDEALDIODE.Von; p.Ron = CFG.PARTS.IDEALDIODE.Ron; }
    if (type === 'BULB') { p.variant = 0; var bv = CFG.BULB_VARIANTS[0]; p.Rcold = bv.Rcold; p.k = bv.k; p.pw = bv.pw; }
    parts().push(p);
    clearActivePreset();
    invalidateSolve();
    select(p.id);
    draw2d();
  }
  function moveTo(partId, edge) {
    var p = find(partId); if (!p) return;
    var dup = parts().some(function (q) { return q.id !== partId && q.x === edge.x && q.y === edge.y && q.dir === edge.dir; });
    if (dup) return;
    p.x = edge.x; p.y = edge.y; p.dir = edge.dir;
    clearActivePreset(); invalidateSolve(); draw2d();
  }
  function removePart(partId) {
    if (blockIfConverted()) return; // 立体図表示中は削除できない
    pushUndo();
    cur().parts = parts().filter(function (p) { return p.id !== partId; });
    if (ST.sel === partId) select(null);
    clearActivePreset(); invalidateSolve(); draw2d();
  }
  // アンカー(端点)を軸に、他端ベクトル o を 90°回した先の素子位置(x,y,dir)を返す。sign>0＝右回り
  function rotatedEdge(anchor, other, sign) {
    var ox = other[0] - anchor[0], oy = other[1] - anchor[1];
    var rx = sign > 0 ? -oy : oy, ry = sign > 0 ? ox : -ox;      // 90°右回り/左回り（画面座標・y下向き）
    var ax = anchor[0], ay = anchor[1];
    if (rx === 1) return { x: ax, y: ay, dir: 'h' };
    if (rx === -1) return { x: ax - 1, y: ay, dir: 'h' };
    if (ry === 1) return { x: ax, y: ay, dir: 'v' };
    return { x: ax, y: ay - 1, dir: 'v' };
  }
  // 回転の実体。まずクリック側端点(near)を軸に回し、そこが塞がっていれば
  // 反対端＝隣の素子との「接点」(far)を軸に、回転可能な方向へ回す。
  function tryRotate(id, near, far) {
    if (blockIfConverted()) return false; // 立体図表示中は回転できない
    var p = find(id); if (!p) return false;
    function valid(c) {
      if (!c || c.x < 0 || c.y < 0) return false;
      if (c.dir === 'h' && c.x + 1 > ST.grid.cols) return false;
      if (c.dir === 'v' && c.y + 1 > ST.grid.rows) return false;
      if (c.x === p.x && c.y === p.y && c.dir === p.dir) return false; // 回っていない＝除外
      return !parts().some(function (q) { return q.id !== id && q.x === c.x && q.y === c.y && q.dir === c.dir; });
    }
    // 優先順：クリック側で右回り→左回り、次に接点(反対端)を軸に右回り→左回り
    var order = [
      rotatedEdge(near, far, +1), rotatedEdge(near, far, -1),
      rotatedEdge(far, near, +1), rotatedEdge(far, near, -1)
    ];
    var pick = null;
    for (var i = 0; i < order.length; i++) { if (valid(order[i])) { pick = order[i]; break; } }
    if (!pick) return false;                                     // どの方向にも回せない
    pushUndo();
    p.x = pick.x; p.y = pick.y; p.dir = pick.dir;
    clearActivePreset(); reflowStructural(); // 回転（形の変更）→アニメ中なら止めて最初へ
    return true;
  }
  // ダブルクリック：クリックに近い端点を優先軸に回転（塞がっていれば接点を軸に）
  function rotateAroundClick(id, px, py) {
    var p = find(id); if (!p) return;
    var x2 = p.dir === 'h' ? p.x + 1 : p.x, y2 = p.dir === 'v' ? p.y + 1 : p.y;
    var gc = Draw2D.pointToGrid(px, py);
    var d0 = Math.hypot(gc.gx - p.x, gc.gy - p.y), d1 = Math.hypot(gc.gx - x2, gc.gy - y2);
    var near = d0 <= d1 ? [p.x, p.y] : [x2, y2];
    var far = d0 <= d1 ? [x2, y2] : [p.x, p.y];
    tryRotate(id, near, far);
  }
  // 「90°回転」ボタン／キー：先頭の端点を優先軸に回転（塞がっていれば接点を軸に）
  function rotatePart(id) {
    var p = find(id); if (!p) return;
    var x2 = p.dir === 'h' ? p.x + 1 : p.x, y2 = p.dir === 'v' ? p.y + 1 : p.y;
    tryRotate(id, [p.x, p.y], [x2, y2]);
  }
  function rotateSel() { if (ST.sel) rotatePart(ST.sel); }
  function clearAll() { if (blockIfConverted()) return; pushUndo(); cur().parts = []; ST.probeOverride = null; ST.groundOverride = null; select(null); clearActivePreset(); invalidateSolve(); draw2d(); Draw3D.render(el['view3d'], ST); }
  // 電源と導線・スイッチは残し、素子（抵抗・豆電球・ダイオード・コンデンサ・コイル）だけ消す
  function clearNonSource() {
    if (blockIfConverted()) return;
    pushUndo();
    cur().parts = parts().filter(function (p) { return p.type === 'V' || p.type === 'VAC' || p.type === 'WIRE' || p.type === 'SW'; });
    select(null); clearActivePreset(); invalidateSolve(); draw2d(); Draw3D.render(el['view3d'], ST);
  }
  // 回路を組む領域の広さを切りかえる（8×5 ⇔ 10×7）。切りかえ後は回路を中央へ寄せる
  function toggleGrid() {
    var large = ST.grid.cols >= 10;
    if (large) { ST.grid.cols = 8; ST.grid.rows = 5; }
    else { ST.grid.cols = 10; ST.grid.rows = 7; }
    var lbl = el['btn-expand'] && el['btn-expand'].querySelector('.exlabel');
    if (lbl) lbl.textContent = large ? 'エリアを広くする' : '狭くする';
    centerParts();
    if (cur().solved) convert(true); // 位置が変わったので解き直し（あれば）
    Draw2D.resize(el['grid'], ST); draw2d();
    Draw3D.fit(el['view3d'], ST); Draw3D.render(el['view3d'], ST);
  }
  // 回路を現在のグリッドの中央へ寄せる
  function centerParts() {
    var ps = parts(); if (!ps.length) return;
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    ps.forEach(function (p) {
      var x2 = p.dir === 'h' ? p.x + 1 : p.x, y2 = p.dir === 'v' ? p.y + 1 : p.y;
      minX = Math.min(minX, p.x, x2); maxX = Math.max(maxX, p.x, x2);
      minY = Math.min(minY, p.y, y2); maxY = Math.max(maxY, p.y, y2);
    });
    var dx = Math.round((ST.grid.cols - (minX + maxX)) / 2);
    var dy = Math.round((ST.grid.rows - (minY + maxY)) / 2);
    dx = Math.max(-minX, Math.min(dx, ST.grid.cols - maxX));
    dy = Math.max(-minY, Math.min(dy, ST.grid.rows - maxY));
    ps.forEach(function (p) { p.x += dx; p.y += dy; });
  }

  function find(id) { return parts().filter(function (p) { return p.id === id; })[0]; }

  // ---- 元に戻す／やり直し（履歴） ----
  function snap() { return JSON.parse(JSON.stringify(parts())); }
  function pushUndo() {
    saveMsg(''); // 回路を組んだり・プリセットを変えたら、保存/共有/リンクのメッセージは消す
    var s = snap(), last = ST.hist.u[ST.hist.u.length - 1];
    if (last && JSON.stringify(last) === JSON.stringify(s)) return; // 変化なしは積まない
    ST.hist.u.push(s); if (ST.hist.u.length > 60) ST.hist.u.shift();
    ST.hist.r = []; updateUndoButtons();
  }
  function updateUndoButtons() {
    if (el['btn-undo']) el['btn-undo'].disabled = !ST.hist.u.length;
    if (el['btn-redo']) el['btn-redo'].disabled = !ST.hist.r.length;
  }
  function undo() { if (blockIfConverted()) return; if (!ST.hist.u.length) return; ST.hist.r.push(snap()); cur().parts = ST.hist.u.pop(); afterHistory(); }
  function redo() { if (blockIfConverted()) return; if (!ST.hist.r.length) return; ST.hist.u.push(snap()); cur().parts = ST.hist.r.pop(); afterHistory(); }
  function afterHistory() {
    ST.sel = null; renderEditor(); clearActivePreset();
    // 取り消し／やり直しで回路の形が変わり得るので、アニメ再生中なら止めて最初の状態へ戻す。
    // （アニメを続けてよいのはスイッチ開閉・スライダーでの数値変更のときだけ）
    if (cur().solved) unconvert(); else { draw2d(); Draw3D.render(el['view3d'], ST); }
    updateUndoButtons();
  }

  // ---- 選択と値エディタ ----
  function select(id) { ST.sel = id; renderEditor(); draw2d(); }
  function renderEditor() {
    var box = el['editor'];
    var p = find(ST.sel);
    if (!p) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    var m = CFG.PARTS[p.type];
    // 立体図表示中は「形を変える」操作（回転・向き反転・削除・種類変更）を隠す。スイッチ開閉と値変更のみ可。
    var locked = isConverted();
    // 見出し＋1行目：名前・回転・（＋−入れかえ／開閉／向き反転）… 右端に削除
    var html = '<div class="editor-cap">現在選んでいる素子' + (locked ? '<span class="cap-invite">（立体図表示中は素子の物理量とスイッチを変更できます。どう回路の様子が変わるか、実験してみよう！）</span>' : '') + '</div>';
    html += '<div class="row editor-top"><span class="name" style="color:' + m.color + '">' + m.label + '</span>';
    if (!locked) html += '<button class="ctl" data-act="rot">90°回転</button>';
    if (m.source && !locked) html += '<button class="ctl flipbtn" data-act="flip">向きを反転</button>';
    if (p.type === 'SW') html += '<button class="ctl" data-act="sw">' + (p.closed ? '閉（つながる）' : '開（切れる）') + '</button>';
    if ((p.type === 'DIODE' || p.type === 'IDEALDIODE') && !locked) html += '<button class="ctl flipbtn" data-act="drev">向きを反転</button>';
    if (!locked) html += '<button class="ctl del" data-act="del">削除</button>';
    html += '</div>';
    if (m.unit && p.value !== undefined) {
      html += '<div class="row"><label>' + valueLabel(p.type) + '</label>' +
        '<span class="sgs-val"><input type="number" id="ed-val" value="' + p.value + '" min="' + m.min + '" max="' + m.max + '" step="' + m.step + '"></span>' +
        '<input type="range" id="ed-rng" value="' + p.value + '" min="' + m.min + '" max="' + m.max + '" step="' + m.step + '"></div>';
    }
    if (p.type === 'VAC') {
      html += '<div class="row freqhi"><label>周波数 f [Hz]</label>' +
        '<span class="sgs-val"><input type="number" id="ed-freq" value="' + p.freq + '" min="0.1" max="5" step="0.1"></span>' +
        '<input type="range" id="ed-freqr" value="' + p.freq + '" min="0.1" max="5" step="0.1"></div>';
    }
    // 豆電球・ダイオードの特性（I-Vカーブ）を3種から選ぶ（立体図表示中は形の変更扱いで隠す）
    if ((p.type === 'BULB' || p.type === 'DIODE') && !locked) {
      var variants = p.type === 'BULB' ? CFG.BULB_VARIANTS : CFG.DIODE_VARIANTS;
      html += '<div class="row"><label>特性の種類</label><div class="vbtns">';
      variants.forEach(function (v, i) {
        html += '<button class="ctl vbtn" data-var="' + i + '"' + ((p.variant || 0) === i ? ' aria-pressed="true"' : '') + '>' + v.name + '</button>';
      });
      html += '</div></div>';
    }
    // I-V グラフ（現在の動作点つき）
    if (p.type === 'R' || p.type === 'BULB' || p.type === 'DIODE' || p.type === 'IDEALDIODE') {
      html += '<div class="ivwrap"><div class="mini">I-V グラフ（<span style="color:#c0392b">●</span> 今の動作点）</div><canvas id="ed-iv"></canvas></div>';
    }
    // 共振グラフ：交流電源を選び、回路にコイルとコンデンサーがあるとき（RLC）
    if (p.type === 'VAC' && hasLC()) {
      html += '<div class="ivwrap"><div class="mini">電流の最大値 I<sub>max</sub> ― 周波数 f グラフ（<span style="color:#c0392b">●</span> 今の周波数）</div><canvas id="ed-res"></canvas></div>';
    }
    box.innerHTML = html;
    box.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () { editorAction(b.dataset.act); });
    });
    box.querySelectorAll('[data-var]').forEach(function (b) {
      b.addEventListener('click', function () { setVariant(p, +b.dataset.var); });
    });
    // 値スライダーの調整：コンデンサーは 0.01/0.5/…/10 に刻む。抵抗はアニメ中に0にできない。
    var adjust = null;
    if (p.type === 'C') adjust = CFG.snapC;
    else if (p.type === 'R') adjust = function (v) {
      if (ST.solved && ST.solved.ok && v < 0.5) {
        showMsg('アニメーション中は抵抗を0にできません。先に「アニメーションを終える（最初に戻る）」を押してください。', true);
        return 0.5;
      }
      return v;
    };
    bindNum('ed-val', 'ed-rng', function (v) { if (blockIfReviewing()) return; p.value = v; reflow(); drawEditorIV(); drawEditorRes(); }, adjust);
    bindNum('ed-freq', 'ed-freqr', function (v) { p.freq = v; reflow(); drawEditorRes(); });
    drawEditorIV(); drawEditorRes();
  }
  function hasLC() {
    var ps = parts();
    return ps.some(function (p) { return p.type === 'L'; }) && ps.some(function (p) { return p.type === 'C'; });
  }
  function setVariant(p, idx) {
    if (blockIfConverted()) return; // 立体図表示中は種類（特性）を変えられない
    pushUndo();
    var v = (p.type === 'BULB' ? CFG.BULB_VARIANTS : CFG.DIODE_VARIANTS)[idx];
    p.variant = idx;
    if (p.type === 'BULB') { p.Rcold = v.Rcold; p.k = v.k; p.pw = v.pw; }
    else { p.Von = v.Von; if (v.Ron != null) p.Ron = v.Ron; else delete p.Ron; }
    renderEditor(); reflowStructural(); drawEditorIV(); // 種類の変更→アニメ中なら止めて最初へ
  }
  function drawEditorIV() {
    if (!global.Graph || !global.Graph.drawIV) return;
    var p = find(ST.sel); if (!p) return;
    var cvs = document.getElementById('ed-iv'); if (!cvs) return;
    var op = null;
    if (ST.solved && ST.solved.ok) {
      var vv = ST.solved.res.elemV[p.id], ii = ST.solved.res.elemI[p.id];
      if (vv !== undefined && ii !== undefined) {
        // 抵抗・豆電球は左右対称なので、向きの符号によらず第1象限で示す
        if (p.type === 'R' || p.type === 'BULB') { vv = Math.abs(vv); ii = Math.abs(ii); }
        op = { V: vv, I: ii };
      }
    }
    global.Graph.drawIV(cvs, p, op);
  }
  // 共振グラフ：周波数を掃引して電流振幅を求め、canvas に描く。srcPart 省略時は回路内の最初の交流電源。
  function drawResonanceInto(cvs, srcPart) {
    if (!global.Graph || !global.Graph.drawResonance || !Solver.solveAC || !cvs) return;
    var vac = srcPart || parts().filter(function (p) { return p.type === 'VAC'; })[0];
    var g = groundNode(), b = Netlist.build(parts(), g ? g.pid : null);
    if (!b.ok) { global.Graph.drawResonance(cvs, [], null, null); return; }
    // 解析的な共振周波数 f0 = 1/(2π√(L·C))（最初のL・Cを使う）
    var L0 = 0, C0 = 0;
    parts().forEach(function (pp) { if (pp.type === 'L' && !L0) L0 = pp.value; if (pp.type === 'C' && !C0) C0 = pp.value; });
    var fRes = (L0 > 0 && C0 > 0) ? 1 / (2 * Math.PI * Math.sqrt(L0 * C0)) : 0;
    var fmax = Math.max(5, fRes * 2.5), Npts = 120, pts = [];
    for (var i = 1; i <= Npts; i++) {
      var f = fmax * i / Npts, r = Solver.solveAC(b.elements, 2 * Math.PI * f);
      pts.push({ f: f, I: r.ok ? r.srcAmp : 0 });
    }
    var curF = vac ? (vac.freq || 0.5) : 0.5, rc = Solver.solveAC(b.elements, 2 * Math.PI * curF);
    var cur = { f: curF, I: rc.ok ? rc.srcAmp : 0 };
    global.Graph.drawResonance(cvs, pts, cur, fRes, CFG.PARTS.VAC.color);
  }
  // 交流電源を選択中・RLCのときは、エディタにも共振グラフを出す
  function drawEditorRes() {
    var cvs = document.getElementById('ed-res'); if (!cvs) return;
    var p = find(ST.sel); if (!p || p.type !== 'VAC') return;
    drawResonanceInto(cvs, p);
  }
  function valueLabel(type) {
    return ({ R: '抵抗 [Ω]', V: '起電力 [V]', C: '静電容量 [F]', L: '自己インダクタンス [H]', VAC: '電圧の振幅 [V]' })[type] || '値';
  }
  function bindNum(numId, rngId, cb, adjust) {
    var num = document.getElementById(numId), rng = document.getElementById(rngId);
    if (!num) return;
    function upd(v) { v = +v; if (isNaN(v)) return; if (adjust) v = adjust(v); num.value = v; if (rng) rng.value = v; cb(v); }
    num.addEventListener('focus', pushUndo);           // 編集開始時に履歴
    if (rng) rng.addEventListener('pointerdown', pushUndo);
    num.addEventListener('input', function () { upd(num.value); });
    if (rng) rng.addEventListener('input', function () { upd(rng.value); });
  }
  function editorAction(act) {
    var p = find(ST.sel); if (!p) return;
    if (act === 'sw') { if (blockIfReviewing()) return; pushUndo(); p.closed = !p.closed; onSwitchToggled(); renderEditor(); reflow(); return; } // スイッチ開閉→立体図表示中も可
    if (blockIfConverted()) return; // 形を変える操作は立体図表示中は禁止
    if (act === 'rot') rotateSel();
    else if (act === 'del') removePart(p.id);
    else if (act === 'flip') { pushUndo(); p.plus = p.plus === 'p2' ? 'p1' : 'p2'; reflowStructural(); } // 電池の向き反転
    else if (act === 'drev') { pushUndo(); p.rev = !p.rev; reflowStructural(); } // ダイオードの向き
  }

  // ---- 変換・求解 ----
  function invalidateSolve() { cur().solved = null; ST.solved = null; ST.numbering = {}; ST.ground = null; ST.probe = null; renderTable(); updateConvertButtons(); }
  // 回路がループを作れるか（スイッチを入れれば繋がる場合も可＝開スイッチは高抵抗として繋がる）
  function canConvert() {
    var g = groundNode();
    return Netlist.build(parts(), g ? g.pid : null).ok;
  }
  // 「立体図に変換」ボタン（2か所）の見た目を状態に合わせる
  function updateConvertButtons() {
    var on = !!(ST.solved && ST.solved.ok);
    var can = on || canConvert();
    // 立体図表示中は、編集用の部品（パレット・履歴・全消し・エリア操作・プリセット等）を隠して
    // 2D回路図を上に引き上げ、右の3D図と上端をそろえる（並べて見比べやすくする）。
    document.body.classList.toggle('solidview', on);
    // 「立体図を表示」⇄「アニメーションを終える」ボタンは、表示中だけ回路図の左上（もと戻す/やり直しの位置）へ
    // 移動させる。ボタン自体を動かすのでハンドラは保持される。移動距離を小さくして違和感を減らす。
    var bb = el['buildbar'] || (el['buildbar'] = document.querySelector('.buildbar'));
    var at = el['areatitle'] || (el['areatitle'] = document.querySelector('.area-title'));
    if (bb && at) {
      var card = at.parentNode;
      if (on) { if (bb.parentNode !== at) at.appendChild(bb); }        // 表示中：「回路作成エリア」ラベルの右へ
      else if (card && bb.parentNode !== card) { card.insertBefore(bb, card.firstChild); } // 編集：元の最上部へ戻す
    }
    [el['btn-convert'], el['btn-convert2']].forEach(function (btn) {
      if (!btn) return;
      btn.classList.toggle('done', on);
      btn.classList.toggle('noloop', !on && !can);
      btn.disabled = !on && !can;
      btn.textContent = on ? 'アニメーションを終える（最初に戻る）'
        : (can ? '立体図を表示、アニメスタート' : '⚠ 回路がループしていません');
    });
    // 結果表・グラフ・（表の0基準の注記）は変換後だけ表示
    if (el['results-area']) el['results-area'].hidden = !on;
    if (el['thnote']) el['thnote'].hidden = !on;
    if (!on && el['resreminder']) el['resreminder'].hidden = true;
    // 再生バーは常に表示（スロー再生・時間スケールは変換前から設定できる）。
    // 再生／最初から／時計は「立体図に変換」後だけ表示する。
    if (el['playbar']) el['playbar'].hidden = false;
    if (el['btn-play']) el['btn-play'].style.display = on ? '' : 'none';
    if (el['btn-reset']) el['btn-reset'].style.display = on ? '' : 'none';
    if (el['clock']) el['clock'].style.display = on ? '' : 'none';
    // 導線が電位色になっている（＝変換後）ときだけ、その案内を出す。電流の正の向きも明示する。
    if (el['wirenote']) {
      el['wirenote'].hidden = !on;
      // 電流の正の向きの定義は直流・交流で統一：「最初に電流が流れ出す向き」を正とする。
      var dirNote = (ST.mode === 'ac')
        ? '電流は、最初に流れ出す向きを正とします。'
        : '電流は、最初に流れ出す向き（電池の＋から出る向き）を正とします。';
      el['wirenote'].innerHTML = '導線の色は右の３次元図の導線と同じ色です。同じ色の部分は等電位。' + dirNote;
    }
    // 「←クリック」は変換できる状態（未変換）だけ表示
    ['clickhint1', 'clickhint2'].forEach(function (id) { if (el[id]) el[id].style.display = (!on && can) ? '' : 'none'; });
  }
  // 真横（正面）から見る ⇔ 既定の斜め上（3/4）視点にもどす。ボタンの文字も切り替える。
  function setTopView() {  // 斜め上（標準）
    ST.view3.az = VIEW_TOP.az; ST.view3.tilt = VIEW_TOP.tilt;
    if (el['btn-top']) el['btn-top'].setAttribute('aria-pressed', 'true');
    if (el['btn-side']) el['btn-side'].setAttribute('aria-pressed', 'false');
    Draw3D.fit(el['view3d'], ST); Draw3D.render(el['view3d'], ST);
  }
  function setSideView() { // 真横（地面を真横から）
    ST.view3.tilt = 0.05;
    if (el['btn-side']) el['btn-side'].setAttribute('aria-pressed', 'true');
    if (el['btn-top']) el['btn-top'].setAttribute('aria-pressed', 'false');
    Draw3D.fit(el['view3d'], ST); Draw3D.render(el['view3d'], ST);
  }
  // 変換前の状態に戻す（立体図を伏せる）
  function unconvert() { invalidateSolve(); hideMsg(); if (ST.sel) renderEditor(); draw2d(); Draw3D.render(el['view3d'], ST); } // 編集モードに戻ったら編集パネルの施錠を解除
  function onConvertClick() { if (ST.solved && ST.solved.ok) unconvert(); else convert(); }
  // メインの回路（連結成分）の格子点だけを集める。孤立して置かれた素子は無視する。
  // → アースが、離れた場所に置いた素子に付いていってしまうのを防ぐ。
  function mainNodes() {
    var ps = parts(); if (!ps.length) return {};
    var parent = {};
    function find(a) { if (!(a in parent)) parent[a] = a; while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; }
    function union(a, b) { var ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; }
    ps.forEach(function (p) { var e = Netlist.endpoints(p); union(e[0], e[1]); });
    // 各連結成分の格子点を集める
    var byRoot = {};
    ps.forEach(function (p) { Netlist.endpoints(p).forEach(function (pid) { var r = find(pid); (byRoot[r] = byRoot[r] || {})[pid] = pid; }); });
    // 格子点が最も多い連結成分をメイン回路とする（同数なら電源を含む成分を優先）。
    // → 電源をドラッグして回路から切り離しても、アース／表示ノードは大きい方（主回路）に残る。
    var srcRoot = {};
    ps.forEach(function (p) { if (p.type === 'V' || p.type === 'VAC') srcRoot[find(Netlist.endpoints(p)[0])] = 1; });
    var chosen = null, bestScore = -1;
    for (var r in byRoot) {
      var n = Object.keys(byRoot[r]).length, score = n * 2 + (srcRoot[r] ? 1 : 0);
      if (score > bestScore) { bestScore = score; chosen = r; }
    }
    var group = byRoot[chosen] || {}, nodes = {};
    for (var k in group) { var sp = k.split('_'); nodes[k] = { x: +sp[0], y: +sp[1], pid: k }; }
    return nodes;
  }
  // アース＝基準ノード。手動でドラッグして選んでいればそちら（メイン回路外でも尊重）。無ければ左下（x最小→y最大）。
  function groundNode() {
    if (ST.groundOverride) { var all = allNodes(); if (all[ST.groundOverride]) return all[ST.groundOverride]; }
    var best = null, nodes = mainNodes();
    for (var k in nodes) { var n = nodes[k]; if (!best || n.x < best.x || (n.x === best.x && n.y > best.y)) best = n; }
    return best;
  }
  // 表示ノード＝メイン回路の一番右上（x最大→y最小）。手動で別の点を選んでいればそちら。
  function probeNode() {
    // 手動で選んだ点はメイン回路の外（切れた先）でも尊重する
    if (ST.probeOverride) { var all = allNodes(); if (all[ST.probeOverride]) return all[ST.probeOverride]; }
    var nodes = mainNodes(), best = null;
    for (var k in nodes) { var n = nodes[k]; if (!best || n.x > best.x || (n.x === best.x && n.y < best.y)) best = n; }
    return best;
  }
  // アース・表示ノードは幾何学的に固定（回路がある限り常に表示）。電位（±あり得る）は解があれば取る。
  function computeSpecialNodes() {
    var s = ST.solved, ok = s && s.ok;
    function vAt(pid) {
      if (!ok) return 0;
      var np = s.net.netOfPoint[pid]; if (np === undefined || np === null) return 0; // 切れた先（フローティング）は0V扱い
      return s.res.nodeV[s.net.netName(np)] || 0;
    }
    var g = groundNode(), pr = probeNode();
    ST.ground = g ? { x: g.x, y: g.y, v: vAt(g.pid) } : null;
    ST.probe = pr ? { x: pr.x, y: pr.y, v: vAt(pr.pid) } : null;
  }
  // 値やスイッチを変えた直後：すでに解いてあれば解き直して即反映（変換ボタン不要）
  function reflow() { if (cur().solved) { convert(true); markScaleDirty(); } else draw2d(); }
  // 「つなぎ方（形）」を変える編集（回転・移動・削除・追加・電池の向き反転・ダイオードの向き・種類変更）用。
  // アニメ再生中なら「アニメーションを終える（最初に戻る）」ボタンと同じく再生を止めて最初の状態へ戻す。
  // ※アニメを続けてよいのは「スイッチの開閉」と「スライドバーでの数値変更」のときだけ（そちらは reflow）。
  function reflowStructural() { if (cur().solved) unconvert(); else draw2d(); }
  // すべての回路を「時間を刻む（過渡）経路」で扱う。
  // 純抵抗の直流でも solveTransient は DC と同じ一定値を返すので結果は変わらず、
  // 直流回路①でも時間スケール・スロー再生・時間スクラブ（スイッチ開閉の巻き戻し）が②③と同じように使える。
  function isDynamic() { return true; }
  // 過渡解の刻み幅。交流の周期・RC/RL の時定数に対して十分細かく
  function transDt(els) {
    var dt = 0.01;
    els.forEach(function (e) {
      if (e.type === 'VAC') dt = Math.min(dt, 1 / ((e.freq || 0.5) * 60));
    });
    return Math.max(0.002, Math.min(0.01, dt));
  }
  // 初期状態：コンデンサーの初期電荷(v0)・コイルの初期電流(i0)があればセット（LC振動・還流などの初期条件）
  function initTransState() {
    var st = { vcap: {}, icap: {}, iind: {}, vind: {} };
    var ps = parts();
    // 交流電源で駆動される回路は、電源投入時の過渡（コイル電流の直流オフセット＝∫sin=1−cos で
    // 電流が片側だけに偏る現象）を飛ばし、いきなり「定常状態の交流」を見せる。
    // → コイル電流が0を中心に対称に振動する（教科書どおりの交流のふるまい）。
    var hasVAC = ps.some(function (p) { return p.type === 'VAC'; });
    if (hasVAC && Solver.acInitState) {
      var gnode = groundNode(), b = Netlist.build(ps, gnode ? gnode.pid : null);
      if (b.ok) {
        var f = 0.5; ps.forEach(function (p) { if (p.type === 'VAC') f = p.freq || 0.5; });
        var ac = Solver.acInitState(b.elements, 2 * Math.PI * f);
        if (ac) { st.vcap = ac.vcap; st.iind = ac.iind; return st; }
      }
    }
    ps.forEach(function (p) {
      if (p.type === 'C' && p.v0) st.vcap[p.id] = p.v0;
      if (p.type === 'L' && p.i0) st.iind[p.id] = p.i0;
    });
    return st;
  }
  // スイッチが切り替わったとき：コンデンサーの電荷（電圧）とコイルの電流を保持する。
  // → 充電されたコンデンサーが電池のように放電し、電流の流れているコイルも電池のように
  //   還流（フライバック）電流を流し続ける。還流の経路（抵抗）がある回路で使う。
  function onSwitchToggled() {
    if (ST.trans.dynamic && ST.trans.state) {
      var s = ST.trans.state;
      ST.trans.state = { vcap: s.vcap || {}, icap: {}, iind: s.iind || {}, vind: {} };
    }
  }
  // 高さ・色・電流スケール用に、時間を先回しして電位・電流の範囲を求める（表示前の下ごしらえ）
  function dynamicPeaks(els, dt, initState) {
    var st = initState || null, maxI = 0.02, t = 0, dur = 0, vmin = 0, vmax = 0;
    els.forEach(function (e) { if (e.type === 'VAC') dur = Math.max(dur, 2 / (e.freq || 0.5)); });
    dur = Math.max(dur, 3); // 交流は2周期、過渡は3秒ぶん
    var steps = Math.min(1500, Math.ceil(dur / dt));
    for (var i = 0; i < steps; i++) {
      t += dt; var r = Solver.solveTransient(els, dt, st, t); if (!r.ok) break; st = r.state;
      for (var k in r.nodeV) { var v = r.nodeV[k]; if (v < vmin) vmin = v; if (v > vmax) vmax = v; }
      for (var j in r.elemI) if (!/^SW/.test(j)) maxI = Math.max(maxI, Math.abs(r.elemI[j]));
    }
    var maxV = Math.max(0.3, Math.abs(vmin), Math.abs(vmax));
    return { maxV: maxV, maxI: maxI, vmin: vmin, vmax: vmax };
  }
  function convert(keepScale) {
    var gnode = groundNode();
    var b = Netlist.build(parts(), gnode ? gnode.pid : null);
    if (!b.ok) {
      // アニメ再生中のライブ再計算（keepScale）中は、スイッチの切り替えで一瞬だけ
      // 輪が切れたり電源が短絡したりしても、アニメを止めない。前の解のまま続行し、
      // 次に有効な回路になった時点で自動で追従する（放電⇄充電の入れ替えを途中で止めない）。
      if (keepScale && ST.solved && ST.solved.ok) { hideMsg(); draw2d(); return; }
      showMsg(Netlist.reasonText[b.reason] || '回路を確認してください。', true); invalidateSolve(); return;
    }
    hideMsg();
    var dynamic = isDynamic(), res, mv, vmin, vmax, peaks = null;
    if (dynamic) {
      if (!keepScale) { ST.trans.state = initTransState(); ST.trans.simT = 0; ST.trans.hist = []; ST.anim.t = 0; }
      ST.trans.dt = transDt(b.elements);
      peaks = (keepScale && ST.trans.peaks) ? ST.trans.peaks : dynamicPeaks(b.elements, ST.trans.dt, initTransState());
      res = Solver.solveTransient(b.elements, ST.trans.dt, ST.trans.state, ST.trans.simT + ST.trans.dt);
      if (!res.ok) { showMsg('回路を解けませんでした（' + res.reason + '）。つなぎ方を確認してください。', true); return; }
      mv = peaks.maxV; vmin = peaks.vmin; vmax = peaks.vmax;
    } else {
      res = Solver.solveDC(b.elements);
      if (!res.ok) { showMsg('回路を解けませんでした（' + res.reason + '）。つなぎ方を確認してください。', true); return; }
      mv = 0.1; vmin = 0; vmax = 0;
      for (var kk in res.nodeV) { var vv = res.nodeV[kk]; mv = Math.max(mv, Math.abs(vv)); if (vv < vmin) vmin = vv; if (vv > vmax) vmax = vv; }
      if (!keepScale) { ST.trans.hist = []; ST.trans.simT = 0; ST.anim.t = 0; } // DCも時計付きローリング履歴に
    }
    ST.trans.dynamic = dynamic; ST.trans.peaks = peaks;
    // 番号づけ（解く素子のみ、配置順）
    var num = {}, n = 1;
    parts().forEach(function (p) { if (CFG.PARTS[p.type] && !isPassiveWire(p.type)) num[p.id] = n++; });
    cur().solved = { ok: true, res: res, net: b, branchI: Netlist.branchCurrents(parts(), b, res.elemI), maxV: mv, vmin: vmin, vmax: vmax };
    ST.solved = cur().solved; ST.numbering = num;
    // 電流の正の向きは「最初に変換した瞬間」に確定し、以後は固定する。
    // → アニメ中にスイッチを入れ替えて電流が逆向きになったら、グラフはちゃんと負になる。
    //   （keepScale＝ライブ再計算のときは作り直さない。作り直すと放電電流が正に戻ってしまう）
    if (!keepScale || !ST.loopSign) computeLoopSigns();
    computeSpecialNodes(); updateConvertButtons(); updateTimeControls();
    if (!keepScale) autoScale();
    // 手動で「変換」を押したとき（ライブ更新でない）は電流アニメを最初から再生
    if (!keepScale) {
      ST.anim.t = 0; ST.anim.playing = true; if (el['btn-play']) el['btn-play'].textContent = '⏸ 一時停止'; ST.graph.tSpan = 0; ST.graph.yMulI = 1; ST.graph.yMulV = 1; ST.graph.tEnd = null; ST.graph.yOffI = 0; ST.graph.yOffV = 0;
      // アニメ開始時のスイッチ状態を記録（「最初から」で戻すため）＋開閉の記録をまっさらに
      ST.initSwitches = {}; parts().forEach(function (p) { if (p.type === 'SW') ST.initSwitches[p.id] = p.closed; });
      ST.swLog = []; ST.swReplayIdx = 0;
      if (ST.sel) renderEditor(); // 立体図表示に入ったら、選択中の編集パネルを施錠状態（値・スイッチのみ）に更新
    }
    renderTable(); draw2d(); Draw3D.render(el['view3d'], ST);
    drawEditorIV(); // 選択中の R/豆電球/ダイオードの動作点グラフを更新
    drawTimeGraphs(); // I-t / V-t（直流は一定値）
  }
  function drawTimeGraphs() {
    if (!global.Graph || !global.Graph.drawSeriesOne || !ST.solved || !ST.solved.ok) return;
    var s = ST.solved, entries = [];
    parts().forEach(function (p) {
      if (!(p.id in ST.numbering)) return;
      var m = CFG.PARTS[p.type];
      entries.push({ id: p.id, num: ST.numbering[p.id], color: m.color, jp: m.jp });
    });
    var hist;
    if (ST.trans.dynamic || (ST.trans.hist && ST.trans.hist.length >= 2)) hist = ST.trans.hist;
    else { // 記録がまだ無い瞬間だけ：現在値の平らな線を仮表示（次のフレームからローリング履歴に）
      var a = { t: 0, I: {}, V: {} }, b = { t: 1, I: {}, V: {} };
      entries.forEach(function (e) {
        var I = (s.res.elemI[e.id] || 0) * loopSign(e.id), V = (s.res.elemV[e.id] || 0) * loopSignV(e.id);
        a.I[e.id] = I; b.I[e.id] = I; a.V[e.id] = V; b.V[e.id] = V;
      });
      hist = [a, b];
    }
    ST.graph.autoSpan = (hist.length ? (hist[hist.length - 1].t - hist[0].t) : 1) || 1;
    // 交流は「全素子を1枚に重ねたグラフ（横幅2倍・凡例つき）」を1つずつ。直流・過渡は素子ごとの小グラフ。
    var combined = (ST.mode === 'ac');
    var itTitle = combined ? 'I-t グラフ（電流と時間・全素子をまとめて表示。番号と色で識別）' : '各素子の I-t グラフ（電流と時間・ドラッグで軸拡大縮小）';
    var vtTitle = combined ? 'V-t グラフ（電圧と時間・全素子をまとめて表示。番号と色で識別）' : '各素子の V-t グラフ（電圧と時間・ドラッグで軸拡大縮小）';
    buildTimePanel(el['itpanel'], itTitle, hist, entries, 'I', 'A', ST.graph.yMulI, combined);
    buildTimePanel(el['vtpanel'], vtTitle, hist, entries, 'V', 'V', ST.graph.yMulV, combined);
    drawPhasorPanel(); // V-tグラフの下に「回転ベクトル＋波形」の図（交流のみ）
    drawSumPanel();    // RLC直列／並列のベクトル合成図（該当プリセットのみ）
    drawResonancePanel(); // 共振グラフ（交流のRLCのとき）
    drawAllIV();
  }
  // ---- 各素子の「回転ベクトル＋波形」図（交流のみ）----
  // 電圧・電流を、角速度ωで回る矢印で表す。矢印の「縦成分」が右の正弦波グラフの値になり、
  // 今の瞬間を赤い丸で示す。抵抗＝同相、コイル＝電圧が電流より90°進み、コンデンサー＝90°遅れ、が一目で分かる。
  function computePhasors() {
    var s = ST.solved; if (!s || !s.ok || ST.mode !== 'ac' || !Solver.solveAC) return null;
    var vac = parts().filter(function (p) { return p.type === 'VAC'; })[0]; if (!vac) return null;
    var omega = 2 * Math.PI * (vac.freq || 0.5);
    // 値・周波数・表示符号が変わらなければ再計算しない（毎フレームの複素解を避ける）
    var sig = parts().filter(function (p) { return /^(R|L|C|VAC|DIODE|IDEALDIODE|BULB|SW)$/.test(p.type); })
      .map(function (p) { return p.type + (p.value || '') + (p.freq || '') + (p.closed ? 'c' : ''); }).join('|')
      + '#' + JSON.stringify(ST.loopSign || {}) + JSON.stringify(ST.loopSignV || {});
    if (ST.phasorCache && ST.phasorCache.sig === sig) return ST.phasorCache.data;
    var r = Solver.solveAC(s.net.elements, omega); if (!r.ok) return null;
    function vph(net) { return (net === 'GND') ? [0, 0] : (r.nodeVph[net] || [0, 0]); }
    var elMap = {}; s.net.elements.forEach(function (e) { if (!elMap[e.id]) elMap[e.id] = e; });
    var items = [];
    parts().forEach(function (p) {
      if (!(p.id in ST.numbering)) return;
      var e = elMap[p.id]; if (!e) return;
      var ip = r.elemIph[p.id] || [0, 0];
      var va = vph(e.a), vb = vph(e.b), vp = [va[0] - vb[0], va[1] - vb[1]];
      var si = loopSign(p.id), sv = loopSignV(p.id);
      var ipd = [ip[0] * si, ip[1] * si], vpd = [vp[0] * sv, vp[1] * sv];
      var m = CFG.PARTS[p.type];
      items.push({
        id: p.id, num: ST.numbering[p.id], jp: m.jp, type: p.type, color: m.color,
        Ai: Math.hypot(ipd[0], ipd[1]), pi: Math.atan2(ipd[1], ipd[0]),
        Av: Math.hypot(vpd[0], vpd[1]), pv: Math.atan2(vpd[1], vpd[0])
      });
    });
    var data = { omega: omega, items: items };
    ST.phasorCache = { sig: sig, data: data };
    return data;
  }
  var COL_V = '#c0392b', COL_I = '#188038';
  function drawPhasorPanel() {
    var panel = el['phasorpanel']; if (!panel) return;
    var data = computePhasors();
    if (!data || !data.items.length) { panel.hidden = true; panel.innerHTML = ''; panel._sig = ''; return; }
    panel.hidden = false;
    var sig = 'P:' + data.items.map(function (it) { return it.id; }).join(',');
    if (panel._sig !== sig) {
      var head = ivToggleHead('P', '各素子の I・V-tグラフと対応する電流・電圧ベクトル'
        + '（<span style="color:' + COL_V + '">■</span> 電圧 v ／ <span style="color:' + COL_I + '">■</span> 電流 i　'
        + '― 矢印の<b>縦成分</b>が右のグラフの値。赤い丸が今の瞬間の対応点。）');
      var cells = data.items.map(function (it) {
        return '<div class="ivcell phcell"><div class="cap"><span class="chip" style="background:' + CFG.PARTS[partTypeOf(it.id)].color + '"></span>'
          + circled(it.num) + '　' + it.jp + '</div><canvas class="phcanvas"></canvas></div>';
      }).join('');
      panel.innerHTML = head + '<div class="ivgrid phgrid">' + cells + '</div>';
      panel._sig = sig;
    }
    if (!ST.collapse) ST.collapse = {};
    setPanelCollapsed(panel, !!ST.collapse.P);
    if (ST.collapse.P) return; // 折りたたみ中は描かない
    var canvases = panel.querySelectorAll('.phcanvas');
    var theta = data.omega * (ST.anim.t || 0);
    data.items.forEach(function (it, i) { if (canvases[i]) drawPhasorFig(canvases[i], it, theta, data.omega); });
  }
  function partTypeOf(id) { var p = find(id); return p ? p.type : 'R'; }
  // 回転の向き（反時計回り）を示す ω 矢印。弧の長さ（角度）を周波数 f に比例させる。
  function drawOmega(ctx, cx, cy, r, omega) {
    var f = (omega || 0) / (2 * Math.PI);
    var span = Math.min(2.5, Math.max(0.5, f * 1.7));            // f が大きいほど長い弧
    var a0 = Math.PI / 2 - span / 2, a1 = Math.PI / 2 + span / 2, N = 24;
    ctx.strokeStyle = '#8a95a0'; ctx.fillStyle = '#8a95a0'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (var i = 0; i <= N; i++) { var a = a0 + (a1 - a0) * i / N, px = cx + r * Math.cos(a), py = cy - r * Math.sin(a); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.stroke();
    var ex = cx + r * Math.cos(a1), ey = cy - r * Math.sin(a1), tg = Math.atan2(-Math.cos(a1), -Math.sin(a1)), hl = 8;
    ctx.beginPath(); ctx.moveTo(ex, ey);
    ctx.lineTo(ex - hl * Math.cos(tg - 0.5), ey - hl * Math.sin(tg - 0.5));
    ctx.lineTo(ex - hl * Math.cos(tg + 0.5), ey - hl * Math.sin(tg + 0.5));
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7b8792'; ctx.font = 'italic 13px ' + CFG.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText('ω', ex - 6, ey - 4);
  }
  // ベクトルのラベル：文字＋添え字＋上に矢印（ベクトル記号）。中央そろえ・白背景。
  function vecLabel(ctx, x, y, base, sub, color) {
    ctx.font = 'bold 13px ' + CFG.FONT; var bw = ctx.measureText(base).width;
    ctx.font = '9px ' + CFG.FONT; var sw = sub ? ctx.measureText(sub).width : 0;
    var total = bw + sw, x0 = x - total / 2;
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x0 - 2, y - 14, total + 4, 25);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px ' + CFG.FONT; ctx.fillStyle = color; ctx.fillText(base, x0, y);
    if (sub) { ctx.font = '9px ' + CFG.FONT; ctx.fillText(sub, x0 + bw, y + 5); }
    var ay = y - 10;                                             // 文字の上に右向き矢印
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(x0 - 1, ay); ctx.lineTo(x0 + bw + 1, ay); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0 + bw + 1, ay); ctx.lineTo(x0 + bw - 2.5, ay - 2.5); ctx.lineTo(x0 + bw - 2.5, ay + 2.5); ctx.closePath(); ctx.fill();
  }
  function drawPhasorFig(cvs, it, theta, omega) {
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = cvs.clientWidth || 420, ch = Math.max(150, Math.round(cw * 0.40));
    cvs.width = Math.round(cw * dpr); cvs.height = Math.round(ch * dpr); cvs.style.height = ch + 'px';
    var ctx = cvs.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
    var pad = 10, cy = ch / 2;
    var R = Math.min(cy - pad, 62);                 // ベクトルの最大長（＝正弦波の振幅の画素）
    var LV = R, LI = R * 0.78;                       // 電圧・電流の矢印長（区別しやすいよう電流を少し短く）
    var cx = pad + R;                                // 円の中心 x
    var plotL = cx + R + 26, plotR = cw - 44;        // 波形の左端・右端
    var plotW = Math.max(40, plotR - plotL);
    // --- 左：ベクトル円 ---
    ctx.strokeStyle = '#e3e7ea'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.stroke();          // 外円
    ctx.beginPath(); ctx.arc(cx, cy, LI, 0, 2 * Math.PI); ctx.stroke();         // 内円（電流の半径）
    ctx.strokeStyle = '#c8ced3';
    ctx.beginPath(); ctx.moveTo(cx - R - 4, cy); ctx.lineTo(cx + R + 4, cy); ctx.stroke(); // 横軸
    ctx.beginPath(); ctx.moveTo(cx, cy - R - 4); ctx.lineTo(cx, cy + R + 4); ctx.stroke(); // 縦軸
    drawOmega(ctx, cx, cy, R + 7, omega); // 回転の向き・速さ（周波数に比例）を示す ω 矢印
    // ベクトル本体（電圧・電流）。角度 = theta + 位相、縦成分 = 振幅·sin(角度)
    function vec(len, ang, color) {
      var tx = cx + len * Math.cos(ang), ty = cy - len * Math.sin(ang);
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke();
      var a = Math.atan2(ty - cy, tx - cx), hl = 8;
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.lineTo(tx - hl * Math.cos(a - 0.4), ty - hl * Math.sin(a - 0.4));
      ctx.lineTo(tx - hl * Math.cos(a + 0.4), ty - hl * Math.sin(a + 0.4));
      ctx.closePath(); ctx.fill();
      return { tx: tx, ty: ty };
    }
    var angV = theta + it.pv, angI = theta + it.pi;
    var tipV = vec(LV, angV, COL_V);
    var tipI = vec(LI, angI, COL_I);
    // --- 右：正弦波（1周期 0〜2π）＋今の瞬間の縦線・赤丸・横連結線 ---
    ctx.strokeStyle = '#c8ced3'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(plotL, cy); ctx.lineTo(plotR, cy); ctx.stroke();            // 横軸(0線)
    ctx.beginPath(); ctx.moveTo(plotL, cy - R - 4); ctx.lineTo(plotL, cy + R + 4); ctx.stroke(); // 縦軸
    ctx.fillStyle = '#9aa5af'; ctx.font = '10px ' + CFG.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ['π/2', 'π', '3π/2', '2π'].forEach(function (lb, k) {
      var xx = plotL + plotW * (k + 1) / 4;
      ctx.strokeStyle = '#eef1f3'; ctx.beginPath(); ctx.moveTo(xx, cy - R); ctx.lineTo(xx, cy + R); ctx.stroke();
      ctx.fillStyle = '#9aa5af'; ctx.fillText(lb, xx, cy + R + 5);
    });
    // 軸ラベル：縦軸＝V(電圧)・I(電流)、横軸＝位相[rad]
    ctx.font = '11px ' + CFG.FONT; ctx.textBaseline = 'top';
    ctx.textAlign = 'left'; ctx.fillStyle = COL_V; ctx.fillText('V', plotL + 3, cy - R - 1);
    ctx.fillStyle = COL_I; ctx.fillText('I', plotL + 15, cy - R - 1);
    ctx.textAlign = 'right'; ctx.fillStyle = '#5b6672'; ctx.fillText('位相[rad]', plotR, cy - R - 1);
    function wave(len, phase, color) {
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
      for (var k = 0; k <= plotW; k++) {
        var ph = (k / plotW) * 2 * Math.PI;
        var yy = cy - len * Math.sin(ph + phase);
        if (k === 0) ctx.moveTo(plotL + k, yy); else ctx.lineTo(plotL + k, yy);
      }
      ctx.stroke();
    }
    // 横軸は「電流に対する相対位相」。位相0で電流＝0（教科書と同じ：i=I_m sinωt を基準）。
    wave(LV, it.pv - it.pi, COL_V);
    wave(LI, 0, COL_I);
    // 今の瞬間（電流基準の相対位相）。縦線＋赤丸＋ベクトル先端からの横連結線。
    var frac = ((((theta + it.pi) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI);
    var curX = plotL + plotW * frac;
    ctx.strokeStyle = 'rgba(120,130,140,.5)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(curX, cy - R - 2); ctx.lineTo(curX, cy + R + 2); ctx.stroke();
    function link(tip, len, ang, color) {
      var val = len * Math.sin(ang), yy = cy - val;
      ctx.strokeStyle = 'rgba(120,130,140,.5)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(tip.tx, tip.ty); ctx.lineTo(curX, yy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#c0392b'; ctx.fillStyle = 'rgba(192,57,49,.15)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(curX, yy, 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    }
    link(tipV, LV, angV, COL_V);
    link(tipI, LI, angI, COL_I);
    ctx.setLineDash([]);
    // 振幅の数値ラベル（左上の空きスペースへ。曲線やベクトルと重ならない）
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '11px ' + CFG.FONT;
    ctx.fillStyle = COL_V; ctx.fillText('Vm = ' + CFG.fmtVal(it.Av, 'V'), pad, 2);
    ctx.fillStyle = COL_I; ctx.fillText('Im = ' + CFG.fmtVal(it.Ai, 'A'), pad, 16);
  }
  // ---- RLC直列／並列の「ベクトル合成＋波形」図 ----
  // 直列：基準＝電流。各素子の電圧 V_R,V_L,V_C を合成すると 電源電圧 V になる（キルヒホッフ）。
  // 並列：基準＝電圧。各素子の電流 I_R,I_L,I_C を合成すると 電源電流 I になる。
  // 各素子パネルと同じく、左＝回転ベクトル・右＝対応する波形（縦成分＝グラフの値、赤丸＝今の瞬間）。
  function drawSumPanel() {
    var panel = el['sumpanel']; if (!panel) return;
    var preset = ST.activePreset;
    var mode = (preset === 'rlc_series') ? 'series' : (preset === 'rlc_parallel') ? 'parallel' : null;
    var ok = mode && ST.mode === 'ac' && ST.solved && ST.solved.ok;
    var ps = parts();
    var R = ps.filter(function (p) { return p.type === 'R'; })[0];
    var L = ps.filter(function (p) { return p.type === 'L'; })[0];
    var C = ps.filter(function (p) { return p.type === 'C'; })[0];
    var vac = ps.filter(function (p) { return p.type === 'VAC'; })[0];
    if (!ok || !R || !L || !C || !vac) { panel.hidden = true; panel.innerHTML = ''; panel._sig = ''; return; }
    panel.hidden = false;
    var series = (mode === 'series');
    var w = 2 * Math.PI * (vac.freq || 0.5), Rv = R.value, XL = w * L.value, XC = 1 / (w * Math.max(C.value, 1e-9)), Vs = vac.value;
    var cR = CFG.PARTS.R.color, cL = CFG.PARTS.L.color, cC = CFG.PARTS.C.color, cS = CFG.PARTS.VAC.color;
    var P90 = Math.PI / 2, main, ref, srcA;
    // R・L・C の値から「教科書どおり」の位相子を直接つくる。位相は「電源 = sinωt」を基準にした絶対位相。
    // ※電源ベクトル（V電源／I電源）は、基準ベクトルと重なって見づらいので図には描かない（各素子ベクトルのみ）。
    if (series) {
      // 電源電圧 v=V0 sinωt（位相0）。電流は φ だけ遅れる。V_R同相・V_L=+90°・V_C=−90°（電流に対して）。
      var Z = Math.sqrt(Rv * Rv + (XL - XC) * (XL - XC)), I0 = Vs / Math.max(Z, 1e-9), phi = Math.atan2(XL - XC, Rv);
      main = [
        { A: I0 * Rv, ph: -phi, color: cR, label: 'V', sub: 'R' },
        { A: I0 * XL, ph: -phi + P90, color: cL, label: 'V', sub: 'L' },
        { A: I0 * XC, ph: -phi - P90, color: cC, label: 'V', sub: 'C' }
      ];
      ref = { A: I0, ph: -phi, label: 'I' }; srcA = Vs;
    } else {
      // 電源電圧 v=V0 sinωt（位相0・基準）。I_R同相・I_L=−90°・I_C=+90°。
      var IR = Vs / Math.max(Rv, 1e-9), IL = Vs / Math.max(XL, 1e-9), IC = Vs / Math.max(XC, 1e-9);
      var Isrc = Math.sqrt(IR * IR + (IC - IL) * (IC - IL));
      main = [
        { A: IR, ph: 0, color: cR, label: 'I', sub: 'R' },
        { A: IL, ph: -P90, color: cL, label: 'I', sub: 'L' },
        { A: IC, ph: P90, color: cC, label: 'I', sub: 'C' }
      ];
      ref = { A: Vs, ph: 0, label: 'V' }; srcA = Isrc;
    }
    var title = series
      ? '基準の電源電流ベクトルと各素子の電圧ベクトル ＋ 対応する V-t グラフ（矢印の縦成分＝右グラフの値、赤丸＝今の瞬間）'
      : '電源の電圧ベクトルと各素子の電流ベクトル ＋ 対応する I-t グラフ（矢印の縦成分＝右グラフの値、赤丸＝今の瞬間）';
    var sig = 'S:' + mode;
    if (panel._sig !== sig) {
      panel.innerHTML = '<div class="ivhead sumhead ivtoggle" data-ck="S"><span class="cvcaret">▼</span><span class="sumtitle">' + title + '</span><button type="button" class="sumfix-btn"></button></div>' +
        '<div class="ivgrid phgrid"><div class="ivcell phcell"><canvas class="phcanvas sumcanvas"></canvas></div></div>';
      panel._sig = sig;
    }
    var fixed = !!ST.sumFixed;
    var btn = panel.querySelector('.sumfix-btn'); if (btn) btn.textContent = fixed ? '⟳ 回転にもどす' : (ref.label + 'を右向き(0°)に固定');
    if (!ST.collapse) ST.collapse = {};
    setPanelCollapsed(panel, !!ST.collapse.S);
    if (ST.collapse.S) return; // 折りたたみ中は描かない
    var theta = fixed ? -ref.ph : w * (ST.anim.t || 0); // 固定時は基準ベクトルが 0°（水平右）になる静止図
    var cv = panel.querySelector('.sumcanvas');
    if (cv) drawSumFig(cv, { main: main, ref: ref, series: series, srcA: srcA }, theta, w);
  }
  // 左＝回転ベクトル（原点から放射）／右＝対応する波形。各素子パネルと同じ見せ方。電源ベクトルは描かない。
  function drawSumFig(cvs, g, theta, omega) {
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    var cw = cvs.clientWidth || 520, ch = Math.max(200, Math.round(cw * 0.44));
    cvs.width = Math.round(cw * dpr); cvs.height = Math.round(ch * dpr); cvs.style.height = ch + 'px';
    var ctx = cvs.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
    var pad = 10, cy = ch / 2, R = Math.min(cy - pad, 74), cx = pad + R + 18;
    var plotL = cx + R + 30, plotR = cw - 46, plotW = Math.max(40, plotR - plotL);
    var maxMain = 1e-6; g.main.forEach(function (v) { maxMain = Math.max(maxMain, v.A); });
    var sM = (R * 0.92) / maxMain;                 // 主量（電圧or電流）の共通スケール
    function arrow(x0, y0, x1, y1, color, wdt) {
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = wdt;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      var a = Math.atan2(y1 - y0, x1 - x0), hl = 6 + wdt;
      if (Math.hypot(x1 - x0, y1 - y0) > 4) {
        ctx.beginPath(); ctx.moveTo(x1, y1);
        ctx.lineTo(x1 - hl * Math.cos(a - 0.4), y1 - hl * Math.sin(a - 0.4));
        ctx.lineTo(x1 - hl * Math.cos(a + 0.4), y1 - hl * Math.sin(a + 0.4));
        ctx.closePath(); ctx.fill();
      }
    }
    function lbl(x, y, text, color) {
      ctx.font = 'bold 11px ' + CFG.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var tw = ctx.measureText(text).width;
      ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.fillRect(x - tw / 2 - 2, y - 8, tw + 4, 15);
      ctx.fillStyle = color; ctx.fillText(text, x, y);
    }
    // --- 左：円・基準軸・ω矢印 ---
    ctx.strokeStyle = '#e6eaee'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.stroke();
    ctx.strokeStyle = '#c8ced3';
    ctx.beginPath(); ctx.moveTo(cx - R - 4, cy); ctx.lineTo(cx + R + 4, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - R - 4); ctx.lineTo(cx, cy + R + 4); ctx.stroke();
    drawOmega(ctx, cx, cy, R + 7, omega); // 回転の向き・速さ（周波数に比例）
    // 基準ベクトル（直列＝電流／並列＝電圧）。位相の基準となる「軸」として、原点から少し長めの破線＋矢じりで描く。
    // 抵抗のベクトル（V_R / I_R）はこの基準と同相なので、その上にぴったり重なる（＝同じ向き）ことが分かる。
    var refLen = R * 1.1, ra = theta + g.ref.ph, rtx = cx + refLen * Math.cos(ra), rty = cy - refLen * Math.sin(ra);
    ctx.strokeStyle = '#8a95a0'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(rtx, rty); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#8a95a0';
    var sa = Math.atan2(rty - cy, rtx - cx);
    ctx.beginPath(); ctx.moveTo(rtx, rty);
    ctx.lineTo(rtx - 8 * Math.cos(sa - 0.4), rty - 8 * Math.sin(sa - 0.4));
    ctx.lineTo(rtx - 8 * Math.cos(sa + 0.4), rty - 8 * Math.sin(sa + 0.4));
    ctx.closePath(); ctx.fill();
    var pdx = Math.sin(ra), pdy = Math.cos(ra);                 // 矢印に垂直な「下」向き
    var rlx = rtx + 16 * pdx, rly = rty + 16 * pdy;
    vecLabel(ctx, rlx, rly, g.ref.label, '', '#6b7680');
    ctx.fillStyle = '#8a95a0'; ctx.font = '10px ' + CFG.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('(基準)', rlx, rly + 12);
    // 各素子ベクトル（原点から）。先端を記録して連結線に使う。抵抗は基準と同相なので基準線に重なる。
    var tips = g.main.map(function (v) {
      var a = theta + v.ph, tx = cx + v.A * sM * Math.cos(a), ty = cy - v.A * sM * Math.sin(a);
      arrow(cx, cy, tx, ty, v.color, 3);
      vecLabel(ctx, tx + 14 * Math.cos(a), ty - 14 * Math.sin(a), v.label, v.sub, v.color);
      return { tx: tx, ty: ty };
    });
    ST._sumAng = { theta: theta, refPh: g.ref.ph, ra: ra, mainDeg: g.main.map(function (v) { return { sub: v.sub, deg: ((theta + v.ph) * 180 / Math.PI).toFixed(1) }; }) };
    // --- 右：波形（1周期）＋今の瞬間の縦線・赤丸・連結線 ---
    ctx.strokeStyle = '#c8ced3'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(plotL, cy); ctx.lineTo(plotR, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(plotL, cy - R - 4); ctx.lineTo(plotL, cy + R + 4); ctx.stroke();
    ctx.fillStyle = '#9aa5af'; ctx.font = '10px ' + CFG.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ['π/2', 'π', '3π/2', '2π'].forEach(function (t2, k) {
      var xx = plotL + plotW * (k + 1) / 4;
      ctx.strokeStyle = '#f0f3f5'; ctx.beginPath(); ctx.moveTo(xx, cy - R); ctx.lineTo(xx, cy + R); ctx.stroke();
      ctx.fillStyle = '#9aa5af'; ctx.fillText(t2, xx, cy + R + 5);
    });
    // 軸ラベル：縦軸＝V or I、横軸＝位相[rad]
    ctx.font = '11px ' + CFG.FONT; ctx.fillStyle = '#5b6672'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(g.series ? 'V' : 'I', plotL + 3, cy - R - 1);
    ctx.textAlign = 'right'; ctx.fillText('位相[rad]', plotR, cy - R - 1);
    // 横軸は「基準（電流or電圧）に対する相対位相」。位相0で基準＝0、抵抗（同相）も0になる。
    var refP = g.ref.ph;
    g.main.forEach(function (v) {
      ctx.strokeStyle = v.color; ctx.lineWidth = 1.8; ctx.beginPath();
      for (var k = 0; k <= plotW; k++) {
        var ph = (k / plotW) * 2 * Math.PI, yy = cy - v.A * sM * Math.sin(ph + v.ph - refP);
        if (k === 0) ctx.moveTo(plotL, yy); else ctx.lineTo(plotL + k, yy);
      }
      ctx.stroke();
    });
    var frac = ((((theta + refP) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI), curX = plotL + plotW * frac;
    ctx.strokeStyle = 'rgba(120,130,140,.5)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(curX, cy - R - 2); ctx.lineTo(curX, cy + R + 2); ctx.stroke(); ctx.setLineDash([]);
    g.main.forEach(function (v, i) {
      var val = v.A * sM * Math.sin(theta + v.ph), yy = cy - val;
      ctx.strokeStyle = 'rgba(120,130,140,.45)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(tips[i].tx, tips[i].ty); ctx.lineTo(curX, yy); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#c0392b'; ctx.fillStyle = 'rgba(192,57,49,.15)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(curX, yy, 4.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    });
    // 数値（左上）：電源の大きさ（参考値）
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '11px ' + CFG.FONT; ctx.fillStyle = '#5b6672';
    ctx.fillText((g.series ? '電源電圧 Vm = ' + CFG.fmtVal(g.srcA, 'V') : '電源電流 Im = ' + CFG.fmtVal(g.srcA, 'A')), 6, 3);
  }
  // 結果エリアの共振グラフ（交流モードでコイル・コンデンサーがあるとき）。値が変わったときだけ掃引し直す。
  function drawResonancePanel() {
    var panel = el['respanel']; if (!panel) return;
    var hasVAC = parts().some(function (p) { return p.type === 'VAC'; });
    var showRes = (ST.mode === 'ac' && hasLC() && hasVAC && !!Solver.solveAC);
    // 共振さがしの呼びかけ（RLC直列・並列など、交流でLCと交流電源があるとき）
    if (el['resreminder']) el['resreminder'].hidden = !(showRes && ST.solved && ST.solved.ok);
    if (!showRes) { panel.hidden = true; panel.innerHTML = ''; panel._sig = ''; panel._rsig = ''; return; }
    panel.hidden = false;
    if (panel._sig !== 'res') {
      panel.innerHTML = '<div class="ivhead">電流の最大値 I<sub>max</sub> ― 周波数 f グラフ（<span style="color:#c0392b">●</span> 今の周波数。周波数は交流電源をクリックして変えられます）</div><div class="ivgrid"><div class="ivcell"><canvas></canvas></div></div>';
      panel._sig = 'res'; panel._rsig = '';
    }
    // R/L/C/VAC の値と周波数が変わらなければ再計算しない（毎フレームの掃引を避ける）
    var rsig = parts().filter(function (p) { return /^(R|L|C|VAC)$/.test(p.type); })
      .map(function (p) { return p.type + p.value + (p.freq || ''); }).join(',');
    if (panel._rsig === rsig) return;
    panel._rsig = rsig;
    var cv = panel.querySelector('canvas'); if (cv) drawResonanceInto(cv);
  }
  // 各素子の I-t / V-t を、白背景の小グラフを並べて表示（重ね書きにしない）。
  // combined=true（交流）は、全素子を1枚に重ねた横長グラフ＋凡例。
  // 見出しを「クリックで丸ごと折りたためる」トグルにする（▼開/▶閉）。key='I' or 'V'。
  function ivToggleHead(key, title) {
    var collapsed = !!(ST.collapse && ST.collapse[key]);
    return '<div class="ivhead ivtoggle" data-ck="' + key + '"><span class="cvcaret">' + (collapsed ? '▶' : '▼') + '</span><span class="ivttl">' + title + '</span></div>';
  }
  // 折りたたみ状態を反映（クラス＋キャレット記号）。innerHTML再構築が無いときもキャレットを更新する。
  function setPanelCollapsed(panel, collapsed) {
    panel.classList.toggle('collapsed', collapsed);
    var car = panel.querySelector('.cvcaret'); if (car) car.textContent = collapsed ? '▶' : '▼';
  }
  function buildTimePanel(panel, title, hist, entries, key, unit, yMul, combined) {
    if (!panel) return;
    if (!entries.length) { panel.hidden = true; panel.innerHTML = ''; panel._sig = ''; return; }
    panel.hidden = false;
    if (!ST.collapse) ST.collapse = { I: false, V: false };
    var collapsed = !!ST.collapse[key];
    if (combined && global.Graph.drawCombined) {
      // 交流：①「全素子をまとめた1枚（横長・凡例つき）」＋②「素子ごとの小グラフ」を縦に並べる
      var csig = 'C:' + entries.map(function (e) { return e.id; }).join(',');
      var eachLabel = (key === 'I') ? '各素子の I-t グラフ（素子ごと・ドラッグで軸拡大縮小）' : '各素子の V-t グラフ（素子ごと・ドラッグで軸拡大縮小）';
      if (panel._sig !== csig) {
        var legend = entries.map(function (e) { return '<span class="clgd"><span class="chip" style="background:' + e.color + '"></span>' + circled(e.num) + '　' + e.jp + '</span>'; }).join('');
        var eachCells = entries.map(function (e) { return '<div class="ivcell"><div class="cap"><span class="chip" style="background:' + e.color + '"></span>' + circled(e.num) + '　' + e.jp + '</div><canvas></canvas></div>'; }).join('');
        panel.innerHTML = ivToggleHead(key, title) + '<div class="clegend">' + legend + '</div>' +
          '<div class="ivgrid combined"><div class="ivcell wide"><canvas></canvas></div></div>' +
          '<div class="ivhead" style="margin-top:10px">' + eachLabel + '</div><div class="ivgrid each">' + eachCells + '</div>';
        panel._sig = csig;
      }
      setPanelCollapsed(panel, collapsed);
      if (collapsed) return; // 折りたたみ中は中身を描かない
      var yOffc = (key === 'I') ? ST.graph.yOffI : ST.graph.yOffV, outc = {};
      var cvc = panel.querySelector('.ivgrid.combined canvas');
      global.Graph.drawCombined(cvc, hist, entries, key, unit, { tSpan: ST.graph.tSpan, yMul: yMul, tEnd: ST.graph.tEnd, yCenter: yOffc, out: outc });
      var eachCvs = panel.querySelectorAll('.ivgrid.each canvas');
      entries.forEach(function (e, i) {
        if (!eachCvs[i]) return;
        global.Graph.drawSeriesOne(eachCvs[i], hist, { id: e.id, color: e.color, axis: key }, key, unit, { tSpan: ST.graph.tSpan, yMul: yMul, tEnd: ST.graph.tEnd, yCenter: yOffc });
      });
      panel._vmax = outc.vmax || 1; panel._tFull0 = outc.tFull0 || 0; panel._tFull1 = outc.tFull1 || 1;
      return;
    }
    var sig = entries.map(function (e) { return e.id; }).join(',');
    if (panel._sig !== sig) {
      panel.innerHTML = ivToggleHead(key, title) + '<div class="ivgrid"></div>';
      var grid = panel.querySelector('.ivgrid');
      entries.forEach(function (e) {
        var cell = document.createElement('div'); cell.className = 'ivcell';
        cell.innerHTML = '<div class="cap"><span class="chip" style="background:' + e.color + '"></span>' + circled(e.num) + '　' + e.jp + '</div><canvas></canvas>';
        grid.appendChild(cell);
      });
      panel._sig = sig;
    }
    setPanelCollapsed(panel, collapsed);
    if (collapsed) return; // 折りたたみ中は中身を描かない
    var canvases = panel.querySelectorAll('.ivcell canvas');
    var yOff = (key === 'I') ? ST.graph.yOffI : ST.graph.yOffV;
    var out = {};
    entries.forEach(function (e, i) {
      if (!canvases[i]) return;
      var sopt = { tSpan: ST.graph.tSpan, yMul: yMul, tEnd: ST.graph.tEnd, yCenter: yOff, out: out };
      global.Graph.drawSeriesOne(canvases[i], hist, { id: e.id, color: e.color, axis: key }, key, unit, sopt);
    });
    panel._vmax = out.vmax || 1; panel._tFull0 = out.tFull0 || 0; panel._tFull1 = out.tFull1 || 1; // パン計算用
  }
  // I-t / V-t グラフの操作：
  //   ・左端（縦軸付近）を縦ドラッグ → 値スケール（拡大縮小）
  //   ・下端（横軸付近）を横ドラッグ → 時間幅（拡大縮小）
  //   ・それ以外（グラフ本体）をドラッグ → グラフ全体を左右・上下に移動（パン）
  //   ・ダブルクリック → すべて元に戻す
  function bindGraphDrag(panel, ykey, offkey) {
    if (!panel) return;
    var PADL = 40, PADB = 26, drag = null;
    // 見出し（▼/▶）クリックで、このグラフ全体（交流は「全体＋各素子」まとめて）を折りたたむ／開く
    var ck = (ykey === 'yMulI') ? 'I' : 'V';
    panel.addEventListener('click', function (ev) {
      var t = ev.target, head = (t && t.closest) ? t.closest('.ivtoggle') : null;
      if (!head || !panel.contains(head)) return;
      if (!ST.collapse) ST.collapse = { I: false, V: false };
      ST.collapse[ck] = !ST.collapse[ck];
      drawTimeGraphs();
    });
    panel.addEventListener('pointerdown', function (ev) {
      if (!ev.target || ev.target.tagName !== 'CANVAS') return;
      var rect = ev.target.getBoundingClientRect();
      var lx = ev.clientX - rect.left, ly = ev.clientY - rect.top;
      var mode = (lx < PADL) ? 'yzoom' : (ly > rect.height - PADB) ? 'xzoom' : 'pan';
      drag = {
        x: ev.clientX, y: ev.clientY, mode: mode, w: rect.width, h: rect.height,
        span: ST.graph.tSpan || ST.graph.autoSpan, yMul: ST.graph[ykey],
        tEnd: (ST.graph.tEnd != null) ? ST.graph.tEnd : (panel._tFull1 || 1),
        yOff: ST.graph[offkey] || 0,
        vmax: panel._vmax || 1, tf0: panel._tFull0 || 0, tf1: panel._tFull1 || 1
      };
      panel.style.cursor = (mode === 'pan') ? 'move' : (mode === 'yzoom' ? 'ns-resize' : 'ew-resize');
      ev.preventDefault();
    });
    global.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (drag.mode === 'xzoom') {
        ST.graph.tSpan = Math.max(0.02, drag.span * Math.pow(1.012, -dx)); // 左へ＝時間幅を狭く（拡大）
      } else if (drag.mode === 'yzoom') {
        ST.graph[ykey] = Math.max(0.02, Math.min(100, drag.yMul * Math.pow(1.012, dy))); // 下へ＝値スケールを大きく
      } else { // pan
        var span = ST.graph.tSpan || drag.span;
        var plotW = Math.max(1, drag.w - PADL - 10), plotH = Math.max(1, drag.h - 10 - PADB);
        var tEnd = drag.tEnd - (dx / plotW) * span;                      // 右にドラッグ→過去（左）側へ動かす
        tEnd = Math.max(drag.tf0 + span, Math.min(drag.tf1, tEnd));
        ST.graph.tEnd = tEnd;
        ST.graph[offkey] = drag.yOff - (dy / plotH) * (2 * drag.vmax);   // 下ドラッグ→低い値側を表示
      }
      drawTimeGraphs();
    });
    global.addEventListener('pointerup', function () { if (drag) { drag = null; panel.style.cursor = ''; } });
    panel.addEventListener('dblclick', function () {
      ST.graph.tSpan = 0; ST.graph[ykey] = 1; ST.graph.tEnd = null; ST.graph[offkey] = 0; drawTimeGraphs();
    });
    // ホイール＝縦（値）スケールの拡大縮小。上に回す＝拡大、下に回す＝縮小。ダブルクリックで元に戻る。
    panel.addEventListener('wheel', function (ev) {
      if (!ev.target || ev.target.tagName !== 'CANVAS') return;
      ev.preventDefault();
      var factor = (ev.deltaY < 0) ? 1.15 : (1 / 1.15);
      ST.graph[ykey] = Math.max(0.02, Math.min(100, (ST.graph[ykey] || 1) * factor));
      drawTimeGraphs();
    }, { passive: false });
  }
  // 各素子（抵抗・豆電球・ダイオード）のI-Vグラフを、動作点つきで一覧表示
  function drawAllIV() {
    var panel = el['ivpanel']; if (!panel || !global.Graph || !global.Graph.drawIV) return;
    var s = ST.solved;
    var items = parts().filter(function (p) { return p.type === 'R' || p.type === 'BULB' || p.type === 'DIODE' || p.type === 'IDEALDIODE'; });
    if (!s || !s.ok || ST.mode !== 'dc' || items.length === 0) { panel.hidden = true; panel.innerHTML = ''; return; }
    panel.hidden = false;
    panel.innerHTML = '<div class="ivhead">各素子の I-V グラフ（<span style="color:#c0392b">●</span> 今の動作点）</div><div class="ivgrid"></div>';
    var grid = panel.querySelector('.ivgrid');
    items.forEach(function (p) {
      var m = CFG.PARTS[p.type];
      var cell = document.createElement('div'); cell.className = 'ivcell';
      cell.innerHTML = '<div class="cap"><span class="chip" style="background:' + m.color + '"></span>' +
        (ST.numbering[p.id] || '') + '　' + m.jp + '</div><canvas></canvas>';
      grid.appendChild(cell);
      var vv = s.res.elemV[p.id], ii = s.res.elemI[p.id];
      if (p.type === 'R' || p.type === 'BULB') { vv = Math.abs(vv); ii = Math.abs(ii); }
      global.Graph.drawIV(cell.querySelector('canvas'), p, { V: vv, I: ii });
    });
  }
  function isPassiveWire(t) { return t === 'WIRE' || t === 'SW'; }

  // スイッチの開閉トグル（左の回路図クリック用）。すでに解いてあれば即再計算
  function toggleSwitch(id) {
    var p = find(id); if (!p || p.type !== 'SW') return;
    pushUndo();
    p.closed = !p.closed; onSwitchToggled();
    // アニメ中の開閉は「時刻つき」で記録しておく → 「最初から」で同じ時刻に自動で開閉を再現する。
    if (ST.solved && ST.solved.ok && ST.trans.dynamic) {
      if (!ST.swLog) ST.swLog = [];
      if (ST.swReplayIdx == null) ST.swReplayIdx = 0;
      ST.swLog = ST.swLog.slice(0, ST.swReplayIdx);          // 未再生の未来の記録は、手動操作で上書き（分岐）
      ST.swLog.push({ t: ST.anim.t || 0, id: id, closed: p.closed });
      ST.swReplayIdx = ST.swLog.length;                       // いま適用済み＝末尾まで
    }
    if (ST.sel === id) renderEditor();
    reflow();
  }
  // 「最初から」で記録した開閉を、同じ時刻に自動で再現する（アニメの前進中に呼ぶ）。
  function applyReplayToggles() {
    if (!ST.swLog || ST.swReplayIdx == null || ST.swReplayIdx >= ST.swLog.length) return;
    var changed = false, tNow = ST.anim.t || 0;
    while (ST.swReplayIdx < ST.swLog.length && ST.swLog[ST.swReplayIdx].t <= tNow + 1e-9) {
      var ev = ST.swLog[ST.swReplayIdx++], sp = find(ev.id);
      if (sp && sp.type === 'SW' && sp.closed !== ev.closed) { sp.closed = ev.closed; changed = true; }
    }
    if (changed) { onSwitchToggled(); convert(true); draw2d(); }
  }

  // ---- 表示ヘルパー ----
  function circled(n) { return (n >= 1 && n <= 20) ? String.fromCharCode(0x2460 + n - 1) : '(' + n + ')'; }
  function fmtI(I) { return (Math.abs(I) > 1e4) ? '短絡（ショート）' : CFG.fmtVal(Math.abs(I), 'A'); }         // 巨大電流＝短絡
  function fmtV(V) { return CFG.fmtVal(Math.abs(V) < 1e-4 ? 0 : Math.abs(V), 'V'); }                          // 微小電圧＝0V

  // ---- 結果表 ----
  function renderTable() {
    var t = el['result']; if (!t) return;
    var s = ST.solved;
    if (!s || !s.ok) { t.innerHTML = '<tbody></tbody>'; return; }
    var hasC = parts().some(function (p) { return p.type === 'C'; });
    var head = '<thead><tr><th>番号</th><th>素子</th><th>素子を流れる<br>電流 I</th><th>素子両端の<br>電圧 V</th>' + (hasC ? '<th>電荷</th>' : '') + '</tr></thead><tbody>';
    var rows = '';
    parts().forEach(function (p) {
      if (!(p.id in ST.numbering)) return;
      var m = CFG.PARTS[p.type];
      var I = s.res.elemI[p.id], Vv = s.res.elemV[p.id];
      // 電流が十分小さい（|I| < 0.1 mA）ときは 0 とみなす。抵抗系（V=IR）は電圧も 0 にする。
      // コンデンサー・電池などは電流0でも電位差を保つので電圧はそのまま表示する。
      var Ismall = Math.abs(I) < 1e-4;
      var Idisp = Ismall ? 0 : I;
      var resistive = (p.type === 'R' || p.type === 'BULB' || p.type === 'DIODE' || p.type === 'IDEALDIODE');
      var Vdisp = (resistive && Ismall) ? 0 : Vv;
      var q = '';
      if (p.type === 'C') { var Q = p.value * (Math.abs(Vv) < 1e-4 ? 0 : Math.abs(Vv)); q = '<td class="v">' + CFG.fmtVal(Q, 'C') + '</td>'; }
      else if (hasC) q = '<td class="v">—</td>';
      rows += '<tr><td>' + circled(ST.numbering[p.id]) + '</td>' +
        '<td><span class="chip" style="background:' + m.color + '"></span>' + m.jp + '</td>' +
        '<td class="v">' + fmtI(Idisp) + '</td>' +
        '<td class="v">' + fmtV(Vdisp) + '</td>' + q + '</tr>';
    });
    t.innerHTML = head + rows + '</tbody>';
  }

  // ---- スケール ----
  // 回路の「特性時間」[秒]を見積もる（時間スケール自動調整用）。
  //   交流(VAC)：1周期 = 1/f。 直流のRC/RL：コンデンサ電流・コイル電圧が0に収まる（＝充電/整定の完了）時刻。
  //   LC振動：電流の符号反転の間隔から周期を測る。 これを timeScale=tChar/5 として「約5秒（実時間）」で見せる。
  function estimateCharTime(els, initState) {
    var hasVAC = els.some(function (e) { return e.type === 'VAC'; });
    if (hasVAC) { var f = 0.5; els.forEach(function (e) { if (e.type === 'VAC') f = e.freq || 0.5; }); return 5 / Math.max(f, 1e-3); }
    var capIds = els.filter(function (e) { return e.type === 'C'; }).map(function (e) { return e.id; });
    var indIds = els.filter(function (e) { return e.type === 'L'; }).map(function (e) { return e.id; });
    if (!capIds.length && !indIds.length) return 3;
    var r1 = simCharTime(els, initState, capIds, indIds);
    if (r1.meaningful) return r1.tChar;
    // 今は静止（開スイッチ等で電流が流れない）＝リーク電流だけ → スイッチを閉じた回路で見積もる（LC振動など）
    var closed = els.map(function (e) { return e.isSwitch ? { id: e.id, type: 'R', a: e.a, b: e.b, value: 1e-3 } : e; });
    var r2 = simCharTime(closed, initState, capIds, indIds);
    if (r2.meaningful && r2.maxI < 1e4) return r2.tChar; // 短絡でなければ採用
    return r1.tChar;
  }
  // 過渡を粗く走らせ、特性時間（整定 or 5周期）と「意味のある電流が流れたか」を返す
  function simCharTime(els, initState, capIds, indIds) {
    var nStep = 2400, maxT = 160, dt = maxT / nStep;
    var st = { vcap: {}, icap: {}, iind: {}, vind: {} };
    if (initState) { for (var a in initState.vcap) st.vcap[a] = initState.vcap[a]; for (var b in initState.iind) st.iind[b] = initState.iind[b]; }
    var t = 0, capPeak = 1e-12, indPeak = 1e-12, settleT = 0, repPrev = null, crosses = [], maxI = 0;
    for (var i = 0; i < nStep; i++) {
      t += dt; var r = Solver.solveTransient(els, dt, st, t); if (!r.ok) break; st = r.state;
      for (var k in r.elemI) { if (!/^SW/.test(k) && !/_ri$/.test(k)) { var ai = Math.abs(r.elemI[k]); if (ai > maxI) maxI = ai; } }
      var capMag = 0, rep = 0;
      capIds.forEach(function (id) { var v = Math.abs(r.elemI[id] || 0); if (v > capMag) capMag = v; rep += (r.elemI[id] || 0); });
      var indMag = 0;
      indIds.forEach(function (id) { var v = Math.abs(r.elemV[id] || 0); if (v > indMag) indMag = v; rep += (r.elemI[id] || 0); });
      if (capMag > capPeak) capPeak = capMag; if (indMag > indPeak) indPeak = indMag;
      // リーク電流(<10µA)は「意味のある電流」に数えない
      var active = (capMag > 0.01 * capPeak && capMag > 1e-5) || (indMag > 0.01 * indPeak && indMag > 1e-5);
      if (active) settleT = t;
      if (repPrev !== null && (repPrev < 0) !== (rep < 0) && Math.abs(rep) > 0.02 * Math.max(capPeak, indPeak, 1e-9)) crosses.push(t);
      repPrev = rep;
      if (crosses.length < 2 && !active && settleT > 0 && t > 0.3) break; // 単調に整定したら終了
    }
    var meaningful = (settleT > 0) || (crosses.length >= 2);
    var tChar;
    if (crosses.length >= 2) { var period = 2 * (crosses[crosses.length - 1] - crosses[0]) / (crosses.length - 1); tChar = 5 * period; }
    else tChar = Math.max(settleT, 0.3);
    return { tChar: tChar, meaningful: meaningful, maxI: maxI };
  }
  function autoScale() {
    var s = ST.solved; if (!s || !s.ok) return;
    var maxV = 0.1, maxI = 0.01; // 電流・電位がほぼ0でもスケールが暴れないよう下限を置く
    if (ST.trans.dynamic && ST.trans.peaks) {
      // 交流・過渡は時間を先回しして求めたピークで固定（瞬時値で暴れないように）
      maxV = ST.trans.peaks.maxV; maxI = ST.trans.peaks.maxI;
    } else {
      for (var k in s.res.nodeV) maxV = Math.max(maxV, Math.abs(s.res.nodeV[k]));
      for (var j in s.res.elemI) if (!/^SW/.test(j)) maxI = Math.max(maxI, Math.abs(s.res.elemI[j]));
    }
    s.maxV = maxV;
    ST.view3.hPerV = 2.0 / maxV;          // 最大電位＝約2タイルの高さに収める
    ST.scale.volt = 1;
    ST.scale.current = 9 / (90 * maxI);   // 最大電流の矢印が約9px
    setSlider('sc-v', ST.scale.volt); setSlider('sc-i', ST.scale.current);
    // 時間スケール：この回路の特性時間（充電/整定の完了、または1周期×5）を約5秒で見せる
    if (ST.trans.dynamic) {
      var tChar = estimateCharTime(s.net.elements, initTransState());
      ST.scale.time = Math.max(0.1, Math.min(100, tChar / 5));
      setSlider('sc-t', ST.scale.time);
      // 時間スクラブは「固定の時間窓」[0, scrubWindow] を使う（バーが左→右に進む）。
      // 少なくとも20秒までは止まらないようにする。
      ST.scrubWindow = Math.max(20, Math.min(120, tChar));
    }
    updateScaleLabels();
    ST.scaleDirty = false; updateOptButton();  // 最適スケールに戻った
  }
  // スケールが最適からずれているときは「最適化」ボタンを目立たせる
  function updateOptButton() { if (el['btn-opt']) el['btn-opt'].classList.toggle('dirty', !!ST.scaleDirty); }
  function markScaleDirty() { ST.scaleDirty = true; updateOptButton(); }
  // スロー再生・時間スケールは全モードで表示（直流①も②③と同じUIにそろえる）
  function updateTimeControls() {
    if (el['lbl-slow']) el['lbl-slow'].style.display = '';
    if (el['lbl-tscale']) el['lbl-tscale'].style.display = '';
  }
  function updateScaleLabels() {
    if (el['sv-t']) el['sv-t'].textContent = fmtScale(ST.scale.time);
    if (el['sv-i']) el['sv-i'].textContent = fmtScale(ST.scale.current);
    if (el['sv-v']) el['sv-v'].textContent = fmtScale(ST.scale.volt);
  }
  function fmtScale(x) { return (x >= 100 || x < 0.1) ? x.toExponential(1) : x.toFixed(2); }

  // ---- メッセージ ----
  function showMsg(txt, isErr) { var m = el['msg']; m.hidden = false; m.textContent = txt; m.classList.toggle('err', !!isErr); }
  function hideMsg() { el['msg'].hidden = true; }

  // ---- タブ ----
  function switchMode(mode) {
    if (ST.mode === mode) return;
    saveMsg(''); // モードを変えたら、保存/共有/リンクのメッセージは消す
    // 3Dアニメ再生中に他モードへ移ったら、そのモードのアニメは自動停止（解を破棄して最初の状態へ）。
    if (cur().solved) cur().solved = null;
    ST.anim.playing = false; if (el['btn-play']) el['btn-play'].textContent = '▶ 再生';
    ST.mode = mode; ST.sel = null; ST.tool = null; ST.drag = null;
    ST.hist = { u: [], r: [] }; updateUndoButtons();
    ST.solved = cur().solved; ST.numbering = {};
    el['tab-dc'].setAttribute('aria-selected', mode === 'dc');
    if (el['tab-cl']) el['tab-cl'].setAttribute('aria-selected', mode === 'cl');
    el['tab-ac'].setAttribute('aria-selected', mode === 'ac');
    buildPalette();
    if (global.Presets) global.Presets.buildButtons(el['presetbtns'], applyPresetFromButton);
    // そのタブで選んでいたプリセット（手でいじっていなければ）を、ボタンの選択と解説にもどす（2026-12-13）
    ST.activePreset = presetOf[mode] || null; highlightPresetButtons();
    if (ST.activePreset) showPresetExplain(ST.activePreset); else if (el['preset-explain']) el['preset-explain'].hidden = true;
    renderEditor(); hideMsg(); updateTimeControls();
    draw2d(); Draw3D.render(el['view3d'], ST); renderTable();
  }

  // ---- 過渡・交流の時間ステップ ----
  var graphTick = 0;
  // 電流の正の向きを決める素子ごとの符号(±1)。I-t/V-tグラフで一貫した符号にする。
  //   直流：定常電流の向き（＝電池の＋から出る向き）を正。
  //   交流：素子ごとにバラバラに「最初に流れる向き」を正にすると、素子間の相対的な位相が壊れる
  //         （コイルとコンデンサーが同位相に見える等）。そこで、電流矢印・水流と同じ「一貫した
  //         分岐電流(branchI)の向き」に合わせる。これで直列は全素子が同位相、並列はL/Cが逆位相になる。
  //   グラフの符号は電流用(loopSign)と電圧用(loopSignV)を分けて持つ。
  //   交流：(a) 電流は「消費素子＝流れ(branchI)の向き／電源＝＋端子から出る向き（＝流れの逆）」を正にする
  //         →直列は全素子が同位相、並列はL/Cが逆位相になる。
  //         (b) 電圧は「消費素子＝電位が下がる向き（＝電流と同符号）／電源＝EMF（＋端子が高い＝正）」
  //         →電源とその負荷の V が教科書どおり同位相（純抵抗）や位相角ぶんのずれ（RLC）で描ける。
  function computeLoopSigns() {
    var ps = parts(), signI = {}, signV = {};
    if (ST.mode === 'ac') {
      var ref = (ST.solved && ST.solved.res) ? ST.solved.res.elemI : {};
      var bI = (ST.solved && ST.solved.branchI) || {};
      ps.forEach(function (p) {
        if (isPassiveWire(p.type)) return;
        var ei = ref[p.id] || 0, bi = bI[p.id] || 0;
        var base = (Math.abs(ei) > 1e-12) ? ((ei * bi >= 0) ? 1 : -1) : 1; // elemI×base = branchI（流れの向き）
        if (p.type === 'V' || p.type === 'VAC') {
          signI[p.id] = -base; // 電源：電流は流れ(ポンプ向き)の逆＝＋端子から出る向きを正
          signV[p.id] = -1;    // 電源：電圧は EMF（＋端子が高い＝正）。ソルバの elemV は −EMF なので反転
        } else {
          signI[p.id] = base; signV[p.id] = base; // 消費素子：電圧は電流と同符号（電位が下がる向き＝正）
        }
      });
    } else {
      // 直流：代表解での実際の電流の向きを正にする（＝電池の＋から出る向き）。電圧も同符号。ほぼ0は+1。
      var refDC = (ST.solved && ST.solved.res) ? ST.solved.res.elemI : {};
      ps.forEach(function (p) { if (!isPassiveWire(p.type)) { var s = ((refDC[p.id] || 0) >= 0) ? 1 : -1; signI[p.id] = s; signV[p.id] = s; } });
    }
    ST.loopSign = signI; ST.loopSignV = signV;
  }
  function loopSign(id) { return (ST.loopSign && ST.loopSign[id]) || 1; }
  function loopSignV(id) { return (ST.loopSignV && ST.loopSignV[id]) || 1; }
  function assign(dst, src) { if (src) for (var k in src) dst[k] = src[k]; return dst; }
  function cloneTransState(s) {
    if (!s) return { vcap: {}, icap: {}, iind: {}, vind: {} };
    return { vcap: assign({}, s.vcap), icap: assign({}, s.icap), iind: assign({}, s.iind), vind: assign({}, s.vind) };
  }
  function recordHist(r, t) {
    var h = ST.trans.hist;
    if (!h.length) ST.trans.histMinDt = 0.02;               // 記録開始時に間隔をリセット
    var minDt = ST.trans.histMinDt || 0.02;
    if (h.length && t - h[h.length - 1].t < minDt) return;  // 間隔以上あいたら記録
    var snap = { t: t, I: {}, V: {} };
    parts().forEach(function (p) {
      if (p.id in ST.numbering) { snap.I[p.id] = (r.elemI[p.id] || 0) * loopSign(p.id); snap.V[p.id] = (r.elemV[p.id] || 0) * loopSignV(p.id); }
    });
    // 時間スクラブ（巻き戻し／早送り）用に、その瞬間の状態を丸ごと記録しておく。
    // これで途中でスイッチを開閉しても、実際に起きたとおりに巻き戻して見られる。
    snap.snapshot = {
      state: cloneTransState(r.state), nodeV: assign({}, r.nodeV), elemI: assign({}, r.elemI), elemV: assign({}, r.elemV)
    };
    h.push(snap);
    // 上限を超えたら「1つおきに間引く」＝ 0〜現在までの全区間を保ったまま密度を半分にする
    // （横軸は 0〜今 を常に表示し、時間が延びるほど桁を広げていく＝古いデータを捨てない）
    if (h.length > 1000) {
      var nh = []; for (var i = 0; i < h.length; i += 2) nh.push(h[i]);
      if (nh[nh.length - 1] !== h[h.length - 1]) nh.push(h[h.length - 1]);
      ST.trans.hist = nh; ST.trans.histMinDt = minDt * 2;
    }
  }
  function stepDynamic(realDt) {
    var s0 = ST.solved; if (!s0 || !s0.ok) return;
    var timeScale = ST.scale.time || 1;
    var advance = Math.min(realDt * ST.anim.speed * timeScale, 1.0); // 1フレームで進みすぎない（時間スケールを上げても追従）
    ST.anim.t += advance;
    applyReplayToggles(); // 記録した開閉を同じ時刻に再現（convert(true) で回路を組み直すので els は後で取り直す）
    var s = ST.solved; if (!s || !s.ok) return;
    var els = s.net.elements;
    var h = ST.trans.dt, guard = 0;
    while (ST.trans.simT < ST.anim.t - 1e-9 && guard++ < 3000) {
      var step = Math.min(h, ST.anim.t - ST.trans.simT);
      var r = Solver.solveTransient(els, step, ST.trans.state, ST.trans.simT + step);
      if (!r.ok) break;
      ST.trans.state = r.state; ST.trans.simT += step; ST.trans.last = r; recordHist(r, ST.trans.simT);
    }
    if (ST.trans.last) {
      s.res.nodeV = ST.trans.last.nodeV; s.res.elemI = ST.trans.last.elemI; s.res.elemV = ST.trans.last.elemV;
      s.branchI = Netlist.branchCurrents(parts(), s.net, s.res.elemI);
    }
  }

  // 水路の「流れ」の位相を、毎フレーム「速さ×実時間」で加算する（累積）。
  // 電流の大きさが変わっても位相が飛ばないので、流れは滑らか・矢印と動きの向きも常に一致する。
  function advanceFlow(dt) {
    var s = ST.solved; if (!s || !s.ok || !s.branchI) return;
    if (!ST.flowPhase) ST.flowPhase = {};
    var bI = s.branchI, sp = ST.anim.speed || 1;
    for (var id in bI) {
      var I = bI[id];
      var speed = Math.max(12, Math.min(260, Math.abs(I) * 200)); // px/秒（電流が大きいほど速い）
      ST.flowPhase[id] = (ST.flowPhase[id] || 0) + speed * dt * sp;
    }
  }
  // ---- 時間スクラブ（巻き戻し／早送り）----
  function histMaxT() { var h = ST.trans.hist; return (h && h.length) ? h[h.length - 1].t : 0; }
  // 指定時刻t以下で最も近い「スナップショット付き」履歴を返す
  function histAt(t) {
    var h = ST.trans.hist; if (!h || !h.length) return null;
    var best = null;
    for (var i = 0; i < h.length; i++) { if (h[i].snapshot && h[i].t <= t + 1e-9) best = h[i]; }
    if (!best) { for (var j = 0; j < h.length; j++) { if (h[j].snapshot) { best = h[j]; break; } } }
    return best;
  }
  // スクラブ可能か（変換後・過渡現象あり・記録が2点以上）
  function canScrub() { return !!(ST.solved && ST.solved.ok && ST.trans.dynamic && ST.trans.hist && ST.trans.hist.length >= 2); }
  function scrubWindow() { return ST.scrubWindow || histMaxT() || 1; } // 固定の時間窓 [0, scrubWindow]
  function updateScrubLabel() { if (el['sv-scrub']) el['sv-scrub'].textContent = 't = ' + (ST.anim.t || 0).toFixed(2) + ' s'; }
  // 再生中・記録更新時に、つまみを現在時刻へ合わせる（固定窓なので左→右に進む）
  function syncScrubSlider() {
    var win = scrubWindow();
    if (el['sc-scrub'] && document.activeElement !== el['sc-scrub']) {
      el['sc-scrub'].value = Math.round(Math.max(0, Math.min(1, (ST.anim.t || 0) / win)) * 1000);
    }
    updateScrubLabel();
  }
  // 記録フレームを1つ復元して「状態と表示」を合わせる（再生状態は変えない・未来の記録は消さない）
  function applyHistFrame(t) {
    var s = ST.solved; if (!s || !s.ok) return;
    var snap = histAt(t); if (!snap || !snap.snapshot) return;
    var ss = snap.snapshot;
    s.res.nodeV = assign({}, ss.nodeV); s.res.elemI = assign({}, ss.elemI); s.res.elemV = assign({}, ss.elemV);
    s.branchI = Netlist.branchCurrents(parts(), s.net, s.res.elemI);
    ST.trans.state = cloneTransState(ss.state); ST.trans.simT = snap.t;
    ST.trans.last = { nodeV: s.res.nodeV, elemI: s.res.elemI, elemV: s.res.elemV, state: ST.trans.state };
  }
  // 巻き戻し中か（記録の末尾＝ライブ位置より前を見ている）。この間は回路の変更を禁止する。
  function isReviewing() { return !!(ST.solved && ST.solved.ok && ST.trans.dynamic && ST.anim.t < histMaxT() - 1e-6); }
  function blockIfReviewing() {
    if (isReviewing()) { showMsg('再生中は禁止されています。回路の変更をしたい場合はアニメーションを終えてください。', true); return true; }
    return false;
  }
  // 立体図表示中（変換済み）か。表示中は「回路の形を変える操作」を受け付けない。
  //  許可されるのは：スイッチ開閉／物理量（値スライダー）／電位を表示する場所○／アース点の移動。
  function isConverted() { return !!(ST.solved && ST.solved.ok); }
  function blockIfConverted() {
    if (isConverted()) { showMsg('立体図表示中は回路の形は変えられません。変えるには「アニメーションを終える（最初に戻る）」を押してください。', true); return true; }
    return false;
  }
  // スライダー操作：その時刻へ移動して一時停止（未来の記録は保持する）
  function scrubTo(t) {
    if (!canScrub()) return;
    ST.anim.t = Math.max(0, Math.min(histMaxT(), t));
    applyHistFrame(ST.anim.t);
    ST.anim.playing = false; if (el['btn-play']) el['btn-play'].textContent = '▶ 再生';
    updateScrubLabel();
    draw2d(); Draw3D.render(el['view3d'], ST); renderTable(); drawTimeGraphs();
    if (el['clock']) el['clock'].textContent = 't = ' + ST.anim.t.toFixed(2) + ' s';
  }
  // 再生中、巻き戻し位置から記録の末尾へ「早送り再生」する（未来の記録をそのまま再生）
  function playbackStep(realDt) {
    var advance = Math.min(realDt * (ST.anim.speed || 1) * (ST.scale.time || 1), 1.0);
    ST.anim.t = Math.min(histMaxT(), ST.anim.t + advance);
    applyHistFrame(ST.anim.t);
  }
  function onScrubInput() {
    if (!canScrub()) return;
    scrubTo((+el['sc-scrub'].value / 1000) * scrubWindow());
  }
  // 再生バーのスクラブ行の表示可否
  function updateScrubVisible() {
    if (el['lbl-scrub']) el['lbl-scrub'].hidden = !canScrub();
  }

  // ---- 再生ループ ----
  function loop(ts) {
    ts = ts || 0;
    var dt = ST.anim.last ? (ts - ST.anim.last) / 1000 : 0; ST.anim.last = ts;
    if (ST.anim.playing) {
      if (ST.trans.dynamic && ST.solved && ST.solved.ok) {
        if (ST.anim.t < histMaxT() - 1e-6) playbackStep(dt); // 巻き戻し位置なら記録を早送り再生（末尾で自動的にライブへ）
        else stepDynamic(dt);                                 // 末尾＝ライブでそのまま前進（記録を延長）
        advanceFlow(dt);
        draw2d(); // 左の回路図も毎フレーム更新（交流の電流矢印の向きが変わる）
        if (ST.mode === 'ac') { drawPhasorPanel(); drawSumPanel(); } // 回転ベクトル図・合成図は毎フレーム回す（計算はキャッシュ）
        if (++graphTick % 5 === 0) { drawTimeGraphs(); renderTable(); syncScrubSlider(); } // 数フレームごとにグラフ・表・スクラブ位置を更新
      } else {
        ST.anim.t += dt * ST.anim.speed;
        // 直流も時計を進めて電流・電圧を記録 → 抵抗などを変えるとグラフが階段状に反応する
        if (ST.solved && ST.solved.ok) {
          advanceFlow(dt);
          recordHist(ST.solved.res, ST.anim.t);
          if (++graphTick % 5 === 0) drawTimeGraphs();
        }
      }
    }
    if (need3D()) Draw3D.render(el['view3d'], ST);
    if (el['clock']) { var ck = ST.solved ? ('t = ' + ST.anim.t.toFixed(2) + ' s') : ''; if (el['clock'].textContent !== ck) el['clock'].textContent = ck; }
    updateScrubVisible();
    global.requestAnimationFrame(loop);
  }
  // 重さ対策（2026-10-27）：立体図を毎フレーム描くのは「再生中」だけ。止まっている間は、
  // 操作（クリック・ドラッグ・キー・スライダー・画面の大きさ）のあとしばらくと、状態が変わったときだけ描く。
  // 止まっている間の絵は時間で変わらない（t が進まない）ので、見た目・動きは同じ。
  var idle3D = { left: 120, sig: '', solved: null };
  function mark3D() { idle3D.left = 45; }
  ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown', 'input', 'change', 'click', 'touchstart', 'touchmove', 'touchend', 'resize'].forEach(function (ty) {
    global.addEventListener(ty, mark3D, { capture: true, passive: true });
  });
  function need3D() {
    if (ST.anim.playing && ST.solved && ST.solved.ok) return true;
    var c = el['view3d'], v = ST.view3 || {}, sc = ST.scale || {};
    var sig = [ST.mode, parts().length, ST.sel, v.az, v.tilt, v.hPerV, sc.volt, sc.current, sc.time, (ST.solved ? ST.anim.t : 0), ST.probeOverride, ST.groundOverride, ST.simple, ST.activePreset, c ? c.clientWidth + 'x' + c.clientHeight : ''].join('|');
    if (sig !== idle3D.sig || ST.solved !== idle3D.solved) { idle3D.sig = sig; idle3D.solved = ST.solved; idle3D.left = Math.max(idle3D.left, 2); }
    if (idle3D.left > 0) { idle3D.left--; return true; }
    return false;
  }

  // ---- イベント ----
  function scaleVolt(f) {
    ST.scale.volt = Math.max(0.05, Math.min(30, ST.scale.volt * f));
    setSlider('sc-v', ST.scale.volt); updateScaleLabels(); markScaleDirty();
    Draw3D.render(el['view3d'], ST);
  }
  function bindView3Rotate() {
    var c = el['view3d']; c.style.touchAction = 'none'; c.style.cursor = 'grab';
    var pointers = {}, lastRot = null, pinchDist = null;
    c.addEventListener('pointerdown', function (ev) {
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      c.setPointerCapture && c.setPointerCapture(ev.pointerId);
      if (Object.keys(pointers).length === 1) { lastRot = { x: ev.clientX, y: ev.clientY }; c.style.cursor = 'grabbing'; }
    });
    c.addEventListener('pointermove', function (ev) {
      if (!pointers[ev.pointerId]) return;
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(pointers);
      if (ids.length >= 2) {                       // 2本指ピンチ→電位スケール
        var p0 = pointers[ids[0]], p1 = pointers[ids[1]];
        var d = Math.hypot(p0.x - p1.x, p0.y - p1.y);
        if (pinchDist) scaleVolt(d / pinchDist);
        pinchDist = d; lastRot = null;
      } else if (lastRot) {                         // 1本指ドラッグ→回転
        var dx = ev.clientX - lastRot.x, dy = ev.clientY - lastRot.y;
        lastRot = { x: ev.clientX, y: ev.clientY };
        ST.view3.az -= dx * 0.009;
        ST.view3.tilt = Math.max(0.03, Math.min(0.62, ST.view3.tilt - dy * 0.004)); // 真横近くまで倒せる
        if (el['btn-side']) el['btn-side'].setAttribute('aria-pressed', 'false');
        if (el['btn-top']) el['btn-top'].setAttribute('aria-pressed', 'false');
        Draw3D.render(el['view3d'], ST);
      }
    });
    function end(ev) {
      delete pointers[ev.pointerId];
      if (Object.keys(pointers).length < 2) pinchDist = null;
      if (Object.keys(pointers).length === 0) { lastRot = null; c.style.cursor = 'grab'; }
    }
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    // ホイールでの電圧スケール変更は行わない（電圧スケールは下のスライダーで操作）
  }

  function onGridHover(ev) {
    if (ST.drag) return; // ドラッグ中はホバー処理しない
    var pt = canvasPt(el['grid'], ev);
    var id = pt.inside ? Draw2D.partAtPixel(ST, pt.x, pt.y) : null;
    var p = id ? find(id) : null;
    // 導線以外にホバーしたら案内を出す（スイッチ＝開閉、それ以外＝値変更）
    var hs = (p && p.type !== 'WIRE') ? id : null;
    if (hs !== ST.hoverSwitch) { ST.hoverSwitch = hs; draw2d(); }
    el['grid'].style.cursor = hs ? 'pointer' : (p ? 'grab' : (ST.tool ? 'crosshair' : 'default'));
  }
  function onGridLeave() { if (ST.hoverSwitch) { ST.hoverSwitch = null; draw2d(); } }

  function bindEvents() {
    el['grid'].addEventListener('pointerdown', gridPointerDown);
    el['grid'].addEventListener('pointermove', onGridHover);
    el['grid'].addEventListener('pointerleave', onGridLeave);
    el['grid'].addEventListener('dblclick', function (ev) {
      var pt = canvasPt(el['grid'], ev);
      var id = pt.inside ? Draw2D.partAtPixel(ST, pt.x, pt.y) : null;
      if (id) rotateAroundClick(id, pt.x, pt.y); // クリックした端点を中心に90°右回り
    });
    bindView3Rotate();
    el['btn-convert'].addEventListener('click', onConvertClick);
    if (el['btn-convert2']) el['btn-convert2'].addEventListener('click', onConvertClick);
    el['btn-clear'].addEventListener('click', clearAll);
    if (el['btn-clearparts']) el['btn-clearparts'].addEventListener('click', clearNonSource);
    if (el['btn-expand']) el['btn-expand'].addEventListener('click', toggleGrid);
    if (el['btn-undo']) el['btn-undo'].addEventListener('click', undo);
    if (el['btn-redo']) el['btn-redo'].addEventListener('click', redo);
    if (el['btn-side']) el['btn-side'].addEventListener('click', setSideView);
    if (el['btn-top']) el['btn-top'].addEventListener('click', setTopView);
    el['btn-play'].addEventListener('click', function () {
      // 巻き戻した位置から再生 → 未来の記録は保持したまま早送り再生し、末尾（ライブ）に戻って続行する
      ST.anim.playing = !ST.anim.playing;
      el['btn-play'].textContent = ST.anim.playing ? '⏸ 一時停止' : '▶ 再生';
    });
    if (el['sc-scrub']) el['sc-scrub'].addEventListener('input', onScrubInput);
    el['btn-reset'].addEventListener('click', function () {
      ST.anim.t = 0; ST.trans.simT = 0; ST.trans.hist = []; ST.graph.tEnd = null;
      if (el['sc-scrub']) el['sc-scrub'].value = 0; updateScrubLabel();
      // スイッチの状態を「アニメを始めたとき」に戻す（途中で入れ替えていても最初の配置へ）
      if (ST.initSwitches) { parts().forEach(function (p) { if (p.type === 'SW' && p.id in ST.initSwitches) p.closed = ST.initSwitches[p.id]; }); }
      // 記録した開閉（swLog）は保持し、再生ポインタだけ先頭へ → 再生すると同じ時刻に自動で開閉が再現される
      ST.swReplayIdx = 0;
      // コンデンサーの初期電荷(v0)・コイルの初期電流(i0)を復元して最初の状態へ（LC振動・還流などが元に戻る）
      if (ST.trans.dynamic) { ST.trans.state = initTransState(); ST.trans.last = null; }
      // スイッチ状態が変わったので回路を解き直してから再表示
      if (cur().solved) convert(true);
      renderEditor(); draw2d(); drawTimeGraphs();
    });
    el['chk-slow'].addEventListener('change', function () { ST.anim.speed = el['chk-slow'].checked ? 0.25 : 1; });
    // タブをクリックしたらそのモードへ。そのモードがまだ空なら先頭プリセットを表示する（作った回路は各モードに保持）
    var firstPreset = { dc: 'basic', cl: 'rc_series', ac: 'ac_r' };
    function gotoMode(m) { switchMode(m); if (!cur().parts.length && global.Presets) applyPreset(m, firstPreset[m]); syncTabURL(m); }
    el['tab-dc'].addEventListener('click', function () { gotoMode('dc'); });
    if (el['tab-cl']) el['tab-cl'].addEventListener('click', function () { gotoMode('cl'); });
    el['tab-ac'].addEventListener('click', function () { gotoMode('ac'); });
    bindScale('sc-t', 'time', 'sv-t'); bindScale('sc-i', 'current', 'sv-i'); bindScale('sc-v', 'volt', 'sv-v');
    if (el['btn-opt']) el['btn-opt'].addEventListener('click', optimize);
    if (el['btn-save']) el['btn-save'].addEventListener('click', doSave);
    if (el['load-select']) el['load-select'].addEventListener('change', doLoad);
    if (el['btn-delsave']) el['btn-delsave'].addEventListener('click', doDelSave);
    if (el['btn-share']) el['btn-share'].addEventListener('click', doShare);
    if (el['btn-plink']) el['btn-plink'].addEventListener('click', copyPresetLink);
    bindGraphDrag(el['itpanel'], 'yMulI', 'yOffI'); bindGraphDrag(el['vtpanel'], 'yMulV', 'yOffV');
    if (el['sumpanel']) el['sumpanel'].addEventListener('click', function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest('.sumfix-btn')) { ST.sumFixed = !ST.sumFixed; drawSumPanel(); return; }
      if (t && t.closest && t.closest('.ivtoggle')) { if (!ST.collapse) ST.collapse = {}; ST.collapse.S = !ST.collapse.S; drawSumPanel(); }
    });
    if (el['phasorpanel']) el['phasorpanel'].addEventListener('click', function (ev) {
      var t = ev.target, h = (t && t.closest) ? t.closest('.ivtoggle') : null;
      if (!h) return;
      if (!ST.collapse) ST.collapse = {}; ST.collapse.P = !ST.collapse.P; drawPhasorPanel();
    });
    if (el['analysis-head']) el['analysis-head'].addEventListener('click', function () {
      ST.tableCollapsed = !ST.tableCollapsed;
      if (el['results-area']) el['results-area'].classList.toggle('tblcollapsed', ST.tableCollapsed);
      var car = el['analysis-head'].querySelector('.cvcaret'); if (car) car.textContent = ST.tableCollapsed ? '▶' : '▼';
    });
    global.addEventListener('resize', function () { Draw2D.resize(el['grid'], ST); draw2d(); Draw3D.fit(el['view3d'], ST); });
    global.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      var typing = tag === 'INPUT' || tag === 'TEXTAREA';
      var k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z' && !e.shiftKey) { if (!typing) { e.preventDefault(); undo(); } return; }
      if ((e.ctrlKey || e.metaKey) && (k === 'y' || (e.shiftKey && k === 'z'))) { if (!typing) { e.preventDefault(); redo(); } return; }
      if (typing) return;
      if (k === 'r') rotateSel();
      if (e.key === 'Delete' && ST.sel) removePart(ST.sel);
    });
  }
  function bindScale(id, key, labelId) {
    var s = el[id]; if (!s) return;
    s.addEventListener('input', function () {
      ST.scale[key] = Math.pow(10, +s.value);
      if (el[labelId]) el[labelId].textContent = fmtScale(ST.scale[key]);
      if (key === 'volt' || key === 'current') markScaleDirty();
    });
  }
  // 「スケールを最適化」：今の回路の電流・電位の最大最小に合わせて高さ・電流・カラーバーを合わせ直す
  function optimize() {
    var s = ST.solved; if (!s || !s.ok) return;
    if (ST.trans.dynamic) {
      var pk = dynamicPeaks(s.net.elements, ST.trans.dt, initTransState());
      ST.trans.peaks = pk; s.maxV = pk.maxV; s.vmin = pk.vmin; s.vmax = pk.vmax;
    } else {
      var mv = 0.1, vmn = 0, vmx = 0;
      for (var k in s.res.nodeV) { var v = s.res.nodeV[k]; mv = Math.max(mv, Math.abs(v)); if (v < vmn) vmn = v; if (v > vmx) vmx = v; }
      s.maxV = mv; s.vmin = vmn; s.vmax = vmx;
    }
    autoScale(); Draw3D.render(el['view3d'], ST); draw2d();
  }
  function setSlider(id, val) { var s = el[id]; if (s) s.value = Math.log10(val); }

  function applyPreset(mode, name) {
    if (mode !== ST.mode) switchMode(mode);
    if (!global.Presets) return;
    var built = global.Presets.make(name);
    if (!built) return;
    pushUndo();
    // プリセットごとの推奨グリッド（ホイートストンは広いエリア）に合わせる
    var gr = global.Presets.gridFor ? global.Presets.gridFor(name) : { cols: 8, rows: 5 };
    if (ST.grid.cols !== gr.cols || ST.grid.rows !== gr.rows) {
      ST.grid.cols = gr.cols; ST.grid.rows = gr.rows;
      var lbl = el['btn-expand'] && el['btn-expand'].querySelector('.exlabel');
      if (lbl) lbl.textContent = (gr.cols >= 10) ? '狭くする' : 'エリアを広くする';
      Draw2D.resize(el['grid'], ST);
    }
    cur().parts = built.parts; cur().nextId = built.nextId || 100;
    ST.probeOverride = null; // 表示ノードの選び直しはリセット
    ST.groundOverride = built.ground || null; // プリセット指定のアース点（無ければ自動＝左下）
    ST.activePreset = name; presetOf[ST.mode] = name; highlightPresetButtons(); showPresetExplain(name);
    // プリセットを置いた段階では立体図は立ち上げない（変換ボタンで立ち上げる）
    select(null); invalidateSolve(); updateTimeControls(); draw2d(); Draw3D.fit(el['view3d'], ST); Draw3D.render(el['view3d'], ST);
  }
  // プリセットの解説を左下に表示
  // KaTeX で要素内の数式を描画（$…$＝インライン、$$…$$＝ブロック）。KaTeX が無い環境でも落ちない。
  function renderMath(node) {
    if (!node || !global.renderMathInElement) return;
    try {
      global.renderMathInElement(node, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
        throwOnError: false
      });
    } catch (e) { /* オフライン等で KaTeX 未読込でも表示は続行 */ }
  }
  function showPresetExplain(name) {
    var box = el['preset-explain']; if (!box) return;
    var txt = (global.Presets && global.Presets.explainFor) ? global.Presets.explainFor(name) : '';
    var title = (global.Presets && global.Presets.titleFor) ? global.Presets.titleFor(name) : name;
    var col = (global.Presets && global.Presets.columnFor) ? global.Presets.columnFor(name) : '';
    if (txt || col) {
      box.hidden = false; box.innerHTML = '';
      if (txt) {
        var head = document.createElement('div'); head.className = 'pe-head'; head.textContent = '＜' + title + ' のポイント解説＞';
        var body = document.createElement('div'); body.className = 'pe-body'; body.textContent = txt;
        box.appendChild(head); box.appendChild(body);
      }
      if (col) {
        // ポイント解説の下に、詳細解説のコラム（クリックで開閉）
        var det = document.createElement('details'); det.className = 'pe-col'; det.open = true; // 既定で開く
        var sum = document.createElement('summary'); sum.textContent = '＜ベクトルで理解するRLC回路と三角関数で理解するRLC回路＞（詳細解説・クリックで開閉）';
        var cbody = document.createElement('div'); cbody.className = 'pe-colbody'; cbody.innerHTML = col;
        det.appendChild(sum); det.appendChild(cbody); box.appendChild(det);
        renderMath(cbody); // 数式（$…$ / $$…$$）を KaTeX できれいに描く
      }
    } else { box.hidden = true; box.textContent = ''; }
  }
  function highlightPresetButtons() {
    if (!el['presetbtns']) return;
    [].forEach.call(el['presetbtns'].children, function (b) {
      b.classList.toggle('active', b.dataset.preset === ST.activePreset);
    });
  }
  // 手動で回路をいじったらプリセット選択は解除
  function clearActivePreset() { presetOf[ST.mode] = null; if (ST.activePreset) { ST.activePreset = null; highlightPresetButtons(); if (el['preset-explain']) el['preset-explain'].hidden = true; syncPresetURL(); } }
  // プリセットをボタンで選んだら、ページのアドレスを #preset=名前 にする（「このプリセットのリンク」ボタンのかわり：2026-10-27 千葉さん）。
  // 履歴は増やさない（replaceState）。回路を手でいじってプリセットでなくなったら #preset= を外す。#c=（共有URL）など、ほかのアドレスはさわらない。
  var presetOf = { dc: null, cl: null, ac: null };   // タブごとの「いまの回路はどのプリセットか」（アドレス用）
  function syncPresetURL() {
    try {
      var nm = presetOf[ST.mode];               // いまのタブで最後に選んだプリセット（手でいじったら null）
      var h = nm ? '#preset=' + nm : '#' + ST.mode;   // プリセットでなくなったら、タブのアドレス（#dc・#cl・#ac）にもどす（2026-12-13）
      if (location.hash === h) return;
      if (!nm && !/^#preset=/.test(location.hash || '')) return;
      global.history.replaceState(null, '', location.pathname + location.search + h);
    } catch (e) { /* file:// などで使えないときは何もしない */ }
  }
  // タブを押したら、アドレスを #dc・#cl・#ac にする（2026-12-13 千葉さん）。履歴は増やさない。
  // 共有回路（#c=…）や検証用のアドレス（#…roundtrip など）のときは、そちらを優先してさわらない。
  function syncTabURL(m) {
    try {
      var cur = location.hash || '', h = '#' + m;
      if (cur === h) return;
      if (cur && cur !== '#' && !/^#(dc|cl|ac|preset=[a-z_0-9]+)$/i.test(cur)) return;
      global.history.replaceState(null, '', location.pathname + location.search + h);
    } catch (e) { /* file:// などで使えないときは何もしない */ }
  }
  function applyPresetFromButton(mode, name) { applyPreset(mode, name); syncPresetURL(); }

  // ---- 保存・共有（案②localStorage ＋ 案①URL）----
  var SAVE_KEY = 'cwm_saves_v1';
  function serializeCircuit() {
    return JSON.stringify({ m: ST.mode, g: [ST.grid.cols, ST.grid.rows], p: parts().map(function (p) {
      var o = { t: p.type, x: p.x, y: p.y, d: p.dir };
      if (p.value !== undefined) o.v = p.value;
      if (p.plus) o.pl = p.plus;
      if (p.closed !== undefined) o.c = p.closed ? 1 : 0;
      if (p.v0) o.v0 = p.v0;
      if (p.i0) o.i0 = p.i0;
      if (p.variant !== undefined) o.va = p.variant;
      if (p.rev) o.r = 1;
      if (p.freq !== undefined) o.f = p.freq;
      if (p.Von !== undefined) o.vo = p.Von;
      if (p.Rcold !== undefined) { o.rc = p.Rcold; o.kk = p.k; o.pw = p.pw; }
      return o;
    }) });
  }
  function deserializeCircuit(json) {
    var d; try { d = JSON.parse(json); } catch (e) { return false; }
    if (!d || !d.p || !d.p.length) return false;
    if (d.m && d.m !== ST.mode) switchMode(d.m);
    if (d.g) {
      ST.grid.cols = d.g[0]; ST.grid.rows = d.g[1];
      var lbl = el['btn-expand'] && el['btn-expand'].querySelector('.exlabel');
      if (lbl) lbl.textContent = (d.g[0] >= 10) ? '狭くする' : 'エリアを広くする';
      Draw2D.resize(el['grid'], ST);
    }
    var counter = {};
    cur().parts = d.p.map(function (o) {
      counter[o.t] = (counter[o.t] || 0) + 1;
      var p = { id: o.t + counter[o.t], type: o.t, x: o.x, y: o.y, dir: o.d };
      if (o.v !== undefined) p.value = o.v; if (o.pl) p.plus = o.pl; if (o.c !== undefined) p.closed = !!o.c;
      if (o.v0) p.v0 = o.v0; if (o.i0) p.i0 = o.i0; if (o.va !== undefined) p.variant = o.va; if (o.r) p.rev = true; if (o.f !== undefined) p.freq = o.f;
      if (o.vo !== undefined) p.Von = o.vo; if (o.rc !== undefined) { p.Rcold = o.rc; p.k = o.kk; p.pw = o.pw; }
      return p;
    });
    cur().nextId = 100; ST.probeOverride = null;
    clearActivePreset(); if (el['preset-explain']) el['preset-explain'].hidden = true;
    select(null); invalidateSolve(); updateTimeControls(); draw2d(); Draw3D.fit(el['view3d'], ST); Draw3D.render(el['view3d'], ST);
    return true;
  }
  function getSaves() { try { return JSON.parse(global.localStorage.getItem(SAVE_KEY) || '{}'); } catch (e) { return {}; } }
  function setSaves(m) { try { global.localStorage.setItem(SAVE_KEY, JSON.stringify(m)); return true; } catch (e) { return false; } }
  function refreshLoadSelect() {
    var sel = el['load-select']; if (!sel) return;
    var saves = getSaves();
    sel.innerHTML = '<option value="">保存した回路を開く…</option>' +
      Object.keys(saves).map(function (n) { return '<option>' + n.replace(/</g, '&lt;') + '</option>'; }).join('');
  }
  function saveMsg(t) { if (el['save-msg']) el['save-msg'].textContent = t || ''; }
  function doSave() {
    var name = global.prompt('保存する名前を入力してください', ST.activePreset ? '' : 'マイ回路');
    if (!name) return;
    var saves = getSaves(); saves[name] = serializeCircuit();
    if (setSaves(saves)) { refreshLoadSelect(); saveMsg('「' + name + '」を保存しました（このブラウザに残ります）。'); }
    else saveMsg('保存できませんでした。ブラウザの設定をご確認ください。');
  }
  function doLoad() {
    var sel = el['load-select'], name = sel && sel.value; if (!name) return;
    var saves = getSaves();
    if (saves[name] && deserializeCircuit(saves[name])) saveMsg('「' + name + '」を開きました。');
    else saveMsg('読み込めませんでした。');
    if (sel) sel.value = '';
  }
  function doDelSave() {
    var sel = el['load-select'], name = sel && sel.value;
    if (!name) { saveMsg('削除する回路を選んでください。'); return; }
    var saves = getSaves(); delete saves[name]; setSaves(saves); refreshLoadSelect(); saveMsg('「' + name + '」を削除しました。');
  }
  function b64enc(s) { return global.btoa(unescape(encodeURIComponent(s))); }
  function b64dec(s) { try { return decodeURIComponent(escape(global.atob(s))); } catch (e) { return ''; } }

  // 共有URL用のコンパクト表記（base64+JSONよりずっと短い）。フラグメント内で使える文字だけを使う。
  //   head: d/a(モード),cols,rows ／ 部品: 型1文字,x,y,dir と タグ付き任意項目（v値/p極性/c開閉/z初期電荷/n種類/r反転/f周波数/o順方向電圧）
  var TCODE = { V: 'V', VAC: 'A', R: 'R', C: 'C', L: 'L', WIRE: 'w', SW: 'S', DIODE: 'D', IDEALDIODE: 'J', BULB: 'B' };
  var TDEC = {}; for (var _t in TCODE) TDEC[TCODE[_t]] = _t;
  function serializeCompact() {
    var head = (ST.mode === 'ac' ? 'a' : ST.mode === 'cl' ? 'c' : 'd') + ',' + ST.grid.cols + ',' + ST.grid.rows;
    var ps = parts().map(function (p) {
      var f = [TCODE[p.type] || p.type, p.x, p.y, p.dir];
      if (p.value !== undefined) f.push('v' + p.value);
      if (p.plus) f.push('p' + (p.plus === 'p2' ? '2' : '1'));
      if (p.closed !== undefined) f.push('c' + (p.closed ? '1' : '0'));
      if (p.v0) f.push('z' + p.v0);
      if (p.i0) f.push('i' + p.i0);
      if (p.variant !== undefined) f.push('n' + p.variant);
      if (p.rev) f.push('r1');
      if (p.freq !== undefined) f.push('f' + p.freq);
      if (p.Von !== undefined) f.push('o' + p.Von);
      if (p.Rcold !== undefined) { f.push('R' + p.Rcold, 'k' + p.k, 'w' + p.pw); }
      return f.join(',');
    });
    if (ST.groundOverride) { var gg = ST.groundOverride.split('_'); ps.push('G,' + gg[0] + ',' + gg[1]); } // アース点
    return head + ';' + ps.join(';');
  }
  function deserializeCompact(str) {
    var segs = String(str).split(';'); if (segs.length < 2) return false;
    var h = segs[0].split(','); if (h.length < 3) return false;
    var mode = (h[0] === 'a') ? 'ac' : (h[0] === 'c') ? 'cl' : 'dc';
    if (mode !== ST.mode) switchMode(mode);
    ST.grid.cols = +h[1] || 8; ST.grid.rows = +h[2] || 5;
    var lbl = el['btn-expand'] && el['btn-expand'].querySelector('.exlabel');
    if (lbl) lbl.textContent = (ST.grid.cols >= 10) ? '狭くする' : 'エリアを広くする';
    Draw2D.resize(el['grid'], ST);
    var counter = {}, ok = false, list = [], gOverride = null;
    for (var i = 1; i < segs.length; i++) {
      var f = segs[i].split(',');
      if (f[0] === 'G' && f.length >= 3) { gOverride = f[1] + '_' + f[2]; continue; } // アース点
      if (f.length < 4) continue;
      var type = TDEC[f[0]] || f[0];
      counter[type] = (counter[type] || 0) + 1;
      var p = { id: type + counter[type], type: type, x: +f[1], y: +f[2], dir: f[3] };
      for (var j = 4; j < f.length; j++) {
        var tok = f[j], key = tok.charAt(0), val = tok.slice(1);
        if (key === 'v') p.value = +val; else if (key === 'p') p.plus = (val === '2' ? 'p2' : 'p1');
        else if (key === 'c') p.closed = (val === '1'); else if (key === 'z') p.v0 = +val; else if (key === 'i') p.i0 = +val;
        else if (key === 'n') p.variant = +val; else if (key === 'r') p.rev = true;
        else if (key === 'f') p.freq = +val; else if (key === 'o') p.Von = +val;
        else if (key === 'R') p.Rcold = +val; else if (key === 'k') p.k = +val; else if (key === 'w') p.pw = +val;
      }
      list.push(p); ok = true;
    }
    if (!ok) return false;
    cur().parts = list; cur().nextId = 100; ST.probeOverride = null; ST.groundOverride = gOverride;
    clearActivePreset(); if (el['preset-explain']) el['preset-explain'].hidden = true;
    select(null); invalidateSolve(); updateTimeControls(); draw2d(); Draw3D.fit(el['view3d'], ST); Draw3D.render(el['view3d'], ST);
    return true;
  }
  function doShare() {
    var url = location.href.split('#')[0] + '#c=' + serializeCompact();
    function ok() { saveMsg('共有URLをコピーしました。貼り付けて保存・共有できます。'); }
    if (global.navigator && global.navigator.clipboard) global.navigator.clipboard.writeText(url).then(ok, function () { global.prompt('このURLをコピーしてください', url); });
    else global.prompt('このURLをコピーしてください', url);
  }
  // 授業用：今えらんでいるプリセットを直接ひらくURL（#preset=名前）をコピーする。
  // 開くとモードもプリセットもその状態から始まる（ブラウザのブックマークに登録しておける）。
  function copyPresetLink() {
    var name = ST.activePreset;
    if (!name) { saveMsg('先に下の「プリセット」から回路を1つ選んでください。'); return; }
    var url = location.href.split('#')[0] + '#preset=' + name;
    var title = (global.Presets && global.Presets.titleFor) ? global.Presets.titleFor(name) : name;
    function ok() { saveMsg('「' + title + '」を直接ひらくURLをコピーしました。'); }
    if (global.navigator && global.navigator.clipboard) global.navigator.clipboard.writeText(url).then(ok, function () { global.prompt('このURLをコピーしてください', url); });
    else global.prompt('このURLをコピーしてください', url);
  }
  // 新形式（コンパクト：';'や','を含む）と旧形式（base64+JSON）の両方を読める
  function loadFromEncoded(enc) {
    enc = decodeURIComponent(enc);
    if (/[;,]/.test(enc)) return deserializeCompact(enc);
    var j = b64dec(enc); return j ? deserializeCircuit(j) : false;
  }

  // ---- 描画 ----
  function draw2d() {
    computeSpecialNodes();
    if (!(ST.trans.dynamic && ST.anim.playing)) updateConvertButtons(); // アニメ再生中は再計算しない
    Draw2D.render(el['grid'], ST); highlightTool();
  }

  // ---- 補助 ----
  function canvasPt(canvas, ev) {
    var r = canvas.getBoundingClientRect();
    var x = ev.clientX - r.left, y = ev.clientY - r.top;
    return { x: x, y: y, inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height };
  }
  function pointerOver(node, ev) {
    var r = node.getBoundingClientRect();
    return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
  }

  // ---- テスト用 API ----
  function exposeTest() {
    global.TEST = {
      state: function () { return { mode: ST.mode, parts: parts().length, sel: ST.sel, solved: !!ST.solved }; },
      place: function (type, x, y, dir, opts) { placePart(type, { x: x, y: y, dir: dir }); if (opts) Object.assign(find(ST.sel), opts); invalidateSolve(); },
      preset: function (name) { applyPreset(ST.mode, name); },
      mode: function (m) { switchMode(m); },
      toggleFirstSwitch: function () { var sw = parts().filter(function (p) { return p.type === 'SW'; })[0]; if (sw) toggleSwitch(sw.id); },
      toggleAllSwitches: function () { parts().filter(function (p) { return p.type === 'SW'; }).forEach(function (sw) { toggleSwitch(sw.id); }); },
      toggleSwitchByIndex: function (i) { var sw = parts().filter(function (p) { return p.type === 'SW'; })[i]; if (sw) toggleSwitch(sw.id); return sw ? sw.closed : null; },
      solvedOk: function () { return !!(ST.solved && ST.solved.ok); },
      timeScale: function () { return ST.scale.time; },
      reconvertLive: function () { convert(true); },
      loopSignJSON: function () { return JSON.stringify(ST.loopSign || {}); },
      setCollapse: function (key) { if (!ST.collapse) ST.collapse = { I: false, V: false }; ST.collapse[key] = true; drawTimeGraphs(); },
      sumFix: function () { ST.sumFixed = true; drawSumPanel(); },
      sumDebug: function () {
        var ps = parts(), R = ps.filter(function (p) { return p.type === 'R'; })[0], L = ps.filter(function (p) { return p.type === 'L'; })[0], C = ps.filter(function (p) { return p.type === 'C'; })[0], vac = ps.filter(function (p) { return p.type === 'VAC'; })[0];
        if (!R || !L || !C || !vac) return 'R/L/C/VACなし';
        var w = 2 * Math.PI * (vac.freq || 0.5);
        var s = 'f=' + (vac.freq || 0.5) + ' XL=' + (w * L.value).toFixed(2) + ' XC=' + (1 / (w * C.value)).toFixed(2);
        if (ST._sumAng) { s += '\nfixed=' + (!!ST.sumFixed) + ' theta=' + (ST._sumAng.theta * 180 / Math.PI).toFixed(1) + '° refDeg=' + ((ST._sumAng.ra) * 180 / Math.PI).toFixed(1) + '° ' + ST._sumAng.mainDeg.map(function (m) { return m.sub + '=' + m.deg + '°'; }).join(' '); }
        return s;
      },
      // スイッチ開閉の「記録→最初から→同時刻に自動再現」を検証
      swReplayTest: function () {
        this.convert();
        var sw = parts().filter(function (p) { return p.type === 'SW'; })[0];
        if (!sw) return 'スイッチのあるプリセットで実行してください';
        var init = sw.closed, out = ['初期: closed=' + init];
        this.simTo(0.5); toggleSwitch(sw.id);
        out.push('t=0.5でトグル → closed=' + sw.closed + ' / 記録数=' + ST.swLog.length + ' 記録時刻=' + (ST.swLog[0] ? ST.swLog[0].t.toFixed(2) : '-'));
        this.simTo(2.0);
        // 「最初から」相当
        parts().forEach(function (p) { if (p.type === 'SW' && p.id in ST.initSwitches) p.closed = ST.initSwitches[p.id]; });
        ST.swReplayIdx = 0; ST.anim.t = 0; ST.trans.simT = 0; ST.trans.hist = []; ST.trans.state = initTransState(); convert(true);
        out.push('最初からリセット後: closed=' + sw.closed + '（初期へ復帰）');
        ST.anim.t = 0.3; applyReplayToggles();
        out.push('t=0.3: closed=' + sw.closed + '  ' + (sw.closed === init ? 'まだ初期のまま ✓' : '早すぎ ✗'));
        ST.anim.t = 0.6; applyReplayToggles();
        out.push('t=0.6: closed=' + sw.closed + '  ' + (sw.closed !== init ? '記録どおり同時刻に開閉 ✓' : '再現されず ✗'));
        return out.join('\n');
      },
      // 交流の物理検証：定常状態で各素子の I/V が「対称に振動」「直列は同一電流」「L/Cは90°位相差(平均電力0)」か
      acCheck: function () {
        this.convert(); this.simTo(8);
        var h = ST.trans.hist, ids = {};
        parts().forEach(function (p) { if (p.id in ST.numbering) ids[p.type] = (ids[p.type] || p.id); });
        var L = [];
        // 直近1周期ぶんを使う
        var use = h.filter(function (x) { return x.t >= h[h.length - 1].t - 2; });
        function arr(id, key) { return use.map(function (x) { return x[key][id] || 0; }); }
        function amp(a) { return (Math.max.apply(null, a) - Math.min.apply(null, a)) / 2; }
        function mean(a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; }
        for (var ty in ids) {
          var id = ids[ty], Ia = arr(id, 'I'), Va = arr(id, 'V');
          var pav = Ia.map(function (v, i) { return v * Va[i]; });
          L.push(ty + '(' + id + '): I振幅=' + amp(Ia).toFixed(3) + ' I平均=' + mean(Ia).toFixed(3) +
            ' V振幅=' + amp(Va).toFixed(3) + ' 平均電力VI=' + mean(pav).toFixed(3));
        }
        // 直列（電源とコイル/コンデンサ）の電流が一致するか
        var src = ids['VAC'], reac = ids['L'] || ids['C'] || ids['R'];
        if (src && reac) {
          var d = 0, Is = arr(src, 'I'), Ir = arr(reac, 'I');
          for (var i = 0; i < Is.length; i++) d = Math.max(d, Math.abs(Is[i] - Ir[i]));
          L.push('電源と' + (ids['L'] ? 'コイル' : (ids['C'] ? 'コンデンサ' : '抵抗')) + 'の電流差(最大)=' + d.toFixed(4) + (d < 0.05 ? ' ✓一致' : ' ✗不一致'));
        }
        return L.join('\n');
      },
      graphCurrentOf: function (id) { return (ST.solved && ST.solved.ok) ? (ST.solved.res.elemI[id] || 0) * loopSign(id) : 0; },
      elemIById: function (id) { return (ST.solved && ST.solved.ok) ? (ST.solved.res.elemI[id] || 0) : null; },
      setFirstR: function (v) { var r = parts().filter(function (p) { return p.type === 'R'; })[0]; if (r) { r.value = v; reflow(); } },
      maxNodeV: function () { if (!ST.solved || !ST.solved.ok) return 0; var m = 0; for (var k in ST.solved.res.nodeV) m = Math.max(m, Math.abs(ST.solved.res.nodeV[k])); return m; },
      convert: convert,
      simTo: function (target) {
        if (!ST.trans.dynamic || !ST.solved || !ST.solved.ok) return;
        ST.anim.t = target;
        var els = ST.solved.net.elements, h = ST.trans.dt, guard = 0;
        while (ST.trans.simT < target - 1e-9 && guard++ < 40000) {
          var step = Math.min(h, target - ST.trans.simT);
          var r = Solver.solveTransient(els, step, ST.trans.state, ST.trans.simT + step);
          if (!r.ok) break; ST.trans.state = r.state; ST.trans.simT += step; ST.trans.last = r; recordHist(r, ST.trans.simT);
        }
        if (ST.trans.last) {
          var s = ST.solved; s.res.nodeV = ST.trans.last.nodeV; s.res.elemI = ST.trans.last.elemI; s.res.elemV = ST.trans.last.elemV;
          s.branchI = Netlist.branchCurrents(parts(), s.net, s.res.elemI);
        }
        renderTable(); draw2d(); Draw3D.render(el['view3d'], ST); drawTimeGraphs();
      },
      toggleConvert: onConvertClick,
      // 整流ダイオード（IDEALDIODE）の検証：順方向は導通(抵抗≈0)、逆方向は遮断
      idealDiodeTest: function () {
        this.mode('dc'); this.preset('diode');
        var d = parts().filter(function (p) { return p.type === 'DIODE'; })[0];
        if (!d) return 'FAIL: ダイオードが見つからない';
        d.type = 'IDEALDIODE'; d.Von = 0; d.Ron = 0.001; delete d.variant; d.rev = false;
        var L = [];
        this.convert(); var okF = this.solvedOk();
        var If = okF ? Math.abs(ST.solved.res.elemI[d.id] || 0) : 0, Vf = okF ? Math.abs(ST.solved.res.elemV[d.id] || 0) : 0;
        L.push('向きA: solved=' + okF + '  I=' + If.toFixed(3) + ' A  電圧降下=' + Vf.toFixed(4) + ' V');
        d.rev = true;
        this.convert(); var okR = this.solvedOk();
        var Ir = okR ? Math.abs(ST.solved.res.elemI[d.id] || 0) : 0, Vr = okR ? Math.abs(ST.solved.res.elemV[d.id] || 0) : 0;
        L.push('向きB: solved=' + okR + '  I=' + Ir.toFixed(3) + ' A  電圧降下=' + Vr.toFixed(4) + ' V');
        // 片方は導通（I>0.1・電圧降下≈0）、もう片方は遮断（I≈0）ならOK
        var conductI = Math.max(If, Ir), conductDrop = (If >= Ir) ? Vf : Vr, blockI = Math.min(If, Ir);
        var ok = okF && okR && conductI > 0.1 && conductDrop < 0.01 && blockI < 1e-3;
        L.push('→ 導通側 I=' + conductI.toFixed(3) + 'A 降下=' + conductDrop.toFixed(4) + 'V / 遮断側 I=' + blockI.toFixed(6) + 'A');
        return (ok ? 'PASS' : 'FAIL') + ' 整流ダイオード（片方導通・片方遮断）\n' + L.join('\n');
      },
      // 時間スクラブ（巻き戻し）の検証：t=3まで進めてから t≈1 へ巻き戻し、状態が復元されるか
      scrubTest: function () {
        var L = [];
        this.convert(); this.simTo(3);
        var s = ST.solved;
        L.push('記録点数=' + ST.trans.hist.length + '  maxT=' + histMaxT().toFixed(2) + '  canScrub=' + canScrub());
        var vAt3 = assign({}, s.res.nodeV);
        var snap1 = histAt(1.0);
        L.push('t≈1 スナップショット=' + (!!(snap1 && snap1.snapshot)) + ' (t=' + (snap1 ? snap1.t.toFixed(2) : '-') + ')');
        scrubTo(1.0);
        var vScrub = assign({}, s.res.nodeV);
        var vSnap1 = snap1.snapshot.nodeV, match = true, diff = false;
        for (var k in vSnap1) {
          if (Math.abs((vScrub[k] || 0) - (vSnap1[k] || 0)) > 1e-9) match = false;
          if (Math.abs((vAt3[k] || 0) - (vSnap1[k] || 0)) > 1e-3) diff = true;
        }
        L.push('巻き戻し後 anim.t=' + ST.anim.t.toFixed(2) + '  playing=' + ST.anim.playing + '  reviewing=' + isReviewing());
        L.push('復元が t≈1 の記録と一致: ' + (match ? '✓' : '✗'));
        L.push('t=3 の状態とは異なる（実際に巻き戻った）: ' + (diff ? '✓' : '✗'));
        // 未来の記録を保持しているか（切り詰めない方式）
        var kept = histMaxT() >= 3 - 1e-6;
        L.push('未来の記録を保持（末尾t=' + histMaxT().toFixed(2) + '）: ' + (kept ? '✓' : '✗'));
        // 巻き戻し中は回路変更を禁止
        var blocked = blockIfReviewing();
        L.push('巻き戻し中は回路変更を禁止: ' + (blocked ? '✓' : '✗'));
        // 早送り再生で末尾へ戻る
        ST.anim.playing = true; for (var pb = 0; pb < 300 && isReviewing(); pb++) playbackStep(0.05);
        L.push('早送り再生で末尾へ復帰: anim.t=' + ST.anim.t.toFixed(2) + '（reviewing=' + isReviewing() + '）');
        var ok = match && diff && kept && blocked && !isReviewing();
        return (ok ? 'PASS' : 'FAIL') + ' 時間スクラブ（未来保持・巻き戻し／早送り）\n' + L.join('\n');
      },
      // 回路図の編集でアニメが「続く/止まる」の条件を検証（続く＝スイッチ開閉・スライダー数値のみ）
      animEditTest: function () {
        var L = [], ok = true;
        this.convert(); var a1 = this.solvedOk(); this.toggleSwitchByIndex(0); var a2 = this.solvedOk();
        L.push('A スイッチ開閉 : 変換後=' + a1 + ' → 操作後=' + a2 + (a2 ? '（✓続く）' : '（✗止まった）')); ok = ok && a1 && a2;
        this.convert(); var b1 = this.solvedOk(); this.setFirstR(22); var b2 = this.solvedOk();
        L.push('B スライダー数値変更 : 変換後=' + b1 + ' → 操作後=' + b2 + (b2 ? '（✓続く）' : '（✗止まった）')); ok = ok && b1 && b2;
        this.convert(); var c1 = this.solvedOk(); this.rotateFirst('R'); var c2 = this.solvedOk();
        L.push('C 素子を回転（形の変更・動画と同じ種類の操作） : 変換後=' + c1 + ' → 操作後=' + c2 + (!c2 ? '（✓止まる）' : '（✗止まらない）')); ok = ok && c1 && !c2;
        return (ok ? 'PASS' : 'FAIL') + ' 回路図編集時のアニメ継続/停止の条件\n' + L.join('\n');
      },
      // 放電で電流が負になるか＋符号が最初に固定されるか（〜100パターン）を検証
      signTest: function () {
        var L = [], self = this;
        // (A) rc：充電で正・放電で負（動画のケース）
        this.mode('cl'); this.preset('rc'); this.convert(); this.simTo(0.6);
        var cid = parts().filter(function (p) { return p.type === 'C'; })[0].id;
        var iC = this.graphCurrentOf(cid);
        this.toggleSwitchByIndex(0); this.toggleSwitchByIndex(1); this.simTo(1.2); // 上閉・左開＝放電
        var iD = this.graphCurrentOf(cid);
        var aPass = iC > 0.001 && iD < -0.001;
        L.push('(A) rc 充電/放電の表示電流: 充電=' + iC.toFixed(3) + 'A 放電=' + iD.toFixed(3) + 'A → ' + (aPass ? '◎ 充電+ 放電-' : '× 期待どおりでない'));
        // (B) 符号の安定性：各リアクティブ回路でスイッチを何度も切り替えても、最初に決めた符号が変わらないか
        var presets = { cl: ['rc', 'cap_series', 'cap_parallel', 'rc_series', 'res_cap', 'cap_switch', 'rl', 'coil_discharge'], ac: ['ac_r', 'ac_c', 'ac_l', 'rlc_osc', 'rlc_series', 'rlc_parallel'] };
        var total = 0, ok = 0;
        Object.keys(presets).forEach(function (mode) {
          presets[mode].forEach(function (nm) {
            self.mode(mode); self.preset(nm); self.convert();
            var before = self.loopSignJSON();
            var nsw = parts().filter(function (p) { return p.type === 'SW'; }).length;
            for (var k = 0; k < 8; k++) {
              if (nsw) self.toggleSwitchByIndex(k % nsw); else self.reconvertLive();
              total++; if (self.loopSignJSON() === before) ok++;
            }
          });
        });
        L.push('(B) 符号の安定性（スイッチ操作＝keepScale再計算しても符号不変）: ' + ok + ' / ' + total + ' パターン');
        return ((aPass && ok === total) ? 'PASS' : 'FAIL') + ' 放電で電流が負・符号は最初に固定\n' + L.join('\n');
      },
      // 3Dアニメ再生中に他モードへ移ったら自動停止するか検証
      modeSwitchTest: function () {
        this.mode('cl'); this.preset('rc'); this.convert(); var s1 = this.solvedOk(), p1 = ST.anim.playing;
        this.mode('ac'); var s2 = this.solvedOk(), p2 = ST.anim.playing;
        this.mode('cl'); var s3 = this.solvedOk();
        var pass = s1 && p1 && !s2 && !p2 && !s3;
        return (pass ? 'PASS' : 'FAIL') + ' モード切替で3Dアニメ自動停止\n' +
          ' ①cl変換＆再生: solved=' + s1 + ' playing=' + p1 + '\n' +
          ' ②acへ移動: solved=' + s2 + ' playing=' + p2 + '（false/false＝停止ならOK）\n' +
          ' ③clへ戻る: solved=' + s3 + '（false＝最初の状態に戻っていればOK）';
      },
      // rc プリセットで「充電→スイッチ入れ替え→放電」をアニメ中に行い、途中で止まらないか検証
      // 新しい初期配置：上SW(index0)=開・左SW(index1)=閉、Cは放電済み → 変換すると充電が始まる
      dischargeSwitchTest: function () {
        var L = [];
        function line(s) { L.push(s); }
        var cid = parts().filter(function (p) { return p.type === 'C'; })[0].id;
        var rid = parts().filter(function (p) { return p.type === 'R'; })[0].id;
        this.simTo(0.4);
        line('① 充電中 t=0.4s : solved=' + this.solvedOk() + '  I_R=' + (this.elemIById(rid) || 0).toFixed(3) + 'A  V_C=' + Math.abs(ST.solved.res.elemV[cid] || 0).toFixed(2) + 'V（放電済み0Vから充電）');
        // 上SW(index0・開)を閉じる → 上下とも閉＝電池が導線でショート。止まらず「短絡」で解けるはず
        this.toggleSwitchByIndex(0); this.simTo(0.45);
        line('② 上SWを閉→両方閉（電池がショート） : solved=' + this.solvedOk() + '  I_R=' + fmtI(this.elemIById(rid) || 0) + '  msg="' + this.msg() + '"（止まらなければOK）');
        // 左SW(index1・閉)を開く → 上:閉/左:開＝放電の配置（電池を切り離しCが放電）
        this.toggleSwitchByIndex(1); this.simTo(1.2);
        line('③ 左SWを開→放電の配置 t=1.2s : solved=' + this.solvedOk() + '  I_R=' + (this.elemIById(rid) || 0).toFixed(3) + 'A  V_C=' + Math.abs(ST.solved.res.elemV[cid] || 0).toFixed(2) + 'V  msg="' + this.msg() + '"');
        var pass = this.solvedOk() && this.msg() === '';
        return (pass ? 'PASS' : 'FAIL') + ' 充電⇄放電スイッチ入れ替え（アニメ継続）\n' + L.join('\n');
      },
      // coil_discharge プリセットで「還流→スイッチ閉で再通電」をアニメ中に行い、止まらないか検証
      coilFlybackTest: function () {
        var L = [];
        var lid = parts().filter(function (p) { return p.type === 'L'; })[0].id;
        var r5 = parts().filter(function (p) { return p.type === 'R' && p.value === 5; })[0].id; // 上の5Ω
        this.simTo(0.02);
        var iL0 = Math.abs(this.elemIById(lid) || 0), iR0 = Math.abs(this.elemIById(r5) || 0);
        L.push('① 直後 t=0.02s : I_コイル=' + iL0.toFixed(3) + 'A（ほぼ0のはず） I_5Ω=' + iR0.toFixed(3) + 'A（≈0.33A・全電流）');
        this.simTo(3.0);
        var iL1 = Math.abs(this.elemIById(lid) || 0), iR1 = Math.abs(this.elemIById(r5) || 0);
        L.push('② 十分後 t=3.0s : I_コイル=' + iL1.toFixed(3) + 'A（≈0.5A・全電流） I_5Ω=' + iR1.toFixed(3) + 'A（ほぼ0）');
        // 正しい自己誘導：はじめコイル0・5Ωに全電流／十分後コイルに全電流・5Ωほぼ0
        var pass = (iL0 < 0.05) && (iR0 > 0.28 && iR0 < 0.38) && (iL1 > 0.45) && (iR1 < 0.05);
        return (pass ? 'PASS' : 'FAIL') + ' コイル自己誘導：はじめ5Ωへ→あとからコイルへ電流が移る\n' + L.join('\n');
      },
      openSwitch: function () { var sw = parts().filter(function (p) { return p.type === 'SW'; })[0]; if (sw && sw.closed) toggleSwitch(sw.id); return sw ? sw.closed : null; },
      hoverSwitch: function () { var sw = parts().filter(function (p) { return p.type === 'SW'; })[0]; if (sw) { ST.hoverSwitch = sw.id; draw2d(); } },
      selectFirst: function (type) { var pp = parts().filter(function (p) { return p.type === type; })[0]; if (pp) select(pp.id); return !!pp; },
      setView: function (az, tilt) { ST.view3.az = az; ST.view3.tilt = tilt; Draw3D.render(el['view3d'], ST); },
      rotateFirst: function (type) { var pp = parts().filter(function (p) { return p.type === type; })[0]; if (pp) rotatePart(pp.id); return pp ? pp.dir : null; },
      clear: clearAll,
      result: function () { return ST.solved ? { ok: true, nodeV: ST.solved.res.nodeV, elemI: ST.solved.res.elemI, elemV: ST.solved.res.elemV } : { ok: false }; },
      msg: function () { return el['msg'].hidden ? '' : el['msg'].textContent; },
      // 共有URLのコンパクト表記を「作る→読み戻す」で往復し、部品が一致するか検証
      shareRoundTrip: function () {
        var before = parts().map(function (p) { return [p.type, p.x, p.y, p.dir, p.value, p.plus, p.closed, p.freq, p.v0, p.i0, p.variant, p.rev].join(','); }).sort();
        var str = serializeCompact(), len = str.length;
        var ok = deserializeCompact(str);
        var after = parts().map(function (p) { return [p.type, p.x, p.y, p.dir, p.value, p.plus, p.closed, p.freq, p.v0, p.i0, p.variant, p.rev].join(','); }).sort();
        var same = ok && before.length === after.length && before.every(function (x, i) { return x === after[i]; });
        return { ok: same, len: len, n: before.length };
      }
    };
  }

  global.UI = { init: init, ST: ST, convert: convert, applyPreset: applyPreset };
})(typeof window !== 'undefined' ? window : this);
