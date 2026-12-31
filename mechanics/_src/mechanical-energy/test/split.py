# -*- coding: utf-8 -*-
"""1 枚の mechanical-energy.html を目印で src/ に分ける（第32回）。build.js でつなぐと元とバイト単位で同じになる。"""
import sys, os
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
os.makedirs(out, exist_ok=True)
def idx(x, start=0):
    i = s.find(x, start); assert i >= 0, x; return i
G1 = '</style>\n<style>\n'
G2 = '</style>\n</head>\n'
G3 = '<script>'
G4 = '</script>\n<script>\n'
G5 = '</script>\n'
a = idx('/* ===== KaTeX 0.16.45 (fonts')
b = idx(G1, a)                                   # KaTeX CSS の終わり
c = b + len(G1); d = idx(G1, c)                  # 10_style.css
e = d + len(G1); f = idx(G2, e)                  # 新レイアウト（12_layout.css）
g = f + len(G2); h = idx('<script>/* ===== KaTeX 0.16.45 =====', g)   # body
i = h + len(G3); j = idx(G4, i)                  # KaTeX JS
k = j + len(G4)
JS = ['30_physics.js', '40_draw.js', '45_defs.js', '47_step.js', '50_mode1.js', '60_mode2.js', '70_mode3.js', '80_ui.js', '90_boot.js']
pos = [idx('/* ===== ' + n + ' =====', k) for n in JS]
assert pos[0] == k and pos == sorted(pos)
z = idx('\n</script>\n<!-- ============ 公開用の共通フッター', pos[-1]) + 1
parts = [('00_head.html', s[:a]), ('05_katex.css', s[a:b]), ('10_style.css', s[c:d]), ('12_layout.css', s[e:f]),
         ('20_body.html', s[g:h]), ('25_katex.js', s[i:j])]
for n, (p0, p1) in zip(JS, zip(pos, pos[1:] + [z])): parts.append((n, s[p0:p1]))
parts.append(('99_footer.html', s[z + len(G5):]))
for n, t in parts: open(os.path.join(out, n), 'w', encoding='utf-8', newline='').write(t)
print('\n'.join('%-16s %8d' % (n, len(t)) for n, t in parts))
