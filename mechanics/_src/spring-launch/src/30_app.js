(() => {
  const S = {
    m: 1, k: 50, l: 0.20,
    mode: 'launch',          // launch: 自然長で離れる / stick: 離れずに単振動を続ける
    phase: 'ready',          // ready | shm | free | end
    t: 0,                    // シミュレーション内の経過時間 [s]
    running: false, slow: false, showF: true,
    speed: 0.2,
    sepT: 0, sepRealT: 0,    // 離れた時刻(シミュ時間)と実時刻
  };
  const $ = id => document.getElementById(id);
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const om = () => Math.sqrt(S.k/S.m);          // ω
  const tSep = () => (Math.PI/2)/om();          // T/4
  const vSep = () => S.l*om();                  // v0 = lω

  // ---------- キャンバス ----------
  let A, GV;
  const ballPos = {x:0, y:0, r:15, xn:0};
  function setupCv(id){
    const cv = $(id);
    const dpr = window.devicePixelRatio || 1;
    const r = cv.getBoundingClientRect();
    cv.width = Math.round(r.width*dpr); cv.height = Math.round(r.height*dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return { ctx, W: r.width, H: r.height };
  }
  let GX = null, GA = null;
  function initCanvas(){
    A = setupCv('anim'); GV = setupCv('gV');
    GX = $('gxWrap').style.display !== 'none' ? setupCv('gX') : null;
    GA = $('gaWrap').style.display !== 'none' ? setupCv('gA') : null;
  }

  // ---------- 状態量 ----------
  // 圧縮量 c(t) と速さ v(t)(左向き正)
  function stateNow(){
    if (S.phase==='ready') return { c: S.l, v: 0, dist: 0 };
    if (S.mode==='stick'){
      // 離れない場合: ばねに付いたまま単振動(c<0 は伸び, v>0 は x軸負の向き)
      return { c: S.l*Math.cos(om()*S.t), v: S.l*om()*Math.sin(om()*S.t), dist: 0 };
    }
    const ts = tSep();
    if (S.t < ts) return { c: S.l*Math.cos(om()*S.t), v: S.l*om()*Math.sin(om()*S.t), dist: 0 };
    return { c: 0, v: vSep(), dist: vSep()*(S.t - ts) };   // dist: 自然長位置から左へ進んだ距離
  }

  // ---------- 描画 ----------
  const SCALE = 400;   // px / m(基準幅595pxのとき)
  // 画面幅に応じた縮尺(スマホでは装置ごと縮小して収める)
  function geo(){
    const W = A ? A.W : 595;
    const s = Math.min(1, W/595);
    return { s, wallX: W - 60*s, L0: 210*s, xn: W - 60*s - 210*s, SC: SCALE*s };
  }
  function draw(){
    const {ctx, W, H} = A;
    ctx.clearRect(0,0,W,H);
    const G = H - 70;                 // 床の高さ
    const {s, wallX, L0, xn, SC} = geo();
    const rB = 15;                    // 小球の半径

    const st = stateNow();
    const inContact = S.mode==='stick' || S.phase==='ready' || S.t < tSep();
    const ballX = inContact ? xn + st.c*SC - rB : xn - st.dist*SC - rB;
    const ballY = G - rB;

    // 床
    ctx.strokeStyle = css('--text-2'); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, G); ctx.lineTo(W-20, G); ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = css('--text-3');
    for (let x=24; x<W-20; x+=14){
      ctx.beginPath(); ctx.moveTo(x, G); ctx.lineTo(x-8, G+9); ctx.stroke();
    }
    // 壁
    ctx.lineWidth = 2; ctx.strokeStyle = css('--text-2');
    ctx.beginPath(); ctx.moveTo(wallX, G); ctx.lineTo(wallX, G-120); ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = css('--text-3');
    for (let y=G-6; y>G-120; y-=13){
      ctx.beginPath(); ctx.moveTo(wallX, y); ctx.lineTo(wallX+9, y-8); ctx.stroke();
    }
    // 自然長の位置(破線)
    ctx.setLineDash([5,5]); ctx.strokeStyle = css('--text-3'); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(xn, G+4); ctx.lineTo(xn, G-125); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = css('--text-3'); ctx.font = '11.5px sans-serif'; ctx.textAlign='center';
    ctx.fillText('自然長の位置', xn, G-132);
    ctx.textAlign='left';

    // x軸(進行方向=左を正)と原点 O(自然長の位置)
    const axY = G + 26;
    arrow(ctx, xn, axY, 44, axY, css('--text-2'), null);
    ctx.fillStyle = css('--text-2'); ctx.font = 'italic bold 14px serif';
    ctx.fillText('x', 36, axY - 9);
    ctx.strokeStyle = css('--text-2'); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(xn, axY-5); ctx.lineTo(xn, axY+5); ctx.stroke();
    ctx.font = '12.5px sans-serif'; ctx.textAlign='center';
    ctx.fillText('O(原点)', xn, axY + 18);
    ctx.textAlign='left';

    // ばね(壁から:接触中は球の右端まで、離れた後は自然長まで)
    const springEnd = inContact ? ballX + rB : xn;
    drawSpring(ctx, springEnd, ballY, wallX, 12);

    // 小球(白地+縁取り:黒い重力ベクトルと重なっても見やすい)
    ctx.beginPath(); ctx.arc(ballX, ballY, rB, 0, 2*Math.PI);
    ctx.fillStyle = css('--card'); ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = css('--text-1'); ctx.stroke();

    // ---- 力の矢印 ----
    const mg = S.m*9.8;
    const Fspr = S.k*st.c;                         // 弾性力の大きさ
    const F0 = S.k*S.l;                            // 最初の弾性力 kl
    const fpx = Math.min(46*s/mg, 84*s/Math.max(F0,1e-9));   // 共通スケール [px/N]
    // 重力(下)
    if (S.showF){
    arrow(ctx, ballX+4, ballY, ballX+4, ballY + mg*fpx, css('--mg-col'), 'mg');   // 少し右にずらして N と重ならないように
    // 垂直抗力(上)
    arrow(ctx, ballX-4, ballY + rB, ballX-4, ballY + rB - mg*fpx, css('--series-N'), 'N');   // 始点=床との接点(少し左にずらす)
    // 弾性力 — 接触中のみ(縮み c>0 なら左向き、伸び c<0 なら右向き)
    if (inContact && Math.abs(Fspr) > 1e-6){
      const bx0 = ballX + rB;                      // ばねと小球の接点
      const ex = bx0 - Fspr*fpx;
      arrow(ctx, bx0, ballY, ex, ballY, css('--spring'), null);
      ctx.fillStyle = css('--spring'); ctx.font='bold 12.5px sans-serif';
      ctx.textAlign = Fspr>0 ? 'right' : 'left';
      // 右向き(伸び)のときはばねと重ならないよう下にずらす
      ctx.fillText('弾性力', ex + (Fspr>0 ? -5 : 5), ballY + (Fspr>0 ? 4 : 20));
      ctx.textAlign='left';
    }
    }
    // 速度(始点は球の外・進行方向の前方)
    const vpx = 70*s/Math.max(vSep(),1e-9);
    if (Math.abs(st.v) > 1e-4){
      const dir = st.v > 0 ? -1 : 1;                 // v>0 は x軸負(左)向き
      const sx = ballX + dir*(rB + 8);
      arrow(ctx, sx, ballY - 26, sx + dir*Math.abs(st.v)*vpx, ballY - 26, css('--series-v'), 'v');
    }

    // ---- 吹き出し ----
    const nowT = performance.now();
    if (S.phase==='ready'){
      bubble(ctx, ballX, ballY - rB, '静止(v=0)', css('--series-v'));
    } else if (S.sepRealT && nowT - S.sepRealT < 1500){
      bubble(ctx, ballX, ballY - rB, 'ばねから離れた!', css('--bad'));
    } else if ((S.phase==='free') && S.running){
      bubble(ctx, ballX, ballY - rB, '等速直線運動', css('--series-v'));
    } else if (S.phase==='shm' && S.running){
      bubble(ctx, ballX, ballY - rB, '単振動', css('--spring'));
    }

    // ドラッグ用に球の位置を記録
    ballPos.x = ballX; ballPos.y = ballY; ballPos.r = rB; ballPos.xn = xn; ballPos.sc = SC;
  }

  function drawSpring(ctx, x1, y, x2, coils){
    ctx.strokeStyle = css('--text-2'); ctx.lineWidth = 1.8;
    const lead = 10, n = coils, amp = 9;
    const a = x1 + 0, b = x2 - 0;
    const seg = (b - a - 2*lead)/n;
    ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(a+lead, y);
    for (let i=0;i<n;i++){
      const x0 = a + lead + seg*i;
      ctx.lineTo(x0 + seg*0.25, y - amp);
      ctx.lineTo(x0 + seg*0.75, y + amp);
      ctx.lineTo(x0 + seg, y);
    }
    ctx.lineTo(b, y); ctx.stroke();
  }

  function arrow(ctx,x1,y1,x2,y2,color,label){
    const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy);
    if (L<3) return;
    ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    const ux=dx/L, uy=dy/L, hs=8;
    ctx.beginPath();
    ctx.moveTo(x2,y2);
    ctx.lineTo(x2-hs*ux-hs*0.5*uy, y2-hs*uy+hs*0.5*ux);
    ctx.lineTo(x2-hs*ux+hs*0.5*uy, y2-hs*uy-hs*0.5*ux);
    ctx.closePath(); ctx.fill();
    if (label){
      ctx.font='bold 12.5px sans-serif';
      ctx.fillText(label, x2+ux*13-10, y2+uy*13+4);
    }
  }

  function bubble(ctx, tx, ty, text, color){
    ctx.font = 'bold 13px sans-serif';
    const tw = Math.max(ctx.measureText(text).width, ctx.measureText('等速直線運動').width);
    const bw = tw+20, bh = 27;
    // N の矢印(球の真上)を隠さないよう、球の右上に出す
    let bx = tx + 95, by = ty - 64;
    bx = Math.max(bw/2+6, Math.min(A.W-bw/2-6, bx));
    ctx.fillStyle = css('--card'); ctx.strokeStyle = color; ctx.lineWidth = 1.6;
    roundRect(ctx, bx-bw/2, by-bh/2, bw, bh, 8);
    ctx.fill(); ctx.stroke();
    // しっぽ(球の右上へ)
    const ax = tx + 12, ay = ty - 2;
    ctx.beginPath();
    ctx.moveTo(bx-16, by+bh/2-1); ctx.lineTo(ax, ay); ctx.lineTo(bx-4, by+bh/2-1);
    ctx.closePath(); ctx.fillStyle = css('--card'); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx-16, by+bh/2); ctx.lineTo(ax, ay); ctx.lineTo(bx-4, by+bh/2);
    ctx.strokeStyle = color; ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign='center';
    ctx.fillText(text, bx, by+4.5);
    ctx.textAlign='left';
  }

  // ---------- v–t グラフ ----------
  function niceTicks(min,max,n){
    const span=max-min, step0=span/n, mag=Math.pow(10,Math.floor(Math.log10(step0)));
    const step=[1,2,2.5,5,10].map(s=>s*mag).find(s=>span/s<=n+1)||mag*10;
    const t=[]; for(let v=Math.ceil(min/step)*step; v<=max+1e-9; v+=step) t.push(v);
    return t;
  }
  // 理論値: x(変位・進行方向正), v, a
  function valOf(kind, t){
    const ts=tSep(), w=om();
    if (S.mode==='stick' || t < ts){
      if (kind==='x') return -S.l*Math.cos(w*t);
      if (kind==='v') return S.l*w*Math.sin(w*t);
      return S.l*w*w*Math.cos(w*t);
    }
    if (kind==='x') return vSep()*(t - ts);
    if (kind==='v') return vSep();
    return 0;
  }
  function curVal(kind){
    const st=stateNow(), w=om();
    if (kind==='v') return st.v;
    const contact = S.mode==='stick' || S.phase==='ready' || S.t < tSep();
    if (kind==='x') return contact ? -st.c : st.dist;
    return contact ? w*w*st.c : 0;     // a = ω²×(縮み)
  }
  const fmtTick = v => Math.abs(v)>=10 ? v.toFixed(0) : (Math.abs(v)>=1 ? v.toFixed(1) : v.toFixed(2));

  function drawGraph(G, kind){
    if (!G || G.W < 10) return;
    const {ctx,W,H}=G;
    ctx.clearRect(0,0,W,H);
    const mL=50, mR=16, mT=12, mB=28, pw=W-mL-mR, ph=H-mT-mB;
    const ts=tSep(), v0=vSep(), w=om(), stick = S.mode==='stick';
    const T = 2*Math.PI/w;
    const amp = kind==='x' ? S.l : (kind==='v' ? v0 : S.l*w*w);
    let tMax, ymin, ymax;
    if (stick){
      tMax = 2*T; ymax = amp*1.15; ymin = -ymax;
    } else {
      const gm = geo();
      const travel = Math.max(0.2, (gm.xn - 55*gm.s)/gm.SC);
      tMax = ts + travel/v0;
      if (kind==='x'){ ymin = -S.l*1.2; ymax = Math.max(v0*(tMax-ts), S.l)*1.1; }
      else { ymin = 0; ymax = amp*1.15; }
    }
    const xOf = t => mL + t/tMax*pw;
    const yOf = v => mT + (ymax-v)/(ymax-ymin)*ph;
    // グリッド
    ctx.font='11px sans-serif'; ctx.fillStyle=css('--text-3');
    ctx.strokeStyle=css('--border'); ctx.lineWidth=1; ctx.textAlign='center';
    niceTicks(0, tMax, 6).forEach(t=>{
      const x=xOf(t);
      ctx.beginPath(); ctx.moveTo(x,mT); ctx.lineTo(x,mT+ph); ctx.stroke();
      ctx.fillText(t.toFixed(2), x, H-10);
    });
    ctx.textAlign='right';
    niceTicks(ymin, ymax, 4).forEach(v=>{
      const y=yOf(v);
      if (y<mT-1||y>mT+ph+1) return;
      ctx.beginPath(); ctx.moveTo(mL,y); ctx.lineTo(mL+pw,y); ctx.stroke();
      ctx.fillText(fmtTick(v), mL-6, y+4);
    });
    // ゼロ線
    if (ymin < 0){
      ctx.strokeStyle=css('--text-3'); ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(mL,yOf(0)); ctx.lineTo(mL+pw,yOf(0)); ctx.stroke();
    }
    // 軸ラベル
    const ylabel = kind==='x' ? 'x [m]' : (kind==='v' ? 'v [m/s]' : 'a [m/s²]');
    ctx.save(); ctx.translate(13, mT+ph/2); ctx.rotate(-Math.PI/2);
    ctx.textAlign='center'; ctx.fillStyle=css('--text-2');
    ctx.fillText(ylabel, 0, 0); ctx.restore();
    ctx.textAlign='center'; ctx.fillStyle=css('--text-2');
    ctx.fillText('t [s]', mL+pw+2, H-10);
    // T/4 または周期の目印
    if (!stick){
      const xs=xOf(ts);
      ctx.setLineDash([5,4]); ctx.strokeStyle=css('--bad'); ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(xs,mT); ctx.lineTo(xs,mT+ph); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle=css('--bad'); ctx.font='bold 11px sans-serif'; ctx.textAlign='left';
      ctx.fillText('T/4 ばねから離れる', xs+5, mT+12);
    } else {
      ctx.setLineDash([5,4]); ctx.strokeStyle=css('--text-3'); ctx.lineWidth=1;
      [T, 2*T].forEach(tt=>{
        const x=xOf(tt)-0.5;
        ctx.beginPath(); ctx.moveTo(x,mT); ctx.lineTo(x,mT+ph); ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.fillStyle=css('--text-2'); ctx.font='bold 11px sans-serif'; ctx.textAlign='center';
      ctx.fillText('T', xOf(T), mT+12);
      ctx.fillText('2T', xOf(2*T)-8, mT+12);
    }
    // 曲線
    const col = kind==='x' ? css('--series-N') : (kind==='v' ? css('--series-v') : css('--spring'));
    ctx.strokeStyle=col; ctx.lineWidth=2.4; ctx.beginPath();
    const n=200;
    for (let i=0;i<=n;i++){
      const t=tMax*i/n;
      const y=yOf(valOf(kind, t));
      i?ctx.lineTo(xOf(t),y):ctx.moveTo(xOf(t),y);
    }
    ctx.stroke();
    // 現在位置マーカー
    if (S.phase!=='ready'){
      const t = stick ? (S.t % tMax) : Math.min(S.t, tMax);
      const v = curVal(kind);
      ctx.beginPath(); ctx.arc(xOf(t), yOf(v), 5.5, 0, 2*Math.PI);
      ctx.fillStyle=col; ctx.fill();
      ctx.lineWidth=2; ctx.strokeStyle=css('--card'); ctx.stroke();
    }
    ctx.textAlign='left';
  }

  function roundRect(ctx,x,y,w,h,r){
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }

  // ---------- UI ----------
  function tex(el){
    if (window.renderMathInElement){
      try{ renderMathInElement(el, {delimiters:[{left:'\\(', right:'\\)', display:false}], throwOnError:false}); return; }catch(e){}
    }
    el.innerHTML = el.innerHTML.replace(/\\\((.*?)\\\)/g, '$1');
  }
  function setMsg(t, color){ const m=$('msg'); m.innerHTML=t; m.style.color=color||'var(--text-1)'; tex(m); }
  function updatePlayBtn(){
    const b=$('playBtn');
    b.textContent = S.running ? '❚❚ 一時停止' : ((S.phase==='shm'||S.phase==='free') ? '▶ 再開' : '▶ スタート');
    $('slowBtn').classList.toggle('on', S.slow);
  }
  function updateTheory(){
    $('tTheory').textContent = tSep().toFixed(3);
    $('vTheory').textContent = vSep().toFixed(3);
  }

  function tScrubMax(){
    if (S.mode==='stick') return 4*Math.PI*Math.sqrt(S.m/S.k);   // 2周期ぶん
    const gm = geo();
    const distMax = Math.max(0.1, (gm.xn - 15 - 30*gm.s - 8)/gm.SC);
    return tSep() + distMax/vSep();
  }
  function reset(){
    S.phase='ready'; S.t=0; S.running=false; S.sepT=0; S.sepRealT=0;   // スロー設定は保持
    if ($('tScrub')){ $('tScrub').max=tScrubMax().toFixed(3); $('tScrub').value=0; $('scrubTval').textContent='0.00'; }
    setMsg(''); updatePlayBtn(); updateTheory();
  }

  $('playBtn').addEventListener('click', ()=>{
    if (S.running){
      S.running=false;                     // 一時停止(スロー設定は保持)
      updatePlayBtn(); return;
    }
    if (S.phase==='end' || S.phase==='ready'){ if(S.phase==='end') reset(); S.phase='shm'; S.t=0; }
    S.running=true; updatePlayBtn();
  });
  $('resetBtn').addEventListener('click', reset);
  $('slowBtn').addEventListener('click', ()=>{
    S.slow = !S.slow;
    $('slowBtn').classList.toggle('on', S.slow);
  });
  $('forceBtn').addEventListener('click', ()=>{
    S.showF = !S.showF;
    $('forceBtn').textContent = S.showF ? '力の矢印を隠す' : '力の矢印を表示';
  });
  $('tScrub').addEventListener('input', e=>{
    const tv = parseFloat(e.target.value);
    S.running=false; S.sepRealT=0;
    if (tv<=0){ S.phase='ready'; S.t=0; }
    else if (S.mode==='stick'){ S.phase='shm'; S.t=tv; }
    else { const ts=tSep(); S.t=tv; S.sepT=ts; S.phase = tv<ts ? 'shm' : 'free'; }
    $('scrubTval').textContent=S.t.toFixed(2);
    updatePlayBtn();
  });

  // ---- x-t / v-t / a-t の3つ表示切り替え ----
  $('triBtn').addEventListener('click', ()=>{
    const on = $('gxWrap').style.display === 'none';
    $('gxWrap').style.display = on ? 'block' : 'none';
    $('gaWrap').style.display = on ? 'block' : 'none';
    $('triBtn').textContent = on ? 'v-t だけ表示に戻す' : 'x-t / v-t / a-t の3つを表示';
    $('triBtn').classList.toggle('on', on);
    initCanvas();
  });

  // ---- 「もしも小球がばねから離れなかったら」モード ----
  function setStickMode(stick){
    S.mode = stick ? 'stick' : 'launch';
    $('normalBtn').classList.toggle('on', !stick);
    $('stickBtn').classList.toggle('on', stick);
    reset();
    if (stick){
      S.phase='shm'; S.t=0; S.running=true; updatePlayBtn();
      setMsg('もし離れなければ:小球はばねに付いたまま、<b>自然長の位置を中心</b>に振幅 l・周期 \\(T = 2\\pi\\sqrt{m/k}\\) の単振動を続ける(縮みの表示が負のときは「伸び」)', 'var(--spring)');
    }
  }
  $('normalBtn').addEventListener('click', ()=>setStickMode(false));
  $('stickBtn').addEventListener('click', ()=>setStickMode(true));

  // ---- 小球のドラッグで縮み l を変更 ----
  (function(){
    const cv = $('anim');
    let dragging = false;
    const hit = (x,y) => Math.hypot(x-ballPos.x, y-ballPos.y) < ballPos.r + 14;
    cv.addEventListener('pointerdown', e=>{
      const r = cv.getBoundingClientRect();
      const x = e.clientX-r.left, y = e.clientY-r.top;
      if (hit(x,y)){
        dragging = true; cv.setPointerCapture(e.pointerId);
        S.running=false; S.slow=false; S.phase='ready'; S.t=0; S.sepRealT=0;
        updatePlayBtn(); setMsg('小球をドラッグして縮み l を調整中…', 'var(--text-2)');
      }
    });
    cv.addEventListener('pointermove', e=>{
      const r = cv.getBoundingClientRect();
      const x = e.clientX-r.left, y = e.clientY-r.top;
      if (dragging){
        let l = (x + ballPos.r - ballPos.xn)/(ballPos.sc || SCALE);   // 球の右端がばねの左端
        l = Math.max(0.05, Math.min(0.35, l));
        S.l = l;
        $('Lin').value = l.toFixed(2);
        updateTheory();
      } else {
        cv.style.cursor = (S.phase==='ready' && hit(x,y)) ? 'grab' : 'default';
      }
    });
    const end = e=>{
      if (dragging){ dragging=false; setMsg(`縮み l = ${S.l.toFixed(2)} m にセットした(スタートで発射)`, 'var(--text-2)'); }
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
  })();

  [['Min','m'],['Kin','k'],['Lin','l']].forEach(([id,key])=>{
    $(id).addEventListener('input', e=>{
      let v=parseFloat(e.target.value);
      if (key==='l' && v>0.35){ v=0.35; e.target.value='0.35'; }
      if (v>0){ S[key]=v; reset(); }
    });
  });
  $('spd').addEventListener('input', e=>{
    S.speed=parseFloat(e.target.value);
    $('spdval').textContent=S.speed.toFixed(2).replace(/0$/,'')+'×';
  });

  // ---------- メインループ ----------
  let last=null;
  function frame(ts){
    if (last==null) last=ts;
    const dt=Math.min((ts-last)/1000, 0.05); last=ts;
    if (S.running && (S.phase==='shm' || S.phase==='free')){
      $('tScrub').value=Math.min(S.t, parseFloat($('tScrub').max));
      $('scrubTval').textContent=S.t.toFixed(2);
      const prevT = S.t;
      S.t += dt*S.speed*(S.slow?0.25:1);
      if (S.mode==='launch' && prevT < tSep() && S.t >= tSep()){
        S.phase='free'; S.sepT=tSep(); S.sepRealT=performance.now();
        setMsg(`t = \\(\\dfrac{\\pi}{2}\\sqrt{\\dfrac{m}{k}}\\) = ${tSep().toFixed(3)} s で自然長の位置に到達 → 速さ \\(v_0 = l\\sqrt{\\dfrac{k}{m}}\\) = ${vSep().toFixed(3)} m/s でばねから離れた!`, 'var(--bad)');
      }
      // 画面左端に到達したら停止
      const st = stateNow();
      const gm = geo();
      if (S.mode==='launch' && S.phase==='free' && gm.xn - st.dist*gm.SC - 15 < 30*gm.s + 8){
        S.phase='end'; S.running=false; updatePlayBtn();
        setMsg(`端まで到達(ばねから離れたあとは、速さ ${vSep().toFixed(3)} m/s の等速直線運動)`, 'var(--text-2)');
      }
    }
    draw();
    drawGraph(GV,'v');
    if (GX) drawGraph(GX,'x');
    if (GA) drawGraph(GA,'a');
    const st = stateNow();
    $('rT').textContent = S.t.toFixed(3);
    $('rV').textContent = Math.abs(st.v).toFixed(3);
    $('rX').textContent = st.c.toFixed(3);
    $('rF').textContent = Math.abs(S.k*st.c).toFixed(2);
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', initCanvas);
  initCanvas();
  document.querySelectorAll('.formulas, .gtitle').forEach(tex);
  // 高さ確保用の下書き(離脱時の最長メッセージと同一内容・不可視で常時レンダリング)
  {
    const ph = $('msgPhantom');
    ph.innerHTML = 't = \\(\\dfrac{\\pi}{2}\\sqrt{\\dfrac{m}{k}}\\) = 0.000 s で自然長の位置に到達 → 速さ \\(v_0 = l\\sqrt{\\dfrac{k}{m}}\\) = 0.000 m/s でばねから離れた!';
    tex(ph);
  }
  reset();
  requestAnimationFrame(frame);
})();
