// Фон внутренних страниц: картинка из Gemini (body[data-bg]) гаснет при прокрутке, поверх — карта мира огнями и золотая пыль
// со свечением. Внизу слева — живая цена XAUUSD (api.gold-api.com).
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const ROOT = document.body.dataset.root || "./";
const small = innerWidth < 860, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight); renderer.setClearColor(0x050302, 1);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 100); camera.position.set(0, 0, 10);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), small ? 0.6 : 0.8, 0.5, 0.1)); composer.addPass(new OutputPass());

function pointsMat() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { uSize: { value: 2.1 * renderer.getPixelRatio() }, uTime: { value: 0 }, uOp: { value: 1 } },
    vertexShader: `attribute float seed; uniform float uSize; uniform float uTime; uniform float uOp; varying vec3 vC; varying float vA;
      void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); vA = (0.7 + 0.3*sin(uTime*1.5 + seed*60.0)) * uOp;
        gl_PointSize = uSize * (10.0 / -mv.z) * (0.55 + seed*0.9); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
      gl_FragColor = vec4(vC, pow(1.0 - d*2.0, 1.6) * 0.34 * vA); }` });
}
function cloud(pts, mat) {
  const g = new THREE.BufferGeometry(), n = pts.length, P = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n);
  pts.forEach((p, i) => { P.set(p.p, i * 3); C.set(p.c, i * 3); S[i] = Math.random(); });
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("seed", new THREE.BufferAttribute(S, 1));
  const o = new THREE.Points(g, mat); scene.add(o); return o;
}
window.ARG = { THREE, scene, camera, pointsMat, cloud, hooks: [], small };
const rnd = (a, b) => a + Math.random() * (b - a), gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

// фон-картинка
let bgMat = null;
if (document.body.dataset.bg) {
  const tex = new THREE.TextureLoader().load(ROOT + document.body.dataset.bg); tex.colorSpace = THREE.SRGBColorSpace;
  bgMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(0.55, 0.55, 0.55) });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bgMat); m.renderOrder = -10; scene.add(m);
  const ar = +(document.body.dataset.bgAspect || 1.78);
  const fit = () => { const h = 2 * 22 * Math.tan(THREE.MathUtils.degToRad(24)), w = h * camera.aspect, ph = Math.max(h, w / ar); m.scale.set(ph * ar, ph, 1); m.position.z = -12; };
  fit(); addEventListener("resize", fit);
}
// карта мира огнями и пыль
const mapMat = pointsMat(), dustMat = pointsMat();
fetch(ROOT + "map.json").then(r => r.json()).then(mp => {
  const map = cloud(mp.map(([x, y, w]) => ({ p: [x * 8.5, y * 4.3, 0], c: w === 1 ? [1, 0.6 + Math.random() * 0.25, 0.15] : w === 2 ? [0.6, 0.34, 0.08] : [0.32, 0.18, 0.05] })), mapMat);
  map.position.set(small ? 0 : 1.5, small ? 2 : 1.2, -5); map.scale.setScalar(small ? 0.8 : 1.15); window.__map = map;
});
cloud(Array.from({ length: small ? 1500 : 3000 }, () => ({ p: [gauss() * 9, gauss() * 5, gauss() * 4 - 2], c: [0.5 + Math.random() * 0.5, 0.3 + Math.random() * 0.25, 0.06] })), dustMat);

const mouse = { x: 0, y: 0 }; addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight * 2 - 1); });
const clock = new THREE.Clock();
function frame() {
  const t = clock.getElapsedTime(), k = Math.min(1, scrollY / innerHeight);
  mapMat.uniforms.uTime.value = dustMat.uniforms.uTime.value = t;
  mapMat.uniforms.uOp.value = 1.1 - k * 0.55; if (bgMat) bgMat.opacity = 1 - k * 0.7;
  camera.position.x += (mouse.x * 0.4 - camera.position.x) * 0.04; camera.position.y += (mouse.y * 0.25 - camera.position.y) * 0.04; camera.lookAt(0, 0, -3);
  for (const h of window.ARG.hooks) h(t);
  composer.render(); if (!reduce) requestAnimationFrame(frame);
}
frame();
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); });

// живая цена
const px = document.getElementById("px"), up = document.getElementById("pxchg");
let last = null;
async function poll() { try { const r = await (await fetch("https://api.gold-api.com/price/XAU", { cache: "no-store" })).json();
  if (r && r.price) { const np = +r.price; if (last !== null && np !== last) { px.classList.remove("up", "dn"); void px.offsetWidth; px.classList.add(np > last ? "up" : "dn"); }
    last = np; px.textContent = np.toFixed(2); up.textContent = r.updatedAt ? "upd " + new Date(r.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""; } } catch (e) {} }
poll(); setInterval(poll, 10000);

// появление блоков
gsap.registerPlugin(ScrollTrigger);
gsap.from(".hh", { opacity: 0, y: 30, duration: 1, stagger: 0.1, delay: 0.1, ease: "power3.out" });
document.querySelectorAll(".reveal").forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } }));
// слайдер статьи
document.querySelectorAll(".slides").forEach(s => { const tr = s.querySelector(".track"), n = tr.children.length, c = s.querySelector(".count");
  const go = d => tr.scrollBy({ left: d * tr.clientWidth, behavior: "smooth" });
  s.querySelector(".prev").onclick = () => go(-1); s.querySelector(".next").onclick = () => go(1);
  tr.addEventListener("scroll", () => { c.textContent = (Math.round(tr.scrollLeft / tr.clientWidth) + 1) + " / " + n; }, { passive: true }); });
