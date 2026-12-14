// Страница TUDAS: 3D-график XAUUSD H1 (17–23.06.2026) из ЗАПИСАННЫХ выходов индикатора, цвета — по TUDAS_LEGEND.md.
// Панель модулей как в индикаторе: каждую кнопку можно включить/выключить. Пока посетитель не нажал ни одной кнопки,
// модули включаются сами по шагам прокрутки (section[data-step]); после первого нажатия — только вручную.
const { THREE, scene, camera, pointsMat, hooks, small } = window.ARG;
const D = await (await fetch((document.body.dataset.root || "./") + "tudas.json")).json();
const C = Object.fromEntries(D.cols.map((c, i) => [c, i])), bars = D.bars, N = bars.length;
const lo = Math.min(...bars.map(b => b[C.low]), ...D.zones.map(z => z.price)), hi = Math.max(...bars.map(b => b[C.high]), ...D.zones.map(z => z.price));
const X = i => -5 + i * (10 / (N - 1)), Y = v => (v - lo) / (hi - lo) * 4.4 - 1.6;
const GREEN = [0.24, 0.86, 0.52], RED = [1, 0.35, 0.24], TEAL = [0.15, 0.75, 0.68], YEL = [1, 0.84, 0.3], PUR = [0.62, 0.36, 1], AMB = [1, 0.6, 0.12];
const group = new THREE.Group(); scene.add(group);
const R = (a, b) => a + Math.random() * (b - a);
const L = {};                                                    // слои по ключу: { mat, cur, on }
function layer(key, pts) { const mat = pointsMat(); mat.uniforms.uOp.value = 0; const g = new THREE.BufferGeometry(), n = pts.length;
  const P = new Float32Array(n * 3), Cc = new Float32Array(n * 3), S = new Float32Array(n);
  pts.forEach((q, i) => { P.set(q[0], i * 3); Cc.set(q[1], i * 3); S[i] = Math.random(); });
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(Cc, 3)); g.setAttribute("seed", new THREE.BufferAttribute(S, 1));
  group.add(new THREE.Points(g, mat)); L[key] = { mat, cur: 0, on: false }; }
const col = name => bars.map(b => b[C[name]]);
const line = (vals, color, n, jit = 0.006, z = 0.02, yf = Y) => { const out = []; for (let k = 0; k < n; k++) { const f = Math.random() * (N - 1), i = Math.floor(f), a = vals[i], b = vals[Math.min(N - 1, i + 1)];
  if (a == null || b == null) continue; out.push([[X(f), yf(a + (b - a) * (f - i)) + R(-jit, jit), z], typeof color === "function" ? color(a) : color]); } return out; };
function candlePts(o, h, l, c, up, dn) { const out = []; for (let i = 0; i < N; i++) { const colr = c[i] >= o[i] ? up : dn, w = 10 / N * 0.32;
  for (let k = 0; k < 70; k++) out.push([[X(i) + R(-w, w), R(Y(Math.min(o[i], c[i])), Y(Math.max(o[i], c[i])) + 0.012), R(-0.03, 0.03)], colr]);
  for (let k = 0; k < 18; k++) out.push([[X(i) + R(-0.008, 0.008), R(Y(l[i]), Y(h[i])), 0], colr]); } return out; }
const O = col("open"), H = col("high"), Lw = col("low"), Cl = col("close");
// свечи и Heikin Ashi (HA close = (O+H+L+C)/4, HA open = середина прошлой HA-свечи; модули считают по обычным свечам)
layer("candles", candlePts(O, H, Lw, Cl, GREEN, RED));
const hc = O.map((_, i) => (O[i] + H[i] + Lw[i] + Cl[i]) / 4), ho = [(O[0] + Cl[0]) / 2]; for (let i = 1; i < N; i++) ho.push((ho[i - 1] + hc[i - 1]) / 2);
layer("ha", candlePts(ho, H.map((h, i) => Math.max(h, ho[i], hc[i])), Lw.map((l, i) => Math.min(l, ho[i], hc[i])), hc, TEAL, RED));
// EMA Ribbon: 4 линии (почти всегда жёлтые) + 4 облака зелёные / красные
const ema = []; ["em20", "em50", "em100", "em200"].forEach((e, k) => ema.push(...line(col(e), YEL, 900 + k * 200)));
[["close", "em20", "cloud0"], ["em20", "em50", "cloud1"], ["em50", "em100", "cloud2"], ["em100", "em200", "cloud3"]].forEach(([a, b, cl]) => {
  for (let k = 0; k < 1200; k++) { const i = Math.floor(Math.random() * N), va = bars[i][C[a]], vb = bars[i][C[b]], s = bars[i][C[cl]]; if (va == null || vb == null) continue;
    ema.push([[X(i) + R(-0.05, 0.05), Y(va + (vb - va) * Math.random()), -0.05], (s ?? (va - vb)) >= 0 ? [0.12, 0.45, 0.26] : [0.5, 0.16, 0.1]]); } });
layer("ema", ema);
layer("channel", [...line(col("ch_up"), AMB, 600, 0.004), ...line(col("ch_dn"), AMB, 600, 0.004), ...line(col("ch_mid"), [0.6, 0.38, 0.1], 400, 0.004)]);
// S/R Zones: STRONG — плотные, WEAK — редкие; красная — сопротивление, зелёная — поддержка
const zs = []; D.zones.forEach(z => { const n = z.strong ? 2200 : 700, c = z.kind === "res" ? RED : GREEN; for (let k = 0; k < n; k++) zs.push([[R(-5, 5), Y(z.price) + R(-0.02, 0.02), 0.03], c]); });
layer("zones", zs);
// Volume Profile справа (фиолетовый), POC
const vp = [], vmax = Math.max(...D.vp.vol); D.vp.vol.forEach((v, k) => { const y0 = Y(D.vp.edges[k]), y1 = Y(D.vp.edges[k + 1]), len = v / vmax * 2.2, inVA = D.vp.va.includes(k);
  for (let q = 0; q < Math.round(160 * v / vmax) + 8; q++) vp.push([[5.25 - R(0, len), R(y0, y1 - 0.02), 0.02], inVA ? PUR : [0.35, 0.22, 0.6]]); });
const pocY = Y((D.vp.edges[D.vp.poc] + D.vp.edges[D.vp.poc + 1]) / 2); for (let k = 0; k < 1800; k++) vp.push([[R(-5, 5.3), pocY + R(-0.008, 0.008), 0.04], PUR]);
layer("vp", vp);
// Дивергенции: кружок под минимумом (зелёный) / над максимумом (красный); цифра — DOM-метка
const dv = [], divs = [];
bars.forEach((b, i) => { const d = b[C.div_dir]; if (!d) return; const y = d > 0 ? Y(b[C.low]) - 0.22 : Y(b[C.high]) + 0.22, c = d > 0 ? GREEN : RED;
  for (let k = 0; k < 120; k++) { const a = Math.random() * Math.PI * 2; dv.push([[X(i) + Math.cos(a) * 0.11, y + Math.sin(a) * 0.11, 0.05], c]); } divs.push({ x: X(i), y, n: b[C.div_cnt], bull: d > 0 }); });
layer("div", dv);
const labels = divs.map(d => { const el = document.createElement("div"); el.className = "dlabel " + (d.bull ? "bull" : "bear"); el.textContent = Math.round(d.n); document.body.appendChild(el); return el; });
// Подвал: Money Flow (линия от красного к зелёному, 0–100%), киты (фиолетовые столбики), 6 полосок перегрева
const FY = v => -2.0 - 0.55 + (v / 100) * 0.55;
const ramp = v => { const t = Math.max(0, Math.min(1, (v || 0) / 100)); return t < 0.33 ? [1, 0.35 + t * 1.2, 0.24] : t < 0.66 ? [1, 0.75 + (t - 0.33) * 0.3, 0.3] : [1 - (t - 0.66) * 2.2, 0.86, 0.4 + (t - 0.66) * 0.3]; };
layer("flow", line(col("flow_pct"), ramp, 1400, 0.008, 0, FY));
const wh = [], WY = -2.95; bars.forEach((b, i) => { const v = (b[C.whale_env_imp] || 0), a = Math.abs(v); if (a < 0.05) return; const h = Math.min(1, a) * 0.9;
  for (let k = 0; k < Math.round(20 + a * 60); k++) wh.push([[X(i) + R(-0.04, 0.04), WY + R(0, h) * (v > 0 ? 1 : -1) * 0.5, 0], v > 0 ? PUR : [0.45, 0.25, 0.85]]); });
layer("whales", wh);
const oh = [], OH = ["oh_rsi", "oh_srsi", "oh_stoch", "oh_mfi", "oh_cci", "oh_mom"];
OH.forEach((o, r) => { const y = -3.6 - r * 0.16; bars.forEach((b, i) => { const v = b[C[o]] || 0; if (Math.abs(v) < 0.01) return; const c = v > 0 ? GREEN : RED, a = Math.min(1, Math.abs(v));
  for (let k = 0; k < Math.round(10 + 14 * a); k++) oh.push([[X(i) + R(-0.05, 0.05), y + R(-0.04, 0.04), 0], c.map(x => x * (0.45 + 0.55 * a))]); }); });
layer("overheat", oh);

// ---------- панель модулей (как кнопки индикатора) ----------
const MODS = [["ema", "EMA Ribbon"], ["channel", "Price Channel"], ["zones", "S/R Zones"], ["vp", "Volume Profile"],
              ["div", "Divergence"], ["flow", "Money Flow"], ["whales", "Whales"], ["overheat", "Overheat Scale"]];
const STEP = { 1: ["ema", "channel"], 2: ["ema", "channel", "zones", "vp"], 3: ["ema", "zones", "flow", "whales"], 4: ["ema", "zones", "div", "whales", "overheat"],
               5: ["ema", "channel", "zones", "vp", "div", "flow", "whales", "overheat"], 6: ["ema", "channel", "zones", "vp", "div", "flow", "whales", "overheat"] };
const panel = document.createElement("div"); panel.className = "modpanel";
panel.innerHTML = `<div class="mp-h"><span>TUDAS MODULES</span><button class="mp-all">ALL</button><button class="mp-none">NONE</button></div>` +
  MODS.map(([k, n]) => `<button class="mp-b" data-k="${k}"><i></i>${n}</button>`).join("") + `<div class="mp-n">${({ru: "Нажмите на модуль, чтобы показать или скрыть его на демо-графике.", es: "Haz clic en un módulo para mostrarlo u ocultarlo en este gráfico de demostración.", fr: "Cliquez sur un module pour l’afficher ou le masquer sur ce graphique de démonstration."})[document.documentElement.lang] || "Click a module to show or hide it on this demo chart."}</div>`;
document.body.appendChild(panel);
let manual = false;
function sync() { panel.querySelectorAll(".mp-b").forEach(b => b.classList.toggle("on", L[b.dataset.k].on)); }
function setOn(keys) { MODS.forEach(([k]) => L[k].on = keys.includes(k)); sync(); }
panel.querySelectorAll(".mp-b").forEach(b => b.onclick = () => { manual = true; L[b.dataset.k].on = !L[b.dataset.k].on; sync(); });
panel.querySelector(".mp-all").onclick = () => { manual = true; setOn(MODS.map(m => m[0]).filter(k => k !== "ha")); };
panel.querySelector(".mp-none").onclick = () => { manual = true; setOn([]); };

// ---------- шаги прокрутки ----------
const steps = [...document.querySelectorAll("[data-step]")];
let step = 0, past = 0;
function curStep() { let s = 0; for (const el of steps) if (el.getBoundingClientRect().top < innerHeight * 0.55) s = +el.dataset.step;
  past = steps[steps.length - 1].getBoundingClientRect().bottom < innerHeight * 0.35 ? 1 : 0; return s; }
addEventListener("scroll", () => { const s = curStep(); if (s !== step) { step = s; if (!manual) setOn(STEP[s] || []); } panel.classList.toggle("hide", !!past); }, { passive: true });
setOn([]);
const tag = document.getElementById("charttag"); if (tag) tag.textContent = "XAUUSD H1 · " + D.from.slice(0, 10) + " → " + D.to.slice(0, 10) + " · recorded TUDAS output";
const v = new THREE.Vector3();
hooks.push(t => {
  const haOn = L.ha.on;
  for (const [k, Ly] of Object.entries(L)) {
    const tgt = past ? 0 : k === "candles" ? (haOn ? 0 : 1) : Ly.on ? 1 : 0;
    Ly.cur += (tgt - Ly.cur) * 0.08; Ly.mat.uniforms.uOp.value = Ly.cur; Ly.mat.uniforms.uTime.value = t; }
  const sc = small ? 0.4 : 0.5, gx = small ? 0 : (step === 0 ? 2.4 : 1.95), gy = small ? 1.9 : (step === 0 ? -0.2 : 0.55);
  group.scale.setScalar(sc); group.position.x += (gx - group.position.x) * 0.05; group.position.y += (gy - group.position.y) * 0.05;
  group.rotation.y = -0.18 + Math.sin(t * 0.2) * 0.05; group.rotation.x = 0.06; group.updateMatrixWorld();
  const on = L.div.cur;
  divs.forEach((d, i) => { v.set(d.x, d.y, 0.05).applyMatrix4(group.matrixWorld).project(camera);
    labels[i].style.left = ((v.x + 1) / 2 * innerWidth) + "px"; labels[i].style.top = ((1 - v.y) / 2 * innerHeight) + "px"; labels[i].style.opacity = on > 0.5 && !past ? 1 : 0; });
});
