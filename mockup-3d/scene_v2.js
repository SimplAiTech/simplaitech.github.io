// Макет v2: всё вокруг золота и ARGUS. Око ARGUS → настоящие свечи XAUUSD (TUDAS) → сигнал Telegram→MT5 (Teleport)
// → золотой слиток с гравировкой ARGUS (семья продуктов) → золотая пыль (эфир, статьи). Свечение — UnrealBloomPass.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
const AR = document.body.dataset.root || "./";   // корень ассетов (языковые копии /ru/ /es/ /fr/ лежат на уровень глубже)

const small = innerWidth < 860;
const weak = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const N = weak ? 5000 : small ? 11000 : 22000;
const candles = (await (await fetch(AR + "candles.json")).json()).bars;   // [o,h,l,c] × 48, XAUUSD H4

const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x050302, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 10);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), small ? 0.75 : 0.95, 0.5, 0.1);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const FLOOR = -2.95;
const rnd = (a, b) => a + Math.random() * (b - a);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
const GOLD = [1.0, 0.6, 0.1], PALE = [1.0, 0.82, 0.45], DEEP = [0.85, 0.32, 0.03], RED = [0.7, 0.16, 0.05], DIM = [0.22, 0.11, 0.02], STEEL = [0.72, 0.74, 0.78], FIRE = [1.0, 0.45, 0.02];
const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
function mk() { return { p: new Float32Array(N * 3), c: new Float32Array(N * 3), k: new Uint8Array(N) }; }
const put = (S, i, x, y, z, col, k = 0) => { S.p[i * 3] = x; S.p[i * 3 + 1] = y; S.p[i * 3 + 2] = z; S.c.set(col, i * 3); S.k[i] = k; };

// ---------- 0. Око ARGUS ----------
function shapeEye() {        // по его баннеру: огненная радужка, зрачок-щель, стальные кольца-«сейф», лучи по горизонтали
  const S = mk();
  for (let i = 0; i < N; i++) {
    const r = Math.random();
    if (r < 0.16) {                                   // стальное миндалевидное веко
      const t = rnd(-1, 1), up = Math.random() < 0.5 ? 1 : -1, off = Math.random() < 0.6 ? 0 : 0.16;
      put(S, i, t * (3.3 + off), up * (1.45 + off) * Math.pow(1 - t * t, 0.75) + gauss() * 0.015, 0, off ? GOLD : STEEL, 3);
    } else if (r < 0.34) {                            // стальные кольца с делениями (как циферблат сейфа)
      const ring = [1.55, 1.75, 2.15, 2.6][Math.floor(Math.random() * 4)], a = rnd(0, Math.PI * 2);
      const tick = ring === 1.75 && Math.random() < 0.5, ta = Math.round(a / (Math.PI * 2) * 72) / 72 * Math.PI * 2;
      const rr = tick ? ring + rnd(0, 0.12) : ring + gauss() * 0.01;
      put(S, i, Math.cos(tick ? ta : a) * rr, Math.sin(tick ? ta : a) * rr, -0.1, ring > 2 ? mixc(DEEP, GOLD, 0.5) : STEEL, 3);
    } else if (r < 0.78) {                            // огненная радужка: волокна от центра, ярче у зрачка
      let x, y, rad, a;
      do { a = rnd(0, Math.PI * 2); rad = 0.2 + Math.pow(Math.random(), 1.3) * 1.2; x = Math.cos(a + Math.sin(rad * 9 + a * 5) * 0.06) * rad; y = Math.sin(a + Math.sin(rad * 9 + a * 5) * 0.06) * rad; }
      while (Math.abs(y) < 1.05 && Math.abs(x) < 0.21 * Math.pow(1 - (y / 1.05) ** 2, 0.9));   // щель пустая
      const k = 1 - (rad - 0.2) / 1.2;
      put(S, i, x, y, Math.sin(a * 14) * 0.04, mixc(DEEP, mixc(FIRE, [1, 0.9, 0.6], k * k), Math.min(1, k * 1.2 + 0.25)), 1);
    } else if (r < 0.84) {                            // зрачок-щель: тёмный контур вертикальной щели
      const t = rnd(-1, 1), side = Math.random() < 0.5 ? 1 : -1;
      put(S, i, side * 0.23 * Math.pow(1 - t * t, 0.9), t * 1.05, 0.05, FIRE, 2);
    } else if (r < 0.9) {                             // горизонтальные лучи света
      const x = gauss() * 4.5, side = Math.random() < 0.5;
      put(S, i, x, gauss() * 0.02, 0.1, mixc(FIRE, PALE, Math.random()), 4);
    } else put(S, i, gauss() * 7, gauss() * 4, gauss() * 3 - 1, mixc(DIM, FIRE, Math.random() * 0.3), 0);
  }
  return S;
}

// ---------- 1. TUDAS: настоящие свечи XAUUSD H4 + EMA 20 ----------
function shapeChart() {
  const S = mk(), C = candles.length;
  const lo = Math.min(...candles.map(b => b[2])), hi = Math.max(...candles.map(b => b[1]));
  const Y = v => (v - lo) / (hi - lo) * 4.2 - 2.1, X = c => -3.8 + c * (7.6 / (C - 1)), bw = 7.6 / C * 0.32;
  const ema = []; let e = candles[0][3]; for (const b of candles) { e += (b[3] - e) * (2 / 21); ema.push(e); }
  for (let i = 0; i < N; i++) {
    const r = Math.random();
    if (r < 0.7) {
      const c = Math.floor(Math.random() * C), [o, h, l, cl] = candles[c], up = cl >= o, col = up ? mixc(GOLD, PALE, Math.random() * 0.5) : RED;
      if (Math.random() < 0.8) put(S, i, X(c) + rnd(-bw, bw), rnd(Y(Math.min(o, cl)), Y(Math.max(o, cl)) + 0.015), gauss() * 0.04, col, 1);
      else put(S, i, X(c) + gauss() * 0.006, rnd(Y(l), Y(h)), 0, col, 1);
    } else if (r < 0.9) {                             // EMA 20 — светящаяся линия
      const f = Math.random() * (C - 1), c0 = Math.floor(f), k = f - c0;
      put(S, i, X(f), Y(ema[c0] + (ema[Math.min(C - 1, c0 + 1)] - ema[c0]) * k) + gauss() * 0.01, 0.05, PALE, 2);
    } else put(S, i, gauss() * 7, gauss() * 4, gauss() * 3 - 1.5, DIM, 0);
  }
  return S;
}

// ---------- 3. Слиток с гравировкой ARGUS ----------
function sampleText(txt, w, h) {
  const cv = document.createElement("canvas"); cv.width = 600; cv.height = 160; const g = cv.getContext("2d");
  g.fillStyle = "#fff"; g.font = "600 120px 'Cormorant Garamond', serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(txt, 300, 86); const d = g.getImageData(0, 0, 600, 160).data, pts = [];
  for (let y = 0; y < 160; y += 2) for (let x = 0; x < 600; x += 2) if (d[(y * 600 + x) * 4 + 3] > 128) pts.push([(x / 600 - 0.5) * w, -(y / 160 - 0.5) * h]);
  return pts;
}
function shapeIngot() {
  const S = mk(), text = sampleText("ARGUS", 3.0, 0.8);
  const B = { w: 4.6, d: 2.2, top: 0.7 }, T = { w: 3.6, d: 1.4 };     // трапеция: низ шире верха
  const V = (sx, sz, top) => top ? [sx * T.w / 2, B.top, sz * T.d / 2] : [sx * B.w / 2, -B.top, sz * B.d / 2];
  const edges = [[[-1, -1, 1], [1, -1, 1]], [[1, -1, 1], [1, 1, 1]], [[1, 1, 1], [-1, 1, 1]], [[-1, 1, 1], [-1, -1, 1]],
                 [[-1, -1, 0], [1, -1, 0]], [[1, -1, 0], [1, 1, 0]], [[1, 1, 0], [-1, 1, 0]], [[-1, 1, 0], [-1, -1, 0]],
                 [[-1, -1, 1], [-1, -1, 0]], [[1, -1, 1], [1, -1, 0]], [[1, 1, 1], [1, 1, 0]], [[-1, 1, 1], [-1, 1, 0]]];
  for (let i = 0; i < N; i++) {
    const r = Math.random();
    if (r < 0.3) {                                     // рёбра слитка
      const [a, b] = edges[Math.floor(Math.random() * 12)], k = Math.random();
      const A = V(a[0], a[1], a[2]), Bv = V(b[0], b[1], b[2]);
      put(S, i, A[0] + (Bv[0] - A[0]) * k, A[1] + (Bv[1] - A[1]) * k, A[2] + (Bv[2] - A[2]) * k, PALE, 3);
    } else if (r < 0.42) {                             // гравировка ARGUS на верхней грани
      const [x, z] = text[Math.floor(Math.random() * text.length)];
      put(S, i, x, B.top + 0.02, -z * 1.4, [0.9, 0.78, 0.5], 2);
    } else if (r < 0.88) {                              // грани — «тело» слитка
      const f = Math.random(), sx = rnd(-1, 1), sz = rnd(-1, 1);
      let P;
      if (f < 0.35) P = V(sx, sz, 1);
      else { const k = Math.random(); const lo = V(sx, Math.sign(sz) || 1, 0), hi = V(sx, Math.sign(sz) || 1, 1); P = [lo[0] + (hi[0] - lo[0]) * k, lo[1] + (hi[1] - lo[1]) * k, lo[2] + (hi[2] - lo[2]) * k]; }
      put(S, i, P[0], P[1], P[2], mixc(DEEP, GOLD, Math.random()), 1);
    } else put(S, i, gauss() * 7, gauss() * 4, gauss() * 3 - 1.5, DIM, 0);
  }
  return S;
}

// ---------- 4. Золотая пыль ----------
function shapeDust() {
  const S = mk();
  for (let i = 0; i < N; i++) { const a = rnd(0, Math.PI * 2), rad = Math.pow(Math.random(), 0.55) * 7;
    put(S, i, Math.cos(a) * rad * 1.3, Math.sin(a) * rad * 0.3 - 0.6 + gauss() * 0.25, Math.sin(a) * rad * 0.7 - 3, mixc(DIM, GOLD, Math.random() * 0.6), 0); }
  return S;
}

// ---------- 2. Teleport: сигнал летит по прямому каналу пакетами ----------
const seed = new Float32Array(N), seed2 = new Float32Array(N), seed3 = new Float32Array(N); for (let i = 0; i < N; i++) { seed[i] = Math.random(); seed2[i] = Math.random(); seed3[i] = Math.random(); }
const L = -2.9, R = 2.9;
function teleport(i, t, P, Cc) {
  const s = seed[i];
  if (s < 0.14) {                                      // кольцо Telegram
    const a = s * 450 + t * 0.4, rad = 0.78 + (s * 7 % 1) * 0.06; P[0] = L + Math.cos(a) * rad; P[1] = Math.sin(a) * rad; P[2] = 0; Cc.set(PALE); return; }
  if (s < 0.19) {                                      // бумажный самолётик
    const q = (s - 0.14) / 0.05, k = (s * 997) % 1, A = [L - 0.4, -0.02], Bp = [L + 0.42, 0.3], Cp = [L - 0.02, -0.34], D = [L + 0.05, 0.02];
    const seg = q < 0.25 ? [A, Bp] : q < 0.5 ? [Bp, Cp] : q < 0.75 ? [Cp, D] : [D, Bp];
    P[0] = seg[0][0] + (seg[1][0] - seg[0][0]) * k; P[1] = seg[0][1] + (seg[1][1] - seg[0][1]) * k; P[2] = 0; Cc.set(PALE); return; }
  if (s < 0.36) {                                      // окно MT5 со свечами
    const q = (s - 0.19) / 0.17, w = 1.7, h = 1.15;
    if (q < 0.55) { const per = (q / 0.55) * 2 * (w + h); let x, y;
      if (per < w) { x = -w / 2 + per; y = h / 2; } else if (per < w + h) { x = w / 2; y = h / 2 - (per - w); }
      else if (per < 2 * w + h) { x = w / 2 - (per - w - h); y = -h / 2; } else { x = -w / 2; y = -h / 2 + (per - 2 * w - h); }
      P[0] = R + x; P[1] = y; P[2] = 0; Cc.set(PALE); }
    else { const c = Math.floor(((q - 0.55) / 0.45) * 8), k = (s * 991) % 1, b = candles[candles.length - 8 + c];
      const lo = Math.min(...candles.slice(-8).map(x => x[2])), hi = Math.max(...candles.slice(-8).map(x => x[1]));
      const yy = v => (v - lo) / (hi - lo) * 0.8 - 0.4, up = b[3] >= b[0];
      P[0] = R - 0.6 + c * 0.17 + (k - 0.5) * 0.05; P[1] = yy(Math.min(b[0], b[3])) + (yy(Math.max(b[0], b[3])) - yy(Math.min(b[0], b[3]))) * ((s * 787) % 1); P[2] = 0; Cc.set(up ? GOLD : RED); }
    return; }
  if (s < 0.56) {                                      // канал: пакеты сигнала бегут слева направо
    const lane = (s * 31.7) % 1, packet = Math.floor(lane * 5), u = ((packet / 5) + t * 0.18 + ((s * 97) % 1) * 0.14) % 1;
    P[0] = (L + 0.9) + u * (R - L - 1.8); P[1] = (seed2[i] - 0.5) * 0.05; P[2] = (seed3[i] - 0.5) * 0.05;
    Cc.set(mixc(GOLD, [1, 1, 1], Math.max(0, 1 - Math.abs(((s * 97) % 1) - 0.13) * 9))); return; }
  P[0] = gauss() * 7; P[1] = gauss() * 4; P[2] = gauss() * 3 - 1.5; Cc.set(DIM);
}

const SH = [shapeEye(), shapeChart(), null, shapeIngot(), shapeDust()];
// живая цена золота: api.gold-api.com (бесплатно, без ключа, CORS *), опрос каждые 10 с
let price = candles[candles.length - 1][3], prevPrice = price, flinch = 0, priceDir = 0, updAt = "";
const priceEl = document.getElementById("px"), chgEl = document.getElementById("pxchg");
async function pollPrice() {
  try { const r = await (await fetch("https://api.gold-api.com/price/XAU", { cache: "no-store" })).json();
    if (r && r.updatedAt) updAt = new Date(r.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    if (r && r.price) { const np = +r.price; if (Math.abs(np - price) > 0.001) { priceDir = Math.sign(np - price); flinch = 1; prevPrice = price; price = np; renderPrice(true); } else renderPrice(false); } }
  catch (e) { /* без сети остаётся последняя цена */ }
}
let shown = price;
function renderPrice(changed) {
  const from = shown, to = price, t0 = performance.now();
  const step = now => { const k = Math.min(1, (now - t0) / 900), v = from + (to - from) * (1 - Math.pow(1 - k, 3)); shown = v;
    priceEl.textContent = v.toFixed(2); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  if (changed) { priceEl.classList.remove("up", "dn"); void priceEl.offsetWidth; priceEl.classList.add(priceDir > 0 ? "up" : "dn"); }
  chgEl.textContent = updAt ? "upd " + updAt : "";
}
renderPrice(false); pollPrice(); setInterval(pollPrice, 10000);

// ---------- 4) гравировка слитка меняется по наведению на карточку продукта ----------
const engr = []; for (let i = 0; i < N; i++) if (SH[3].k[i] === 2) engr.push(i);
const engrTarget = new Float32Array(engr.length * 3);
function setEngraving(word) {
  const pts2 = sampleText(word, word.length > 6 ? 3.4 : 3.0, 0.8);
  engr.forEach((i, n) => { const [x, z] = pts2[Math.floor(Math.random() * pts2.length)]; engrTarget.set([x, 0.72, -z * 1.4], n * 3); });
}
setEngraving("ARGUS");
engr.forEach((i, n) => { SH[3].p.set(engrTarget.subarray(n * 3, n * 3 + 3), i * 3); });
document.querySelectorAll("[data-engrave]").forEach(el => {
  el.addEventListener("mouseenter", () => setEngraving(el.dataset.engrave));
  el.addEventListener("mouseleave", () => setEngraving("ARGUS"));
});

// ---------- 3) живой сигнал Teleport: пакет долетает → в окне MT5 появляется сделка ----------
const tradeEl = document.getElementById("trade");
let lastPacket = -1;

const geo = new THREE.BufferGeometry();
const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
pos.set(SH[0].p); col.set(SH[0].c);
geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
geo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
// общий шейдер частиц; uRefl=1 — отражение в мокром полу (зеркально ниже uFloor, гаснет вглубь, рябь)
function pointsMat(refl) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { uSize: { value: (small ? 1.9 : 2.2) * renderer.getPixelRatio() }, uTime: { value: 0 }, uRefl: { value: refl ? 1 : 0 },
                uFloor: { value: FLOOR }, uOp: { value: 1 } },
    vertexShader: `attribute float seed; uniform float uSize; uniform float uTime; uniform float uRefl; uniform float uFloor; uniform float uOp;
      varying vec3 vC; varying float vA;
      void main(){ vC = color; vec4 wp = modelMatrix * vec4(position,1.0);
        float fade = 1.0;
        if (uRefl > 0.5) { fade = clamp(1.0 - (uFloor - wp.y) / 2.2, 0.0, 1.0); fade = fade * fade * 0.65; if (wp.y > uFloor) fade = 0.0;
          wp.x += sin(wp.y * 14.0 + uTime * 2.2) * 0.035; }
        vec4 mv = viewMatrix * wp;
        float tw = 0.7 + 0.3*sin(uTime*1.7 + seed*60.0); vA = tw * fade * uOp;
        gl_PointSize = uSize * (10.0 / -mv.z) * (0.55 + seed*0.9) * (uRefl > 0.5 ? 1.4 : 1.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); if(d > 0.5 || vA < 0.002) discard;
        float a = pow(1.0 - d*2.0, 1.6); gl_FragColor = vec4(vC, a * 0.34 * vA); }`,
  });
}
const mat = pointsMat(false), matRefl = pointsMat(true);
const pts = new THREE.Points(geo, mat);
scene.add(pts);
const refl = new THREE.Points(geo, matRefl);            // отражение ока в мокром полу (только первый экран)
refl.matrixAutoUpdate = false;
scene.add(refl);

// ---------- карта мира огнями (фон, как на баннере) ----------
const mapPts = await (await fetch(AR + "map.json")).json();
const mg = new THREE.BufferGeometry(), mN = mapPts.length;
const mp = new Float32Array(mN * 3), mc = new Float32Array(mN * 3), ms = new Float32Array(mN);
mapPts.forEach(([x, y, w], i) => { mp.set([x * 8.5, y * 4.3, 0], i * 3); mc.set(w === 1 ? mixc(FIRE, PALE, Math.random() * 0.7) : w === 2 ? mixc([0.55, 0.3, 0.07], [0.8, 0.5, 0.15], Math.random()) : mixc([0.3, 0.16, 0.04], [0.5, 0.28, 0.08], Math.random()), i * 3); ms[i] = Math.random() * (w === 1 ? 1 : 0.45); });
mg.setAttribute("position", new THREE.BufferAttribute(mp, 3)); mg.setAttribute("color", new THREE.BufferAttribute(mc, 3)); mg.setAttribute("seed", new THREE.BufferAttribute(ms, 1));
const mapMat = pointsMat(false);
const map = new THREE.Points(mg, mapMat);
map.position.set(small ? 0 : 1.2, small ? 3.2 : 1.3, -5); map.scale.setScalar(small ? 0.8 : 1.15);
scene.add(map);

// ---------- сталь: кольца «сейфа», деления, веко — настоящий металл с бликами (как на баннере) ----------
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.16;
const steel = new THREE.MeshStandardMaterial({ color: 0x9a9da4, metalness: 1, roughness: 0.32, transparent: true });
const amber = new THREE.MeshStandardMaterial({ color: 0xb85a10, emissive: 0x1c0800, metalness: 0.8, roughness: 0.35, transparent: true });
const metal = new THREE.Group(); scene.add(metal);
const warm = new THREE.PointLight(0xff8a20, 2.2, 7); warm.position.set(0, 0, 1.6); metal.add(warm);
const ring = (r, tube, m, arc = Math.PI * 2) => new THREE.Mesh(new THREE.TorusGeometry(r, tube, 12, 160, arc), m);
const pieces = [], ringGroups = [];
function shardRing(r, tube, mats, n) {                 // кольцо из n осколков с маленькими зазорами
  const g = new THREE.Group(); metal.add(g); ringGroups.push(g);
  for (let k = 0; k < n; k++) { const arc = Math.PI * 2 / n, m = ring(r, tube, mats[k % mats.length], arc * 0.94);
    const holder = new THREE.Group(); holder.rotation.z = k * arc; holder.add(m); g.add(holder);
    const mid = k * arc + arc * 0.47;
    pieces.push({ m, mid, d: rnd(2.2, 5.5), dz: rnd(1.5, 4.5), sx: rnd(-3, 3), sy: rnd(-3, 3), r }); }
  return g;
}
const rA = shardRing(1.52, 0.03, [steel], 12), rB = shardRing(1.8, 0.055, [steel], 16), rC = shardRing(2.62, 0.02, [amber], 20);
const seg = shardRing(2.18, 0.05, [amber, steel], 8);
const tickGeo = new THREE.BoxGeometry(0.022, 0.13, 0.04), ticks = new THREE.InstancedMesh(tickGeo, steel, 72), dm = new THREE.Object3D();
for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2; dm.position.set(Math.cos(a) * 1.96, Math.sin(a) * 1.96, 0); dm.rotation.z = a - Math.PI / 2;
  dm.scale.y = k % 6 ? 1 : 1.9; dm.updateMatrix(); ticks.setMatrixAt(k, dm.matrix); }
metal.add(ticks);
for (const up of [1, -1]) {                                          // стальное веко
  const pts3 = []; for (let k = 0; k <= 60; k++) { const t = -1 + k / 30; pts3.push(new THREE.Vector3(t * 3.3, up * 1.45 * Math.pow(Math.max(0, 1 - t * t), 0.75), 0)); }
  metal.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts3), 120, 0.05, 10), steel));
}
const metalMats = [steel, amber];

// ---------- оранжевые свечи по краям первого экрана (как на баннере) ----------
const sN = small ? 2200 : 4200, sgeo = new THREE.BufferGeometry(), spos = new Float32Array(sN * 3), scol = new Float32Array(sN * 3), sse = new Float32Array(sN);
{ const lo = Math.min(...candles.map(b => b[2])), hi = Math.max(...candles.map(b => b[1])), Yc = v => (v - lo) / (hi - lo) * 5 - 2.2;
  for (let i = 0; i < sN; i++) { const side = i % 2 ? 1 : -1, c = Math.floor(Math.random() * 18), b = candles[side > 0 ? 30 + c : 17 - c];
    const x = side * (6.2 + c * 0.2) + (Math.random() < 0.8 ? rnd(-0.05, 0.05) : 0);
    const y = Math.random() < 0.8 ? rnd(Yc(Math.min(b[0], b[3])), Yc(Math.max(b[0], b[3])) + 0.02) : rnd(Yc(b[2]), Yc(b[1]));
    spos.set([x, y, -2.5], i * 3); scol.set(mixc(FIRE, PALE, Math.random() * 0.4), i * 3); sse[i] = Math.random(); } }
sgeo.setAttribute("position", new THREE.BufferAttribute(spos, 3)); sgeo.setAttribute("color", new THREE.BufferAttribute(scol, 3)); sgeo.setAttribute("seed", new THREE.BufferAttribute(sse, 1));
const sideMat = pointsMat(false); const sideCandles = new THREE.Points(sgeo, sideMat); scene.add(sideCandles);

// ---------- фоны из его Gemini по его баннеру: первый экран (пол, дым, карта) и хранилище за слитком ----------
const loader = new THREE.TextureLoader();
function bgLayer(file, aspect, dim, stageAt) {
  const tex = loader.load(file); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(dim, dim, dim), opacity: 0 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); mesh.renderOrder = -10; scene.add(mesh);
  const fit = () => { const d = 22, h = 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), w = h * camera.aspect;
    const ph = Math.max(h, w / aspect), pw = ph * aspect; mesh.scale.set(pw, ph, 1); mesh.position.set(0, 0, -12); };
  fit(); addEventListener("resize", fit);
  return { m, mesh, stageAt };
}
const layers = [bgLayer(AR + (small ? "hero_bg_m.jpg" : "hero_bg.jpg"), 2986 / 1280, 0.8, 0), bgLayer(AR + "vault_bg.jpg", 2688 / 1512, 0.42, 3)];

// ---------- линия горизонта и мокрый пол ----------
const fN = 2600, fg = new THREE.BufferGeometry(), fp = new Float32Array(fN * 3), fc = new Float32Array(fN * 3), fs = new Float32Array(fN);
for (let i = 0; i < fN; i++) {
  if (i < fN * 0.55) { fp.set([gauss() * 9, FLOOR + gauss() * 0.012, -0.5 + gauss() * 0.2], i * 3); fc.set(mixc(FIRE, PALE, Math.random()), i * 3); }
  else { fp.set([rnd(-10, 10), FLOOR - Math.pow(Math.random(), 2) * 1.8, rnd(-1, 2)], i * 3); fc.set(mixc(DIM, FIRE, Math.random() * 0.5), i * 3); }
  fs[i] = Math.random();
}
fg.setAttribute("position", new THREE.BufferAttribute(fp, 3)); fg.setAttribute("color", new THREE.BufferAttribute(fc, 3)); fg.setAttribute("seed", new THREE.BufferAttribute(fs, 1));
const floorMat = pointsMat(false);
const floor = new THREE.Points(fg, floorMat);
scene.add(floor);

// ---------- дым по краям (мягкие спрайты) ----------
const sc = document.createElement("canvas"); sc.width = sc.height = 128; const sg = sc.getContext("2d");
for (let k = 0; k < 26; k++) { const x = 64 + gauss() * 22, y = 64 + gauss() * 22, r = rnd(14, 40), gr = sg.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(255,255,255,0)"); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128); }
const smokeTex = new THREE.CanvasTexture(sc);
const smoke = [];
for (let k = 0; k < (small ? 14 : 28); k++) {
  const m = new THREE.SpriteMaterial({ map: smokeTex, color: new THREE.Color(0.75, 0.5, 0.28), transparent: true, opacity: 0, depthWrite: false });
  const sp = new THREE.Sprite(m); const side = k % 2 ? 1 : -1;
  sp.userData = { side, x0: side * rnd(5.5, 9.5), y0: FLOOR + rnd(-0.6, 0.2), sp: rnd(0.04, 0.1), ph: Math.random() * 10, base: rnd(0.05, 0.11) };
  sp.scale.set(rnd(3, 5.5), rnd(1.6, 2.6), 1); scene.add(sp); smoke.push(sp);
}

// ---------- прокрутка ----------
const sections = [...document.querySelectorAll("[data-scene]")];
let target = 0, stage = 0;
function scrollStage() {
  const mid = innerHeight * 0.5; let s = 0;
  for (const el of sections) { const r = el.getBoundingClientRect(), sc = +el.dataset.scene;
    if (r.top < mid) { const prev = s, k = Math.min(1, Math.max(0, (mid - r.top) / (innerHeight * 0.6))); s = prev + (sc - prev) * k; } }
  return s;
}
addEventListener("scroll", () => { target = scrollStage(); }, { passive: true });
const mouse = { x: 0, y: 0 };
addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight * 2 - 1); });

const names = ["eye", "XAUUSD H4", "signal", "ingot", "dust"];
const tag = document.getElementById("stageTag");
const flash = document.getElementById("flash");
const clock = new THREE.Clock();
const A = [0, 0, 0], Bp = [0, 0, 0], Ca = new Float32Array(3), Cb = new Float32Array(3);
function sample(si, i, t, P, Cc, look, blink) {
  const j = i * 3;
  if (si === 2) { teleport(i, t, P, Cc); return; }
  const S = SH[si]; P[0] = S.p[j]; P[1] = S.p[j + 1]; P[2] = S.p[j + 2]; Cc[0] = S.c[j]; Cc[1] = S.c[j + 1]; Cc[2] = S.c[j + 2];
  if (si === 0) { const k = S.k[i];
    if (k === 2) P[0] *= 1 + flinch * 1.4;
    if (k === 1 || k === 2) { P[0] += look.x; P[1] += look.y; }
    if (k === 1 || k === 2) P[1] *= blink; else if (k === 3 && Math.abs(P[1]) < 1.7 && Math.hypot(P[0], P[1]) > 2.0) P[1] *= blink; }
  if (si === 3) {                                      // слиток медленно поворачивается
    const a = -0.35 + Math.sin(t * 0.3) * 0.2 + mouse.x * 0.75, ca = Math.cos(a), sa = Math.sin(a), x = P[0], z = P[2];
    P[0] = x * ca + z * sa; P[2] = -x * sa + z * ca;
    const tl = 0.5 - mouse.y * 0.35, ct = Math.cos(tl), st = Math.sin(tl), y = P[1], z2 = P[2]; P[1] = y * ct - z2 * st; P[2] = y * st + z2 * ct; }
}
function frame() {
  const t = clock.getElapsedTime();
  stage += (target - stage) * 0.055;
  flinch *= 0.93;
  for (let n = 0; n < engr.length; n++) { const j = engr[n] * 3, q = n * 3;
    SH[3].p[j] += (engrTarget[q] - SH[3].p[j]) * 0.08; SH[3].p[j + 1] += (engrTarget[q + 1] - SH[3].p[j + 1]) * 0.08; SH[3].p[j + 2] += (engrTarget[q + 2] - SH[3].p[j + 2]) * 0.08; }
  if (Math.abs(stage - 2) < 0.35) {
    const pk = Math.floor(t * 0.18 * 5);
    if (pk !== lastPacket && pk % 5 === 0) { lastPacket = pk;
      const side = Math.random() < 0.5 ? "BUY" : "SELL", e0 = price, sl = side === "BUY" ? e0 - 6.5 : e0 + 6.5, tp = side === "BUY" ? e0 + 13 : e0 - 13;
      tradeEl.innerHTML = `<b class="${side === "BUY" ? "up" : "dn"}">${side}</b> XAUUSD 0.10 @ ${e0.toFixed(2)}<br><span>SL ${sl.toFixed(2)} · TP ${tp.toFixed(2)}</span><em>copied from Telegram · 0.4 s</em>`;
      tradeEl.classList.remove("show"); void tradeEl.offsetWidth; tradeEl.classList.add("show"); }
    const w = new THREE.Vector3(1.95, 0.75, 0).applyMatrix4(pts.matrixWorld).project(camera);
    tradeEl.style.left = ((w.x + 1) / 2 * innerWidth) + "px"; tradeEl.style.top = ((1 - w.y) / 2 * innerHeight) + "px"; tradeEl.style.opacity = "";
  } else tradeEl.style.opacity = 0;
  for (const m of [mat, matRefl, mapMat, floorMat, sideMat]) m.uniforms.uTime.value = t;
  const a = Math.floor(stage), f = stage - a, e = f * f * (3 - 2 * f), b = Math.min(4, a + 1);
  const look = { x: mouse.x * 0.42, y: mouse.y * 0.3 };
  const intro = Math.min(1, 0.35 + t / 2.0);             // око видно сразу (35%), досборка за ~1,3 с
  const ph = t % 6.5, blink = ph > 6.2 ? Math.max(0.06, Math.abs(Math.cos((ph - 6.2) / 0.3 * Math.PI))) : 1;   // моргание
  for (let i = 0; i < N; i++) {
    sample(a, i, t, A, Ca, look, blink); sample(b, i, t, Bp, Cb, look, blink);
    if (intro < 1 && a === 0) {                          // из темноты: частицы слетаются с краёв к оку
      const k = Math.min(1, Math.max(0, intro * 1.5 - seed[i] * 0.5)), q = 1 - Math.pow(1 - k, 3), j3 = i * 3, D = SH[4].p;
      A[0] = D[j3] * 1.6 + (A[0] - D[j3] * 1.6) * q; A[1] = D[j3 + 1] * 2.5 + (A[1] - D[j3 + 1] * 2.5) * q; A[2] = D[j3 + 2] + 4 + (A[2] - D[j3 + 2] - 4) * q;
      Ca[0] *= 0.7 + 0.3 * q; Ca[1] *= 0.7 + 0.3 * q; Ca[2] *= 0.7 + 0.3 * q;
    }
    const j = i * 3, w = Math.sin(seed[i] * 50 + t * 0.8) * 0.015;
    pos[j] = A[0] + (Bp[0] - A[0]) * e + w; pos[j + 1] = A[1] + (Bp[1] - A[1]) * e + w; pos[j + 2] = A[2] + (Bp[2] - A[2]) * e;
    col[j] = Ca[0] + (Cb[0] - Ca[0]) * e; col[j + 1] = Ca[1] + (Cb[1] - Ca[1]) * e; col[j + 2] = Ca[2] + (Cb[2] - Ca[2]) * e;
  }
  geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  pts.rotation.y = Math.sin(t * 0.13) * 0.1 + mouse.x * 0.06; pts.rotation.x = mouse.y * 0.04;
  const sx = small ? 0 : stage < 0.5 ? 1.6 : (stage < 1.5 ? 3.0 * (1 - Math.abs(stage - 1)) : stage < 2.5 ? -3.3 * (1 - Math.abs(stage - 2)) : 0);
  pts.position.x += (sx - pts.position.x) * 0.07;
  const sy = small ? (stage < 0.5 ? 3.0 : stage > 2.5 && stage < 3.5 ? 1.8 : 1.7) : (stage > 2.5 && stage < 3.5 ? 0.9 : 0);
  pts.position.y += (sy - pts.position.y) * 0.07;
  const ms_ = stage < 0.5 ? 0.62 : stage < 1 ? 0.62 - 0.32 * (stage - 0.5) : stage < 2.5 ? 0.46 : 0.62;
  pts.scale.setScalar(small ? ms_ : 1);
  tag.textContent = "MOCKUP v2 · scene: " + names[Math.round(stage)] + " · " + N + " particles";
  const hero = Math.max(0, 1 - stage * 1.6);             // первый экран: пол, отражение и дым
  matRefl.uniforms.uOp.value = hero; floorMat.uniforms.uOp.value = hero;
  mapMat.uniforms.uOp.value = 0.5 + hero * 1.1;
  map.rotation.y = Math.sin(t * 0.05) * 0.06 + mouse.x * 0.03;
  pts.updateMatrix();
  refl.matrix.copy(new THREE.Matrix4().makeTranslation(0, 2 * FLOOR, 0).multiply(new THREE.Matrix4().makeScale(1, -1, 1)).multiply(pts.matrix));
  for (const sp of smoke) { const u = sp.userData, k = ((t * u.sp + u.ph) % 1);
    sp.position.set(u.x0 + u.side * k * 1.2, u.y0 + k * 0.8, -1 + Math.sin(u.ph) * 1.5); sp.material.opacity = Math.sin(k * Math.PI) * u.base * (0.35 + hero * 0.65); sp.material.rotation = u.ph + t * 0.05; }
  // металл следует за оком, механизм медленно вращается; виден только на первом экране
  metal.position.copy(pts.position); metal.scale.copy(pts.scale); metal.rotation.copy(pts.rotation);
  metal.position.x += look.x * 0.15; metal.position.y += look.y * 0.1;
  rB.rotation.z = t * 0.08; seg.rotation.z = -t * 0.05; ticks.rotation.z = t * 0.03; rC.rotation.z = -t * 0.02;
  const asm = Math.min(1, 0.3 + t / 1.8), asmE = 1 - Math.pow(1 - asm, 3);       // сборка сейфа при загрузке
  const X = Math.max(1 - asmE, Math.min(1, stage * 2.4));                                     // рассыпание при прокрутке
  const Xe = X * X * (3 - 2 * X);
  for (const pc of pieces) { pc.m.position.set(Math.cos(pc.mid) * pc.d * Xe, Math.sin(pc.mid) * pc.d * Xe, pc.dz * Xe);
    pc.m.position.applyAxisAngle(new THREE.Vector3(0, 0, 1), -pc.mid + pc.mid);                // смещение в системе осколка
    pc.m.rotation.set(pc.sx * Xe, pc.sy * Xe, 0); }
  ticks.scale.setScalar(1 + Xe * 1.2);
  for (const m of metalMats) m.opacity = Math.max(hero, stage < 0.45 ? 0.85 - stage : 0) * Math.min(1, 0.5 + t / 0.8); metal.visible = stage < 0.9; warm.intensity = 2.2 * hero;
  sideMat.uniforms.uOp.value = hero * 0.9; sideCandles.visible = !small || hero > 0.02;
  if (small) { sideCandles.position.y = 3.0; floor.visible = false; refl.visible = false; }
  for (const L of layers) { const o = Math.max(0, 1 - Math.abs(stage - L.stageAt) * 1.6); L.m.opacity = o; L.mesh.visible = o > 0.01; }
  // картинка уже даёт пол, дым, карту и свечи — свои частицы этих вещей на первом экране гасим
  floor.visible = false; refl.visible = false; for (const sp of smoke) sp.visible = false;
  mapMat.uniforms.uOp.value = (1 - hero) * 0.7; sideMat.uniforms.uOp.value = 0;
  const fly = stage < 1 ? Math.sin(Math.min(1, stage) * Math.PI) : 0, fe = fly * fly * (3 - 2 * fly);
  const tgt = new THREE.Vector3(pts.position.x * fe, pts.position.y * fe, 0);
  camera.position.set(tgt.x, tgt.y, 10 - 8.6 * fe); camera.lookAt(tgt);
  flash.style.opacity = Math.max(0, 1 - Math.abs(stage - 0.5) * 4.5) * 0.9;
  for (const L of layers) L.m.opacity *= Math.min(1, 0.55 + t / 1.5);
  composer.render();
  if (!reduce) requestAnimationFrame(frame);
}
frame();
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); });
window.__setStage = v => { target = stage = v; };

gsap.registerPlugin(ScrollTrigger);
gsap.from(".hh", { opacity: 0, y: 30, duration: 1, stagger: 0.12, delay: 0.3, ease: "power3.out" });
document.querySelectorAll(".reveal").forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 80%" } }));
