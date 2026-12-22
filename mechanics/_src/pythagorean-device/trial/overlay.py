import cairocffi as cairo, json, sys, os, math
from PIL import Image
FR, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
meta = json.load(open(f'{FR}/meta.json')) if os.path.exists(f'{FR}/meta.json') else None
FONT = 'Noto Sans CJK JP'
def rrect(c, x, y, w, h, r):
    c.new_sub_path(); c.arc(x+w-r, y+r, r, -math.pi/2, 0); c.arc(x+w-r, y+h-r, r, 0, math.pi/2)
    c.arc(x+r, y+h-r, r, math.pi/2, math.pi); c.arc(x+r, y+r, r, math.pi, 1.5*math.pi); c.close_path()
def text_box(c, x, y, txt, size, fg, bg, anchor='lt', bold=True, pad=7):
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size); e = c.text_extents(txt); w = e[4] + 2*pad; h = size*1.45
    if anchor == 'cb': x -= w/2; y -= h
    if anchor == 'rt': x -= w
    c.set_source_rgba(*bg); rrect(c, x, y, w, h, 6); c.fill()
    c.set_source_rgb(*fg); c.move_to(x+pad, y+h/2+size*0.36); c.show_text(txt)
    return w, h
def hexc(h): return tuple(int(h[i:i+2],16)/255 for i in (1,3,5))
BALL, BOX = hexc('#d4501e'), hexc('#2f63b8')
frames = meta['frames']
for k, f in enumerate(frames):
    im = Image.open(f'{FR}/f{k:04d}.png').convert('RGBA')
    W, H = im.size
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(surf)
    t = f['t']
    w, h = text_box(c, 16, 14, f't = {t:4.2f} s', 22, (1,1,1), (0.06,0.07,0.09,0.78))
    if f['slow']: text_box(c, 16+w+8, 14, '1/3 スロー', 18, (0.06,0.07,0.09), (1,0.85,0.35,0.95), pad=8)
    y = 14
    for nm, tt, col in (('箱 下端', meta['tBox'], BOX), ('球 下端', meta['tBall'], BALL)):
        s = f'{nm}  {tt:4.2f} s' if t >= tt - 1e-9 else f'{nm}  ―'
        text_box(c, W-16, y, s, 17, col, (1,1,1,0.9), anchor='rt'); y += 32
    bx, by, bz = f['ball']
    if f['shot']=='close': by += 34
    rb=None
    if 0 < bx < W and bz > 0:
        w_, h_ = text_box(c, bx, by-6, '転がる球', 17, BALL, (1,1,1,0.88), anchor='cb')
        rb=(bx-w_/2, by-6-h_, bx+w_/2, by-6)
    qx, qy, qz = f['box']
    if f['shot']=='close': qy += 34
    lab='すべる箱（摩擦なし）'; lw=190
    if lw/2 < qx < W-lw/2-8 and qz > 0:
        y0=qy-6
        if rb and not (qx+lw/2 < rb[0] or qx-lw/2 > rb[2]) and y0 > rb[1]-4:
            y0 = rb[1]-4
        text_box(c, qx, y0, lab, 17, BOX, (1,1,1,0.88), anchor='cb')
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL); c.set_font_size(13)
    c.set_source_rgba(0.25,0.29,0.34,0.85); c.move_to(16, H-14); c.show_text('Blender で描画（動きは式で計算 ／ θ = 15°）')
    ov = Image.frombuffer('RGBA', (W, H), bytes(surf.get_data()), 'raw', 'BGRA', 0, 1)
    Image.alpha_composite(im, ov).convert('RGB').save(f'{OUT}/o{k:04d}.png', compress_level=1)
print('done', len(frames))
