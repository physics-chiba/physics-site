(() => {
  // ================= 定数(装置の形) =================
  const G = 9.8;
  const TH = Math.PI/6;          // θ = 30°
  const R = 0.25;                // 円弧半径 r
  const Hh = 0.2;                // PW の QR からの高さ h
  const Dd = 0.06;               // 台Bの底の厚み
  const LQ = 0.45;               // Q→R の長さ
  const LPW = 0.55;              // 自然長の位置 → P の長さ
  const LN = 0.50;               // ばねの自然長(描画)
  const PX = LQ + Hh/Math.tan(TH);   // P の x(B座標系, R が原点)
  const XN = PX + LPW;               // ばね自然長の位置(接点)
  const XW = XN + LN;                // 壁Wの左面
  const L2 = Hh/Math.sin(TH);
  const b1 = LPW, b2 = LPW + L2, b3 = LPW + L2 + LQ;
  const SEND = b3 + Math.PI*R;       // U までの弧長

  // ================= 状態 =================
  const S = {
    m:1, M:1, k:100, l:0.20,
    mode:'fixed',            // fixed / free
    stick:false,             // true: ばねから離れない(単振動を続ける)
    view:'ground',           // ground: 静止系 / cart: 台B上の観測者
    paused:false,
    showF:true,
    showObs:true,
    phase:'ready',           // ready / spring / track / projectile / landed
    t:0, speed:0.25,
    // spring 解析解: c(τ)=c0 cosωτ + (vin/ω) sinωτ
    sp:{c0:0.20, vin:0, t0:0, XB0:0},
    // track: s(弧長), w(ṡ 符号つき), e0(単位質量エネルギー), XBr(離脱時のB位置)
    tr:{s:0, w:0, e0:0, XBr:0},
    pj:{x:0, y:0, vx:0, vy:0, vB:0, reachedU:false},
    bubbles:[],
    XB:0, vB:0, c:0,
    ev:{rel:false, v0:0, w0:0, qr:false, vqr:0, tStop:null, outcome:null, outText:''},
    trail:[],
    data:{t:[], vc:[], vb:[], vg:[]},
  };
  const $ = id => document.getElementById(id);
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  function addBub(text, delay, dur, tone, seg){
    if (S.scrubbing) return;
    const t0 = performance.now() + delay;
    S.bubbles.push({text, t0, t1: t0+dur, tone, seg});
  }
  const alpha = () => S.mode==='free' ? S.m/(S.M+S.m) : 0;
  const mu    = () => S.mode==='free' ? S.m*S.M/(S.M+S.m) : S.m;
  const omt   = () => Math.sqrt(S.k/mu());
  const beta  = () => S.mode==='free' ? S.m/S.M : 0;

  // 台Bの重心(B座標系):輪郭多角形の重心を一度だけ計算
  const BCM = (() => {
    const pts=[[-R-0.16,-Dd],[-R-0.16,2*R],[0,2*R]];
    for(let i=0;i<=40;i++){ const phi=Math.PI*(1-i/40);
      pts.push([-R*Math.sin(phi), R*(1-Math.cos(phi))]); }
    pts.push([LQ,0],[PX,Hh],[XW,Hh],[XW,Hh+0.26],[XW+0.10,Hh+0.26],[XW+0.10,-Dd]);
    let A2=0,cx=0,cy=0;
    for(let i=0;i<pts.length;i++){
      const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length];
      const cr=x1*y2-x2*y1; A2+=cr; cx+=(x1+x2)*cr; cy+=(y1+y2)*cr;
    }
    return {x:cx/(3*A2), y:cy/(3*A2)};
  })();

  // ================= 経路(B座標系, Rが原点, y上向き) =================
  function trk(s){
    if (s < b1){                       // PW(s<0 はばね側)
      return {x:XN-s, y:Hh, tx:-1, ty:0, nx:0, ny:1, kap:0, seg:'PW', phi:null};
    } else if (s < b2){                // 斜面PQ
      const u=s-b1;
      return {x:PX-u*Math.cos(TH), y:Hh-u*Math.sin(TH),
              tx:-Math.cos(TH), ty:-Math.sin(TH), nx:-Math.sin(TH), ny:Math.cos(TH),
              kap:0, seg:'slope', phi:null};
    } else if (s < b3){                // QR
      const u=s-b2;
      return {x:LQ-u, y:0, tx:-1, ty:0, nx:0, ny:1, kap:0, seg:'QR', phi:null};
    } else {                           // 円弧 RTU
      const phi=(s-b3)/R;
      return {x:-R*Math.sin(phi), y:R*(1-Math.cos(phi)),
              tx:-Math.cos(phi), ty:Math.sin(phi), nx:Math.sin(phi), ny:Math.cos(phi),
              kap:1/R, seg:'arc', phi};
    }
  }

  // エネルギーから ṡ²(s) を厳密に計算(運動量保存を織り込み済み)
  function sdot2(s){
    const T = trk(s), a = alpha();
    return 2*(S.tr.e0 - G*T.y)/(1 - a*T.tx*T.tx);
  }
  function Ncalc(s, w2){
    const T = trk(s), b = beta();
    if (T.seg==='arc') return S.m*(w2/R + G*Math.cos(T.phi))/(1 + b*Math.sin(T.phi)**2);
    if (T.seg==='slope') return S.m*G*Math.cos(TH)/(1 + b*Math.sin(TH)**2);
    return S.m*G;
  }

  // ================= 物理ステップ =================
  function springState(tau){
    const w = omt(), sp=S.sp;
    const c    = sp.c0*Math.cos(w*tau) + (sp.vin/w)*Math.sin(w*tau);
    const cdot = -sp.c0*w*Math.sin(w*tau) + sp.vin*Math.cos(w*tau);
    return {c, cdot};   // ṡ = -cdot
  }
  function enterTrack(w0rel){
    const a = alpha();
    S.phase='track';
    S.tr.s = 1e-9; S.tr.w = w0rel;
    S.tr.e0 = 0.5*w0rel*w0rel*(1-a) + G*Hh;
    S.tr.XBr = S.XB;
    if (!S.ev.rel){
      S.ev.rel = true;
      addBub(S.mode==='fixed' ? 'この時の速度が v₀!' : 'この時のCの速さが w₀!', 0, 15000, 'good', 'PW');
      if (S.mode==='fixed'){
        S.ev.v0 = w0rel;
        $('msg1').innerHTML = '<span class="good">t = (π/2)√(m/k) = '+(Math.PI/2/omt()).toFixed(3)
          +' s で自然長 → v₀ = l√(k/m) = <b>'+w0rel.toFixed(2)+' m/s</b> でばねから離れた!</span>';
      } else {
        const w0 = S.M/(S.M+S.m)*w0rel;
        S.ev.w0 = w0;
        $('msg1').innerHTML = '<span class="good">ばねが自然長 → C:w₀ = <b>'+w0.toFixed(2)
          +' m/s</b>(左向き)、B:(m/M)w₀ = <b>'+(S.m/S.M*w0).toFixed(2)
          +' m/s</b>(右向き)。Bから見たC:(M+m)/M・w₀ = <b>'+w0rel.toFixed(2)+' m/s</b></span>';
      }
      renderNow();
    }
  }
  function toProjectile(reachedU){
    const T = trk(Math.min(S.tr.s, SEND-1e-9));
    const a = alpha(), w = S.tr.w;
    const vB = -a*T.tx*w;
    const cx = ballCenter(S.tr.s);
    S.pj = {x:cx.x, y:cx.y, vx:vB + T.tx*w, vy:T.ty*w, vB, reachedU};
    S.vB = vB;
    S.phase='projectile';
  }

  function stepSim(dt){
    if (S.phase==='ready' || S.phase==='landed') return;
    const a = alpha();
    if (S.phase==='spring'){
      const tau1 = S.t - S.sp.t0 + dt;
      const st = springState(tau1);
      if (st.c <= 0 && !S.stick){
        // 自然長に達した → 離脱
        const w = omt();
        const wrel = Math.sqrt(S.sp.c0*S.sp.c0*w*w + S.sp.vin*S.sp.vin); // |ṡ|
        S.t += dt; S.c = 0;
        S.XB = S.sp.XB0 + a*(S.sp.c0 - 0);
        enterTrack(wrel);
        return;
      }
      S.t += dt; S.c = st.c;   // 負のときは「伸び」
      S.XB = S.sp.XB0 + a*(S.sp.c0 - st.c);
      S.vB = -a*st.cdot;           // Ẋ_B = -α·ċ(ċ<0 のとき B は +x へ)
      return;
    }
    if (S.phase==='track'){
      const n = Math.max(2, Math.ceil(dt/0.0006));
      const h = dt/n;
      const del = 1e-4;
      for (let i=0;i<n;i++){
        let s=S.tr.s, w=S.tr.w;
        const fp = x => (sdot2(x+del)-sdot2(x-del))/(2*del);
        const a1 = 0.5*fp(s);
        const sh = s + w*h/2, wh = w + a1*h/2;
        const a2 = 0.5*fp(Math.max(sh,-0.4));
        s += wh*h; w += a2*h;
        // エネルギーで大きさを補正(符号は保持)
        const f = sdot2(s);
        if (f > 1e-9) w = Math.sign(w||1)*Math.sqrt(f);
        S.tr.s=s; S.tr.w=w; S.t += h;
        // --- イベント ---
        if (s >= SEND && w > 0){          // U に到達
          addBub('宙返り成功!', 0, 700, 'good');
          addBub('斜方投射中', 700, 2000, 'v');
          S.ev.outcome='U';
          S.ev.outText='<span class="good">点Uに到達!(通過する速さ '+(Math.abs(w)).toFixed(2)+' m/s > 0)</span>';
          toProjectile(true); break;
        }
        if (s <= 0 && w < 0){             // ばねに再接触(逆戻り)
          S.phase='spring';
          S.sp = {c0:0, vin:-w, t0:S.t, XB0:S.XB};
          if (!S.ev.outcome){
            S.ev.outcome='back';
          }
          break;
        }
        const T = trk(s);
        // B の位置・速度(運動量保存より代数的に決まる)
        S.XB = S.tr.XBr + a*(XN - T.x);
        S.vB = -a*T.tx*w;
        if (T.seg==='arc'){
          const N = Ncalc(s, w*w);
          if (N <= 0 && w > 0.15){        // 面から離れる(十分な速さがある場合のみ。
                                          // 境界(ちょうどT)では v≈0 なので離れずに引き返す)
            addBub('離れた!', 0, 700, 'bad');
            addBub('斜方投射中', 700, 2000, 'v');
            S.ev.outcome='detach';
            S.ev.outText='<span class="bad">φ = '+(T.phi*180/Math.PI).toFixed(1)
              +'° で N = 0 → 小球Cは面から離れて放物運動!</span>';
            toProjectile(false); break;
          }
          if (S.mode==='free' && !S.ev.tStop && w>0 && T.phi >= Math.PI/2){
            S.ev.tStop = S.t;             // 台Bが静止する瞬間 = C が点T
            showBanner();
          }
          // v=0 で反転する点の記録
          if (!S.ev.outcome && w < 0.02 && sdot2(s+1e-3) < 0){
            S.ev.outcome='back';
            S.ev.outText='<span class="info">φ = '+(T.phi*180/Math.PI).toFixed(1)
              +'° で v = 0 → 逆戻り(往復運動を続ける)</span>';
          }
        }
        if (T.seg==='QR' && !S.ev.qr && w>0){
          S.ev.qr = true; S.ev.vqr = Math.hypot(S.vB + T.tx*w, T.ty*w);
        }
      }
      return;
    }
    if (S.phase==='projectile'){
      const p = S.pj;
      const n=4, h=dt/n;
      for (let i=0;i<n;i++){
        p.x += p.vx*h; p.y += p.vy*h - 0.5*G*h*h; p.vy -= G*h; S.t += h;
        S.XB += p.vB*h;
        const lowLimit = (p.x - S.XB > 0.35) ? Hh+0.05 : 0.03;   // 斜面・PW の上に落ちたら止める
        if (p.y <= lowLimit && p.vy < 0){ S.phase='landed';
          $('playBtn').textContent='↺ リセット';
          $('msg2').innerHTML += ' <span class="note">(落下後の運動は省略)</span>'; break; }
      }
      S.vB = p.vB;
      return;
    }
  }

  function showBanner(){
    if (S.scrubbing) return;
    const b = $('banner');
    b.style.display='block';
    b.textContent = '台Bが静止した! このとき小球Cは 点T(φ=90°)にいて、鉛直上向きに運動している ― 水平方向の運動量の和が常に 0 だから(問2(h))';
  }

  // C の x方向速度(床Aから見た符号つき)
  function vcxNow(){
    if (S.phase==='spring'){ const st=springState(S.t-S.sp.t0); return S.vB+st.cdot; }
    if (S.phase==='track'){ const T=trk(S.tr.s); return S.vB+T.tx*S.tr.w; }
    if (S.phase==='projectile'||S.phase==='landed') return S.pj.vx;
    return 0;
  }

  // ================= 現在の観測値 =================
  function current(){
    const a = alpha();
    if (S.phase==='ready'){
      return {vc:0, vb:0, N:S.m*G, c:S.l, phi:null, seg:'PW',
              F:S.k*S.l, Fx:-S.k*S.l};   // 縮んだばねの弾性力(左向き)
    }

    if (S.phase==='spring'){
      const st = springState(S.t - S.sp.t0);
      const vb = -a*st.cdot;
      const vcx = vb + st.cdot;          // C の地上速度 = Ẋ_B + ẋrel(ẋrel = ċ)
      return {vc:Math.abs(vcx), vb, N:S.m*G, c:st.c, phi:null, seg:'PW',
              F:S.k*Math.abs(st.c), Fx:-S.k*st.c};
    }
    if (S.phase==='track'){
      const T = trk(S.tr.s), w=S.tr.w;
      const vb = -a*T.tx*w;
      return {vc:Math.hypot(vb+T.tx*w, T.ty*w), vb, N:Ncalc(S.tr.s,w*w), c:0,
              phi:T.seg==='arc'?T.phi:null, seg:T.seg};
    }
    const p=S.pj;
    return {vc:Math.hypot(p.vx,p.vy), vb:p.vB, N:0, c:0, phi:null, seg:'air'};
  }

  // ================= キャンバス =================
  let A=null, GV=null;
  function setupCv(id){
    const cv=$(id), dpr=window.devicePixelRatio||1, r=cv.getBoundingClientRect();
    cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr);
    const ctx=cv.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
    return {cv,ctx,W:r.width,H:r.height};
  }
  let SCALE=250, OX=40;
  function initCanvas(){
    A=setupCv('anim'); GV=setupCv('gV');
    const travel = alpha()*(XN + 0.35 + R) + 0.05;
    const worldW = (R+0.50) + (XW+0.12) + travel + 0.06;
    SCALE = Math.min(290, (A.W-14)/worldW);
    OX = 7 + (R+0.50)*SCALE;
  }
  const px = xw => OX + xw*SCALE;
  const py = yw => (A.H-44) - (Dd+yw)*SCALE;

  function ballCenter(s){
    const T = trk(s);
    const rb = 0.05;
    if (T.seg==='arc'){
      const d = R-rb;
      return {x:S.XB + (-d*Math.sin(T.phi)), y:R - d*Math.cos(T.phi)};
    }
    // 平面・斜面:法線方向に半径ぶん浮かす
    return {x:S.XB + T.x + rb*T.nx, y:T.y + rb*T.ny};
  }

  // 棒人間:(x,y)=足元、(ux,uy)=画面上の「上」向き単位ベクトル
  function drawStickman(ctx, x, y, ux, uy, s, color, lw){
    const px2=-uy, py2=ux;
    const P=(du,dp)=>[x+ux*du*s+px2*dp*s, y+uy*du*s+py2*dp*s];
    ctx.strokeStyle=color; ctx.lineWidth=lw||2; ctx.lineCap='round';
    const hip=P(0.38,0), sh=P(0.64,0), hd=P(0.80,0);
    ctx.beginPath(); ctx.arc(hd[0],hd[1],s*0.13,0,2*Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hip[0],hip[1]); ctx.lineTo(sh[0],sh[1]); ctx.stroke();
    const f1=P(0,-0.17), f2=P(0,0.17);
    ctx.beginPath(); ctx.moveTo(f1[0],f1[1]); ctx.lineTo(hip[0],hip[1]); ctx.lineTo(f2[0],f2[1]); ctx.stroke();
    const a1=P(0.48,-0.22), a2=P(0.48,0.22);
    ctx.beginPath(); ctx.moveTo(a1[0],a1[1]); ctx.lineTo(sh[0],sh[1]); ctx.lineTo(a2[0],a2[1]); ctx.stroke();
    ctx.lineCap='butt';
  }

  function roundRect(ctx,x,y,w,h,r){
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }
  function arrow(ctx,x1,y1,x2,y2,color,label,lx,ly){
    const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy);
    if (L<7) return;
    const ux=dx/L, uy=dy/L, hs=Math.min(10,L*0.45);
    ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2-ux*hs*0.7,y2-uy*hs*0.7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2,y2);
    ctx.lineTo(x2-ux*hs-uy*hs*0.5, y2-uy*hs+ux*hs*0.5);
    ctx.lineTo(x2-ux*hs+uy*hs*0.5, y2-uy*hs-ux*hs*0.5);
    ctx.closePath(); ctx.fill();
    if (label){
      ctx.font='italic 13.5px KaTeX_Math, sans-serif';
      ctx.fillText(label, x2+(lx||6), y2+(ly||-6));
    }
  }

  function draw(){
    const {ctx,W,H}=A;
    ctx.clearRect(0,0,W,H);
    const gY = H-44;
    const vOff = (S.view==='cart') ? -S.XB : 0;   // 台B上の観測者の視点
    // ---- 床A ----
    ctx.strokeStyle=css('--text-2'); ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(0,gY); ctx.lineTo(W,gY); ctx.stroke();
    if (S.mode==='fixed'){   // 問2(自由に動ける)ではなめらかな床にするため斜線なし
      ctx.lineWidth=1; ctx.strokeStyle=css('--text-3');
      const hs=((vOff*SCALE)%13+13)%13;
      for(let x=4+hs-13;x<W;x+=13){ ctx.beginPath(); ctx.moveTo(x,gY); ctx.lineTo(x-7,gY+8); ctx.stroke(); }
    }
    ctx.fillStyle=css('--text-1'); ctx.font='bold 13px sans-serif';
    ctx.fillText(S.view==='cart' ? '床 A(動いて見える)' : '床 A', W-(S.view==='cart'?128:52), gY+22);
    if (S.view==='cart'){
      // 床に付けた目印の点が流れる
      ctx.fillStyle = css('--text-3');
      const sp2 = 58, off2 = ((vOff*SCALE)%sp2+sp2)%sp2;
      for (let xx=off2-sp2; xx<W; xx+=sp2){
        ctx.beginPath(); ctx.arc(xx, gY+5.5, 2.2, 0, 2*Math.PI); ctx.fill();
      }
      // 床の見かけの速度矢印(台B上の観測者から見ると床は −vB で動く)
      if (Math.abs(S.vB) > 0.02){
        const L = Math.min(70, 16 + Math.abs(S.vB)*26);
        const cx0 = W*0.45, y2 = gY + 30;
        arrow(ctx, cx0, y2, cx0 + Math.sign(-S.vB)*L, y2, css('--spring'), null);
        ctx.fillStyle = css('--spring'); ctx.font = '10.5px sans-serif'; ctx.textAlign='center';
        ctx.fillText('床Aが動いて見える(速さ '+Math.abs(S.vB).toFixed(2)+' m/s)', cx0, y2+12);
        ctx.textAlign='left';
      }
    }

    // ---- 台B(多角形+円弧のくり抜き) ----
    const bx = xb => px(S.XB + xb + vOff), by = yb => py(yb);
    ctx.beginPath();
    ctx.moveTo(bx(-R-0.16), gY);
    ctx.lineTo(bx(-R-0.16), by(2*R));
    ctx.lineTo(bx(0), by(2*R));                    // U
    for(let i=0;i<=64;i++){                        // U → T → R
      const phi=Math.PI*(1-i/64);
      ctx.lineTo(bx(-R*Math.sin(phi)), by(R*(1-Math.cos(phi))));
    }
    ctx.lineTo(bx(LQ), by(0));                     // Q
    ctx.lineTo(bx(PX), by(Hh));                    // P
    ctx.lineTo(bx(XW), by(Hh));                    // 壁の左下
    ctx.lineTo(bx(XW), by(Hh+0.26));
    ctx.lineTo(bx(XW+0.10), by(Hh+0.26));
    ctx.lineTo(bx(XW+0.10), gY);
    ctx.closePath();
    ctx.fillStyle=css('--trackfill'); ctx.fill();
    ctx.strokeStyle=css('--text-2'); ctx.lineWidth=1.6; ctx.stroke();
    // 問1:台Bの両側にストッパー(くさび)を描いて固定を表現
    if (S.mode==='fixed'){
      const wedge = (xEdge, dir) => {   // dir=+1: 右向きに広がる(左側用は -1)
        const x1 = bx(xEdge), hgt = 15, wid = 17;
        ctx.beginPath();
        ctx.moveTo(x1, gY);
        ctx.lineTo(x1, gY - hgt);
        ctx.lineTo(x1 + dir*wid, gY);
        ctx.closePath();
        ctx.fillStyle = css('--text-2'); ctx.globalAlpha = 0.85; ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = css('--text-1'); ctx.lineWidth = 1.3; ctx.stroke();
      };
      wedge(-R-0.16, -1);        // 左側のストッパー
      wedge(XW+0.10, +1);        // 右側のストッパー
    }
    // B のラベル・記号
    ctx.fillStyle=css('--text-1'); ctx.font='bold 13px sans-serif';
    ctx.fillText('台 B', bx(PX+0.13), by(Hh*0.45));
    ctx.font='11.5px sans-serif'; ctx.fillStyle=css('--text-2');
    const pts=[['U',0,2*R,4,-6],['T',-R,R,-16,4],['R',0,0,7,-7],['Q',LQ,0,-11,-7],['P',PX,Hh,-4,-8],['W',XW+0.045,Hh,-3,-9]];
    pts.forEach(([nm,xx,yy,dx,dy])=>{ ctx.fillText(nm, bx(xx)+dx, by(yy)+dy); });
    // 円の中心 O
    ctx.fillStyle=css('--text-3');
    ctx.beginPath(); ctx.arc(bx(0),by(R),2,0,7); ctx.fill();
    ctx.fillText('O', bx(0)+5, by(R)-4);
    ctx.setLineDash([3,3]); ctx.strokeStyle=css('--text-3'); ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(bx(0),by(R)); ctx.lineTo(bx(-R),by(R)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText('r', bx(-R/2), by(R)-4);
    // θ の角度表示(Q での斜面と水平のなす角)
    ctx.strokeStyle=css('--text-3'); ctx.setLineDash([3,3]);
    ctx.beginPath(); ctx.moveTo(bx(LQ),by(0)); ctx.lineTo(bx(LQ)+46,by(0)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(bx(LQ),by(0), 30, -TH, 0, false); ctx.stroke();
    ctx.fillText('θ', bx(LQ)+34, by(0)-5);
    // h の寸法(QRの高さを基準とした面PWの高さ)— 問題の図と同様に薄く表示
    {
      const x0 = bx(XW + 0.165), yTop = by(Hh), yBot = by(0);
      ctx.strokeStyle = css('--text-3'); ctx.lineWidth = 1;
      ctx.setLineDash([3,3]);
      ctx.beginPath(); ctx.moveTo(bx(XW+0.10), yBot); ctx.lineTo(x0+9, yBot); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx(XW+0.10), yTop); ctx.lineTo(x0+9, yTop); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(x0,yTop); ctx.lineTo(x0,yBot); ctx.stroke();
      [[yTop,1],[yBot,-1]].forEach(([yy,d])=>{
        ctx.beginPath(); ctx.moveTo(x0,yy); ctx.lineTo(x0-3.5,yy+d*6);
        ctx.moveTo(x0,yy); ctx.lineTo(x0+3.5,yy+d*6); ctx.stroke();
      });
      ctx.fillStyle = css('--text-3'); ctx.font = 'italic 13px KaTeX_Math, serif';
      ctx.fillText('h', x0+5, (yTop+yBot)/2+4);
    }

    // ---- ばね ----
    const cNow = current().c;
    const xTip = XN + cNow;                    // 接点(B座標)
    const sx1 = bx(XW), sx2 = bx(xTip), sy = by(Hh+0.05);
    const nCoil=10, seg=(sx2-sx1)/nCoil;
    ctx.strokeStyle=css('--spring'); ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(sx1,sy);
    for(let i=0;i<nCoil;i++){
      const x0=sx1+seg*i;
      ctx.lineTo(x0+seg*0.25, sy-7); ctx.lineTo(x0+seg*0.75, sy+7); ctx.lineTo(x0+seg, sy);
    }
    ctx.stroke();

    // ---- 小球C ----
    let cpos;
    if (S.phase==='projectile' || S.phase==='landed'){ cpos={x:S.pj.x, y:S.pj.y}; }
    else if (S.phase==='track'){ cpos=ballCenter(S.tr.s); }
    else { cpos=ballCenter(-cNow); }
    const cxp=px(cpos.x + vOff), cyp=py(cpos.y), rb=0.05*SCALE;
    S._bpx = cxp;   // カメラ追従用
    // 軌跡
    if (S.trail.length>1){
      ctx.strokeStyle=css('--series-v'); ctx.globalAlpha=0.28; ctx.lineWidth=1.6;
      ctx.beginPath();
      S.trail.forEach((p,i)=>{
        const xx=px(p[0] + (S.view==='cart' ? -(p[2]||0) : 0));
        i?ctx.lineTo(xx,py(p[1])):ctx.moveTo(xx,py(p[1]));
      });
      ctx.stroke(); ctx.globalAlpha=1;
    }
    ctx.beginPath(); ctx.arc(cxp,cyp,rb,0,7);
    ctx.fillStyle=css('--card'); ctx.fill();
    ctx.lineWidth=2; ctx.strokeStyle=css('--text-1'); ctx.stroke();
    if (S.phase==='ready'){   // スタート前のみ、小球の左上に C を表示(Nと重ならない位置)
      ctx.fillStyle=css('--text-1'); ctx.font='bold 12px sans-serif';
      ctx.fillText('C', cxp-rb-13, cyp-rb-5);
    }

    // ---- 力の矢印 ----
    const cur = current();
    const fs = Math.min(46/(S.m*G), 46/(S.m*G));
    const cap = v => Math.sign(v)*Math.min(Math.abs(v),110);
    // 重力
    if (S.showF){
    arrow(ctx,cxp+4,cyp,cxp+4,cyp+cap(S.m*G*fs),css('--text-2'),'mg',6,4);   // 少し右にずらして N と重ならないように
    if (S.phase!=='projectile' && S.phase!=='landed'){
      // 垂直抗力
      let nx=0, ny=1;
      if (S.phase==='track'){ const T=trk(S.tr.s); nx=T.nx; ny=T.ny; }
      const offN = ny > 0.9 ? -4 : 0;               // ほぼ鉛直のときは少し左にずらす
      const nsx = cxp - rb*nx + offN, nsy = cyp + rb*ny;   // 始点=台Bと小球の接点
      arrow(ctx,nsx,nsy,nsx+cap(cur.N*fs*nx),nsy-cap(cur.N*fs*ny),css('--series-N'),
            S.mode==='free' ? 'N(BがCを押す力)' : 'N', 4, -4);
      // 弾性力
      if (cur.F && cur.F>0.3){
        const dxF=cap(cur.Fx*fs);
        const fx0=cxp+rb;                    // ばねと小球の接点
        arrow(ctx,fx0,cyp,fx0+dxF,cyp,css('--spring'),'弾性力',dxF<0?-52:8,-8);
        if (S.mode==='free'){
          // 反作用:ばねが壁W(台B)に及ぼす力
          arrow(ctx,bx(XW),sy,bx(XW)-dxF,sy,css('--bad'),'ばねがBに及ぼす力',6,-8);
        }
      }
      // C が B に及ぼす力(問2)
      if (S.mode==='free' && S.phase==='track' && cur.N>0.3){
        const T=trk(S.tr.s);
        const footx=px(S.XB+T.x+vOff), footy=py(T.y);
        arrow(ctx,footx,footy,footx-cap(cur.N*fs*T.nx),footy+cap(cur.N*fs*T.ny),css('--bad'),'CがBを押す力',-40,18);
      }
    }
    }
    // ---- 速度矢印 ----
    const vs = 26;
    if (S.phase!=='ready'){
      let vx=0, vy=0;
      if (S.phase==='spring'){ const st=springState(S.t-S.sp.t0); vx=S.vB+st.cdot; vy=0; }
      else if (S.phase==='track'){ const T=trk(S.tr.s); vx=S.vB+T.tx*S.tr.w; vy=T.ty*S.tr.w; }
      else { vx=S.pj.vx; vy=S.pj.vy; }
      if (S.view==='cart') vx -= S.vB;   // 台B上の観測者から見た速度
      if (Math.hypot(vx,vy)>0.05){
        const dvx=cap(vx*vs), dvy=cap(vy*vs);
        const ay=cyp-rb-13;   // 小球の上端より少し上
        arrow(ctx,cxp-dvx/2,ay+dvy/2,cxp+dvx/2,ay-dvy/2,css('--series-v'),null);
        // ラベルは常に矢印の先端の少し先へ(他の矢印と重ならない)
        const Lv=Math.hypot(dvx,dvy)||1, uxv=dvx/Lv, uyv=-dvy/Lv;
        ctx.fillStyle=css('--series-v'); ctx.font='italic 13.5px KaTeX_Math, sans-serif';
        ctx.fillText('v', cxp+dvx/2 + uxv*13 - 4, ay-dvy/2 + uyv*13 + 5);
      }
      if (S.mode==='free' && S.view==='ground' && Math.abs(S.vB)>0.03){
        const bxp=px(S.XB+LQ*0.45), byp=by(0)+40;
        arrow(ctx,bxp,byp,bxp+cap(S.vB*vs*1.6),byp,css('--spring'),'Bの速度',6,-6);
      }
    }
    // ---- 観測者(棒人間) ----
    if (S.showObs){
      const sM = Math.min(38, Math.max(24, 0.14*SCALE));
      // 外の観測者:床Aの上に静止(非慣性系ビューでは動いて見える)
      const gAct = S.view==='ground';
      const gx2 = px(-R-0.37 + vOff), gy2 = gY;
      drawStickman(ctx, gx2, gy2, 0, -1, sM, gAct?css('--series-v'):css('--text-3'), gAct?2.4:1.7);
      ctx.font = gAct?'bold 11px sans-serif':'10.5px sans-serif';
      ctx.fillStyle = gAct?css('--series-v'):css('--text-3');
      ctx.textAlign='center';
      {
        const gtxt='外の観測者'+(gAct?'(いまの視点)':'');
        const ghw=ctx.measureText(gtxt).width/2+4;
        ctx.fillText(gtxt, Math.max(ghw,Math.min(W-ghw,gx2)), Math.min(H-2,gY+20));
      }
      // 台B上の観測者(問2のみ):壁Wの上に立ち、台Bと一緒に動く
      if (S.mode==='free'){
        const cAct = S.view==='cart';
        const ox2 = bx(XW+0.06), oy2 = by(Hh+0.26);
        drawStickman(ctx, ox2, oy2, 0, -1, sM*0.95, cAct?css('--series-v'):css('--text-3'), cAct?2.4:1.7);
        ctx.font = cAct?'bold 11px sans-serif':'10.5px sans-serif';
        ctx.fillStyle = cAct?css('--series-v'):css('--text-3');
        {
          const btxt='台B上の観測者'+(cAct?'(いまの視点)':'');
          const bhw=ctx.measureText(btxt).width/2+4;
          ctx.fillText(btxt, Math.max(bhw,Math.min(W-bhw,ox2)), Math.max(10,oy2-sM-8));
        }
      }
      ctx.textAlign='left';
    }

    // ---- 重心(問2のみ):x位置が動かないことを示す ----
    if (S.mode==='free' && S.view==='ground' && S.xG0!=null){
      const xG=(S.M*(S.XB+BCM.x) + S.m*cpos.x)/(S.M+S.m);
      const yG=(S.M*BCM.y + S.m*cpos.y)/(S.M+S.m);
      const gx=px(xG), gy2=py(yG), gx0=px(S.xG0);
      // 初期位置を通る縦の破線(重心はこの線上から動かない)
      ctx.setLineDash([5,4]); ctx.strokeStyle=css('--good'); ctx.lineWidth=1.3;
      ctx.beginPath(); ctx.moveTo(gx0, py(2*R+0.14)); ctx.lineTo(gx0, gY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle=css('--good'); ctx.font='bold 11.5px sans-serif'; ctx.textAlign='center';
      ctx.fillText('全体の重心のx位置(動かない!)', gx0, py(2*R+0.14)-6);
      ctx.textAlign='left';
      // 重心マーカー ⊕
      ctx.beginPath(); ctx.arc(gx,gy2,7,0,7);
      ctx.fillStyle=css('--card'); ctx.fill();
      ctx.lineWidth=2; ctx.strokeStyle=css('--good'); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx-7,gy2); ctx.lineTo(gx+7,gy2);
      ctx.moveTo(gx,gy2-7); ctx.lineTo(gx,gy2+7); ctx.stroke();
      ctx.fillStyle=css('--good'); ctx.font='bold 12px sans-serif';
      ctx.fillText('重心G', gx+10, gy2+4);
    }

    // ---- 吹き出し(イベントごとに2秒表示) ----
    const nowR = performance.now();
    let bub = S.bubbles.find(b => nowR>=b.t0 && nowR<b.t1 &&
                 !(S.phase==='landed' && b.text==='斜方投射中') &&
                 !(b.seg && !(S.phase==='track' && trk(S.tr.s).seg===b.seg)));
    if (!bub && S.phase==='ready') bub = {text:'静止(v=0)', tone:'v'};
    if (bub){
      const colMap = {good:css('--good'), bad:css('--bad'), v:css('--series-v'), muted:css('--text-2')};
      const col = colMap[bub.tone] || css('--good');
      ctx.font='bold 13px sans-serif';
      const tw=ctx.measureText(bub.text).width, bw=tw+18, bh=26;
      const bxp=Math.min(Math.max(8, cxp+30), W-bw-8), byp=Math.max(8, cyp-64);
      ctx.fillStyle=css('--card'); ctx.strokeStyle=col; ctx.lineWidth=2;
      roundRect(ctx,bxp,byp,bw,bh,8); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bxp+8,byp+bh-1); ctx.lineTo(cxp+2,cyp-rb-3); ctx.lineTo(bxp+24,byp+bh-1);
      ctx.closePath(); ctx.fillStyle=css('--card'); ctx.fill();
      ctx.strokeStyle=col; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(bxp+8,byp+bh-1); ctx.lineTo(cxp+2,cyp-rb-3); ctx.lineTo(bxp+24,byp+bh-1); ctx.stroke();
      ctx.fillStyle=col; ctx.fillText(bub.text, bxp+9, byp+18);
    }
    // ---- 軌跡の凡例 ----
    ctx.strokeStyle=css('--series-v'); ctx.globalAlpha=.45; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(10,15); ctx.lineTo(34,15); ctx.stroke(); ctx.globalAlpha=1;
    ctx.fillStyle=css('--text-2'); ctx.font='11.5px sans-serif';
    ctx.fillText(S.view==='cart' ? '台B上の観測者から見た小球Cの軌跡'
                                 : '床A(静止系)から見た小球Cの軌跡', 40, 19);

    // ---- x軸 ----
    const axY=gY+26;
    arrow(ctx,W-150,axY,W-70,axY,css('--text-2'),null);
    ctx.fillStyle=css('--text-2'); ctx.font='italic bold 13px serif';
    ctx.fillText('x', W-64, axY+4);
  }

  // ================= グラフ =================
  function niceTicks(min,max,n){
    const span=Math.max(1e-9,max-min), step0=span/n, mag=Math.pow(10,Math.floor(Math.log10(step0)));
    const step=[1,2,2.5,5,10].map(s=>s*mag).find(s=>span/s<=n+1)||mag*10;
    const t=[]; for(let v=Math.ceil(min/step)*step; v<=max+1e-9; v+=step) t.push(v);
    return t;
  }
  function drawGraph(){
    if (!GV) return;
    const {ctx,W,H}=GV;
    ctx.clearRect(0,0,W,H);
    const mL=50,mR=14,mT=12,mB=26, pw=W-mL-mR, ph=H-mT-mB;
    const D=S.data;
    const tMax=Math.max(1.0, S.t*1.02);
    let ymax=0.5, ymin=0;
    for(let i=0;i<D.t.length;i++){ ymax=Math.max(ymax,D.vc[i],D.vb[i]); ymin=Math.min(ymin,D.vb[i],D.vc[i]); }
    if (S.ev.v0) ymax=Math.max(ymax,S.ev.v0);
    ymax*=1.15; ymin = ymin<0 ? ymin*1.25 : 0;
    const xOf=t=>mL+t/tMax*pw, yOf=v=>mT+(ymax-v)/(ymax-ymin)*ph;
    ctx.font='11px sans-serif'; ctx.fillStyle=css('--text-3');
    ctx.strokeStyle=css('--grid'); ctx.lineWidth=1; ctx.textAlign='center';
    niceTicks(0,tMax,6).forEach(t=>{ const x=xOf(t);
      ctx.beginPath(); ctx.moveTo(x,mT); ctx.lineTo(x,mT+ph); ctx.stroke();
      ctx.fillText(t.toFixed(2),x,H-8); });
    ctx.textAlign='right';
    niceTicks(ymin,ymax,4).forEach(v=>{ const y=yOf(v);
      if(y<mT-1||y>mT+ph+1)return;
      ctx.beginPath(); ctx.moveTo(mL,y); ctx.lineTo(mL+pw,y); ctx.stroke();
      ctx.fillText(v.toFixed(1),mL-6,y+4); });
    if (ymin<0){ ctx.strokeStyle=css('--text-3'); ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(mL,yOf(0)); ctx.lineTo(mL+pw,yOf(0)); ctx.stroke(); }
    ctx.save(); ctx.translate(13,mT+ph/2); ctx.rotate(-Math.PI/2);
    ctx.textAlign='center'; ctx.fillStyle=css('--text-2'); ctx.fillText('v [m/s]',0,0); ctx.restore();
    ctx.textAlign='center'; ctx.fillStyle=css('--text-2'); ctx.fillText('t [s]', mL+pw, H-8);
    // ガイド線
    ctx.textAlign='left'; ctx.font='bold 10.5px sans-serif';
    if (S.mode==='fixed' && S.ev.rel){
      const guides=[[S.ev.v0,'v₀'],[Math.sqrt(S.ev.v0**2+2*G*Hh),"v'"]];
      guides.forEach(([v,lb])=>{
        ctx.setLineDash([4,4]); ctx.strokeStyle=css('--text-3'); ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(mL,yOf(v)); ctx.lineTo(mL+pw,yOf(v)); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=css('--text-2'); ctx.fillText(lb, mL+3, yOf(v)-3);
      });
    }
    if (S.ev.tStop){
      const x=xOf(S.ev.tStop);
      ctx.setLineDash([5,4]); ctx.strokeStyle=css('--bad'); ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(x,mT); ctx.lineTo(x,mT+ph); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=css('--bad');
      ctx.fillText('B静止(Cは点T)', Math.min(x+4,mL+pw-90), mT+11);
    }
    // 系列
    const plot=(arr,col)=>{
      ctx.strokeStyle=col; ctx.lineWidth=2.2; ctx.beginPath();
      let st=false;
      for(let i=0;i<D.t.length;i++){
        const x=xOf(D.t[i]), y=yOf(arr[i]);
        st?ctx.lineTo(x,y):ctx.moveTo(x,y); st=true;
      }
      ctx.stroke();
      if (D.t.length){
        const i=D.t.length-1;
        ctx.beginPath(); ctx.arc(xOf(D.t[i]),yOf(arr[i]),4.5,0,7);
        ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=css('--card'); ctx.stroke();
      }
    };
    plot(D.vc, css('--series-v'));
    if (S.mode==='free'){ plot(D.vb, css('--spring')); plot(D.vg, css('--good')); }
  }

  // ================= UI 更新 =================
  function renderNow(){
    const cur=current();
    $('rT').textContent=S.t.toFixed(3);
    $('rVC').textContent=cur.vc.toFixed(3);
    $('rVB').textContent=(cur.vb>=0?'+':'')+cur.vb.toFixed(3);
    $('rC').textContent=cur.c.toFixed(3);
    $('rN').textContent=(S.phase==='projectile'||S.phase==='landed')?'0':cur.N.toFixed(2);
    if (cur.phi!=null){ $('rPhiWrap').style.display='inline'; $('rPhi').textContent=(cur.phi*180/Math.PI).toFixed(1); }
    else $('rPhiWrap').style.display='none';
    // メッセージ2:局面ごとの解説
    let m2='';
    if (S.phase==='track'){
      if (cur.seg==='slope') m2='斜面PQ:加速度 a = g sinθ = '+(G*Math.sin(TH)).toFixed(2)+' m/s²'+(S.mode==='free'?'(台B上で見た値とは少し違う ― Bも動くため)':'');
      if (cur.seg==='QR' && S.ev.qr){
        m2='面QR:速さ '+S.ev.vqr.toFixed(2)+' m/s';
        if (S.mode==='fixed') m2+='(公式 v′=√(v₀²+2gh) = '+Math.sqrt(S.ev.v0**2+2*G*Hh).toFixed(2)+' m/s と一致!)';
      }
      if (cur.seg==='arc') m2='円弧RTU:N = mv²/r + mgcosφ を確かめよう(v は台B上で見た速さ)';
    }
    if (S.ev.outText) m2=S.ev.outText;
    $('msg2').innerHTML=m2;
    // 重心速度(問2)
    if (S.mode==='free'){
      let vcx0=0;
      if (S.phase==='spring'){ const st=springState(S.t-S.sp.t0); vcx0=S.vB+st.cdot; }
      else if (S.phase==='track'){ const T=trk(S.tr.s); vcx0=S.vB+T.tx*S.tr.w; }
      else if (S.phase==='projectile'||S.phase==='landed') vcx0=S.pj.vx;
      const vG=(S.m*vcx0+S.M*cur.vb)/(S.m+S.M);
      $('rG').textContent=(Math.abs(vG)<0.0005?0:vG).toFixed(3);
    }
    // 運動量(問2)
    if (S.mode==='free' && S.phase!=='ready'){
      let vcx=0;
      if (S.phase==='spring'){ const st=springState(S.t-S.sp.t0); vcx=S.vB+st.cdot; }
      else if (S.phase==='track'){ const T=trk(S.tr.s); vcx=S.vB+T.tx*S.tr.w; }
      else vcx=S.pj.vx;
      const p=S.m*vcx+S.M*cur.vb;
      $('condLine').innerHTML='運動量の和(x成分): m·v<sub>Cx</sub> + M·v<sub>Bx</sub> = '
        +(S.m*vcx).toFixed(2)+' + ('+(S.M*cur.vb).toFixed(2)+') = <b>'+(Math.abs(p)<0.005?0:p).toFixed(2)+' kg·m/s(常に 0)</b>';
    }
  }
  function updateFormulas(){
    const v0=S.l*Math.sqrt(S.k/S.m);
    const vmin=Math.sqrt(G*(5*R-2*Hh));
    $('f_t').textContent=(Math.PI/2*Math.sqrt(S.m/S.k)).toFixed(3);
    $('f_v0').textContent=v0.toFixed(2);
    $('f_a').textContent=(G*Math.sin(TH)).toFixed(2);
    $('f_vp').textContent=Math.sqrt(v0*v0+2*G*Hh).toFixed(2);
    $('f_vmin').textContent=vmin.toFixed(2);
    $('f_vu').textContent=Math.sqrt(G*R).toFixed(2);
    const ok=v0>=vmin;
    $('f_judge').innerHTML=ok?'<span style="color:var(--good)">今の v₀='+v0.toFixed(2)+' ≥ '+vmin.toFixed(2)+' なので U に到達できる</span>'
                             :'<span style="color:var(--bad)">今の v₀='+v0.toFixed(2)+' < '+vmin.toFixed(2)+' なので U に到達できない</span>';
    const omf=Math.sqrt(S.k*(S.M+S.m)/(S.m*S.M));
    const w0=S.l*omf*S.M/(S.M+S.m);
    $('f_w0').textContent=w0.toFixed(2);
    $('f_vB0').textContent=(S.m/S.M*w0).toFixed(2);
    $('f_rel').textContent=((S.M+S.m)/S.M*w0).toFixed(2);
    // 条件表示(問1のみ)
    if (S.mode==='fixed'){
      $('condLine').innerHTML='Uに到達する条件(問1(e)): v₀ ≥ √(g(5r−2h)) = <b>'+vmin.toFixed(2)
        +' m/s</b>。今の v₀ = l√(k/m) = <b>'+v0.toFixed(2)+' m/s</b> → '
        +(ok?'<span style="color:var(--good);font-weight:700">到達できる</span>'
            :'<span style="color:var(--bad);font-weight:700">到達できない(N=0 で離れる か v=0 で逆戻り)</span>');
    } else if (S.phase==='ready'){
      $('condLine').innerHTML='スタートすると、ばねが C を左へ・B を右へ押す(作用反作用)→ 運動量保存が常に成り立つ。';
    }
  }

  // ================= メインループ =================
  let rafId=null, lastT=null, acc=0;
  function frame(now){
    rafId=requestAnimationFrame(frame);
    if (lastT==null){ lastT=now; return; }
    let dtReal=(now-lastT)/1000; lastT=now;
    dtReal=Math.min(dtReal,0.05);
    if (S.phase!=='ready' && S.phase!=='landed' && !S.paused){
      stepSim(dtReal*S.speed);
      // 記録
      const cur=current();
      const vcx=vcxNow();
      const D=S.data;
      D.t.push(S.t);
      D.vc.push(S.mode==='free' ? vcx : cur.vc);   // 問2は速度(x成分)
      D.vb.push(cur.vb);
      D.vg.push((S.m*vcx + S.M*cur.vb)/(S.m+S.M)); // 重心の速度
      if (D.t.length>1600){
        for(const kk of ['t','vc','vb','vg']) S.data[kk]=S.data[kk].filter((_,i)=>i%2===0 || i===S.data[kk].length-1);
      }
      let cp;
      if (S.phase==='projectile'||S.phase==='landed') cp={x:S.pj.x,y:S.pj.y};
      else if (S.phase==='track') cp=ballCenter(S.tr.s);
      else cp=ballCenter(-current().c);
      S.trail.push([cp.x,cp.y,S.XB]);
      if (S.trail.length>900) S.trail.shift();
      $('tScrub').value=Math.min(S.t, parseFloat($('tScrub').max)); $('scrubTval').textContent=S.t.toFixed(3);
      renderNow();
    }
    draw();
    // スマホなど横スクロール時は、再生中カメラが小球を追いかける
    {
      const scEl = $('animScroll');
      if (scEl && scEl.scrollWidth > scEl.clientWidth + 4 &&
          S.phase!=='ready' && S.phase!=='landed' && !S.paused && S._bpx!=null){
        scEl.scrollLeft = Math.max(0, Math.min(scEl.scrollWidth - scEl.clientWidth,
                                               S._bpx - scEl.clientWidth*0.55));
      }
    }
    drawGraph();
  }

  // 現在のパラメータでの終了時刻(着地まで)をサイレントに計算
  function computeTEnd(){
    S.scrubbing = true;
    S.phase='spring'; S.t=0; S.XB=0; S.vB=0;
    S.sp={c0:S.l, vin:0, t0:0, XB0:0};
    S.ev={rel:false, v0:0, w0:0, qr:false, vqr:0, tStop:null, outcome:null, outText:''};
    let guard=0;
    while (S.phase!=='landed' && S.t < 4 - 1e-9 && guard++ < 1100){ stepSim(0.004); }
    const te = S.phase==='landed' ? S.t : 4;
    S.scrubbing = false;
    return te;
  }

  // 時間スクラブ:最初から t まで高速に再計算する
  function scrubTo(tTarget){
    if (tTarget <= 0){ reset(); return; }
    S.scrubbing = true;
    S.phase='spring'; S.t=0; S.XB=0; S.vB=0;
    S.sp={c0:S.l, vin:0, t0:0, XB0:0};
    S.ev={rel:false, v0:0, w0:0, qr:false, vqr:0, tStop:null, outcome:null, outText:''};
    S.trail=[]; S.data={t:[],vc:[],vb:[],vg:[]}; S.bubbles=[];
    $('banner').style.display='none'; $('msg1').innerHTML=''; $('msg2').innerHTML='';
    const step=0.004; let guard=0;
    while (S.t < tTarget - 1e-9 && S.phase!=='landed' && guard++ < 4000){
      stepSim(Math.min(step, tTarget - S.t));
      const cur=current(), vcx=vcxNow();
      S.data.t.push(S.t);
      S.data.vc.push(S.mode==='free' ? vcx : cur.vc);
      S.data.vb.push(cur.vb);
      S.data.vg.push((S.m*vcx + S.M*cur.vb)/(S.m+S.M));
      let cp;
      if (S.phase==='projectile'||S.phase==='landed') cp={x:S.pj.x,y:S.pj.y};
      else if (S.phase==='track') cp=ballCenter(S.tr.s);
      else cp=ballCenter(-current().c);
      S.trail.push([cp.x,cp.y,S.XB]);
    }
    S.scrubbing = false;
    S.paused = true;
    if (S.ev.tStop) showBanner();
    $('playBtn').textContent = S.phase==='landed' ? '↺ リセット' : '▶ 再開';
    renderNow(); draw(); drawGraph();
  }

  // ================= 操作 =================
  function reset(){
    const tEnd = (typeof stepSim==='function') ? computeTEnd() : 4;
    S.phase='ready'; S.t=0; S.XB=0; S.vB=0; S.c=S.l; S.paused=false;
    S.sp={c0:S.l, vin:0, t0:0, XB0:0};
    S.ev={rel:false, v0:0, w0:0, qr:false, vqr:0, tStop:null, outcome:null, outText:''};
    S.trail=[]; S.data={t:[],vc:[],vb:[],vg:[]}; S.bubbles=[];
    $('msg1').innerHTML=''; $('msg2').innerHTML='';
    $('banner').style.display='none';
    $('playBtn').textContent='▶ スタート';
    if ($('tScrub')){ $('tScrub').max=Math.max(0.2,tEnd).toFixed(2); $('tScrub').value=0; $('scrubTval').textContent='0.000'; }
    initCanvas(); updateFormulas();
    if (typeof buildV0Presets==='function') buildV0Presets();
    if (typeof syncV0UI==='function') syncV0UI();
    { const scEl=$('animScroll'); if (scEl) scEl.scrollLeft = scEl.scrollWidth; }
    $('anim').style.touchAction = 'none';   // スタート前は小球ドラッグを優先
    S.xG0 = (S.M*BCM.x + S.m*ballCenter(-S.l).x)/(S.M+S.m);
    renderNow(); draw(); drawGraph();
  }
  $('playBtn').addEventListener('click',()=>{
    if (S.phase==='ready'){
      S.phase='spring'; S.sp={c0:S.l, vin:0, t0:0, XB0:0};
      S.paused=false;
      $('anim').style.touchAction = 'pan-x';   // 再生中は横スクロールを優先
      if (S.stick){
        const Tp=2*Math.PI/omt();
        $('msg1').innerHTML='<span class="info">もしも離れなければ:小球はばねに付いたまま、自然長の位置を中心に振幅 l の単振動を続ける(周期 T = '
          +Tp.toFixed(3)+' s'+(S.mode==='free'?'、換算質量 mM/(m+M) を使った値':'')+')。縮みの表示が負のときは「伸び」。</span>';
      }
      $('playBtn').textContent='❚❚ 一時停止';
    } else if (S.phase==='landed'){
      reset();
    } else {
      S.paused = !S.paused;
      $('playBtn').textContent = S.paused ? '▶ 再開' : '❚❚ 一時停止';
    }
  });
  $('resetBtn').addEventListener('click',reset);
  $('forceBtn').addEventListener('click',()=>{
    S.showF = !S.showF;
    $('forceBtn').textContent = S.showF ? '力の矢印を隠す' : '力の矢印を表示';
    draw();
  });
  $('obsBtn').addEventListener('click',()=>{
    S.showObs = !S.showObs;
    $('obsBtn').textContent = S.showObs ? '観測者を隠す' : '観測者を表示';
    draw();
  });
  $('tScrub').addEventListener('input', e=>{
    scrubTo(parseFloat(e.target.value));
    $('tScrub').value=S.t; $('scrubTval').textContent=S.t.toFixed(3);
  });
  function setStick(v){
    S.stick=v;
    $('normalBtn').classList.toggle('on',!v);
    $('stickBtn').classList.toggle('on',v);
    reset();
  }
  $('normalBtn').addEventListener('click',()=>setStick(false));
  $('stickBtn').addEventListener('click',()=>setStick(true));
  function setMode(md){
    S.mode=md;
    $('fixedBtn').classList.toggle('on',md==='fixed');
    $('freeBtn').classList.toggle('on',md==='free');
    $('fb1').classList.toggle('active',md==='fixed');
    $('fb2').classList.toggle('active',md==='free');
    $('rVBwrap').style.display=md==='free'?'inline':'none';
    $('rNlab').textContent = md==='free' ? '垂直抗力 N(BがCを押す力)' : '垂直抗力 N';
    $('rGwrap').style.display=md==='free'?'inline':'none';
    $('viewBtn').disabled = (md!=='free');
    if (md!=='free'){
      S.view='ground';
      $('viewBtn').classList.remove('on');
      $('viewBtn').textContent='非慣性系(台B上の観測者)から見る';
    }
    $('legB').style.display=md==='free'?'inline':'none';
    $('legG').style.display=md==='free'?'inline':'none';
    $('legC').textContent = md==='free' ? '小球Cの速度(床Aから見た x成分)' : '小球Cの速さ(床Aから見た値)';
    reset();
  }
  $('viewBtn').addEventListener('click',()=>{
    if (S.mode!=='free') return;
    S.view = S.view==='cart' ? 'ground' : 'cart';
    $('viewBtn').classList.toggle('on', S.view==='cart');
    $('viewBtn').textContent = S.view==='cart' ? '静止系(床A)から見るに戻す' : '非慣性系(台B上の観測者)から見る';
    draw();
  });
  $('fixedBtn').addEventListener('click',()=>setMode('fixed'));
  $('freeBtn').addEventListener('click',()=>setMode('free'));
  [['mIn','m'],['MIn','M'],['kIn','k'],['lIn','l']].forEach(([id,key])=>{
    $(id).addEventListener('change',()=>{
      const v=parseFloat($(id).value);
      if (isFinite(v)&&v>0){ S[key]=v; if(key==='l') S.l=Math.min(0.45,Math.max(0.02,v)); }
      $(id).value=S[key];
      reset();
    });
  });
  $('spdIn').addEventListener('input',()=>{
    S.speed=parseFloat($('spdIn').value);
    $('spdVal').textContent=S.speed.toFixed(2);
    if (slowPrev!=null){ slowPrev=null; $('slowBtn').classList.remove('sel'); }
  });
  // スローモーション
  let slowPrev=null;
  $('slowBtn').addEventListener('click',()=>{
    if (slowPrev==null){
      slowPrev=S.speed; S.speed=0.06;
      $('slowBtn').classList.add('sel');
    } else {
      S.speed=slowPrev; slowPrev=null;
      $('slowBtn').classList.remove('sel');
    }
    $('spdVal').textContent=S.speed.toFixed(2);
  });
  // v0 スライダー(縮み l と連動)
  function v0Now(){ return S.l*Math.sqrt(S.k/S.m); }
  function syncV0UI(){
    const v0=v0Now();
    $('v0Val').textContent=v0.toFixed(2);
    $('v0In').value=Math.min(3.5,Math.max(0.3,v0));
    document.querySelectorAll('.v0btn').forEach(b=>{
      b.classList.toggle('sel', Math.abs(parseFloat(b.dataset.v)-v0)<0.02);
    });
  }
  // 特徴的な v₀(モードと質量に応じて変わる)
  function v0Chars(){
    const vT = Math.sqrt(2*G*(R-Hh));                              // ちょうどT(両モード共通)
    const vU = S.mode==='free'
      ? Math.sqrt(G*R*S.M/(S.M+S.m) + 2*G*(2*R-Hh))               // 問2:エネルギーがBにも分配される
      : Math.sqrt(G*(5*R-2*Hh));                                   // 問1:√(g(5r−2h))
    return {vT, vU};
  }
  function buildV0Presets(){
    const box=$('v0presets');
    if (!box) return;
    const {vT,vU}=v0Chars();
    const mid=(vT+vU)/2, over=vU*1.1;
    const defs=[
      [0.70, '0.70 → 逆戻り'],
      [vT,  '√(2g(r−h))≒'+vT.toFixed(2)+' → ちょうどT'],
      [mid,  mid.toFixed(2)+' → 途中でN=0'],
      [vU,  (S.mode==='free' ? vU.toFixed(2) : '√(g(5r−2h))≒'+vU.toFixed(2))+' → ちょうどU'],
      [over, over.toFixed(2)+' → Uを通過'],
    ];
    box.innerHTML='';
    defs.forEach(([v,lb])=>{
      const b=document.createElement('button');
      b.className='v0btn'; b.dataset.v=v.toFixed(3); b.textContent=lb;
      b.addEventListener('click',()=>setV0(parseFloat(b.dataset.v)));
      box.appendChild(b);
    });
    $('v0presetLabel').textContent = S.mode==='free'
      ? '特徴的な v₀ を試す(問2の値:M と m によって変わる)'
      : '特徴的な v₀ を試す\u3000※この装置はθ=30°, h=0.2 m, r=0.25 mなのでその値をもとに計算';
  }
  function setV0(v){
    let l=v*Math.sqrt(S.m/S.k);
    l=Math.min(0.45,Math.max(0.02,Math.round(l*1000)/1000));
    S.l=l; $('lIn').value=l;
    reset();
  }
  $('v0In').addEventListener('input',()=>setV0(parseFloat($('v0In').value)));

  // 小球ドラッグで l を変える
  let dragging=false;
  const animCv=$('anim');
  function evPos(e){
    const r=animCv.getBoundingClientRect();
    const t=e.touches?e.touches[0]:e;
    return {x:t.clientX-r.left, y:t.clientY-r.top};
  }
  function tryStart(e){
    if (S.phase!=='ready') return;
    const p=evPos(e);
    const c0=ballCenter(-S.l);
    const bx0=px(c0.x), by0=py(c0.y);
    if (Math.hypot(p.x-bx0,p.y-by0)<30){ dragging=true; e.preventDefault(); }
  }
  function doDrag(e){
    if (!dragging) return;
    const p=evPos(e);
    const xw=(p.x-OX)/SCALE;         // 世界座標
    let l=xw - XN;                   // XB=0 なので B座標=世界座標
    l=Math.min(0.45,Math.max(0.02,l));
    S.l=Math.round(l*100)/100;
    $('lIn').value=S.l;
    S.sp.c0=S.l;
    updateFormulas(); syncV0UI(); draw(); renderNow();
    e.preventDefault();
  }
  function endDrag(){ dragging=false; }
  animCv.addEventListener('pointerdown',tryStart);
  window.addEventListener('pointermove',doDrag);
  window.addEventListener('pointerup',endDrag);

  window.addEventListener('resize',()=>{ initCanvas(); draw(); drawGraph(); });

  // ================= 起動 =================
  function boot(){
    if (window.renderMathInElement){
      renderMathInElement(document.body,{delimiters:[
        {left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true}]});
    }
    initCanvas(); reset();
    rafId=requestAnimationFrame(frame);
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
  else boot();
})();
