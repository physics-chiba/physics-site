import asyncio, json, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
JS = r'''(seed)=>{
  var S=S3C, r=seed; function rnd(){ r=(r*1103515245+12345)%2147483648; return r/2147483648; }
  function run(k,d){ if(k==="D"){ S.diag(d[0],d[1]); } else if(k==="W"){ S.weight(d); return; } else { S.kind=k; S.op(k,d); } for(var i=0;i<20 && S.cur;i++) S.tick(0.2); }
  var res=[];
  for(var t=0;t<100;t++){
    S.reset0(); var log=[], near=null, done=false;
    var n=2+Math.floor(rnd()*5);
    for(var i=0;i<n;i++){ var opts=[["V",1],["V",-1],["P",1],["P",-1],["T",1],["T",-1],["A",1],["A",-1],["W",1],["W",-1]];
      var o=opts[Math.floor(rnd()*opts.length)], rep=1+Math.floor(rnd()*3); for(var j=0;j<rep;j++){ run(o[0],o[1]); log.push(o.join("")); } }
    /* 戻そうとする：1 手ずつ、初めに一番近づく操作をくり返す（最大 12 手） */
    for(var g=0; g<12 && !S.done; g++){ var best=null, bd=1e9, st={V:S.V,p:S.p,wk:S.wk,steps:S.steps.slice()};
      [["V",1],["V",-1],["P",1],["P",-1],["T",1],["T",-1],["A",1],["A",-1],["D",[1,1]],["D",[1,-1]],["D",[-1,1]],["D",[-1,-1]]].forEach(function(o){
        S.V=st.V; S.p=st.p; S.wk=st.wk; S.steps=st.steps.slice(); S.done=null; run(o[0],o[1]);
        var d=Math.hypot((S.V-S.V0)/5,(S.p-S.p0)/3); if(S.done) d=-1; if(d<bd){bd=d;best=o;} });
      S.V=st.V; S.p=st.p; S.wk=st.wk; S.steps=st.steps.slice(); S.done=null; run(best[0],best[1]); log.push("→"+best[0]+best[1]);
      var shown=(S.V.toFixed(2)==="2.50" && S.p.toFixed(2)==="1.00");
      if(shown && !S.done){ near={V:S.V,p:S.p,nch:S.changes().length}; break; }
    }
    res.push({done:!!S.done, near:near, nch:S.changes().length, end:[+S.V.toFixed(4),+S.p.toFixed(4)], note:S.note, log:log.join(" ")});
  }
  return res; }'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1440,'height':900})
        await pg.goto(URL); await pg.wait_for_timeout(600)
        await pg.evaluate('gotoSec("s3c")'); await pg.wait_for_timeout(300)
        R=await pg.evaluate(JS, int(sys.argv[1]) if len(sys.argv)>1 else 7)
        dn=sum(r['done'] for r in R); nr=[r for r in R if r['near']]
        close=[r for r in R if not r['done'] and abs(r['end'][0]-2.5)<0.26 and abs(r['end'][1]-1)<0.13]
        print("done",dn,"/100  表示は初めと同じなのに未完了",len(nr),"  初めのすぐ近くで止まった",len(close))
        for r in (close)[:8]: print(r['end'], r['nch'], r['note'], r['log'][-90:])
        await b.close()
asyncio.run(main())
