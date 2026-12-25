/* scene3d.js：three.js で装置をかく（esbuild で 1 つにまとめて scene.bundle.js にする）。
   計算はしない。PHY.solve() の結果 D と、PHY.sample() のようす q を受け取って置くだけ。 */
import * as THREE from 'three';
export * as FREE from '../free/scene.js';                    // モード 4「おもしろ装置」
export * as DUO from '../free/duo.js';                      // モード 3「２体運動と運動量保存」

const COL = { bg:'#eef1f4', floor:'#d9d9d6', rail:'#46525f', tie:'#c9b48c', post:'#c8ccd1', ball:'#f2a900', balls:['#f2a900','#8bc34a','#ef6f5e'], vel:'#1663b5',
              U:'#63390c', spring:'#5b6470', plate:'#e9ecef', wall:'#aeb6bf', rough:'#b4451a', roughPl:'#c98a63', rod:'#a9713f', bob:'#54697f', block:'#cfd3d6', smooth:'#dfe3e7', mat:'#8fb7a0', bridge:'#7f8d9b', trail:'#d08b00' };
const R = 0.15, GA = 0.09, RT = 0.022, DROP = Math.sqrt((R+RT)*(R+RT)-GA*GA);   // 2 本のレールの間かくの半分・太さ・中心から下がる高さ
let FLOOR = -0.36;

export function create(host, opt){
  opt = opt || {};
  const cv = host.querySelector('canvas.gl');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: !!opt.keep, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(COL.bg); scene.fog = new THREE.Fog(COL.bg, 45, 95);
  const cam = new THREE.PerspectiveCamera(30, 2, 0.1, 160);
  scene.add(new THREE.HemisphereLight('#ffffff', '#c4c4c0', 1.9));
  const sun = new THREE.DirectionalLight('#fffaf2', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  const M = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r===undefined? 0.6 : r, metalness: m||0 });
  const mats = { rail:M(COL.rail,.35,.35), tie:M(COL.tie,.8), post:M(COL.post,.6), bridge:M(COL.bridge,.4,.3), spring:M(COL.spring,.35,.5),
    plate:M(COL.plate,.6), wall:M(COL.wall,.8), smooth:M(COL.smooth,.5), mat:M(COL.mat,.95) };
  /* 粗い面の模様（つぶつぶ） */
  { const c=document.createElement('canvas'); c.width=256; c.height=96; const x=c.getContext('2d'); x.fillStyle=COL.roughPl; x.fillRect(0,0,256,96);
    let sd=7; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
    for(let i=0;i<1500;i++){ x.fillStyle=rnd()<.5? 'rgba(120,42,12,.75)':'rgba(255,235,214,.6)'; const r=.6+rnd()*1.3; x.beginPath(); x.arc(rnd()*256,rnd()*96,r,0,7); x.fill(); }
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; mats.rough=new THREE.MeshStandardMaterial({map:t,roughness:1}); }
  mats.roughRail=M(COL.rough,1); mats.rod=M(COL.rod,.6); mats.bob=M(COL.bob,.3,.5); mats.block=M(COL.block,.85); mats.ball=new THREE.MeshStandardMaterial({ color: COL.ball, roughness: .28 }); mats.balls=COL.balls.map(c=>new THREE.MeshStandardMaterial({ color:c, roughness:.28 })); mats.ghost=new THREE.MeshStandardMaterial({ color: COL.bob, transparent:true, opacity:.28 }); mats.string=M('#6b5442',.8);
  const ground = new THREE.Group(); scene.add(ground);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 160), M(COL.floor, .95)); floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; ground.add(floor);
  { const g=[], a=(x0,z0,x1,z1)=>g.push(x0,.004,z0,x1,.004,z1); for(let x=-12;x<=44;x++) a(x,-12,x,12); for(let z=-12;z<=12;z++) a(-12,z,44,z);   /* 床の 1 m ごとの線 */
    const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(g,3)); ground.add(new THREE.LineSegments(ge,new THREE.LineBasicMaterial({color:'#c6cbd0',transparent:true,opacity:.75}))); }

  const world = new THREE.Group(); scene.add(world);
  Object.values(mats).flat().forEach(m=>{ if(m.isMaterial) m.shadowSide=THREE.FrontSide; });   /* 球と台が触れる所の影が抜けて白く見えるのを防ぐ */
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), new THREE.MeshStandardMaterial({ color: COL.ball, roughness: .28, shadowSide: THREE.FrontSide })); ball.castShadow = true; scene.add(ball);
  /* 帰りに飛んだ道すじ */
  const pathGeo = new THREE.BufferGeometry(); pathGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3*400), 3));
  const path = new THREE.Points(pathGeo, new THREE.PointsMaterial({ color: COL.trail, size: 5, sizeAttenuation: false })); path.frustumCulled = false; scene.add(path);

  let D = null, springG = null, plateM = null, W = 0, H = 0, box = null, SHADOW = true, dyn = null, vis = 3.9, guides = [];
  const V3 = (x,y,z) => new THREE.Vector3(x,y,z);

  function curveOf(T, s0, s1, side){                    /* レール 1 本の中心線 */
    const n = Math.max(6, Math.ceil((s1-s0)/0.07)), pts = [];
    for(let i=0;i<=n;i++){ const q=T.at(s0+(s1-s0)*i/n), t=V3(q.tx,q.ty,q.tz), u=V3(q.nx,q.ny,0), b=t.clone().cross(u).normalize();
      pts.push(V3(q.x,q.y,q.z).addScaledVector(u,-DROP).addScaledVector(b,side*GA)); }
    return { c:new THREE.CatmullRomCurve3(pts), n };
  }
  function rails(T, s0, s1, mat){
    [-1,1].forEach(k => { const q=curveOf(T,s0,s1,k), g=new THREE.TubeGeometry(q.c, q.n*2, RT, 8, false), m=new THREE.Mesh(g,mat); m.castShadow=true; world.add(m); });
    const N=Math.max(1,Math.round((s1-s0)/0.24)), im=new THREE.InstancedMesh(new THREE.BoxGeometry(.045,.026,.27), mats.tie, N), mt=new THREE.Matrix4();
    for(let i=0;i<N;i++){ const q=T.at(s0+(s1-s0)*(i+.5)/N), t=V3(q.tx,q.ty,q.tz), u=V3(q.nx,q.ny,0), b=t.clone().cross(u).normalize(), p=V3(q.x,q.y,q.z).addScaledVector(u,-DROP-RT-.013);
      mt.makeBasis(t,u,b).setPosition(p); im.setMatrixAt(i,mt); }
    im.castShadow=true; world.add(im);
  }
  function box3(w,h,d,mat,x,y,z){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; world.add(m); return m; }
  /* 基準面の線：水平なレールを通るときの、小球の中心の高さ（計算の h＝0 と同じ。千葉さん 2026-12-23）。レールの真上なので、横から見ると小球の中心を通る */
  const BASE=0;
  let POSTS=[];
  function post(x,yTop,z,r){ const h=yTop-FLOOR; if(h<.05 || (!r && POSTS.some(q=>Math.abs(q[0]-x)<.4 && Math.abs(q[1]-z)<.2))) return; POSTS.push([x,z]); const m=new THREE.Mesh(new THREE.CylinderGeometry(r||.035,r||.035,h,12),mats.post); m.position.set(x,FLOOR+h/2,z); m.castShadow=true; world.add(m); }
  function posts(T,s0,s1,step){ const n=Math.max(1,Math.round((s1-s0)/step)); for(let i=0;i<=n;i++){ const q=T.at(s0+(s1-s0)*i/n); if(q.ny<.3) continue; const e=DROP+RT+.026; post(q.x-q.nx*e, q.y-q.ny*e, q.z); } }
  function dashed(pts, col, d, g){ const ge=new THREE.BufferGeometry().setFromPoints(pts), l=new THREE.Line(ge,new THREE.LineDashedMaterial({color:col,dashSize:d,gapSize:g})); l.computeLineDistances(); world.add(l); return l; }

  /* 粗い面：レールそのものを赤茶色のざらざらに変え、小さな突起と、つぶつぶの板をつける */
  function roughRail(T, s0, s1, on){
    rails(T,s0,s1, on? mats.roughRail : mats.rail);
    const a=T.at(s0); box3(s1-s0,.08,.62, on? mats.rough : mats.smooth, a.x+(s1-s0)/2,-R-.055+a.y,a.z);
    if(!on) return; const N=150, im=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.026), mats.roughRail, N), mt=new THREE.Matrix4(), e=new THREE.Euler(); let sd=11; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
    for(let i=0;i<N;i++){ e.set(rnd()*6,rnd()*6,rnd()*6); const k=i%3; mt.makeRotationFromEuler(e).setPosition(a.x+rnd()*(s1-s0), k<2? a.y-DROP+.012 : a.y-R-.012, k<2? a.z+(k?1:-1)*GA+(rnd()-.5)*.03 : a.z+(rnd()-.5)*.58); im.setMatrixAt(i,mt); } im.castShadow=true; world.add(im);
  }
  function loops(T, C, Rs){ let li=0; T.segs.forEach((q,i) => { if(q.tag.indexOf('loop')) return; const Rr=(Rs||C.loops)[li++], p=T.at(T.st[i]), z=p.z-.34, top=2*Rr+DROP+RT;     /* 宙返りの支え：うしろの柱と、頂上への腕 */
      post(p.x,top+.05,z,.045); const m=p.z+C.shift/2; box3(.06,.05,m-z+.14,mats.post,p.x,top+.045,(m+z)/2+.02); }); }
  /* ばねの太さ：ばね定数が大きいほど太い（2026-10-16 千葉さんの決まり。k が 2 倍になるごとに同じだけ太くする）。同じばねの伸び縮みでは変えない */
  function springAt(x1, zs, k, y, sl){   /* sl＝ばねの自然の長さの所（斜面の上にあるとき） */
    const tw=.008+.010*Math.log2(Math.max(100,k)/100), turns=9, pts=[]; for(let i=0;i<=turns*20;i++){ const u=i/(turns*20), a=u*turns*2*Math.PI; pts.push(V3(u,.115*Math.cos(a),.115*Math.sin(a))); }
    springG={ pts, tw, x:-1 }; springG.mesh=new THREE.Mesh(new THREE.BufferGeometry(),mats.spring); springG.mesh.castShadow=true; springG.mesh.position.set(0,y,zs); world.add(springG.mesh);
    plateM=box3(.05,.27,.27,mats.plate,0,y,zs); const wl=box3(.16,1.0,.8,mats.wall,x1+R+.05+.08,y-.36+.5,zs);
    springG.sl=null; if(sl){ const G=new THREE.Group(); G.position.set(sl.x,sl.y,zs); G.rotation.z=Math.atan2(sl.ty,sl.tx); world.add(G); G.add(springG.mesh,plateM,wl); springG.mesh.position.set(0,0,0); plateM.position.set(0,0,0); wl.position.set(D.C.L0+R+.13,.14,0); springG.sl=sl;
      const c=Math.cos(G.rotation.z), n=Math.sin(G.rotation.z), wx=sl.x+c*(D.C.L0+R+.13), wy=sl.y+n*(D.C.L0+R+.13); for(const k of [-.3,.3]) post(wx,wy-.2,zs+k,.05);   /* 壁を支える柱 */ } }
  function finish(sunY){ ground.position.y=FLOOR; sun.position.set((box.x0+box.x1)/2-5, 13, 9); sun.target.position.set((box.x0+box.x1)/2, 0, .5); sun.target.updateMatrixWorld();
    Object.assign(sun.shadow.camera,{left:-(box.x1-box.x0)/2-1.5,right:(box.x1-box.x0)/2+1.5,top:7,bottom:-5,near:2,far:30}); sun.shadow.camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate=true; }
  function clear(){ world.traverse(q => { if(q.geometry) q.geometry.dispose(); }); world.clear(); POSTS=[]; guides=[]; dyn=null; }

  /* ---- モード 2：振り子・宙返り・2 つの台・棒・ばね ---- */
  function build2(d, o){
    D=d; o=o||{}; clear(); FLOOR=D.C.FL; ball.visible=false; path.visible=false; const T=D.T, U=D.U, C=D.C, top=C.H-R, sP=D.sPl;
    rails(T,0,D.sJ[0],mats.rail); T.segs.forEach((q,i)=>{ const a=T.st[i]; if(q.tag==='stand'||q.tag==='flat'||q.tag==='slope'||q.tag==='climb') posts(T,a+.06,a+q.len-.06,1.0); }); loops(T,C);
    const xl=D.xP, xr=D.xp+C.Xe, xw=U.at(D.sD).x; rails(U,D.sD,U.len,mats.rail); posts(U,D.sD+.35,U.len-.05,.8);
    { const p=[], j=T.st.indexOf(D.sJ[0]), L=T.segs[j].len; for(let i=0;i<=40;i++){ const q=T.segs[j].at(L*i/40); p.push(V3(q.x,q.y,q.z)); } dashed(p,'#69717d',.12,.09); }   /* 飛ぶ道すじ */
    box3(D.xe-xl,top-FLOOR,.9,mats.block,(xl+D.xe)/2,(top+FLOOR)/2,D.z); box3(xw-xr,top-FLOOR,.9,mats.block,(xr+xw)/2,(top+FLOOR)/2,D.z);
    { const a=xr+(D.sr0), L=C.rough, on=D.v.mu>0; box3(L,.02,.9,on? mats.rough : mats.smooth,a+L/2,top+.004,D.z); if(on){ const N=170, im=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.024),mats.roughRail,N), mt=new THREE.Matrix4(), e=new THREE.Euler(); let sd=5; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; }; for(let i=0;i<N;i++){ e.set(rnd()*6,rnd()*6,rnd()*6); mt.makeRotationFromEuler(e).setPosition(a+rnd()*L,top+.016,D.z+(rnd()-.5)*.86); im.setMatrixAt(i,mt); } world.add(im); box3(L,.14,.012,mats.rough,a+L/2,top-.07,D.z+.456); } }
    springAt(D.xWall,D.z,D.v.k,C.H,D.pS);
    /* 棒（下端の軸のまわりに回る） */
    const rod=new THREE.Group(), rb=new THREE.Mesh(new THREE.BoxGeometry(2*C.w,C.Lr,.2),mats.rod); rb.position.y=C.Lr/2; rb.castShadow=true; rod.add(rb); rod.position.set(D.xp,C.py,D.z); world.add(rod);
    const ax=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.34,20),mats.rail); ax.rotation.x=Math.PI/2; ax.position.copy(rod.position); world.add(ax); box3(.06,C.py-FLOOR,.3,mats.post,D.xp,(C.py+FLOOR)/2,D.z);
    /* 振り子と、はじめの位置のうすい絵 */
    const pv=V3(D.xb,D.yp,0); for(const z of [-.55,.55]) post(D.xb,D.yp+.05,z,.05); box3(.09,.09,1.2,mats.post,D.xb,D.yp+.05,0);
    const bob=new THREE.Mesh(new THREE.SphereGeometry(R,40,28),mats.bob); bob.castShadow=true; world.add(bob);
    const str=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1,8),mats.string); str.castShadow=true; world.add(str);
    const th=-D.v.phi*Math.PI/180, g0=new THREE.Mesh(new THREE.SphereGeometry(R,30,20),mats.ghost), x0=D.xb+C.Lp*Math.sin(th), y0=D.yp-C.Lp*Math.cos(th); g0.position.set(x0,y0,0); world.add(g0);
    guides=[ dashed([V3(x0-.5,y0,0),V3(D.xWall,y0,0)],'#69717d',.12,.09), dashed([V3(x0-.5,BASE,.45),V3(D.xWall,BASE,.45)],COL.U,.16,.12) ];
    { const a=[]; for(let i=0;i<=40;i++){ const q=th*(1-i/40); a.push(V3(D.xb+C.Lp*Math.sin(q),D.yp-C.Lp*Math.cos(q),0)); } dashed(a,'#9aa4ae',.06,.08); }
    dyn={ bob, str, rod, pv, balls:[0,1,2].map(i=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(R,40,28),mats.balls[i]); m.castShadow=true; world.add(m); return m; }) };
    box={ x0:D.xb-C.Lp-.3, x1:D.xWall+.5, y0:FLOOR, y1:D.yp+.2, z0:-.5, z1:D.z+.4 }; vis=4.3; finish();
  }
  function pose2(q){ dyn.bob.position.set(q.P.x,q.P.y,0); const n=V3(q.P.nx,q.P.ny,0), L=D.C.Lp-R; dyn.str.scale.y=L; dyn.str.position.copy(dyn.pv).addScaledVector(n,-L/2); dyn.str.quaternion.setFromUnitVectors(V3(0,1,0),n);
    q.b.forEach((b,i)=>dyn.balls[i].position.set(b.x,b.y,b.z)); dyn.rod.rotation.z=-q.rod.psi; setSpring(q.xs); renderer.shadowMap.needsUpdate=SHADOW; }

  /* はじめに物体を放す手（形は 38_hand.js）。つまんだ形と開いた形の間をつなぐ。h＝{x,y,z,op,away}、null なら隠す */
  let HD=null;
  function makeHand(H){
    const b=s=>{ const t=atob(s), a=new Uint8Array(t.length); for(let i=0;i<t.length;i++) a[i]=t.charCodeAt(i); return a.buffer; }, fl=a=>Float32Array.from(a,x=>x/10000);
    const v=fl(new Int16Array(b(H.v))), d=fl(new Int16Array(b(H.d))), g=new THREE.BufferGeometry(), skin=M('#e2a583',.55), nail=M('#f0c4b0',.35);
    g.setAttribute('position',new THREE.BufferAttribute(v.slice(),3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b(H.f)),1));
    const G=new THREE.Group(), m=new THREE.Mesh(g,skin); m.castShadow=false;   /* 手の影は出さない */ m.frustumCulled=false; G.add(m);
    const nl=H.nails[0].map(q=>{ const n=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),nail); n.scale.set(q[9]*.62,q[9]*.95,q[9]*.22); G.add(n); return n; });
    [[1.56,1.70,.252,.265,'#f6f7f8',0],[1.66,9,.305,.74,'#2f4a6d',-.05]].forEach(q=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(q[3],q[2],q[1]-q[0],36),M(q[4],.8)); c.position.set(q[5]/2,(q[0]+q[1])/2,.03); c.rotation.z=-q[5]/(q[1]-q[0]); c.castShadow=false; G.add(c); });
    scene.add(G); return { G, g, v, d, nl, op:-1 };
  }
  function hand(h, two){
    if(!h){ if(HD) HD.G.visible=false; return; } if(!opt.hand) return; if(!HD) HD=makeHand(opt.hand); const { G,g,v,d,nl }=HD, op=h.op; G.visible=true;
    const y=(two? V3(-.34,.94,-.08) : V3(-.42,.90,-.10)).normalize(), z=two? V3(-.55,-.1,.83) : V3(-.62,0,.78); z.addScaledVector(y,-z.dot(y)).normalize(); const x=y.clone().cross(z), a=(two? V3(-.8,.6,-.35) : V3(-.45,1,-.35)).normalize();
    G.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)); G.position.set(h.x,h.y,h.z).addScaledVector(a,h.away);
    if(Math.abs(op-HD.op)<1e-3) return; HD.op=op; const p=g.attributes.position; for(let i=0;i<v.length;i++) p.array[i]=v[i]+d[i]*op; p.needsUpdate=true; g.computeVertexNormals();
    nl.forEach((n,i)=>{ const A=opt.hand.nails[0][i], B=opt.hand.nails[1][i], q=k=>V3(A[k]+(B[k]-A[k])*op,A[k+1]+(B[k+1]-A[k+1])*op,A[k+2]+(B[k+2]-A[k+2])*op), N=q(3).normalize(), T=q(6); T.addScaledVector(N,-T.dot(N)).normalize(); n.position.copy(q(0)); n.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(T.clone().cross(N),T,N)); });
  }

  function build(d, o){
    D = d; o = o||{}; FLOOR=-0.36; ball.visible=true; vis=3.9;
    clear();
    const T1=D.T1, T2=D.T2, C=D.C, z1=D.lip1.z;
    rails(T1,0,T1.len,mats.rail); if(o.friction){ rails(T2,0,T2.st[2],mats.rail); roughRail(T2,T2.st[2],T2.st[3],D.v.mu>0); rails(T2,T2.st[3],T2.len,mats.rail); } else rails(T2,0,T2.len,mats.rail);
    /* 出発点の止め板・支柱 */
    T1.segs.forEach((q,i) => { const a=T1.st[i]; if(q.tag==='slope') posts(T1,a,a+q.len,1.1); else if(q.tag==='hill') posts(T1,a+.05,a+q.len-.05,q.len>2? .95 : 1.1); else if(q.tag==='flat') posts(T1,a+.1,a+q.len-.1,.8); else if(q.tag==='ramp') posts(T1,a,a+q.len-.12,.75); });
    posts(T2,.12,T2.st[1],.75); posts(T2,T2.st[1],T2.st[4]-.1,.9); posts(T2,T2.st[5]+.1,T2.len,.9);
    loops(T2,C,[C.loop2]);
    if(D.v.bridge){ const T=D.T, a=T1.len; rails(T,a,a+D.bridgeSeg.len,mats.bridge); posts(T,a+.5,a+D.bridgeSeg.len-.5,1.25); }
    else {                                              /* 行きに飛ぶ道すじ（点線） */
      const pts=[]; for(let i=0;i<=60;i++){ const q=D.bridgeSeg.at(D.bridgeSeg.len*i/60); pts.push(V3(q.x,q.y,q.z)); } dashed(pts,'#69717d',.12,.09); }
    if(o.friction && !D.v.bridge){                      /* マットと、踏み切り台の前のクッション */
      const xa=D.lip1.x+.05, xb=D.lip2.x-.05, th=-R-FLOOR; box3(xb-xa,th,.8,mats.mat,(xa+xb)/2,FLOOR+th/2,z1); const hh=.42-FLOOR; box3(.1,hh,.5,mats.mat,D.lip1.x+.0,FLOOR+hh/2,z1); }
    /* 高さのものさしと、h₀・基準面の線 */
    const zr=-.55, rx=-.35; box3(.05,D.v.h0-FLOOR+.35,.05,mats.post,rx,(D.v.h0+.35+FLOOR)/2,zr);
    for(let h=0;h<=D.v.h0+.3;h+=.5) box3(h%1===0? .22:.13,.02,.03,mats.wall,rx+.1,h,zr+.03);
    guides=[ dashed([V3(rx,D.v.h0,0),V3(D.xWall,D.v.h0,0)],'#8a94a0',.16,.12), dashed([V3(rx,BASE,.45),V3(D.xWall,BASE,.45)],COL.U,.16,.12) ];
    springAt(D.xWall,D.z,D.v.k,0); const zs=D.z;                 /* ばね。k が大きいほど太く */
    box = { x0:-.6, x1:D.xWall+.5, y0:FLOOR, y1:D.v.h0+.3, z0:-.5, z1:zs+.3 };
    finish();
  }
  function setSpring(x){                                /* コイルの太さは変えずに、間かくだけちぢめる */
    if(Math.abs(x-springG.x)<1e-5) return; springG.x=x; const L=D.C.L0-x, x0=(springG.sl? 0 : D.xSpring)+x+R+.05, e=springG.tw;
    const c=new THREE.CatmullRomCurve3(springG.pts.map(p => V3(e+p.x*(L-2*e),p.y,p.z))); springG.mesh.geometry.dispose();
    springG.mesh.geometry=new THREE.TubeGeometry(c,springG.pts.length*1,springG.tw,6,false); springG.mesh.position.x=x0; plateM.position.x=x0-.025; }

  function pose(q){
    ball.position.set(q.x,q.y,q.z); setSpring(q.xs);
    renderer.shadowMap.needsUpdate = SHADOW;
  }
  function trail(list){ const a=pathGeo.attributes.position; const n=Math.min(400,list.length); for(let i=0;i<n;i++) a.setXYZ(i,list[i].x,list[i].y,list[i].z); a.needsUpdate=true; pathGeo.setDrawRange(0,n); path.visible=n>0; }

  function resize(w,h,pr){ W=w; H=h; renderer.setPixelRatio(pr); renderer.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }
  const dirOf = (az,el) => V3(Math.sin(az)*Math.cos(el), Math.sin(el), Math.cos(az)*Math.cos(el));
  /* 全体が入る距離。右の縦バーの分（padR px）だけ左へ寄せる */
  function fit(az,el,padR,padL,box){ const f=dirOf(az,el), t=V3((box.x0+box.x1)/2,(box.y0+box.y1)/2,(box.z0+box.z1)/2);
    const up=V3(0,1,0), r=up.clone().cross(f).normalize(), u=f.clone().cross(r), ty=Math.tan(cam.fov*Math.PI/360), tx=ty*cam.aspect, fx=1-(padR+padL)/W;
    let lo=2,hi=140, ok=(d)=>{ for(let i=0;i<8;i++){ const p=V3(i&1?box.x1:box.x0,i&2?box.y1:box.y0,i&4?box.z1:box.z0).sub(t), z=d-p.dot(f); if(z<.5||Math.abs(p.dot(r))/z>tx*fx*.97||Math.abs(p.dot(u))/z>ty*.9) return false; } return true; };
    for(let i=0;i<30;i++){ const c=(lo+hi)/2; if(ok(c)) hi=c; else lo=c; } return { t, d:hi }; }
  /* 視点：az・el は度。w＝0 全体、1 小球のいる場面。focus.vis（たて）・need（よこ）があれば、その長さが入る距離にする（34_camera.js） */
  function view(c, focus, w){
    const az=c.az*Math.PI/180, el=Math.max(1,Math.min(88,c.el))*Math.PI/180, F=fit(az,el,c.padR||0,c.padL||0,box), t=F.t.clone(); let d=F.d;
    const dn=Math.max(vis/2/Math.tan(cam.fov*Math.PI/360), (cam.aspect<1.25? 1.25/cam.aspect : 1)*vis/2/Math.tan(cam.fov*Math.PI/360));
    if(w>0 && focus.vis){ const ty=Math.tan(cam.fov*Math.PI/360), q=Math.max(focus.vis/2/ty, focus.need/2/(ty*cam.aspect*(1-((c.padR||0)+(c.padL||0))/W))); t.lerp(V3(focus.x,focus.y,focus.z),w); d=Math.exp(Math.log(d)*(1-w)+Math.log(Math.min(q,F.d))*w); }
    else if(w>0){ t.lerp(V3(focus.x,focus.y,focus.z),w); d=Math.exp(Math.log(d)*(1-w)+Math.log(Math.min(dn,F.d))*w); }
    d/=(c.zoom||1); cam.position.copy(t).addScaledVector(dirOf(az,el),d); cam.lookAt(t);
    cam.setViewOffset(W,H,((c.padR||0)-(c.padL||0))/2-(c.px||0),-(c.py||0),W,H); cam.updateMatrixWorld();
  }
  const pv=V3(0,0,0);
  function project(x,y,z){ pv.set(x,y,z).project(cam); return { x:(pv.x+1)/2*W, y:(1-pv.y)/2*H, ok:pv.z<1&&pv.z>-1 }; }
  function render(){ renderer.render(scene,cam); }
  return { base:BASE, setGuides:(top,base)=>{ guides[0].visible=top; guides[1].visible=base; }, build, pose, build2, pose2, hand, trail, resize, view, project, render, setShadow:v=>{ SHADOW=v; renderer.shadowMap.enabled=v; mats.rail.needsUpdate=true; scene.traverse(o=>{ if(o.material) o.material.needsUpdate=true; }); },
           info:()=>renderer.info.render, canvas:cv };
}
