// Страница TUDAS: 3D-график XAUUSD H1 (17–23.06.2026) из ЗАПИСАННЫХ выходов индикатора. Модули включаются по шагам
// прокрутки (section[data-step]): 1 EMA + облака + канал, 2 зоны S/R + профиль объёма, 3 киты, 4 перегрев + дивергенции,
// 5–6 всё вместе. Цвета — по легенде TUDAS (TUDAS_LEGEND.md).
const { THREE, scene, camera, pointsMat, hooks, small } = window.ARG;
const D = await (await fetch((document.body.dataset.root || "./") + "tudas.json")).json();
const C = Object.fromEntries(D.cols.map((c, i) => [c, i])), bars = D.bars, N = bars.length;
const lo = Math.min(...bars.map(b => b[C.low]), ...D.zones.map(z => z.price)), hi = Math.max(...bars.map(b => b[C.high]), ...D.zones.map(z => z.price));
const X = i => -5 + i * (10 / (N - 1)), Y = v => (v - lo) / (hi - lo) * 4.4 - 1.6;
const GREEN = [0.24, 0.86, 0.52], RED = [1, 0.35, 0.24], YEL = [1, 0.84, 0.3], PUR = [0.62, 0.36, 1], AMB = [1, 0.6, 0.12], WHITE = [1, 0.95, 0.85];
const group = new THREE.Group(); scene.add(group);
const layers = [];
function layer(step, pts) { const mat = pointsMat(); mat.uniforms.uOp.value = 0; const g = new THREE.BufferGeometry(), n = pts.length;
  const P = new Float32Array(n * 3), Cc = new Float32Array(n * 3), S = new Float32Array(n);
  pts.forEach((q, i) => { P.set(q[0], i * 3); Cc.set(q[1], i * 3); S[i] = Math.random(); });
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(Cc, 3)); g.setAttribute("seed", new THREE.BufferAttribute(S, 1));
  const o = new THREE.Points(g, mat); group.add(o); layers.push({ step, mat, cur: 0 }); return o; }
const R = (a, b) => a + Math.random() * (b - a);
const line = (vals, col, n, jit = 0.006, z = 0.02) => { const out = []; for (let k = 0; k < n; k++) { const f = Math.random() * (N - 1), i = Math.floor(f), a = vals[i], b = vals[Math.min(N - 1, i + 1)];
  if (a == null || b == null) continue; out.push([[X(f), Y(a + (b - a) * (f - i)) + R(-jit, jit), z], col]); } return out; };
// 0 — свечи
const cs = [];
bars.forEach((b, i) => { const [o, h, l, c] = [b[C.open], b[C.high], b[C.low], b[C.close]], col = c >= o ? GREEN : RED, w = 10 / N * 0.32;
  for (let k = 0; k < 70; k++) cs.push([[X(i) + R(-w, w), R(Y(Math.min(o, c)), Y(Math.max(o, c)) + 0.012), R(-0.03, 0.03)], col]);
  for (let k = 0; k < 18; k++) cs.push([[X(i) + R(-0.008, 0.008), R(Y(l), Y(h)), 0], col]); });
layer(0, cs);
// 1 — тренд: 4 EMA (почти всегда жёлтые), облака зелёные/красные, канал
const col = name => bars.map(b => b[C[name]]);
const t1 = [];
["em20", "em50", "em100", "em200"].forEach((e, k) => t1.push(...line(col(e), YEL, 900 + k * 200)));
const pairs = [["close", "em20", "cloud0"], ["em20", "em50", "cloud1"], ["em50", "em100", "cloud2"], ["em100", "em200", "cloud3"]];
pairs.forEach(([a, b, cl]) => { for (let k = 0; k < 1200; k++) { const i = Math.floor(Math.random() * N), va = bars[i][C[a]], vb = bars[i][C[b]], s = bars[i][C[cl]];
  if (va == null || vb == null) continue; t1.push([[X(i) + R(-0.05, 0.05), Y(va + (vb - va) * Math.random()), -0.05], (s ?? (va - vb)) >= 0 ? [0.12, 0.45, 0.26] : [0.5, 0.16, 0.1]]); } });
t1.push(...line(col("ch_up"), AMB, 500, 0.004), ...line(col("ch_dn"), AMB, 500, 0.004));
layer(1, t1);
// 2 — структура: зоны S/R (сплошные STRONG, редкие WEAK) и профиль объёма справа (фиолетовый), линия POC
const t2 = [];
D.zones.forEach(z => { const n = z.strong ? 2200 : 700, c = z.kind === "res" ? RED : GREEN; for (let k = 0; k < n; k++) t2.push([[R(-5, 5), Y(z.price) + R(-0.02, 0.02), 0.03], c]); });
const vmax = Math.max(...D.vp.vol); D.vp.vol.forEach((v, k) => { const y0 = Y(D.vp.edges[k]), y1 = Y(D.vp.edges[k + 1]), len = v / vmax * 2.2, inVA = D.vp.va.includes(k);
  for (let q = 0; q < Math.round(160 * v / vmax) + 8; q++) t2.push([[5.25 - R(0, len), R(y0, y1 - 0.02), 0.02], inVA ? PUR : [0.35, 0.22, 0.6]]); });
const pocY = Y((D.vp.edges[D.vp.poc] + D.vp.edges[D.vp.poc + 1]) / 2); for (let k = 0; k < 1800; k++) t2.push([[R(-5, 5.3), pocY + R(-0.008, 0.008), 0.04], PUR]);
layer(2, t2);
// 3 — киты: фиолетовые столбики под графиком, затухающие «горой»
const t3 = []; const WY = -2.25;
bars.forEach((b, i) => { const v = (b[C.whale_env_imp] || 0), a = Math.abs(v); if (a < 0.05) return; const h = Math.min(1, a) * 0.9;
  for (let k = 0; k < Math.round(20 + a * 60); k++) t3.push([[X(i) + R(-0.04, 0.04), WY + R(0, h) * (v > 0 ? 1 : -1) * 0.6, 0], v > 0 ? PUR : [0.45, 0.25, 0.85]]); });
layer(3, t3);
// 4 — перегрев: 6 полосок (RSI, StochRSI, Stochastic, MFI, CCI, Momentum): зелёная = вверху, красная = внизу, пусто = середина
const t4 = [], OH = ["oh_rsi", "oh_srsi", "oh_stoch", "oh_mfi", "oh_cci", "oh_mom"];
OH.forEach((o, r) => { const y = -3.05 - r * 0.16; bars.forEach((b, i) => { const v = b[C[o]] || 0; if (Math.abs(v) < 0.01) return;
  const c = v > 0 ? GREEN : RED, a = Math.min(1, Math.abs(v)); for (let k = 0; k < Math.round(10 + 14 * a); k++) t4.push([[X(i) + R(-0.05, 0.05), y + R(-0.04, 0.04), 0], c.map(x => x * (0.45 + 0.55 * a))]); }); });
// дивергенции: кружок под минимумом (бычья, зелёный) / над максимумом (медвежья, красный), цифра — DOM-метка
const divs = [];
bars.forEach((b, i) => { const d = b[C.div_dir]; if (!d) return; const y = d > 0 ? Y(b[C.low]) - 0.22 : Y(b[C.high]) + 0.22, c = d > 0 ? GREEN : RED;
  for (let k = 0; k < 120; k++) { const a = Math.random() * Math.PI * 2; t4.push([[X(i) + Math.cos(a) * 0.11, y + Math.sin(a) * 0.11, 0.05], c]); }
  divs.push({ x: X(i), y, n: b[C.div_cnt], bull: d > 0 }); });
layer(4, t4);
const labels = divs.map(d => { const el = document.createElement("div"); el.className = "dlabel " + (d.bull ? "bull" : "bear"); el.textContent = Math.round(d.n); document.body.appendChild(el); return el; });

// шаги прокрутки
const steps = [...document.querySelectorAll("[data-step]")];
let step = 0;
let past = 0;
function curStep() { let s = 0; for (const el of steps) if (el.getBoundingClientRect().top < innerHeight * 0.55) s = +el.dataset.step;
  const lastEl = steps[steps.length - 1]; past = lastEl.getBoundingClientRect().bottom < innerHeight * 0.35 ? 1 : 0; return s; }
addEventListener("scroll", () => { step = curStep(); }, { passive: true });
const tag = document.getElementById("charttag"); if (tag) tag.textContent = "XAUUSD H1 · " + D.from.slice(0, 10) + " → " + D.to.slice(0, 10) + " · recorded TUDAS output";
const v = new THREE.Vector3();
hooks.push(t => {
  const show = step >= 0;
  for (const L of layers) { const tgt = past ? 0 : ((step >= L.step || (L.step === 0)) ? 1 : 0); L.cur += (tgt - L.cur) * 0.06; L.mat.uniforms.uOp.value = L.cur; L.mat.uniforms.uTime.value = t; }
  const sc = small ? 0.4 : 0.64, gx = small ? 0 : (step === 0 ? 3.3 : 2.9), gy = small ? 1.7 : (step === 0 ? -0.4 : 0.3);
  group.scale.setScalar(sc); group.position.x += (gx - group.position.x) * 0.05; group.position.y += (gy - group.position.y) * 0.05;
  group.rotation.y = -0.18 + Math.sin(t * 0.2) * 0.05 + step * 0.03; group.rotation.x = 0.06;
  group.updateMatrixWorld();
  const on = layers[4].cur;
  divs.forEach((d, i) => { v.set(d.x, d.y, 0.05).applyMatrix4(group.matrixWorld).project(camera);
    labels[i].style.left = ((v.x + 1) / 2 * innerWidth) + "px"; labels[i].style.top = ((1 - v.y) / 2 * innerHeight) + "px"; labels[i].style.opacity = on > 0.5 && !past ? 1 : 0; });
});
