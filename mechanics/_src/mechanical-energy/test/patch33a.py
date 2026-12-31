# -*- coding: utf-8 -*-
"""第33回 A：2-3 の図を大きく・読みやすく（千葉さん：文字が小さく、ごちゃごちゃして読めない）"""
P='src/60_mode2.js'; s=open(P,encoding='utf-8').read()
def rep_in(a,b,o,n):
    global s
    i=s.index(a); j=s.index(b,i); seg=s[i:j]; c=seg.count(o); assert c==1,(c,o[:80]); s=s[:i]+seg.replace(o,n)+s[j:]
A="DEFS['m2-3'] = {"; B="DEFS['m2-4'] = {"
rep_in(A,B,"  cw: 760, ch: 350,        /* 吹きだしの式が長いので、横も縦も広めにとる（第6回で 620 → 760） */",
 "  /* ★第33回★ 横 760 だと図ぜんたいが小さく縮んで、文字が読めなかった（千葉さん）。\n     横をほかのシムなみの 640 にし、縦を 470 にして、ばねが動く幅を大きくとる。 */\n  cw: 640, ch: 470,")
rep_in(A,B,"    { k: 'k', label: 'ばね定数 $k$', unit: ' N/m', min: 40, max: 100, step: 5, dec: 0, def: 50 },",
 "    /* ★第33回★ 範囲を 40〜60 にしぼり、縮尺を固定（k を変えると、つりあいの位置が上下するのが見える） */\n    { k: 'k', label: 'ばね定数 $k$', unit: ' N/m', min: 40, max: 60, step: 5, dec: 0, def: 50 },")
rep_in(A,B,"""    var cx = W * 0.34, topY = 46;
    var natY = topY + 86;
    function Y(x) { return natY + x * sc; }
    var xe = P.m19.xEq(v), xl = P.m19.xLow(v);
    /* 縮尺は「1-12 の最下点まで図に収まる」ように決める（見くらべるため） */
    var sc = Math.min(300, (H - 86 - natY) / Math.max(0.05, xl));
    var bw = 40, bh = 26;""",
"""    var cx = W * 0.37, topY = 40;
    var natY = topY + 92;
    function Y(x) { return natY + x * sc; }
    var xe = P.m19.xEq(v), xl = P.m19.xLow(v);
    /* ★第33回★ 縮尺は固定：いちばんやわらかいばね（k＝40）で手をはなしたときの最下点まで入る大きさ（SC23）。
       前は k ごとに自動で決めていたので、k を変えても図の上ではつりあいの位置が動かなかった。 */
    var sc = SC23(v, H, natY);
    var bw = 46, bh = 30;""")
# 文字を 1 段大きく
rep_in(A,B,"    label(ctx, '自然長', cx + 64, natY - 11, { size: 11, color: COL.sub, align: 'left' });",
           "    label(ctx, '自然長', cx + 70, natY - 11, { size: 12.5, color: COL.sub, align: 'left' });")
rep_in(A,B,"""    label(ctx, 'つりあい x_{eq} = ' + fmt(xe, 3) + ' m', cx + 64, Y(xe) - 11,
      { size: 11, color: COL.sub, align: 'left' });""",
"""    label(ctx, 'つりあい x_{eq} = ' + fmt(xe, 3) + ' m', cx + 70, Y(xe) - 11,
      { size: 12.5, color: COL.sub, align: 'left' });""")
rep_in(A,B,"      label(ctx, 'はじめの伸び d = ' + fmt(v.d, 2) + ' m', cx - 90, natY - 12,\n        { size: 11, color: COL.dim });",
           "      label(ctx, 'はじめの伸び d = ' + fmt(v.d, 2) + ' m', cx - 90, natY - 12,\n        { size: 12, color: COL.dim });")
rep_in(A,B,"    spring(ctx, cx, topY, cx, by - bh / 2, { coils: 11, r: 13, color: COL.hand, lw: 2 });",
           "    spring(ctx, cx, topY, cx, by - bh / 2, { coils: 12, r: 15, color: COL.hand, lw: 2 });")
rep_in(A,B,"    ptMark(ctx, 'A', cx + 40, Y(v.d));\n    ptMark(ctx, 'B', cx + 40 + mDx, Y(xe));",
           "    ptMark(ctx, 'A', cx + 46, Y(v.d));\n    ptMark(ctx, 'B', cx + 46 + mDx, Y(xe));")
rep_in(A,B,"    handUnder(ctx, cx + 2, by + bh / 2 + 5, 0.85);\n    label(ctx, 'ゆっくり下ろす', cx + 74, by + bh / 2 + 40,\n      { size: 11, color: COL.sub, align: 'left', avoid: true });",
           "    handUnder(ctx, cx + 2, by + bh / 2 + 5, 0.95);\n    label(ctx, 'ゆっくり下ろす', cx + 84, by + bh / 2 + 44,\n      { size: 12.5, color: COL.sub, align: 'left', avoid: true });")
rep_in(A,B,"""    var mg = v.m * G, fs = 30 / mg;
    function fAt(qq, ay) {
      arrow(ctx, cx, ay, cx, ay + mg * fs, 'force');
      label(ctx, 'mg', cx, ay + mg * fs + 11, { size: 11.5, color: COL.force });
      var F = v.k * qq.x;
      if (F * fs > 3) {
        arrow(ctx, cx, ay - bh / 2, cx, ay - bh / 2 - F * fs, 'force', 1, COL.hand);
        label(ctx, '弾性力 kx', cx + 12, ay - bh / 2 - F * fs + 6, { size: 11, color: COL.hand, align: 'left' });
      }
      if (qq.fh * fs > 3) {
        arrow(ctx, cx - 12, ay + bh / 2, cx - 12, ay + bh / 2 - qq.fh * fs, 'force', 1, COL.hand);
        label(ctx, '手の力 F', cx - 24, ay + bh / 2 - qq.fh * fs - 6,
          { size: 11, color: COL.hand, align: 'right' });
      }
    }""",
"""    /* ★第33回★ 力の矢印は少し長く（mg＝40 px）。名前は矢印の先の外がわに 1 つずつ置き、たがいに重ならないようにする：
       mg … 矢印の先の下／弾性力 kx … 右上／手の力 F … 左（手の絵の左がわ） */
    var mg = v.m * G, fs = 40 / mg;
    function fAt(qq, ay) {
      arrow(ctx, cx + 6, ay, cx + 6, ay + mg * fs, 'force');
      label(ctx, 'mg', cx + 20, ay + mg * fs - 4, { size: 12.5, color: COL.force, align: 'left' });
      var F = v.k * qq.x;
      if (F * fs > 3) {
        arrow(ctx, cx + 6, ay - bh / 2, cx + 6, ay - bh / 2 - F * fs, 'force', 1, COL.hand);
        label(ctx, '弾性力 kx', cx + 18, ay - bh / 2 - F * fs + 8, { size: 12.5, color: COL.hand, align: 'left' });
      }
      if (qq.fh * fs > 3) {
        arrow(ctx, cx - 10, ay + bh / 2, cx - 10, ay + bh / 2 - qq.fh * fs, 'force', 1, COL.hand);
        label(ctx, '手の力 F', cx - bw / 2 - 8, ay + bh / 2 - qq.fh * fs + 2,
          { size: 12.5, color: COL.hand, align: 'right' });
      }
    }""")
rep_in(A,B,"      var vl = vArrowLen(m.v, 0.12, 40);\n      var va = velArrow(ctx, cx, by, -1, 0, 76, 0, 1, vl);\n      label(ctx, 'v', va.x - 12, va.y, { size: 11.5, color: COL.vel, align: 'right' });",
           "      var vl = vArrowLen(m.v, 0.12, 44);\n      var va = velArrow(ctx, cx, by, -1, 0, 96, 0, 1, vl);\n      label(ctx, 'v', va.x - 12, va.y, { size: 12.5, color: COL.vel, align: 'right' });")
rep_in(A,B,"      else label(ctx, 'a ≒ 0', cx - bw / 2 - 30, by, { size: 11, color: COL.acc, align: 'right' });",
           "      else label(ctx, 'a ≒ 0', cx - bw / 2 - 8, by - bh / 2 - 14, { size: 12, color: COL.acc, align: 'right' });")
rep_in(A,B,"      return { x: cx + 40 + (A ? 0 : mDx), y: yy, ox: cx, oy: yy, bw: bw, bh: bh,\n        fdraw: function () { fAt(d.sample(v, p.t), yy); },\n        base: Y(v.d), hx: cx - 116 - i2 * 44, hside: (i2 >= 1) ? 'left' : 0 };",
           "      /* A は基準面（はじめの位置）にあるので高さの矢印は出ない → B の矢印を、運動中の 1 本と同じ所に置く */\n      return { x: cx + 46 + (A ? 0 : mDx), y: yy, ox: cx, oy: yy, bw: bw, bh: bh,\n        fdraw: function () { fAt(d.sample(v, p.t), yy); },\n        base: Y(v.d), hx: cx - 128, hside: 'left' };")
rep_in(A,B,"    if (!endOn(d, s, t)) heightDim(ctx, cx - 116, by, Y(v.d), 'h = ' + fmt(m.h, 3) + ' m');   /* 下は負 */",
           "    if (!endOn(d, s, t)) heightDim(ctx, cx - 128, by, Y(v.d), 'h = ' + fmt(m.h, 3) + ' m', undefined, 'left');   /* 下は負 */")
# midGhost も draw と同じ縮尺・大きさ
rep_in(A,B,"""    var cx = CVW * 0.42, topY = 46, natY = topY + 86;
    var xl = P.m19.xLow(v);
    var sc = Math.min(300, (CVH - 86 - natY) / Math.max(0.05, xl));
    var by = natY + m.x * sc, bw = 40, bh = 26, fs = 30 / (v.m * G);""",
"""    /* ★draw と同じ縮尺（SC23）・同じ大きさ★（片方だけ直すと、とちゅうの姿だけ別の場所に描かれる） */
    var cx = CVW * 0.37 + 104, topY = 40, natY = topY + 92;
    var sc = SC23(v, CVH, natY);
    var by = natY + m.x * sc, bw = 46, bh = 30, fs = 40 / (v.m * G);""")
rep_in(A,B,"""    var vl = vArrowLen(m.v, 0.12, 40);
    var va = velArrow(ctx, cx, by, -1, 0, 56, 0, 1, vl);
    label(ctx, 'v', va.x - 12, va.y, { size: 11, color: COL.vel, align: 'right' });
    if (m.fh * fs > 3) {
      arrow(ctx, cx - 12, by + bh / 2, cx - 12, by + bh / 2 - m.fh * fs, 'force', 1, COL.hand);
      label(ctx, '手の力 F', cx - 26, by + bh / 2 - m.fh * fs - 8,
        { size: 11, color: COL.hand, align: 'right' });
    }
    bubble(ctx, '力は上向き・動きは下向き → 負の仕事！', cx - 116, by + 104,
      { size: 11.5, bg: '#eef2f7', border: COL.eE, color: '#28323d' });""",
"""    var vl = vArrowLen(m.v, 0.12, 44);
    var va = velArrow(ctx, cx, by, 1, 0, 46, 0, 1, vl);
    label(ctx, 'v', va.x + 10, va.y, { size: 12.5, color: COL.vel, align: 'left' });
    if (m.fh * fs > 3) {
      arrow(ctx, cx - 10, by + bh / 2, cx - 10, by + bh / 2 - m.fh * fs, 'force', 1, COL.hand);
      label(ctx, '手の力 F', cx - bw / 2 - 8, by + bh / 2 - m.fh * fs + 2,
        { size: 12.5, color: COL.hand, align: 'right' });
    }
    bubble(ctx, '力は上向き・動きは下向き → 負の仕事！', cx - 10, by + bh / 2 + 34,
      { size: 12.5, bg: '#eef2f7', border: COL.eE, color: '#28323d' });""")
# SC23 を 2-3 の前に置く
s=s.replace(A, """/* ★第33回★ 2-3 の縮尺（固定）。k の範囲のいちばんやわらかいばね（k＝40）で手をはなしたときの最下点 2mg/k まで、
   図の下から 96 px あけて収まる大きさ。draw と midGhost の両方がこれを使う。 */
function SC23(v, H, natY) { return (H - 96 - natY) / (2 * v.m * G / 40); }
"""+A, 1)
open(P,'w',encoding='utf-8').write(s); print('ok')
