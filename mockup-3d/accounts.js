// карточки счетов из accounts.json (обновление каждые 60 с), линия эквити — canvas с янтарным свечением
const ROOT = document.body.dataset.root || "./";
const grid = document.getElementById("acc-grid"), empty = document.getElementById("acc-empty"), upd = document.getElementById("acc-upd");
const f2 = v => v == null ? "—" : v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sg = v => v == null ? "—" : (v >= 0 ? "+" : "−") + f2(Math.abs(v)), cls = v => v == null ? "" : v >= 0 ? "up" : "dn";
function line(cv, h) {
  const r = devicePixelRatio || 1, w = cv.clientWidth, ht = cv.clientHeight; cv.width = w * r; cv.height = ht * r;
  const g = cv.getContext("2d"); g.scale(r, r); if (!h || h.length < 2) return;
  const lo = Math.min(...h), hi = Math.max(...h), y = v => ht - 6 - (v - lo) / ((hi - lo) || 1) * (ht - 12), x = i => i / (h.length - 1) * w;
  const up = h[h.length - 1] >= h[0], col = up ? "61,220,132" : "255,90,60";
  const grd = g.createLinearGradient(0, 0, 0, ht); grd.addColorStop(0, `rgba(${col},.28)`); grd.addColorStop(1, `rgba(${col},0)`);
  g.beginPath(); h.forEach((v, i) => i ? g.lineTo(x(i), y(v)) : g.moveTo(0, y(v))); g.lineTo(w, ht); g.lineTo(0, ht); g.fillStyle = grd; g.fill();
  g.beginPath(); h.forEach((v, i) => i ? g.lineTo(x(i), y(v)) : g.moveTo(0, y(v))); g.strokeStyle = `rgb(${col})`; g.lineWidth = 2; g.shadowColor = `rgba(${col},.8)`; g.shadowBlur = 10; g.stroke();
}
async function load() {
  try {
    const d = await (await fetch(ROOT + "accounts.json?t=" + Date.now(), { cache: "no-store" })).json();
    empty.style.display = "none";
    upd.textContent = "UPDATED " + new Date(d.updated).toLocaleString([], { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    grid.innerHTML = d.accounts.map((a, i) => `<div class="acc"><div class="hd"><div class="nm">${a.name}</div><div class="tot ${cls(a.total_pct)}">${a.total_pct >= 0 ? "+" : ""}${a.total_pct.toFixed(2)}%</div></div>
      <div class="row"><div><span>BALANCE</span><b>${f2(a.balance)}</b></div><div><span>EQUITY</span><b>${f2(a.equity)}</b></div><div><span>OPEN</span><b>${a.open ?? "—"}</b></div></div>
      <div class="row"><div><span>DAY</span><b class="${cls(a.day)}">${sg(a.day)}</b></div><div><span>WEEK</span><b class="${cls(a.week)}">${sg(a.week)}</b></div><div><span>MONTH</span><b class="${cls(a.month)}">${sg(a.month)}</b></div></div>
      <canvas data-i="${i}"></canvas></div>`).join("");
    grid.querySelectorAll("canvas").forEach(cv => line(cv, d.accounts[+cv.dataset.i].hist));
  } catch (e) { grid.innerHTML = ""; empty.style.display = "block"; upd.textContent = ""; }
}
load(); setInterval(load, 60000);
