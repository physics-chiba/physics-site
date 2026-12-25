"""動画の右下に入れる、再生の速さの小さな字（透明な 1 枚の絵）：python label.py <速さ> <出力.png>"""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':1280,'height':720})
    g.set_content('<body style="margin:0;background:transparent"><div style="position:absolute;right:22px;bottom:14px;font:700 23px/1.2 \'Noto Sans CJK JP\',\'Noto Sans JP\',sans-serif;color:#fff;-webkit-text-stroke:3.2px rgba(70,76,84,.62);paint-order:stroke fill;letter-spacing:.02em">%s倍速で再生</div>'%sys.argv[1]);g.screenshot(path=sys.argv[2],omit_background=True);b.close()
