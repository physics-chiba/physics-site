# 第29回：横スクロールしないと見えない部分（式・カード・表）がないかを数える
import sys
from tepath import URL, OUT   # ページの場所と出力先（tepath.py）。2026-12-16 に thermo-dynamics の test から写した
from playwright.sync_api import sync_playwright
W=[int(x) for x in sys.argv[1:]] or [360,390,768,1024,1440]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in W:
        pg=b.new_page(viewport={'width':w,'height':900}); pg.goto(URL); pg.wait_for_timeout(1500)
        r=pg.evaluate("""async ()=>{ var out=[]; var mods=[...document.querySelectorAll('section.mode')];
          for(const m of mods){ document.querySelectorAll('section.mode').forEach(x=>x.style.display='none'); m.style.display='block'; await new Promise(r=>setTimeout(r,250));
            m.querySelectorAll('*').forEach(e=>{ if(e.offsetParent===null) return; var cs=getComputedStyle(e); if(!/auto|scroll/.test(cs.overflowX)) return; if(e.scrollWidth>e.clientWidth+1){ var s=e.closest('article.sec'); out.push((s?s.id:'?')+' '+e.className+' '+e.scrollWidth+'>'+e.clientWidth); } }); }
          return out; }""")
        print(w, len(r), r[:12])
    b.close()
