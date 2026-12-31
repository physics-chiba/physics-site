# -*- coding: utf-8 -*-
"""第33回 C：1-4 は上がってから下まで戻る（さらに床を少し走る）＋点 C（下りている途中、下から 1/3）。
1-3 にも点 C（下りている途中、上から 1/3）。"""
def load(p): return open(p, encoding='utf-8').read()
s = load('src/30_physics.js')
def rep(o, n):
    global s; c = s.count(o); assert c == 1, (c, o[:90]); s = s.replace(o, n)
rep("""  BACK: 0.45,
  a: function (v) { return G * Math.sin(v.th * DEG); },      /* 減速の大きさ */
  tEnd: function (v) { return v.v0 / P.slopeUp.a(v); },      /* 最高点 B に着くまで */
  tAll: function (v) {
    return P.slopeUp.tEnd(v) + Math.sqrt(2 * P.slopeUp.BACK * P.slopeUp.len(v) / P.slopeUp.a(v));
  },""",
"""  /* ★第33回★ 千葉さん：「いったん上がってから下に戻るまで」を見せる。
     下端（A）までもどったら、なめらかにつながった床を左へ速さ v0 のまま LFL だけ走って終わる
     （A でぴたりと止めると「A で止まる」と誤解されるため。1-3 と同じ考え）。
     LFL は v0 だけで決まる（図の縮尺を θ で変えないため）。点 C は「下りている途中、下から 1/3」。 */
  a: function (v) { return G * Math.sin(v.th * DEG); },      /* 減速の大きさ */
  tEnd: function (v) { return v.v0 / P.slopeUp.a(v); },      /* 最高点 B に着くまで */
  LFL: function (v) { return 0.10 * v.v0 * v.v0 / (2 * G * Math.tan(15 * DEG)); },
  tBack: function (v) { return 2 * P.slopeUp.tEnd(v); },     /* 下端 A にもどる時刻 */
  tC: function (v) {                                          /* 下りている途中、下から 1/3（s = L/3） */
    return P.slopeUp.tEnd(v) + Math.sqrt(2 * (P.slopeUp.len(v) * 2 / 3) / P.slopeUp.a(v));
  },
  tAll: function (v) { return P.slopeUp.tBack(v) + P.slopeUp.LFL(v) / v.v0; },""")
rep("""    var s, sp, back = false;
    if (tt <= T) { s = v.v0 * tt - 0.5 * a * tt * tt; sp = v.v0 - a * tt; }
    else {                                  /* B を過ぎたら、同じ加速度ですべり下りる */
      var u = tt - T;
      s = P.slopeUp.len(v) - 0.5 * a * u * u; sp = -a * u; back = true;
    }
    var y = s * Math.sin(v.th * DEG);""",
"""    var s, sp, back = false;
    if (tt > 2 * T) {                       /* 下端にもどったら、床を左へ速さ v0 のまま */
      var w = (tt - 2 * T) * v.v0;
      return EN.mix(v, { s: -w, x: -w, y: 0, v: v.v0, vs: -v.v0, back: true, floor: true, h: 0, sp: 0, w: 0, a: 0 });
    }
    if (tt <= T) { s = v.v0 * tt - 0.5 * a * tt * tt; sp = v.v0 - a * tt; }
    else {                                  /* B を過ぎたら、同じ加速度ですべり下りる */
      var u = tt - T;
      s = P.slopeUp.len(v) - 0.5 * a * u * u; sp = -a * u; back = true;
    }
    var y = s * Math.sin(v.th * DEG);""")
rep("""  tAll: function (v) { return P.m13.tEnd(v) + P.m13.LF(v) / P.m13.vEnd(v); },""",
"""  tAll: function (v) { return P.m13.tEnd(v) + P.m13.LF(v) / P.m13.vEnd(v); },
  /* ★第33回★ 点 C：下りている途中、上から 1/3（s = L/3） */
  tC: function (v) { return Math.sqrt(2 * (P.m13.len(v) / 3) / P.m13.a(v)); },""")
open('src/30_physics.js', 'w', encoding='utf-8').write(s)

s = load('src/50_mode1.js')
def rep_in(a, b, o, n):
    global s
    i = s.index(a); j = s.index(b, i); seg = s[i:j]; c = seg.count(o); assert c == 1, (c, o[:90]); s = s[:i] + seg.replace(o, n) + s[j:]
A3, A4, A5 = "DEFS['m1-3'] = {", "DEFS['m1-4'] = {", "DEFS['m1-5'] = {"
# ---- 1-3 ----
rep_in(A3, A4, """    { name: 'B', jp: '一番下', t: function (v) { return P.m13.tEnd(v); },
      sym: { K: '\\\\tfrac{1}{2}mv^2', Ug: '0' } }
  ],""",
"""    { name: 'B', jp: '一番下', t: function (v) { return P.m13.tEnd(v); },
      sym: { K: '\\\\tfrac{1}{2}mv^2', Ug: '0' } },
    /* ★第33回★ 下りている途中（上から 1/3） */
    { name: 'C', jp: '下りている途中', t: function (v) { return P.m13.tC(v); }, hsym: 'h_C',
      sym: { K: '\\\\tfrac{1}{2}mv_C^{\\\\,2}', Ug: 'mgh_C' } }
  ],""")
rep_in(A3, A4, """    ptMark(ctx, 'A', mA3.x, mA3.y);
    ptMark(ctx, 'B', mB3.x, mB3.y);""",
"""    var pC3 = pos(LEN / 3), mC3 = markAway(pC3, pB, nx, ny, bh / 2 + 4, 0);   /* ★第33回★ 点 C（坂の外がわ） */
    ptMark(ctx, 'A', mA3.x, mA3.y);
    ptMark(ctx, 'B', mB3.x, mB3.y);
    ptMark(ctx, 'C', mC3.x, mC3.y);""")
rep_in(A3, A4, """      var q = (pt.name === 'A') ? { x: TX, y: TY } : pB, mk3 = (pt.name === 'A') ? mA3 : mB3;
      return { x: mk3.x, y: mk3.y,
        fdraw: function () { fAt(q.x, q.y, false); },
        ox: q.x + nx * bh / 2, oy: q.y + ny * bh / 2, bw: bw, bh: bh, ang: -th,
        vx: ux, vy: uy, vref: Math.max(1, P.m13.vEnd(v)), vk: 56, voff: 26, base: gy, hx: 26 };""",
"""      var isC = (pt.name === 'C');
      var q = (pt.name === 'A') ? { x: TX, y: TY } : (isC ? pC3 : pB), mk3 = (pt.name === 'A') ? mA3 : (isC ? mC3 : mB3);
      /* C の高さ h_C は、その点の真下に（左の h と重ならないように。字は坂の中の左がわ） */
      return { x: mk3.x, y: mk3.y,
        fdraw: function () { fAt(q.x, q.y, false); },
        ox: q.x + nx * bh / 2, oy: q.y + ny * bh / 2, bw: bw, bh: bh, ang: -th,
        vx: ux, vy: uy, vref: Math.max(1, P.m13.vEnd(v)), vk: 56, voff: 26, base: gy,
        hx: isC ? q.x : 26, hy: isC ? q.y : undefined, hside: isC ? 'left' : 0 };""")
# ---- 1-4 ----
rep_in(A4, A5, """    { name: 'B', jp: '最高点（一瞬止まる）', t: function (v) { return P.slopeUp.tEnd(v); },
      sym: { K: '0', Ug: 'mgh' } }
  ],""",
"""    { name: 'B', jp: '最高点（一瞬止まる）', t: function (v) { return P.slopeUp.tEnd(v); },
      sym: { K: '0', Ug: 'mgh' } },
    /* ★第33回★ 下りている途中（下から 1/3） */
    { name: 'C', jp: '下りている途中', t: function (v) { return P.slopeUp.tC(v); }, hsym: 'h_C',
      sym: { K: '\\\\tfrac{1}{2}mv_C^{\\\\,2}', Ug: 'mgh_C' } }
  ],""")
rep_in(A4, A5, """    var sc = Math.min(SC_SLIDE, (W - 176) / Math.max(runMax, 0.4), (gy - 58) / Math.max(hTop * EXT, 0.3));
    var x0 = 96;""",
"""    /* ★第33回★ 下端にもどったあと、左の床を LFL だけ走るので、その分も横に入れる（LFL も v0 だけで決まる） */
    var LFL = P.slopeUp.LFL(v);
    var sc = Math.min(SC_SLIDE, (W - 176) / Math.max(runMax + LFL, 0.4), (gy - 58) / Math.max(hTop * EXT, 0.3));
    var x0 = 96 + LFL * sc;""")
rep_in(A4, A5, """    function pos(sv) { return { x: BX + ux * sv * sc, y: BY + uy * sv * sc }; }""",
"""    function pos(sv) {
      if (sv < 0) return { x: BX + sv * sc, y: BY };     /* 下端を過ぎたら左の床の上 */
      return { x: BX + ux * sv * sc, y: BY + uy * sv * sc };
    }
    /* 面の向き：斜面の上は傾き θ、床の上は傾き 0（外向きは真上） */
    function geo(sv) { return (sv < -1e-9) ? { ang: 0, nx: 0, ny: -1, fl: true } : { ang: th, nx: nx, ny: ny, fl: false }; }""")
rep_in(A4, A5, """    ptMark(ctx, 'A', mA4.x, mA4.y);
    ptMark(ctx, 'B', mB4.x, mB4.y);""",
"""    var pC = pos(L / 3), mC4 = markAway(pC, pA, nx, ny, bh / 2 + 4, 0);   /* ★第33回★ 点 C（坂の外がわ） */
    ptMark(ctx, 'A', mA4.x, mA4.y);
    ptMark(ctx, 'B', mB4.x, mB4.y);
    ptMark(ctx, 'C', mC4.x, mC4.y);""")
rep_in(A4, A5, """      var q = pos(d.sample(v, i * 0.12).s);
      ctx.save(); ctx.globalAlpha = 0.26;
      blockShape(ctx, q.x + nx * bh / 2, q.y + ny * bh / 2, th, bw, bh, '#f2f4f7');""",
"""      var qsv = d.sample(v, i * 0.12).s, q = pos(qsv), gq = geo(qsv);
      ctx.save(); ctx.globalAlpha = 0.26;
      blockShape(ctx, q.x + gq.nx * bh / 2, q.y + gq.ny * bh / 2, gq.ang, bw, bh, '#f2f4f7');""")
rep_in(A4, A5, """    var p = pos(m.s), cx = p.x + nx * bh / 2, cy = p.y + ny * bh / 2;
    blockShape(ctx, cx, cy, th, bw, bh, '#e8eef5');""",
"""    var p = pos(m.s), g0 = geo(m.s), cx = p.x + g0.nx * bh / 2, cy = p.y + g0.ny * bh / 2;
    blockShape(ctx, cx, cy, g0.ang, bw, bh, '#e8eef5');
    /* 床の上の本物と mg の矢印に、吹きだしがかぶらないように（1-3 と同じ） */
    if (g0.fl) noteObj(cx - bw / 2 - 10, cy - bh / 2 - 10, bw + 20, bh + 20 + (s.o.showF ? 50 : 0));""")
rep_in(A4, A5, """    function fAt(sx, sy) {
      var ax = sx + nx * bh / 2, ay = sy + ny * bh / 2;""",
"""    function fAt(sx, sy, fl) {
      if (fl) {
        /* 床の上：N = mg。同じ縦の線に重ならないよう、左右に少しずらす（千葉さんの作図ルール） */
        arrow(ctx, sx - 5, sy - bh / 2, sx - 5, sy - bh / 2 + mg * fs, 'force');
        label(ctx, 'mg', sx - 5, sy - bh / 2 + mg * fs + 11, { size: 11.5, color: COL.force });
        arrow(ctx, sx + 5, sy, sx + 5, sy - mg * fs, 'force', 1, COL.norm);
        label(ctx, 'N', sx + bw / 2 + 8, sy - mg * fs + 4, { align: 'left', size: 11.5, color: COL.norm });
        return;
      }
      var ax = sx + nx * bh / 2, ay = sy + ny * bh / 2;""")
rep_in(A4, A5, """    if (s.o.showF) fAt(p.x, p.y);
    if (s.o.showFc) {
      var gs = mg * Math.sin(th);""",
"""    if (s.o.showF) fAt(p.x, p.y, g0.fl);
    if (s.o.showFc && !g0.fl) {        /* 床の上では重力を分解する向きがない */
      var gs = mg * Math.sin(th);""")
rep_in(A4, A5, """      var vsg = m.back ? -1 : 1;
      var vof = 34, vl = vArrowLen(m.v, Math.max(1, v.v0), 50);
      var va = velArrow(ctx, cx, cy, nx, ny, vof, vsg * ux, vsg * uy, vl);
      label(ctx, 'v', va.tx + vsg * ux * 10, va.ty + vsg * uy * 10, { size: 11.5, color: COL.vel });""",
"""      var vsg = m.back ? -1 : 1;
      var wx = g0.fl ? -1 : vsg * ux, wy = g0.fl ? 0 : vsg * uy;     /* 床の上は左向き */
      var vof = 34, vl = vArrowLen(m.v, Math.max(1, v.v0), 50);
      var va = velArrow(ctx, cx, cy, g0.nx, g0.ny, vof, wx, wy, vl);
      label(ctx, 'v', va.tx + wx * 10, va.ty + wy * 10, { size: 11.5, color: COL.vel });""")
rep_in(A4, A5, """      var aa = P.slopeUp.a(v);
      drawAcc(ctx, cx, cy, -ux * aa, -uy * aa, { nx: nx, ny: ny, off: 64 });""",
"""      if (g0.fl) label(ctx, 'a = 0', cx, cy - bh / 2 - 52, { size: 11.5, color: COL.acc, avoid: true });
      else { var aa = P.slopeUp.a(v); drawAcc(ctx, cx, cy, -ux * aa, -uy * aa, { nx: nx, ny: ny, off: 64 }); }""")
rep_in(A4, A5, """    drawPts(ctx, d, s, t, function (pt) {
      var q = (pt.name === 'A') ? pA : pB, mk4 = (pt.name === 'A') ? mA4 : mB4;
      return { x: mk4.x, y: mk4.y,
        fdraw: function () { fAt(q.x, q.y); },
        ox: q.x + nx * bh / 2, oy: q.y + ny * bh / 2, bw: bw, bh: bh, ang: th,
        vx: ux, vy: uy, vref: Math.max(1, v.v0), vk: 50, voff: 26, base: gy, hx: 26 };""",
"""    drawPts(ctx, d, s, t, function (pt) {
      var isC = (pt.name === 'C');
      var q = (pt.name === 'A') ? pA : (isC ? pC : pB), mk4 = (pt.name === 'A') ? mA4 : (isC ? mC4 : mB4);
      /* C は下りている途中なので速度は斜面を下る向き。高さ h_C はその点の真下に（字は坂の中の右がわ） */
      return { x: mk4.x, y: mk4.y,
        fdraw: function () { fAt(q.x, q.y, false); },
        ox: q.x + nx * bh / 2, oy: q.y + ny * bh / 2, bw: bw, bh: bh, ang: th,
        vx: isC ? -ux : ux, vy: isC ? -uy : uy, vref: Math.max(1, v.v0), vk: 50, voff: 26, base: gy,
        hx: isC ? q.x : 26, hy: isC ? q.y : undefined };""")
rep_in(A4, A5, """  note: '1-3 の裏返しです。<b>はじめの運動エネルギーが、そっくり位置エネルギーに変わる</b>ところ（最高点 B）で一瞬止まり、' +
    'そのあとは斜面をすべり下りてきます。' +""",
"""  note: '1-3 の裏返しです。<b>はじめの運動エネルギーが、そっくり位置エネルギーに変わる</b>ところ（最高点 B）で一瞬止まり、' +
    'そのあとは斜面をすべり下りて、下端では<b>はじめと同じ速さ</b>にもどります。' +""")
open('src/50_mode1.js', 'w', encoding='utf-8').write(s)
print('ok')
