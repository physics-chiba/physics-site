# -*- coding: utf-8 -*-
"""第33回 B：2-3 の場所わけをやり直す（吹きだしは図の下に 1 列、とちゅうの姿は右のあいた所）"""
P='src/60_mode2.js'; s=open(P,encoding='utf-8').read()
def rep_in(a,b,o,n):
    global s
    i=s.index(a); j=s.index(b,i); seg=s[i:j]; c=seg.count(o); assert c==1,(c,o[:80]); s=s[:i]+seg.replace(o,n)+s[j:]
def rep(o,n):
    global s; assert s.count(o)==1,o[:80]; s=s.replace(o,n)
A="DEFS['m2-3'] = {"; B="DEFS['m2-4'] = {"
rep("""/* ★第33回★ 2-3 の縮尺（固定）。k の範囲のいちばんやわらかいばね（k＝40）で手をはなしたときの最下点 2mg/k まで、
   図の下から 96 px あけて収まる大きさ。draw と midGhost の両方がこれを使う。 */
function SC23(v, H, natY) { return (H - 96 - natY) / (2 * v.m * G / 40); }""",
"""/* ★第33回★ 2-3 の縮尺（固定）。k の範囲のいちばんやわらかいばね（k＝40）でも、つりあいの位置 mg/k と
   その下の mg の矢印・文字が、図の下の吹きだしの列（下から 120 px）より上に収まる大きさ。
   draw と midGhost の両方がこれを使う。（1-12 と同じ縮尺にするのはやめた：手はつりあいの位置より下へは行かないので、
   1-12 の最下点 2mg/k までの場所をあけておくと、図が小さくなりすぎた） */
function SC23(v, H, natY) { return (H - 120 - natY - 64) / (v.m * G / 40); }""")
rep_in(A,B,"  ptSide: 'stack',\n", "  ptSide: 'row',            /* ★第33回★ 吹きだしは図の下に 1 列（右の列にすると、とちゅうの姿と重なった） */\n")
rep_in(A,B,"  cw: 640, ch: 470,", "  cw: 640, ch: 480,")
rep_in(A,B,"    var cx = W * 0.37, topY = 40;", "    var cx = W * 0.36, topY = 40;")
rep_in(A,B,"    drawClock(ctx, W, t);\n    drawEnergyBar(ctx, d, s, t, W, H, m);\n    drawPts(ctx, d, s, t, function (p, mm, i2) {",
           "    drawClock(ctx, W, t);\n    drawEnergyBar(ctx, d, s, t, W, H, m);\n    ptRow(H - 104);                   /* 吹きだしは図の下に 1 列 */\n    drawPts(ctx, d, s, t, function (p, mm, i2) {")
# とちゅうの姿は、ばねの右のあいた所（自然長・つりあいの文字の右）
rep_in(A,B,"    var cx = CVW * 0.37 + 104, topY = 40, natY = topY + 92;", "    var cx = CVW * 0.36 + 190, topY = 40, natY = topY + 92;")
rep_in(A,B,"""    bubble(ctx, '力は上向き・動きは下向き → 負の仕事！', cx - 10, by + bh / 2 + 34,
      { size: 12.5, bg: '#eef2f7', border: COL.eE, color: '#28323d' });""",
"""    /* とちゅうの姿の目印：ばねの位置までの点線（どの高さの姿か分かるように） */
    ctx.save(); ctx.strokeStyle = 'rgba(122,135,148,.55)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(CVW * 0.36 + 30, by); ctx.lineTo(cx - bw / 2 - 4, by); ctx.stroke(); ctx.restore();
    label(ctx, 'とちゅう', cx, by - bh / 2 - 12, { size: 12, color: COL.sub });
    bubble(ctx, '手の力は上向き・動きは下向き\\n→ 負の仕事！', cx, by + bh / 2 + 30,
      { size: 12.5, bg: '#eef2f7', border: COL.eE, color: '#28323d' });""")
open(P,'w',encoding='utf-8').write(s); print('ok')
