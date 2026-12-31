# -*- coding: utf-8 -*-
"""第34回：1-12 を 2-3（第33回）と同じ見た目にそろえる"""
P='src/50_mode1.js'; s=open(P,encoding='utf-8').read()
A="DEFS['m1-12'] = {"; B="DEFS['m1-13'] = {"
def rep_in(o,n):
    global s
    i=s.index(A); j=s.index(B,i); seg=s[i:j]; c=seg.count(o); assert c==1,(c,o[:80]); s=s[:i]+seg.replace(o,n)+s[j:]
rep_in("""  cw: 760,                 /* 吹きだしの式が長いので、横を広めにとる（第6回で 620 → 760） */
  /* 第14回：最下点の下に「最下点（点C）」の吹きだしを置くぶん、60 px 高くした */
  ch: function (v) { return 410; },""",
"""  /* ★第34回★ 2-3 と同じ見た目にそろえた（千葉さん）。横 760 だと図ぜんたいが縮んで字が小さかったので 640 に。
     縦は、最下点（つりあいの 2 倍の深さ）と「最下点（点C）」の吹きだし、下の吹きだしの列が入るように 600。 */
  cw: 640,
  ch: function (v) { return 600; },""")
rep_in("  ptSide: 'stack',\n", "  ptSide: 'row',            /* ★第34回★ 吹きだしは図の下に 1 列（2-3 と同じ） */\n")
rep_in("""    { k: 'k', label: 'ばね定数 $k$', unit: ' N/m', min: 40, max: 100, step: 5, dec: 0, def: 50 },
    { k: 'd', label: 'はじめの伸び $d$（自然長から下へ）', unit: ' m', min: 0, max: 0.08, step: 0.01, dec: 2, def: 0.00 }""",
"""    /* ★第34回★ 2-3 と同じ範囲（同じばね・同じおもり）。縮尺は固定（SC112） */
    { k: 'k', label: 'ばね定数 $k$', unit: ' N/m', min: 40, max: 60, step: 5, dec: 0, def: 50 },
    { k: 'd', label: 'はじめの伸び $d$（自然長から下へ）', unit: ' m', min: 0, max: 0.04, step: 0.01, dec: 2, def: 0.00 }""")
rep_in("""    var cx = W * 0.34, topY = 46;
    var natY = topY + 86;                       /* 自然長のときのおもりの位置 */
    var xe = P.m19.xEq(v), xl = P.m19.xLow(v);
    /* 縮尺は「最下点が図に収まる」ように決める（やわらかいばねだと下にはみ出すため）。
       第14回：最下点の下に吹きだしを置くので、下の余白を 76 → 136 px にした。 */
    var sc = Math.min(300, (H - 136 - natY) / Math.max(0.05, xl));
    function Y(x) { return natY + x * sc; }     /* x＝自然長からの伸び */
    var kz = 1, bw = 40, bh = 26;""",
"""    /* ★第34回★ ばねは 2-3 より少し右（左に高さの寸法線を 2 本ならべるため） */
    var cx = W * 0.42, topY = 40;
    var natY = topY + 92;                       /* 自然長のときのおもりの位置 */
    var xe = P.m19.xEq(v), xl = P.m19.xLow(v);
    /* ★第34回★ 縮尺は固定：いちばんやわらかいばね（k＝40）の最下点 2mg/k と、その下の
       「最下点（点C）」の吹きだし・下の吹きだしの列が入る大きさ。k を変えると、つりあいの位置と最下点が上下する */
    var sc = (H - 104 - 124 - natY) / (2 * v.m * G / 40);
    function Y(x) { return natY + x * sc; }     /* x＝自然長からの伸び */
    var kz = 1, bw = 46, bh = 30;""")
rep_in("    ctx.beginPath(); ctx.moveTo(cx - 96, natY); ctx.lineTo(cx + 60, natY); ctx.stroke();\n    ctx.beginPath(); ctx.moveTo(cx - 96, Y(xe)); ctx.lineTo(cx + 60, Y(xe)); ctx.stroke();",
       "    ctx.beginPath(); ctx.moveTo(cx - 96, natY); ctx.lineTo(cx + 66, natY); ctx.stroke();\n    ctx.beginPath(); ctx.moveTo(cx - 96, Y(xe)); ctx.lineTo(cx + 66, Y(xe)); ctx.stroke();")
rep_in("    label(ctx, '自然長', cx + 64, natY - 11, { size: 11, color: COL.sub, align: 'left' });",
       "    label(ctx, '自然長', cx + 70, natY - 11, { size: 12.5, color: COL.sub, align: 'left' });")
rep_in("""    label(ctx, 'つりあい x_{eq} = ' + fmt(xe, 3) + ' m', cx + 64, Y(xe) - 11,
      { size: 11, color: COL.sub, align: 'left' });""",
"""    label(ctx, 'つりあい x_{eq} = ' + fmt(xe, 3) + ' m', cx + 70, Y(xe) - 11,
      { size: 12.5, color: COL.sub, align: 'left' });""")
rep_in("      label(ctx, 'はじめの伸び d = ' + fmt(v.d, 2) + ' m', cx - 90, natY - 12,\n        { size: 11, color: COL.dim });",
       "      label(ctx, 'はじめの伸び d = ' + fmt(v.d, 2) + ' m', cx - 90, natY - 12,\n        { size: 12, color: COL.dim });")
rep_in("    spring(ctx, cx, topY, cx, by - bh / 2, { coils: 11, r: 13, color: COL.hand, lw: 2 });",
       "    spring(ctx, cx, topY, cx, by - bh / 2, { coils: 12, r: 15, color: COL.hand, lw: 2 });")
rep_in("""    ptMark(ctx, 'A', cx + 40, Y(v.d));
    ptMark(ctx, 'B', cx + 40 + mDx, Y(xe));
    ptMark(ctx, 'C', cx + 40 + 2 * mDx, Y(xl));""",
"""    ptMark(ctx, 'A', cx + 46, Y(v.d));
    ptMark(ctx, 'B', cx + 46 + mDx, Y(xe));
    ptMark(ctx, 'C', cx + 46 + 2 * mDx, Y(xl));""")
rep_in("    if (!endOn(d, s, t)) heightDim(ctx, cx - 116, by, Y(v.d), 'h = ' + fmt(m.h, 3) + ' m');   /* 下は負 */",
       "    if (!endOn(d, s, t)) heightDim(ctx, cx - 128, by, Y(v.d), 'h = ' + fmt(m.h, 3) + ' m', undefined, 'left');   /* 下は負 */")
rep_in("""    var mg = v.m * G, fs = 30 / mg;
    function fAt(qq, ay) {
      arrow(ctx, cx, ay, cx, ay + mg * fs, 'force');
      label(ctx, 'mg', cx, ay + mg * fs + 11, { size: 11.5, color: COL.force });
      var F = v.k * qq.x;
      if (F * fs > 3) {
        arrow(ctx, cx, ay - bh / 2, cx, ay - bh / 2 - F * fs, 'force', 1, COL.hand);
        label(ctx, '弾性力 kx', cx + 12, ay - bh / 2 - F * fs + 6, { size: 11, color: COL.hand, align: 'left' });
      }
    }""",
"""    /* ★第34回★ 2-3 と同じ：mg＝40 px、名前は mg が矢印の先の右、弾性力 kx が右上 */
    var mg = v.m * G, fs = 40 / mg;
    function fAt(qq, ay) {
      arrow(ctx, cx + 6, ay, cx + 6, ay + mg * fs, 'force');
      label(ctx, 'mg', cx + 20, ay + mg * fs - 4, { size: 12.5, color: COL.force, align: 'left' });
      var F = v.k * qq.x;
      if (F * fs > 3) {
        arrow(ctx, cx + 6, ay - bh / 2, cx + 6, ay - bh / 2 - F * fs, 'force', 1, COL.hand);
        label(ctx, '弾性力 kx', cx + 18, ay - bh / 2 - F * fs + 8, { size: 12.5, color: COL.hand, align: 'left' });
      }
    }""")
rep_in("""      var sgv = (m.vs > 0 ? 1 : -1), vl = vArrowLen(m.v, Math.max(0.2, P.m19.vEq(v)), 44);
      var va = velArrow(ctx, cx, by, -1, 0, 76, 0, sgv, vl);
      label(ctx, 'v', va.x - 12, va.y, { size: 11.5, color: COL.vel, align: 'right' });""",
"""      var sgv = (m.vs > 0 ? 1 : -1), vl = vArrowLen(m.v, Math.max(0.2, P.m19.vEq(v)), 44);
      var va = velArrow(ctx, cx, by, -1, 0, 96, 0, sgv, vl);
      label(ctx, 'v', va.x - 12, va.y, { size: 12.5, color: COL.vel, align: 'right' });""")
rep_in("""    drawClock(ctx, W, t);
    drawEnergyBar(ctx, d, s, t, W, H, m);
    drawPts(ctx, d, s, t, function (p, mm, i2) {
      var yy = (p.name === 'A') ? Y(v.d) : (p.name === 'B' ? Y(xe) : Y(xl));""",
"""    drawClock(ctx, W, t);
    drawEnergyBar(ctx, d, s, t, W, H, m);
    ptRow(H - 104);                   /* ★第34回★ 吹きだしは図の下に 1 列 */
    drawPts(ctx, d, s, t, function (p, mm, i2) {
      var yy = (p.name === 'A') ? Y(v.d) : (p.name === 'B' ? Y(xe) : Y(xl));""")
rep_in("""      return { x: cx + 40 + i2 * mDx, y: yy, ox: cx, oy: yy, bw: bw, bh: bh,""",
       """      return { x: cx + 46 + i2 * mDx, y: yy, ox: cx, oy: yy, bw: bw, bh: bh,""")
rep_in("""        base: Y(v.d), hx: cx - 116 - i2 * 44, hside: (i2 >= 2) ? 'left' : 0 };""",
       """        base: Y(v.d), hx: cx - 128 - (i2 >= 2 ? 44 : 0), hside: (i2 >= 2) ? 'left' : 0 };""")
open(P,'w',encoding='utf-8').write(s); print('ok')
