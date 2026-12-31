import json,os,hashlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
S='src/'; man=json.load(open(S+'manifest.json'))
full=''.join(open(S+n,encoding='utf-8').read() for n in man)
def rep1(t,a,b):
    assert t.count(a)==1,(a[:60],t.count(a)); return t.replace(a,b)
# スライダーを全ページ同じ形にする部品（2026-12-30）：19_slider*.css を </head> の直前に、88_slider*.js を共通フッターの直前に入れる
def addSlider(h):
    rd=lambda n:open(S+n,encoding='utf-8').read(); a=h.index('</head>'); b=h.rindex('<!-- ============ 公開用の共通フッター（全ページ同じ・ここから）'); assert a<b
    return h[:a]+'<style>\n'+rd('19_slider.css')+rd('19_slider_page.css')+'</style>\n'+h[a:b]+'<script>\n'+rd('88_slider.js')+rd('88_slider_cfg.js')+'</script>\n'+h[b:]
full=addSlider(full)
m4=full
R=[('<title>剛体と力のモーメント</title>','<title>箱の回転　～傾くのが先かすべるのが先か～</title>'),
('content="高校物理・力学のシミュレーション。力のモーメント、剛体のつりあい、重心、箱が傾くかすべるか、安定なつりあいと不安定なつりあいを、自分で動かして確かめられる。"','content="高校物理・力学のシミュレーション。板の上や床の上の箱は、傾くのが先かすべるのが先か。箱の形・静止摩擦係数・力の作用点を変えて、自分で動かして確かめられる。"'),
('<span class="crumb now" aria-current="page">剛体と力のモーメント</span>','<span class="crumb now" aria-current="page">箱の回転　～傾くのが先かすべるのが先か～</span>'),
('<span class="en">Rigid Bodies &amp; Moment of Force</span>','<span class="en">Tip or Slip</span>'),
('<span class="t1"><span class="nb">剛体と</span><span class="nb">力のモーメント</span></span><span class="t2"><span class="nb">〜力は"どこに"はたらくかで、</span><span class="nb">動き方が変わる〜</span></span>','<span class="t1"><span class="nb">箱の回転</span></span><span class="t2">〜傾くのが先かすべるのが先か〜</span>'),
('<p class="ft-mark">Rigid Bodies &amp; Moment of Force<span>剛体と力のモーメント 〜力は"どこに"はたらくかで、動き方が変わる〜</span>','<p class="ft-mark">Tip or Slip<span>箱の回転　～傾くのが先かすべるのが先か～</span>'),
('<script>\n/* ===== 14_canvas_theme.js','<script>\nwindow.ONLY_MODE = 4;   /* モード 4 だけの版 */\n/* ===== 14_canvas_theme.js')]
for a,b in R: m4=rep1(m4,a,b)
open('../../rigid-body-dynamics.html','w',encoding='utf-8',newline='').write(full)
open('../../rotation-box_tip-or-slip.html','w',encoding='utf-8',newline='').write(m4)
for f in ['rigid-body-dynamics.html','rotation-box_tip-or-slip.html']:
    print(f,hashlib.md5(open('../../'+f,'rb').read()).hexdigest())
