import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// ---------- physics (same numbers as the Blender video) ----------
const G = 9.8, L = 3.0, S0 = 0.15, R = 0.12, BOX = 0.24, FLOOR = 4.6, RUN = 1.0;
const st = { th: 15, t: 0, play: false, speed: 1, showBox: true, done: false };
function P() {
  const th = st.th * Math.PI / 180, sn = Math.sin(th), cs = Math.cos(th);
  const aB = G * sn, aR = 5 / 7 * G * sn;
  const tB = Math.sqrt(2 * (L - S0) / aB), tR = Math.sqrt(2 * (L - S0) / aR);
  return { th, sn, cs, H: L * sn, XB: L * cs, aB, aR, tB, tR, vB: aB * tB, vR: aR * tR,
    tEnd: tR + RUN / (aR * tR) };
}
let p = P();
function sOf(a, tb, t) { return t <= tb ? S0 + 0.5 * a * t * t : L + a * tb * (t - tb); }

// ---------- three.js scene ----------
const wrap = document.getElementById('stage');
const cv = document.getElementById('cv');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#dfe5ec');
scene.fog = new THREE.Fog('#dfe5ec', 14, 30);
const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.05, 100);
const controls = new OrbitControls(camera, cv);
controls.enableDamping = false;
controls.minDistance = 1.2; controls.maxDistance = 14;
controls.maxPolarAngle = Math.PI / 2 - 0.02;
controls.addEventListener('change', () => { userView = true; requestRender(); });
let userView = false;

scene.add(new THREE.HemisphereLight('#f4f7fb', '#b9b2a6', 1.5));
const sun = new THREE.DirectionalLight('#ffffff', 2.4);
sun.position.set(-2, 6, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -2, right: 8, top: 4, bottom: -4, near: 0.5, far: 20 });
sun.shadow.radius = 4; sun.shadow.bias = -0.0005;
scene.add(sun); scene.add(sun.target); sun.target.position.set(3, 0, 0);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60),
  new THREE.MeshStandardMaterial({ color: '#eef0f2', roughness: 0.9 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

const wedgeMat = new THREE.MeshStandardMaterial({ color: '#d9c7a6', roughness: 0.75, side: THREE.DoubleSide });
const lineMat = new THREE.MeshStandardMaterial({ color: '#5b6470', roughness: 0.6 });
const finMat = new THREE.MeshStandardMaterial({ color: '#d6453d', roughness: 0.5 });
const world = new THREE.Group(); scene.add(world);

function buildWorld() {
  world.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  world.clear();
  const { XB, H, th } = p, W = 0.62;
  const v = [[0, 0, -W], [XB, 0, -W], [0, H, -W], [0, 0, W], [XB, 0, W], [0, H, W]];
  const faces = [[0, 2, 1], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [0, 3, 5, 2]];
  const pos = [];
  for (const f of faces) {
    const tri = f.length === 3 ? [f] : [[f[0], f[1], f[2]], [f[0], f[2], f[3]]];
    for (const t of tri) for (const i of t) pos.push(...v[i]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const wedge = new THREE.Mesh(g, wedgeMat);
  wedge.castShadow = true; wedge.receiveShadow = true; world.add(wedge);
  for (const z of [-0.6, 0, 0.6]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(L, 0.004, 0.012), lineMat);
    a.rotation.z = -th; a.position.set(XB / 2 + 0.002 * Math.sin(th), H / 2 + 0.002, z); world.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(FLOOR, 0.004, 0.012), lineMat);
    b.position.set(XB + FLOOR / 2, 0.002, z); world.add(b);
  }
  // 0.5 m marks along the slope (ball lane edge)
  for (let s = 0.5; s < L; s += 0.5) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.12), lineMat);
    m.rotation.z = -th;
    m.position.set(s * Math.cos(th) + 0.003 * Math.sin(th), H - s * Math.sin(th) + 0.003, 0.54);
    world.add(m);
  }
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.006, 1.24), finMat);
  fin.position.set(XB + 0.015, 0.003, 0); world.add(fin);
}

// ball: two-colour quadrants in object space, so the spin is visible
const ballMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 });
ballMat.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vOP;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
  const c1 = new THREE.Color('#f4f1ea'), c2 = new THREE.Color('#e2622e');
  const f = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vOP;')
    .replace('#include <color_fragment>',
      `#include <color_fragment>\n diffuseColor.rgb = (vOP.x * vOP.y > 0.0) ? ${f(c2)} : ${f(c1)};`);
};
const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 32), ballMat);
ball.castShadow = true; scene.add(ball);
const box = new THREE.Mesh(new THREE.BoxGeometry(BOX, BOX, BOX),
  new THREE.MeshStandardMaterial({ color: '#3a72c9', roughness: 0.45 }));
box.castShadow = true; scene.add(box);

function place(obj, a, tb, t, hgt) {
  const s = sOf(a, tb, t), { th, sn, cs, H, XB } = p;
  if (s <= L) {
    obj.position.set(s * cs + hgt * sn, H - s * sn + hgt * cs, 0);
    return { s, onSlope: true };
  }
  obj.position.set(XB + (s - L), hgt, 0);
  return { s, onSlope: false };
}
function pose() {
  const t = st.t;
  const rb = place(ball, p.aR, p.tR, t, R); ball.position.z = 0.3;
  ball.rotation.set(0, 0, -rb.s / R);
  const bb = place(box, p.aB, p.tB, t, BOX / 2); box.position.z = -0.3;
  box.rotation.set(0, 0, bb.onSlope ? -p.th : 0);
  box.visible = st.showBox;
  return { rb, bb };
}

// ---------- views ----------
const VIEWS = {
  diag: () => [[p.XB * 0.5 + 1.2, 2.0, 6.8], [p.XB * 0.5 + 1.2, p.H * 0.3, 0]],
  side: () => [[p.XB * 0.5 + 1.2, p.H * 0.45 + 0.2, 6.6], [p.XB * 0.5 + 1.2, p.H * 0.45 + 0.2, 0]],
  top: () => [[p.XB * 0.5 + 1.2, 8.0, 0.01], [p.XB * 0.5 + 1.2, 0, 0]],
};
let curView = 'diag';
function setView(k) {
  curView = k; const [c, tg] = VIEWS[k]();
  camera.position.set(...c); controls.target.set(...tg); controls.update();
  userView = false;
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === k));
  requestRender();
}

// ---------- overlay labels & energy ----------
const lbBall = document.getElementById('lbBall'), lbBox = document.getElementById('lbBox');
const tv = document.getElementById('tval');
const arrB = document.getElementById('arrBox'), arrR = document.getElementById('arrBall');
const tmp = new THREE.Vector3();
function label(el, obj, up) {
  tmp.copy(obj.position); tmp.y += up; tmp.project(camera);
  const w = cv.clientWidth, h = cv.clientHeight;
  el.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * w}px, ${(-tmp.y * 0.5 + 0.5) * h}px) translate(-50%, calc(-100% - 8px))`;
  el.style.visibility = tmp.z < 1 && obj.visible ? 'visible' : 'hidden';
}
function bar(id, parts) {
  const el = document.getElementById(id);
  parts.forEach((v, i) => { el.children[i].style.width = (v * 100).toFixed(2) + '%'; });
}
function energy(r) {
  const tot = (L - S0) * p.sn;
  const hR = Math.max(0, (L - Math.min(r.rb.s, L)) * p.sn) / tot;
  const hB = Math.max(0, (L - Math.min(r.bb.s, L)) * p.sn) / tot;
  bar('eBall', [hR, (1 - hR) * 5 / 7, (1 - hR) * 2 / 7]);
  bar('eBox', [hB, 1 - hB, 0]);
  const pc = x => Math.round(x * 100) + '%';
  document.getElementById('nBall').textContent = `U ${pc(hR)} ／ K並進 ${pc((1 - hR) * 5 / 7)} ／ K回転 ${pc((1 - hR) * 2 / 7)}`;
  document.getElementById('nBox').textContent = `U ${pc(hB)} ／ K ${pc(1 - hB)}`;
}

// ---------- loop (draws only while something changes) ----------
let need = false, last = 0;
function requestRender() { if (!need) { need = true; requestAnimationFrame(frame); } }
function frame(now) {
  need = false;
  if (st.play) {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    st.t = Math.min(p.tEnd, st.t + dt * st.speed);
    last = now;
    if (st.t >= p.tEnd) { st.play = false; st.done = true; setPlay(); }
  }
  const r = pose();
  renderer.render(scene, camera);
  label(lbBall, ball, R + 0.06); label(lbBox, box, BOX * 0.8 + 0.06);
  tv.textContent = st.t.toFixed(2);
  arrB.textContent = st.t >= p.tB ? p.tB.toFixed(2) + ' s' : '—';
  arrR.textContent = st.t >= p.tR ? p.tR.toFixed(2) + ' s' : '—';
  arrB.closest('li').hidden = !st.showBox;
  energy(r);
  if (st.play) requestRender();
}

// ---------- controls ----------
const bPlay = document.getElementById('bPlay');
function setPlay() {
  bPlay.textContent = st.play ? '❚❚ 一時停止' : (st.done ? '▶ 最初から' : '▶ スタート');
}
bPlay.onclick = () => {
  if (st.done) { st.t = 0; st.done = false; }
  st.play = !st.play; last = 0; setPlay(); requestRender();
};
document.getElementById('bReset').onclick = () => {
  st.play = false; st.done = false; st.t = 0; setPlay(); requestRender();
};
const th = document.getElementById('th'), thv = document.getElementById('thv');
th.oninput = () => {
  st.th = +th.value; thv.textContent = st.th + '°';
  p = P(); st.t = 0; st.play = false; st.done = false; setPlay();
  buildWorld(); if (!userView) setView(curView); else requestRender();
  document.getElementById('tf').textContent = `計算上：箱 ${p.tB.toFixed(2)} s，球 ${p.tR.toFixed(2)} s`;
};
document.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => {
  st.speed = +b.dataset.speed;
  document.querySelectorAll('[data-speed]').forEach(x => x.setAttribute('aria-pressed', x === b));
});
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => setView(b.dataset.view));
document.getElementById('cBox').onchange = e => { st.showBox = e.target.checked; requestRender(); };

function resize() {
  const w = wrap.clientWidth, h = Math.round(w * (w < 600 ? 0.75 : 9 / 16));
  renderer.setSize(w, h, false); cv.style.height = h + 'px';
  camera.aspect = w / h; camera.fov = w < 600 ? 44 : 32; camera.updateProjectionMatrix();
  requestRender();
}
window.addEventListener('resize', resize);
buildWorld(); th.oninput(); resize(); setView('diag');
window.__sim = { st, P: () => p, render: requestRender };
