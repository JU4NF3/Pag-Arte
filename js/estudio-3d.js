import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const stage = document.getElementById("stage3d");
const canvas = document.getElementById("c3d");
const { addToCart, fmt, coloresDe, detallesDe, PRODUCTOS } = window.PAC;

/* Cada producto con "modelo3d" en js/data/productos.js aparece aquí.
   Modelos dibujados disponibles: "vase" (jarrón), "pot" (maceta), "keychain" (llavero). */
const MODELS = {};
PRODUCTOS.filter(p => p.modelo3d).forEach(p => { if (!MODELS[p.modelo3d]) MODELS[p.modelo3d] = p; });
document.getElementById("modelPills").innerHTML = Object.entries(MODELS)
  .map(([key, p]) => `<button data-model="${key}">${p.nombre}</button>`).join("");
const toHex = css => parseInt(String(css).replace("#", ""), 16);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch (e) {
  stage.classList.add("no-webgl", "ready");
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
const lookY = 1.15;

const key = new THREE.DirectionalLight(0xffffff, 1.8);
key.position.set(3, 6, 4);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { near: 1, far: 20, left: -3, right: 3, top: 3, bottom: -3 });
key.shadow.radius = 8;
scene.add(key);
const rim = new THREE.DirectionalLight(0xcdbfdc, 1.2);
rim.position.set(-4, 3, -3);
scene.add(rim);
scene.add(new THREE.HemisphereLight(0xfff6ea, 0x3a3340, 0.5));

// Pedestal
const ped = new THREE.Mesh(
  new THREE.CylinderGeometry(1.6, 1.7, 0.24, 96),
  new THREE.MeshStandardMaterial({ color: 0xf7f3ec, roughness: 0.85 })
);
ped.position.y = -0.12;
ped.receiveShadow = true;
scene.add(ped);
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.015, 8, 120), new THREE.MeshStandardMaterial({ color: 0xf0dc9a, roughness: 0.4 }));
ring.rotation.x = Math.PI / 2;
ring.position.y = 0.005;
scene.add(ring);

const holder = new THREE.Group();
scene.add(holder);

const mainMat = new THREE.MeshStandardMaterial({ color: 0xb9a3d6, roughness: 0.5, metalness: 0, side: THREE.DoubleSide });

/* Jarrón con ondas en espiral y líneas de capa (como impreso en 3D) */
function makeVase() {
  const H = 2.4;
  const g = new THREE.CylinderGeometry(1, 1, H, 200, 160, true);
  g.translate(0, H / 2, 0);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const t = v.y / H, th = Math.atan2(v.z, v.x);
    let r = 0.6 + 0.32 * Math.sin(t * Math.PI * 1.05) - 0.12 * t;
    r *= 1 + 0.075 * Math.sin(9 * th + t * 7);
    r += 0.005 * Math.sin(v.y * 260);
    p.setXYZ(i, r * Math.cos(th), v.y, r * Math.sin(th));
  }
  g.computeVertexNormals();
  const body = new THREE.Mesh(g, mainMat);
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.6, 64), mainMat);
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.002;
  const grp = new THREE.Group();
  grp.add(body, base);
  return grp;
}

/* Maceta facetada con suculenta */
function makePot() {
  const pts = [[0.001, 0], [0.55, 0], [0.62, 0.08], [0.78, 0.9], [0.9, 0.98], [0.9, 1.12], [0.78, 1.12], [0.66, 0.32], [0.001, 0.32]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const potMat = mainMat.clone();
  potMat.flatShading = true;
  const pot = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), potMat);
  pot.userData.recolor = true;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.04, 8), new THREE.MeshStandardMaterial({ color: 0x6b5446, roughness: 1 }));
  soil.position.y = 1.0;
  const grp = new THREE.Group();
  grp.add(pot, soil);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x8fb07a, roughness: 0.55 });
  const N = 9;
  for (let i = 0; i < N; i++) {
    const pivot = new THREE.Group();
    pivot.position.y = 1.02;
    pivot.rotation.y = (i / N) * Math.PI * 2 + (i % 2) * 0.3;
    pivot.rotation.z = 0.45 + (i % 3) * 0.22;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), leafMat);
    leaf.scale.set(1, 2.4 - (i % 3) * 0.35, 0.55);
    leaf.position.y = 0.32;
    pivot.add(leaf);
    grp.add(pivot);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), leafMat);
  center.scale.set(1, 2, 0.8);
  center.position.y = 1.25;
  grp.add(center);
  grp.scale.setScalar(1.15);
  return grp;
}

/* Llavero en forma de flor con argolla metálica */
function makeKeychain() {
  const s = new THREE.Shape();
  const N = 240;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = 0.85 + 0.22 * Math.cos(6 * a);
    const x = r * Math.cos(a + Math.PI / 2), y = r * Math.sin(a + Math.PI / 2);
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0.8, 0.1, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 6, curveSegments: 48 });
  g.translate(0, 0, -0.1);
  const flower = new THREE.Mesh(g, mainMat);
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 64), new THREE.MeshStandardMaterial({ color: 0xfffdf9, roughness: 0.4 }));
  dot.rotation.x = Math.PI / 2;
  dot.position.z = 0.17;
  const metal = new THREE.MeshStandardMaterial({ color: 0xd9d9e0, metalness: 1, roughness: 0.22 });
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 24, 96), metal);
  loop.rotation.y = Math.PI / 2;
  loop.position.y = 1.12;
  const grp = new THREE.Group();
  grp.add(flower, dot, loop);
  const wrapG = new THREE.Group();
  wrapG.add(grp);
  grp.position.y = 1.25;
  wrapG.userData.float = grp;
  return wrapG;
}

const built = { vase: makeVase(), pot: makePot(), keychain: makeKeychain() };
Object.values(built).forEach(m => {
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  m.visible = false;
  holder.add(m);
});

function recolor(hex) {
  mainMat.color.setHex(hex);
  built.pot.traverse(o => { if (o.isMesh && o.userData.recolor) o.material.color.setHex(hex); });
}

/* ---------- Interfaz del estudio ---------- */
let current = null, colorIdx = 0, scaleT = 0;
const sw = document.getElementById("s3Swatches");
const colores = () => coloresDe(MODELS[current]);

function setColor(i) {
  colorIdx = Math.min(i, colores().length - 1);
  sw.querySelectorAll(".swatch").forEach((x, j) => x.classList.toggle("is-active", j === colorIdx));
  document.getElementById("s3Color").textContent = colores()[colorIdx].nombre;
  recolor(toHex(colores()[colorIdx].hex));
}
sw.addEventListener("click", e => {
  const b = e.target.closest(".swatch"); if (!b) return;
  setColor(+b.dataset.i);
  kick = 0.12;
});

function select(key, color = 0) {
  if (!built[key] || !MODELS[key]) return;
  if (key !== current) {
    if (current) built[current].visible = false;
    current = key;
    built[key].visible = true;
    built[key].scale.setScalar(0.001);
    scaleT = 0;
    kick = 0.25;
  }
  const p = MODELS[key];
  document.getElementById("s3Name").textContent = p.nombre;
  document.getElementById("s3Price").textContent = fmt(p.precio);
  document.getElementById("s3Desc").textContent = p.descripcion;
  document.getElementById("s3Specs").innerHTML = Object.values(detallesDe(p)).slice(0, 4).map(s => `<span>${s}</span>`).join("");
  sw.innerHTML = colores().map((c, i) => `<button class="swatch" style="background:${c.hex}" aria-label="${c.nombre}" title="${c.nombre}" data-i="${i}"></button>`).join("");
  setColor(color);
  document.querySelectorAll("#modelPills button").forEach(b => b.classList.toggle("on", b.dataset.model === key));
}
document.getElementById("modelPills").addEventListener("click", e => {
  const b = e.target.closest("[data-model]"); if (b) select(b.dataset.model);
});
document.getElementById("s3Add").addEventListener("click", () => {
  addToCart(MODELS[current], colores()[colorIdx].nombre, "Única", 1);
});

/* ---------- Arrastrar para girar (con inercia) ---------- */
let rotY = 0.6, rotX = 0, vel = 0.004, kick = 0, dragging = false, lastX = 0, lastY = 0;
window.Studio3D = { select };
select(window.pending3D && MODELS[window.pending3D] ? window.pending3D : Object.keys(MODELS)[0]);
canvas.addEventListener("pointerdown", e => {
  dragging = true; lastX = e.clientX; lastY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
  stage.classList.add("grabbing", "touched");
});
canvas.addEventListener("pointermove", e => {
  if (!dragging) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  vel = dx * 0.008;
  rotY += vel;
  if (e.pointerType === "mouse") rotX = Math.max(-0.35, Math.min(0.35, rotX + dy * 0.004));
});
const end = () => { dragging = false; stage.classList.remove("grabbing"); };
canvas.addEventListener("pointerup", end);
canvas.addEventListener("pointercancel", end);

/* ---------- Tamaño y render ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const dist = 7.4 * Math.max(1, 0.95 / camera.aspect);
  camera.position.set(0, 2.3, dist);
  camera.lookAt(0, lookY, 0);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();

let running = false;
new IntersectionObserver(([en]) => {
  running = en.isIntersecting;
  if (running) requestAnimationFrame(loop);
}).observe(stage);

const clock = new THREE.Clock();
function loop() {
  if (!running) return;
  const t = clock.getElapsedTime();
  if (!dragging) {
    vel += (0.004 - vel) * 0.04;
    rotY += vel + kick;
    rotX *= 0.95;
  }
  kick *= 0.9;
  holder.rotation.y = rotY;
  holder.rotation.x = rotX;
  if (current) {
    scaleT = Math.min(1, scaleT + 0.035);
    const k = 1 - Math.pow(1 - scaleT, 3) + Math.sin(scaleT * Math.PI) * 0.12; // entrada con rebote
    built[current].scale.setScalar(Math.max(0.001, k));
    const f = built[current].userData.float;
    if (f) { f.position.y = 1.25 + Math.sin(t * 1.6) * 0.08; f.rotation.z = Math.sin(t * 1.1) * 0.12; }
  }
  renderer.render(scene, camera);
  stage.classList.add("ready");
  requestAnimationFrame(loop);
}
