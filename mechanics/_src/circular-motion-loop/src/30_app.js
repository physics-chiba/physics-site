(() => {
  // ---------- 状態 ----------
  const S = {
    n: 4.0, k: 2.00, R: 1, m: 1, g: 9.8,   // v0 = √(n·gR), k = √n
    phase: 'ready',        // ready | circle | projectile | landed | scrub
    a: 0, w: 0,            // 角度[rad], 角速度[rad/s]
    px:0, py:0, vx:0, vy:0,
    trail: [],
    running: false,
    speed: 0.3, slow: false,
    aMax: 0, reversed: false, detachA: null, passedTop: false,
    aPrevStep: 0, topT: 0, detachT: 0, turnT: 0,
    scrubOK: true,
    viewRot: false,        // true: 一緒に円運動する観測者(非慣性系)から見る
    showF: true,           // 力の矢印の表示
    showObs: true,         // 観測者(棒人間)の表示
  };
  const SQ2 = Math.SQRT2, SQ5 = Math.sqrt(5);

  const $ = id => document.getElementById(id);
  const v0 = () => S.k * Math.sqrt(S.g * S.R);
  const vTh2 = a => v0()**2 + 2*S.g*S.R*(Math.cos(a) - 1);          // ①
  const NTh  = a => (S.m/S.R) * (Math.max(0,vTh2(a)) + S.g*S.R*Math.cos(a)); // ②(理論曲線用)
  const NThRaw = a => (S.m/S.R) * (vTh2(a) + S.g*S.R*Math.cos(a));  // v²をそのまま使う(グラフの破線域用)

  // 到達できる限界角 αstop と、その止まり方
  function alphaStop() {
    const k2 = S.k*S.k;
    if (k2 >= 5) return { a: Math.PI, type: 'loop' };
    if (k2 > 2)  return { a: Math.acos((2 - k2)/3), type: 'N0' };   // N=0 で離脱
    return { a: Math.acos(1 - k2/2), type: 'v0' };                  // v=0 で逆戻り
  }

  // ---------- キャンバス準備 ----------
  function setupCanvas(cv) {
    const dpr = window.devicePixelRatio || 1;
    const r = cv.getBoundingClientRect();
    cv.width = Math.round(r.width*dpr); cv.height = Math.round(r.height*dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return { ctx, W: r.width, H: r.height };
  }
  let A, GN, GV;
  function initCanvases(){
    A  = setupCanvas($('anim'));
    GN = setupCanvas($('gN'));
    GV = setupCanvas($('gV'));
  }

  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // ---------- 物理積分 ----------
  function rk4(a, w, h) { // 振り子方程式 a'' = -(g/R) sin a
    const f = (a,w) => [w, -(S.g/S.R)*Math.sin(a)];
    const k1 = f(a,w);
    const k2 = f(a + h/2*k1[0], w + h/2*k1[1]);
    const k3 = f(a + h/2*k2[0], w + h/2*k2[1]);
    const k4 = f(a + h*k3[0],  w + h*k3[1]);
    return [ a + h/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]),
             w + h/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]) ];
  }
  // 車の位置(図に合わせて左回りに昇る): x=−R sinα, y=−R cosα (中心が原点)
  const posOf = a => [ -S.R*Math.sin(a), -S.R*Math.cos(a) ];
  const velOf = (a,w) => [ -S.R*w*Math.cos(a), S.R*w*Math.sin(a) ];

  let leftSurface = false;
  function advance(dt) {
    const h = 0.0008;
    let n = Math.max(1, Math.ceil(dt/h));
    for (let i=0; i<n; i++) {
      if (S.phase === 'circle') {
        const prevW = S.w;
        [S.a, S.w] = rk4(S.a, S.w, h);
        const v = S.R*S.w;
        const N = S.m*(v*v/S.R + S.g*Math.cos(S.a));
        // 折り返し(v=0)の検出 — 吹き出し用(往復のたびに記録)
        if ((prevW > 0 && S.w <= 0) || (prevW < 0 && S.w >= 0)) S.turnT = performance.now();
        // 逆戻り検出
        if (!S.reversed && prevW > 0 && S.w <= 0 && !S.passedTop) {
          S.reversed = true; S.aMax = S.a;
          setMsg(`v = 0 になり逆戻り!(\\(v^2 = v_0^2 + 2gR(\\cos\\alpha-1) = 0\\) より \\(\\cos\\alpha = 1 - \\frac{${fmtN(S.n)}}{2}\\) → α = ${deg(S.aMax).toFixed(1)}°)そのまま往復運動します`, 'var(--series-v)');
        }
        // 最高点通過の検出(周回ごとに吹き出し用の時刻を記録)
        if (S.aPrevStep < Math.PI && S.a >= Math.PI) S.topT = performance.now();
        S.aPrevStep = S.a;
        // 最高点通過 → 一周成功
        if (!S.passedTop && S.a >= Math.PI) {
          S.passedTop = true;
          const Ntop = S.m*S.g*(S.n - 5);
          setMsg(`最高点を通過!一周成功 🎉 (最高点で \\(N = \\frac{m}{R}(v_0^2 - 5gR) = (${fmtN(S.n)}-5)mg = ${Math.max(0,Ntop).toFixed(2)}\\,\\mathrm{N} \\ge 0\\))`, 'var(--good)');
        }
        if (S.a >= 2*Math.PI) { S.a -= 2*Math.PI; S.aPrevStep = S.a; }
        // N=0 で離脱
        if (Math.cos(S.a) < 0 && N <= 0) {
          S.phase = 'projectile'; S.detachA = S.a; leftSurface = false;
          S.detachT = performance.now();
          [S.px, S.py] = posOf(S.a); [S.vx, S.vy] = velOf(S.a, S.w);
          S.trail = [[S.px,S.py]];
          setMsg(`\\(N = \\frac{m}{R}\\bigl\\{v_0^2 + gR(3\\cos\\alpha - 2)\\bigr\\} = 0\\) → \\(\\cos\\alpha = \\frac{2-${fmtN(S.n)}}{3}\\) → α = ${deg(S.detachA).toFixed(1)}° で面から離れて放物運動!`, 'var(--bad)');
        }
      } else if (S.phase === 'projectile') {
        S.vy -= S.g*h;
        S.px += S.vx*h; S.py += S.vy*h;
        const r = Math.hypot(S.px, S.py);
        if (r < 0.98*S.R) leftSurface = true;
        if (i % 25 === 0) S.trail.push([S.px, S.py]);
        if (leftSurface && r >= S.R) {
          const s = S.R/r; S.px *= s; S.py *= s;
          S.trail.push([S.px,S.py]);
          S.phase = 'landed'; S.running = false; updatePlayBtn();
          setMsg(`面に衝突して着地(離脱角 α = ${deg(S.detachA).toFixed(1)}°)`, 'var(--text-2)');
          break;
        }
      } else break;
    }
  }

  const deg = r => r*180/Math.PI;

  // ---------- アニメ描画 ----------
  function drawAnim() {
    const {ctx, W, H} = A;
    ctx.clearRect(0,0,W,H);
    // 画面が狭いときは円を縮小して収める(通常は168px)
    const Rpx = Math.max(80, Math.min(168, W/2 - 47, (H - 95)/2));
    const kf = Rpx/168;                       // 縮尺に合わせてベクトル長も調整
    const cx = W/2, cy = H/2 - 10, sc = Rpx/S.R;
    const X = x => cx + x*sc, Y = y => cy - y*sc;

    // 視点(非慣性系=車と一緒に回る観測者):世界座標を +α 回転して車を最下点に固定
    const aEff = currentAngleForDraw();
    const onSurf = (S.phase!=='projectile' && S.phase!=='landed');
    const rot = S.viewRot && onSurf;
    const va = rot ? aEff : 0;
    const CAv = Math.cos(va), SAv = Math.sin(va);
    const TRp = (x,y) => [x*CAv - y*SAv, x*SAv + y*CAv];

    // 円筒面(壁)
    ctx.lineWidth = 7; ctx.strokeStyle = css('--border');
    ctx.beginPath(); ctx.arc(cx, cy, Rpx+4, 0, 2*Math.PI); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = css('--text-3');
    ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 2*Math.PI); ctx.stroke();
    // 地面(非慣性系では傾いて見える)
    {
      const gy = -(Rpx+8)/sc, gx = (Rpx+25)/sc;
      const g1 = TRp(-gx, gy), g2 = TRp(gx, gy);
      ctx.strokeStyle = css('--text-1'); ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(X(g1[0]), Y(g1[1])); ctx.lineTo(X(g2[0]), Y(g2[1])); ctx.stroke();
      // 左端に「地面」ラベル
      ctx.fillStyle = css('--text-1'); ctx.font = 'bold 12px sans-serif';
      const glx = Math.max(4, Math.min(W-30, X(g1[0])+2));
      const gly = Math.max(12, Math.min(H-4, Y(g1[1])+16));
      ctx.fillText('地面', glx, gly);
    }

    // 中心 O と最下点(スタート位置)への基準線
    ctx.fillStyle = css('--text-2');
    ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, 2*Math.PI); ctx.fill();
    ctx.font = '12px sans-serif'; ctx.fillText('O', cx+6, cy-4);
    ctx.setLineDash([4,4]); ctx.strokeStyle = css('--text-3');
    {
      const rf = TRp(0, -S.R);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(X(rf[0]), Y(rf[1])); ctx.stroke();
    }

    // 現在角の半径線
    let carP;
    if (S.phase === 'projectile' || S.phase === 'landed') carP = [S.px, S.py];
    else carP = TRp(...posOf(aEff));
    const cpx = X(carP[0]), cpy = Y(carP[1]);
    if (S.phase !== 'projectile' && S.phase !== 'landed') {
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cpx, cpy); ctx.stroke();
      ctx.setLineDash([]);
      // α の弧
      const start = Math.PI/2 - va, end = Math.PI/2 + aEff - va; // 画面角(視点回転を反映)
      ctx.strokeStyle = css('--text-2'); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, 34, start, end); ctx.stroke();
      ctx.fillStyle = css('--text-1'); ctx.font = 'italic 15px KaTeX_Math, serif';
      ctx.fillText('α', cx + 48*Math.cos(start + aEff/2) - 4, cy + 48*Math.sin(start + aEff/2) + 4);
      // R ラベル
      ctx.font = 'italic 13px KaTeX_Math, serif'; ctx.fillStyle = css('--text-2');
      ctx.fillText('R', (cx+cpx)/2 + 8, (cy+cpy)/2);
    }
    ctx.setLineDash([]);

    // 放物運動の軌跡
    if (S.trail.length > 1) {
      ctx.strokeStyle = css('--series-v'); ctx.globalAlpha = 0.45; ctx.lineWidth = 2;
      ctx.beginPath();
      S.trail.forEach((p,i)=>{ const x=X(p[0]), y=Y(p[1]); i?ctx.lineTo(x,y):ctx.moveTo(x,y); });
      ctx.stroke(); ctx.globalAlpha = 1;
    }

    // ---- 力・速度ベクトル ----
    const ghost = (S.phase==='scrub' && !S.scrubOK);
    const {vNow, NNow} = currentVN();
    // 力のスケール: 基本は mg=40px。ただし最下点の N(最大値)が 140px を超えるなら全体を縮小
    const Nmax = S.m*(v0()**2/S.R + S.g);              // N(α=0)
    const fScale = Math.min(40*kf/(S.m*S.g), 140*kf/Math.max(Nmax,1e-9));
    const vScale = 60*kf/Math.max(v0(),1e-9); // v0 を60px×縮尺に
    if (!ghost) {
      // mg(下向き。非慣性系では傾いて見える)
      if (S.showF){
        const gv = TRp(0, -1), L = S.m*S.g*fScale;
        arrow(ctx, cpx, cpy, cpx + gv[0]*L, cpy - gv[1]*L, css('--mg-col'), 'mg');
      }
      if (S.phase !== 'projectile' && S.phase !== 'landed') {
        // N(中心向き)
        const nx = (cx-cpx), ny = (cy-cpy), nl = Math.hypot(nx,ny);
        const Nlen = NNow*fScale;   // 上限で切らず、常に N に比例した長さ
        if (S.showF && NNow > 1e-6) arrow(ctx, cpx, cpy, cpx + nx/nl*Nlen, cpy + ny/nl*Nlen, css('--series-N'), 'N');
        // v(接線・始点は車の外)— 非慣性系では車は静止して見えるので描かない
        if (!rot){
          const tv = velOf(aEff, 1); const tl = Math.hypot(tv[0],tv[1]);
          const sgn = (S.phase==='circle' && S.w<0) ? -1 : 1;
          const vlen = Math.min(Math.abs(vNow)*vScale, 110);
          if (Math.abs(vNow) > 1e-3 && S.phase!=='ready'){
            const ux = sgn*tv[0]/tl, uy = -sgn*tv[1]/tl;   // 画面上の単位ベクトル
            const sx = cpx + ux*20, sy = cpy + uy*20;       // 車の前方 20px から描く
            arrow(ctx, sx, sy, sx + ux*vlen, sy + uy*vlen, css('--series-v'), 'v');
          }
        }
        // 遠心力(非慣性系のみ現れる見かけの力)
        if (S.showF && rot && isFinite(vNow)){
          const Fc = S.m*vNow*vNow/S.R;
          if (Fc > 1e-6){
            const ox = (cpx-cx), oy = (cpy-cy), ol = Math.hypot(ox,oy)||1;
            const ux2 = ox/ol, uy2 = oy/ol;
            // キャンバスの端で切らないよう、外向きに使える長さを計算
            let avail = 1e9;
            if (ux2 >  1e-6) avail = Math.min(avail, (W-8-cpx)/ux2);
            if (ux2 < -1e-6) avail = Math.min(avail, (8-cpx)/ux2);
            if (uy2 >  1e-6) avail = Math.min(avail, (H-8-cpy)/uy2);
            if (uy2 < -1e-6) avail = Math.min(avail, (8-cpy)/uy2);
            const L = Math.min(Fc*fScale, Math.max(34, avail));
            ctx.lineWidth = 3;
            arrow(ctx, cpx, cpy, cpx + ux2*L, cpy + uy2*L, css('--bad'), '');
            ctx.fillStyle = css('--bad'); ctx.font = 'bold 12.5px sans-serif';
            const lx = Math.max(4, Math.min(W-92, cpx + ux2*L*0.6 + (ux2>=0?8:-90)));
            const ly = Math.max(14, Math.min(H-6, cpy + uy2*L*0.6 + 4));
            ctx.fillText('遠心力 mv²/R', lx, ly);
          }
        }
      } else {
        const sp = Math.hypot(S.vx,S.vy);
        if (sp>1e-3 && S.phase==='projectile'){
          const ux = S.vx/sp, uy = -S.vy/sp;
          const sx = cpx + ux*20, sy = cpy + uy*20;
          const vlen = Math.min(sp*vScale, 110);
          arrow(ctx, sx, sy, sx + ux*vlen, sy + uy*vlen, css('--series-v'), 'v');
        }
      }
    }

    // ---- 車 ----
    ctx.save();
    ctx.translate(cpx, cpy);
    let ang;
    if (S.phase==='projectile' && Math.hypot(S.vx,S.vy)>1e-3)
      ang = Math.atan2(-S.vy, S.vx);           // 飛行中は速度方向に向ける
    else ang = Math.atan2(cx-cpx, cpy-cy);     // タイヤ側(局所+y)が半径方向外向き=面に接する
    ctx.rotate(ang);
    ctx.globalAlpha = ghost ? 0.3 : 1;
    ctx.fillStyle = css('--text-1');
    roundRect(ctx, -13, -11, 26, 9, 3); ctx.fill();   // 車体(面側にタイヤ)
    ctx.beginPath(); ctx.arc(-7, -2.2, 3.4, 0, 2*Math.PI); ctx.arc(7, -2.2, 3.4, 0, 2*Math.PI); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();

    if (ghost) {
      ctx.fillStyle = css('--bad'); ctx.font = 'bold 13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('この角度には到達できない(v²<0 または N<0)', cx, cy - Rpx - 14);
      ctx.textAlign='left';
    }

    // ---- 観測者(棒人間) ----
    if (S.showObs){
      const sM = 40*kf;
      // 外の観測者:地面の上(円の右外)。非慣性系では回って見える
      const gpos = TRp((Rpx+26)/sc, -(Rpx+8)/sc);
      const gup = TRp(0,1);
      const gx2=X(gpos[0]), gy2=Y(gpos[1]);
      const actA = !S.viewRot;
      drawStickman(ctx, gx2, gy2, gup[0], -gup[1], sM, actA?css('--series-v'):css('--text-3'), actA?2.4:1.7);
      ctx.font = actA?'bold 11px sans-serif':'10.5px sans-serif';
      ctx.fillStyle = actA?css('--series-v'):css('--text-3');
      ctx.textAlign='center';
      {
        const gtxt='外の観測者'+(actA?'(いまの視点)':'');
        const ghw=ctx.measureText(gtxt).width/2+4;
        ctx.fillText(gtxt, Math.max(ghw,Math.min(W-ghw,gx2)), Math.max(12,Math.min(H-4,gy2+15)));
      }
      // 一緒に回る観測者:車のすぐ後ろの面の上
      if (onSurf){
        const op = TRp(...posOf(aEff-0.18));
        const ox2=X(op[0]), oy2=Y(op[1]);
        const ovx=cx-ox2, ovy=cy-oy2, ovl=Math.hypot(ovx,ovy)||1;
        const actB = S.viewRot;
        drawStickman(ctx, ox2, oy2, ovx/ovl, ovy/ovl, sM*0.9, actB?css('--series-v'):css('--text-3'), actB?2.4:1.7);
        ctx.font = actB?'bold 11px sans-serif':'10.5px sans-serif';
        ctx.fillStyle = actB?css('--series-v'):css('--text-3');
        {
          const btxt='一緒に回る観測者'+(actB?'(いまの視点)':'');
          const bhw=ctx.measureText(btxt).width/2+4;
          ctx.fillText(btxt, Math.max(bhw,Math.min(W-bhw,ox2+ovx/ovl*sM*1.25)),
            Math.max(12,Math.min(H-4,oy2+ovy/ovl*sM*1.25)));
        }
      }
      ctx.textAlign='left';
    }

    // ---- 運動方程式(慣性系)/力のつりあい(非慣性系)の表示(キャンバス下の固定ボックス) ----
    if (!ghost) updateEqBox(rot, vNow, aEff, onSurf);
    if (rot){
      ctx.fillStyle = css('--bad'); ctx.font = 'bold 12.5px sans-serif'; ctx.textAlign='center';
      ctx.fillText('非慣性系では「遠心力」という見かけの力が現れる!', cx, 16);
      ctx.textAlign='left';
    }
    if (S.viewRot && !onSurf){
      ctx.fillStyle = css('--text-3'); ctx.font = '11.5px sans-serif'; ctx.textAlign='center';
      ctx.fillText('(面から離れて円運動でなくなったので、慣性系で表示中)', cx, 16);
      ctx.textAlign='left';
    }

    // ---- 車の吹き出し ----
    const nowT = performance.now();
    let bub = null;
    if (S.phase === 'projectile') {
      bub = (nowT - S.detachT < 300) ? ['離れた!', css('--bad')] : ['斜方投射中', css('--series-v')];
    } else if (S.phase === 'circle' && S.topT && nowT - S.topT < 300) {
      bub = ['宙返り成功!', css('--good')];
    } else if (S.phase === 'circle' && S.turnT && nowT - S.turnT < 300) {
      bub = ['折り返し', css('--series-v')];
    }
    if (bub) drawCarBubble(ctx, cpx, cpy, cx, cy, bub[0], bub[1], W, H);
    // v0 矢印(スタート前・始点は車の外=進行方向の前方)
    if (S.phase==='ready') {
      const sx = cpx - 20, sy = cpy - 6;
      arrow(ctx, sx, sy, sx - Math.min(v0()*vScale,110), sy, css('--series-v'), 'v₀');
    }
  }

  // 運動方程式(慣性系)/力のつりあい(非慣性系)の固定ボックス(キャンバスの下)
  let eqKey='';
  function updateEqBox(rot, vNow, aEff, onSurf){
    const box=$('eqBox');
    const key = !onSurf ? 'off' : (rot ? 'rot' : 'in');
    if (key !== eqKey){
      eqKey = key;
      box.classList.toggle('rot', key==='rot');
      if (key==='off'){
        $('eqTitle').textContent='【慣性系】面から離れた後';
        $('eqMain').textContent='はたらく力は重力 mg だけ → 放物運動';
        $('eqNote').textContent='';
      } else if (key==='rot'){
        $('eqTitle').textContent='【非慣性系】車は静止して見える → 力のつりあい!';
        $('eqMain').innerHTML='<span id="eqTex"></span>';
        if (window.katex)
          katex.render('\\text{半径方向: }\\;\\; N \\;=\\; \\underbrace{m\\dfrac{v^2}{R}}_{\\text{遠心力}} \\;+\\; mg\\cos\\alpha', $('eqTex'), {throwOnError:false});
        else $('eqMain').textContent='半径方向: N = mv²/R(遠心力) + mg cosα';
        $('eqNote').textContent='※ 遠心力は、回転する観測者だけが感じる見かけの力(慣性力)。慣性系には存在しない!';
      } else {
        $('eqTitle').textContent='【慣性系】円運動している(加速度あり) → 運動方程式!';
        $('eqMain').innerHTML='<span id="eqTex"></span>';
        if (window.katex)
          katex.render('\\text{向心方向: }\\;\\; m\\dfrac{v^2}{R} \\;=\\; N \\;-\\; mg\\cos\\alpha', $('eqTex'), {throwOnError:false});
        else $('eqMain').textContent='向心方向: mv²/R = N − mg cosα';
        $('eqNote').textContent='※ 慣性系に「遠心力」は存在しない!\u3000(ma = 向心方向の合力)';
      }
    }
    if (key==='off'){ $('eqNum').textContent=''; return; }
    const v2=isFinite(vNow)?vNow*vNow:0;
    const mv2r=S.m*v2/S.R, mgcos=S.m*S.g*Math.cos(aEff), NN=mv2r+mgcos;
    $('eqNum').textContent = key==='rot'
      ? 'いま: '+NN.toFixed(1)+' = '+mv2r.toFixed(1)+' + ('+mgcos.toFixed(1)+')  → つりあっている'
      : 'いま: '+mv2r.toFixed(1)+' = '+NN.toFixed(1)+' − ('+mgcos.toFixed(1)+')';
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

  // 車に付く吹き出し(円の中心方向に配置し、しっぽが車を指す)
  function drawCarBubble(ctx, tx, ty, cx, cy, text, color, W, H){
    let dx = cx - tx, dy = cy - ty, L = Math.hypot(dx, dy);
    if (L < 30){ dx = 0; dy = -1; L = 1; }
    const ux = dx/L, uy = dy/L;
    ctx.font = 'bold 13px sans-serif';
    // 幅は最長の「斜方投射中」に合わせて固定(途中で箱の長さが変わらないように)
    const tw = Math.max(ctx.measureText(text).width, ctx.measureText('斜方投射中').width);
    const bw = tw+20, bh = 27;
    let bx = tx + ux*62, by = ty + uy*62;
    bx = Math.max(bw/2+4, Math.min(W-bw/2-4, bx));
    by = Math.max(bh/2+4, Math.min(H-bh/2-4, by));
    // 本体
    ctx.fillStyle = css('--card'); ctx.strokeStyle = color; ctx.lineWidth = 1.6;
    roundRect(ctx, bx-bw/2, by-bh/2, bw, bh, 8);
    ctx.fill(); ctx.stroke();
    // しっぽ(車側の辺から車のすぐ外まで)
    let vx = tx-bx, vy = ty-by; const vl = Math.hypot(vx,vy)||1; vx/=vl; vy/=vl;
    const tX = Math.abs(vx)>1e-6 ? (bw/2)/Math.abs(vx) : 1e9;
    const tY = Math.abs(vy)>1e-6 ? (bh/2)/Math.abs(vy) : 1e9;
    const t = Math.min(tX, tY) - 2;                 // 縁の少し内側
    const baseX = bx + vx*t, baseY = by + vy*t;
    const pxn = -vy, pyn = vx;
    const ax = tx - vx*14, ay = ty - vy*14;         // 車の少し外側(吹き出し寄り)
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(baseX + pxn*6, baseY + pyn*6);
    ctx.lineTo(baseX - pxn*6, baseY - pyn*6);
    ctx.closePath();
    ctx.fillStyle = css('--card'); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ax, ay); ctx.lineTo(baseX + pxn*6, baseY + pyn*6);
    ctx.moveTo(ax, ay); ctx.lineTo(baseX - pxn*6, baseY - pyn*6);
    ctx.stroke();
    // 文字
    ctx.fillStyle = color; ctx.textAlign = 'center';
    ctx.fillText(text, bx, by+4.5);
    ctx.textAlign = 'left';
  }
  function roundRect(ctx,x,y,w,h,r){
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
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
      ctx.font='italic 14.5px KaTeX_Math, "Times New Roman", serif';
      ctx.fillText(label, x2+ux*12-4, y2+uy*12+4);
    }
  }

  // 現在の描画用角度・v・N
  function currentAngleForDraw(){
    if (S.phase==='circle') return S.a;
    if (S.phase==='scrub' || S.phase==='ready') return S.a;
    return S.a;
  }
  function currentVN(){
    if (S.phase==='circle'){
      const v = Math.abs(S.R*S.w);
      return { vNow:v, NNow: S.m*((S.R*S.w)**2/S.R + S.g*Math.cos(S.a)) };
    }
    if (S.phase==='projectile') return { vNow: Math.hypot(S.vx,S.vy), NNow: 0 };
    if (S.phase==='landed') return { vNow: 0, NNow: 0 };
    // ready / scrub: 理論値
    const v2 = vTh2(S.a);
    return { vNow: v2>0?Math.sqrt(v2):0, NNow: v2>=0?NThRaw(S.a):NaN };
  }
  // グラフ上のマーカー位置(0..2π)
  function markerAlpha(){
    if (S.phase==='projectile'||S.phase==='landed') return S.detachA;
    let a = S.a % (2*Math.PI);
    if (a < 0) a += 2*Math.PI;
    return a;
  }

  // ---------- グラフ描画 ----------
  function drawGraph(G, kind, tipEl) {
    const {ctx, W, H} = G;
    ctx.clearRect(0,0,W,H);
    const mL=46, mR=14, mT=10, mB=28;
    const pw = W-mL-mR, ph = H-mT-mB;
    const stop = alphaStop();

    // yスケール
    let ymin, ymax;
    if (kind==='N'){
      const Nbot = S.m*S.g*(S.k*S.k+1);
      const Ntop = S.m*S.g*(S.k*S.k-5);
      ymax = Nbot*1.06; ymin = Math.min(0, Ntop*1.1, NThRaw(Math.PI)*1.1);
      if (ymin===0) ymin = -0.08*ymax;
    } else {
      ymax = Math.max(v0()*1.12, 0.5); ymin = 0;
    }
    const xOf = a => mL + a/(2*Math.PI)*pw;
    const yOf = v => mT + (ymax-v)/(ymax-ymin)*ph;

    // N<0 の網掛け
    if (kind==='N' && ymin<0){
      ctx.fillStyle = css('--shade');
      ctx.fillRect(mL, yOf(0), pw, mT+ph-yOf(0));
    }
    // グリッド + x軸ラベル
    ctx.strokeStyle = css('--grid'); ctx.lineWidth=1;
    ctx.fillStyle = css('--text-3'); ctx.font='11px sans-serif'; ctx.textAlign='center';
    for (let d=0; d<=360; d+=30){
      const x = xOf(d*Math.PI/180);
      ctx.beginPath(); ctx.moveTo(x,mT); ctx.lineTo(x,mT+ph); ctx.stroke();
      if (d % 60 === 0) ctx.fillText(d+'°', x, H-8);
    }
    // y軸 目盛
    ctx.textAlign='right';
    const yticks = niceTicks(ymin, ymax, 5);
    yticks.forEach(t=>{
      const y=yOf(t);
      if (y<mT-1||y>mT+ph+1) return;
      ctx.strokeStyle = css('--grid');
      ctx.beginPath(); ctx.moveTo(mL,y); ctx.lineTo(mL+pw,y); ctx.stroke();
      ctx.fillText(fmt(t), mL-6, y+4);
    });
    // ゼロ線
    if (ymin<0){
      ctx.strokeStyle = css('--text-3'); ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(mL,yOf(0)); ctx.lineTo(mL+pw,yOf(0)); ctx.stroke();
    }
    // 軸ラベル
    ctx.save(); ctx.translate(13, mT+ph/2); ctx.rotate(-Math.PI/2); ctx.textAlign='center';
    ctx.fillStyle=css('--text-2');
    ctx.fillText(kind==='N'?'N [N]':'v [m/s]', 0, 0); ctx.restore();
    ctx.textAlign='center';

    // 90°・180°・270°の目印
    ctx.setLineDash([3,4]); ctx.strokeStyle=css('--text-3'); ctx.lineWidth=1;
    [Math.PI/2, Math.PI, 3*Math.PI/2].forEach(aa=>{
      ctx.beginPath(); ctx.moveTo(xOf(aa),mT); ctx.lineTo(xOf(aa),mT+ph); ctx.stroke();
    });
    ctx.setLineDash([]);

    // 曲線
    const col = kind==='N' ? css('--series-N') : css('--series-v');
    const f = kind==='N' ? NThRaw : (a=>{const s=vTh2(a); return s>0?Math.sqrt(s):NaN;});
    // 実線: 到達できる範囲 [0, αstop] と [360°−αstop, 360°]
    plotCurve(ctx, f, 0, stop.a, xOf, yOf, col, false, mT, ph);
    plotCurve(ctx, f, 2*Math.PI - stop.a, 2*Math.PI, xOf, yOf, col, false, mT, ph);
    // 破線: 到達できない範囲(理論的延長)
    if (stop.a < Math.PI - 1e-6) plotCurve(ctx, f, stop.a, 2*Math.PI - stop.a, xOf, yOf, col, true, mT, ph);

    // 限界角の縦線と吹き出しラベル
    if (stop.type !== 'loop'){
      const x = xOf(stop.a);
      ctx.setLineDash([5,4]); ctx.strokeStyle = css('--bad'); ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(x,mT); ctx.lineTo(x,mT+ph); ctx.stroke();
      // 対称な限界角(360°−αstop)にも線だけ引く
      const x2 = xOf(2*Math.PI - stop.a);
      ctx.beginPath(); ctx.moveTo(x2,mT); ctx.lineTo(x2,mT+ph); ctx.stroke();
      ctx.setLineDash([]);
      // 吹き出し
      ctx.font='bold 11.5px sans-serif'; ctx.textAlign='left';
      const text = (stop.type==='N0'?'N = 0':'v = 0') + '    ' + deg(stop.a).toFixed(1)+'°';
      const pad=8, bh=20, tw=ctx.measureText(text).width, bw=tw+pad*2;
      const side = (x + 14 + bw > mL+pw) ? -1 : 1;   // 右端に近ければ左側に出す
      const bx = side===1 ? x+14 : x-14-bw;
      const by = mT+3, ay = by+bh/2;
      ctx.fillStyle = css('--card'); ctx.strokeStyle = css('--bad'); ctx.lineWidth=1.3;
      roundRect(ctx,bx,by,bw,bh,6); ctx.fill(); ctx.stroke();
      // しっぽ(縦線を指す)
      const ex = side===1 ? bx : bx+bw, tip = side===1 ? x+2 : x-2;
      ctx.beginPath(); ctx.moveTo(ex,ay-4.5); ctx.lineTo(tip,ay); ctx.lineTo(ex,ay+4.5); ctx.closePath();
      ctx.fillStyle = css('--card'); ctx.fill();
      ctx.beginPath(); ctx.moveTo(ex+(side===1?1:-1),ay-4.5); ctx.lineTo(tip,ay); ctx.lineTo(ex+(side===1?1:-1),ay+4.5);
      ctx.strokeStyle = css('--bad'); ctx.stroke();
      ctx.fillStyle = css('--bad');
      ctx.fillText(text, bx+pad, by+14.5);
    }

    // 現在位置マーカー
    if (S.phase!=='ready' || true){
      const ma = markerAlpha();
      if (ma!=null && ma<=2*Math.PI+1e-6){
        const val = kind==='N'
          ? (S.phase==='circle' ? currentVN().NNow : (S.phase==='projectile'||S.phase==='landed' ? 0 : NThRaw(ma)))
          : (S.phase==='circle' ? currentVN().vNow : (S.phase==='projectile' ? NaN : (vTh2(ma)>0?Math.sqrt(vTh2(ma)):NaN)));
        if (isFinite(val)){
          const x=xOf(ma), y=yOf(val);
          ctx.beginPath(); ctx.arc(x,y,5.5,0,2*Math.PI);
          ctx.fillStyle = col; ctx.fill();
          ctx.lineWidth=2; ctx.strokeStyle=css('--card'); ctx.stroke();
        }
      }
    }
    ctx.textAlign='left';

    // ホバー
    G.hover = (px) => {
      const a = Math.min(2*Math.PI, Math.max(0, (px-mL)/pw*2*Math.PI));
      const v = f(a);
      return {a, v, x:xOf(a), y:isFinite(v)?yOf(v):null};
    };
  }
  function plotCurve(ctx, f, a0, a1, xOf, yOf, col, dashed, mT, ph){
    ctx.strokeStyle = col; ctx.lineWidth = dashed?1.6:2.4;
    ctx.globalAlpha = dashed?0.45:1;
    ctx.setLineDash(dashed?[5,5]:[]);
    ctx.beginPath();
    let started=false;
    const n=140;
    for (let i=0;i<=n;i++){
      const a=a0+(a1-a0)*i/n, v=f(a);
      if (!isFinite(v)){started=false; continue;}
      let y=yOf(v);
      y=Math.max(mT-0.5, Math.min(mT+ph+0.5, y));
      const x=xOf(a);
      started?ctx.lineTo(x,y):ctx.moveTo(x,y); started=true;
    }
    ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1;
  }
  function niceTicks(min,max,n){
    const span=max-min, step0=span/n, mag=Math.pow(10,Math.floor(Math.log10(step0)));
    const step=[1,2,2.5,5,10].map(s=>s*mag).find(s=>span/s<=n+1)||mag*10;
    const t=[]; for(let v=Math.ceil(min/step)*step; v<=max+1e-9; v+=step) t.push(v);
    return t;
  }
  const fmt = v => Math.abs(v)>=100?v.toFixed(0):(Math.abs(v)>=10?v.toFixed(0):v.toFixed(1)).replace('-0.0','0.0');
  const fmtN = n => (Math.round(n*10)/10).toString().replace(/\.0$/,'');

  // ---------- UI ----------
  function tex(el){
    if (window.renderMathInElement){
      try{ renderMathInElement(el, {delimiters:[{left:'\\(', right:'\\)', display:false}], throwOnError:false}); return; }catch(e){}
    }
    el.innerHTML = el.innerHTML.replace(/\\\((.*?)\\\)/g, '$1'); // KaTeX未読込時のフォールバック
  }
  function setMsg(t, color){ const m=$('msg'); m.innerHTML=t; m.style.color=color||'var(--text-1)'; tex(m); }
  function updateV0Label(){
    const el=$('v0tex');
    if (window.katex) katex.render(`v_0 = \\sqrt{${fmtN(S.n)}\\,gR}`, el, {throwOnError:false});
    else el.textContent = `v₀ = √(${fmtN(S.n)}×gR)`;
  }
  function updatePlayBtn(){
    const b=$('playBtn');
    b.textContent = S.running ? '❚❚ 一時停止' : '▶ スタート';
    $('slowBtn').classList.toggle('on', S.slow);
  }

  function updateRegime(){
    const n=S.n, stop=alphaStop(), ns=fmtN(n);
    let t;
    if (n < 2-1e-9)
      t = `いまの \\(v_0 = \\sqrt{${ns}gR}\\) は \\(\\sqrt{2gR}\\) 未満<br>→ \\(v^2 = v_0^2 + 2gR(\\cos\\alpha-1) = 0\\) より \\(\\cos\\alpha = 1 - \\frac{${ns}}{2}\\)、α = ${deg(stop.a).toFixed(1)}° で v = 0 になり逆戻り(N は常に正)`;
    else if (n < 5-1e-9)
      t = `いまの \\(v_0 = \\sqrt{${ns}gR}\\) は \\(\\sqrt{2gR}\\) と \\(\\sqrt{5gR}\\) の間<br>→ \\(N = \\frac{m}{R}\\bigl\\{v_0^2 + gR(3\\cos\\alpha - 2)\\bigr\\} = 0\\) より \\(\\cos\\alpha = \\frac{2gR - v_0^2}{3gR} = \\frac{2-${ns}}{3}\\)、α = ${deg(stop.a).toFixed(1)}° で面から離れる`;
    else
      t = `いまの \\(v_0 = \\sqrt{${ns}gR}\\) は \\(\\sqrt{5gR}\\) 以上<br>→ 一周できる!(最高点で \\(N = \\frac{m}{R}(v_0^2 - 5gR) = (${ns}-5)mg = ${(S.m*S.g*(n-5)).toFixed(2)}\\,\\mathrm{N} \\ge 0\\))`;
    const el=$('regime'); el.innerHTML = t; tex(el);
  }

  function reset(){
    S.phase='ready'; S.a=0; S.w=0; S.trail=[]; S.running=false;   // スロー設定は保持
    S.reversed=false; S.passedTop=false; S.detachA=null; S.aMax=0; S.scrubOK=true;
    S.aPrevStep=0; S.topT=0; S.detachT=0; S.turnT=0;
    $('scrub').value=0; $('scrubval').textContent='0°';
    setMsg(''); updatePlayBtn(); updateRegime();
    $('v0val').textContent = v0().toFixed(2);
  }

  $('playBtn').addEventListener('click', ()=>{
    if (S.running){
      S.running=false;                          // 一時停止(スロー設定は保持)
      updatePlayBtn(); return;
    }
    if (S.phase==='landed'){ reset(); }
    if (S.phase==='ready'){ S.phase='circle'; S.a=0; S.w=v0()/S.R; }
    else if (S.phase==='scrub'){
      if (!S.scrubOK){ reset(); }
      S.phase='circle'; S.w=Math.sqrt(Math.max(0,vTh2(S.a)))/S.R;
    }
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
    drawAnim();
  });
  $('obsBtn').addEventListener('click', ()=>{
    S.showObs = !S.showObs;
    $('obsBtn').textContent = S.showObs ? '観測者を隠す' : '観測者を表示';
    drawAnim();
  });
  function syncViewBtns(){
    $('inertialBtn').classList.toggle('on', !S.viewRot);
    $('rotBtn').classList.toggle('on', S.viewRot);
    drawAnim();
  }
  $('inertialBtn').addEventListener('click', ()=>{ S.viewRot=false; syncViewBtns(); });
  $('rotBtn').addEventListener('click', ()=>{ S.viewRot=true; syncViewBtns(); });

  $('kSlider').addEventListener('input', e=>{
    S.n=parseFloat(e.target.value);
    S.k=Math.sqrt(S.n);
    updateV0Label();
    markPreset(); reset();
  });
  [['Rin','R'],['Min','m'],['Gin','g']].forEach(([id,key])=>{
    $(id).addEventListener('input', e=>{
      const v=parseFloat(e.target.value);
      if (v>0){ S[key]=v; reset(); }
    });
  });
  $('spd').addEventListener('input', e=>{
    S.speed=parseFloat(e.target.value);
    $('spdval').textContent=S.speed.toFixed(1)+'×';
  });
  $('scrub').addEventListener('input', e=>{
    S.running=false; updatePlayBtn();
    const d=parseFloat(e.target.value);
    $('scrubval').textContent=d.toFixed(0)+'°';
    S.phase='scrub'; S.a=d*Math.PI/180;
    S.trail=[]; S.reversed=false; S.passedTop=false; S.detachA=null;
    S.scrubOK = (alphaStop().type==='loop') || S.a <= alphaStop().a + 1e-9 || S.a >= 2*Math.PI - alphaStop().a - 1e-9;
    setMsg(S.scrubOK?'':'', '');
  });

  // プリセット(〇 = n の値)
  const PRESETS = [
    {n:1, label:'√1gR'},
    {n:2, label:'√2gR'},
    {n:3, label:'√3gR'},
    {n:4, label:'√4gR'},
    {n:5, label:'√5gR'},
    {n:6, label:'√6gR'},
  ];
  PRESETS.forEach(p=>{
    const b=document.createElement('button');
    b.textContent=p.label;
    b.addEventListener('click', ()=>{
      S.n=p.n; S.k=Math.sqrt(p.n);
      $('kSlider').value=p.n;
      updateV0Label();
      markPreset(); reset();
    });
    $('presets').appendChild(b);
  });
  function markPreset(){
    [...$('presets').children].forEach((b,i)=>
      b.classList.toggle('on', Math.abs(PRESETS[i].n-S.n)<0.05));
  }
  // しきい値の目盛(スライダー下)
  (function(){
    const t=$('ticks'), min=0.1, max=9.0, W=260, TH=16; // TH: スライダーのつまみ幅
    [[2,'2'],[5,'5']].forEach(([v,l])=>{
      const s=document.createElement('span');
      const px = TH/2 + (v-min)/(max-min)*(W-TH);      // つまみ中心の実位置に合わせる
      s.style.left=(px/W*100)+'%';
      s.textContent='▲\n'+l;
      t.appendChild(s);
    });
  })();

  // グラフのホバー
  function attachHover(cvId, Gref, tipId, kind){
    const cv=$(cvId), tip=$(tipId);
    cv.addEventListener('pointermove', e=>{
      const r=cv.getBoundingClientRect();
      const G = Gref();
      if (!G.hover) return;
      const h=G.hover(e.clientX-r.left);
      const unit = kind==='N'?' N':' m/s';
      tip.style.display='block';
      tip.textContent = `α = ${deg(h.a).toFixed(0)}°,  ${kind==='N'?'N':'v'} = ${isFinite(h.v)?h.v.toFixed(2)+unit:'―(到達不可)'}`;
      const parent=cv.parentElement.getBoundingClientRect();
      tip.style.left=Math.min(e.clientX-parent.left+12, parent.width-150)+'px';
      tip.style.top=(e.clientY-parent.top-28)+'px';
    });
    cv.addEventListener('pointerleave', ()=>{ tip.style.display='none'; });
  }
  attachHover('gN', ()=>GN, 'tipN', 'N');
  attachHover('gV', ()=>GV, 'tipV', 'v');

  // ---------- メインループ ----------
  let last=null;
  function frame(ts){
    if (last==null) last=ts;
    const dt=Math.min((ts-last)/1000, 0.05); last=ts;
    if (S.running) advance(dt*S.speed*(S.slow?0.25:1));  // スロー時は1/4倍速
    // 再生中はαスライダーも連動して動く
    if (S.phase==='circle'){
      const ad = ((S.a % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI);
      $('scrub').value = deg(ad);
      $('scrubval').textContent = deg(ad).toFixed(0)+'°';
    }
    drawAnim();
    drawGraph(GN,'N',$('tipN'));
    drawGraph(GV,'v',$('tipV'));
    // 数値表示
    const {vNow,NNow}=currentVN();
    $('rA').textContent = (S.phase==='projectile'||S.phase==='landed') ? '―' : deg(Math.abs(S.a)).toFixed(1);
    $('rV').textContent = isFinite(vNow)?vNow.toFixed(2):'―';
    $('rN').textContent = (S.phase==='projectile'||S.phase==='landed') ? '0.00' : (isFinite(NNow)?Math.max(NNow,-999).toFixed(2):'―');
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', ()=>{ initCanvases(); });
  initCanvases();
  updateV0Label();
  document.querySelectorAll('.formulas, .gtitle').forEach(tex);
  markPreset(); reset();
  requestAnimationFrame(frame);
})();
