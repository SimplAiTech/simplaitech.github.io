// звук (WebAudio, синтез — без файлов; по умолчанию выключен) и курсор-прицел с янтарным следом
const btn = document.getElementById("snd");
let ac = null, master = null, on = false;
function initAudio() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
  const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220; lp.connect(master);
  for (const f of [55, 55.4, 82.4]) { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; const g = ac.createGain(); g.gain.value = 0.05; o.connect(g); g.connect(lp); o.start(); }
}
export function clank(strength = 1) {                 // металлический щелчок сейфа
  if (!on || !ac) return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter();
  o.type = "square"; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(320, t + 0.12);
  bp.type = "bandpass"; bp.frequency.value = 2400; bp.Q.value = 6;
  g.gain.setValueAtTime(0.18 * strength, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  o.connect(bp); bp.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.4);
}
btn.addEventListener("click", () => {
  if (!ac) initAudio();
  on = !on; ac.resume(); master.gain.linearRampToValueAtTime(on ? 0.9 : 0, ac.currentTime + 0.6);
  btn.textContent = on ? "SOUND ON" : "SOUND OFF"; btn.classList.toggle("on", on); if (on) clank(1);
});
let lastBand = 0;
addEventListener("scroll", () => { const b = Math.round(scrollY / innerHeight); if (b !== lastBand) { lastBand = b; clank(0.6); } }, { passive: true });

if (matchMedia("(pointer: fine)").matches) {          // курсор-прицел
  document.documentElement.classList.add("xhair");
  const c = document.getElementById("cur"), trail = [...document.querySelectorAll(".trail")];
  let x = innerWidth / 2, y = innerHeight / 2; const tp = trail.map(() => ({ x, y }));
  addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; });
  document.querySelectorAll("a, button, .gcard, .tile").forEach(el => {
    el.addEventListener("mouseenter", () => c.classList.add("hot")); el.addEventListener("mouseleave", () => c.classList.remove("hot")); });
  (function loop() { c.style.transform = `translate(${x}px, ${y}px)`;
    let px = x, py = y; tp.forEach((p, i) => { p.x += (px - p.x) * 0.35; p.y += (py - p.y) * 0.35; trail[i].style.transform = `translate(${p.x}px, ${p.y}px) scale(${1 - i / trail.length})`; px = p.x; py = p.y; });
    requestAnimationFrame(loop); })();
}
