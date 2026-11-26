"use strict";
/* Nusantara Angka — client engine. All data is embedded in the page (window.__DATA__). */
const D = window.__DATA__;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

function fmt(v, format) {
  if (format === "0dp") return Math.round(v).toLocaleString("en-US");
  if (format === "3dp") return v.toFixed(3);
  if (format === "2dp") return v.toFixed(2);
  return v.toFixed(1);
}
function niceTicks(min, max, n) {
  const span = max - min || 1, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag, step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, out = [];
  for (let v = lo; v <= hi + step * 0.001; v += step) out.push(+v.toFixed(6));
  return out;
}

/* ---------- main explorer chart ---------- */
const state = { key: "gdpGrowth", type: "line", from: 2005, to: 2024 };
function drawChart() {
  const svg = $("#mainchart"); if (!svg) return;
  const s = D.indicators.series[state.key], years = D.indicators.years;
  const i0 = years.indexOf(state.from), i1 = years.indexOf(state.to);
  const ys = years.slice(i0, i1 + 1), vs = s.values.slice(i0, i1 + 1);
  const W = 920, H = 380, P = { l: 64, r: 18, t: 16, b: 34 };
  const rawMin = Math.min(...vs, 0), rawMax = Math.max(...vs);
  const ticks = niceTicks(rawMin === 0 ? 0 : rawMin - (rawMax - rawMin) * 0.08, rawMax * 1.06, 5);
  const lo = ticks[0], hi = ticks[ticks.length - 1];
  const X = i => P.l + (W - P.l - P.r) * (ys.length === 1 ? 0.5 : i / (ys.length - 1));
  const Y = v => P.t + (H - P.t - P.b) * (1 - (v - lo) / (hi - lo));
  let g = "";
  ticks.forEach(t => {
    g += `<line x1="${P.l}" y1="${Y(t)}" x2="${W - P.r}" y2="${Y(t)}" stroke="#26315c" stroke-width="1"/>` +
         `<text x="${P.l - 9}" y="${Y(t) + 4}" fill="#9aa6cf" font-size="12" text-anchor="end">${fmt(t, s.format)}</text>`;
  });
  if (lo < 0 && hi > 0) g += `<line x1="${P.l}" y1="${Y(0)}" x2="${W - P.r}" y2="${Y(0)}" stroke="#5b8cff" stroke-width="1.4"/>`;
  ys.forEach((y, i) => { if (i % 2 === 0 || i === ys.length - 1) g += `<text x="${X(i)}" y="${H - 10}" fill="#9aa6cf" font-size="12" text-anchor="middle">${y}</text>`; });
  const color = "#ff7a6e";
  if (state.type === "bar") {
    const bw = Math.min(38, (W - P.l - P.r) / ys.length * 0.62);
    vs.forEach((v, i) => {
      const base = lo < 0 ? 0 : lo;
      const yTop = Y(Math.max(v, base)), yBot = Y(Math.min(v, base));
      g += `<rect class="pt" data-i="${i}" x="${X(i) - bw / 2}" y="${yTop}" width="${bw}" height="${Math.max(2, yBot - yTop)}" rx="4" fill="${v < 0 ? "#5b8cff" : color}" opacity="0.88"/>`;
    });
  } else {
    const pts = vs.map((v, i) => `${X(i)},${Y(v)}`).join(" ");
    const area = `${P.l},${Y(lo < 0 ? 0 : lo)} ` + pts + ` ${X(vs.length - 1)},${Y(lo < 0 ? 0 : lo)}`;
    g += `<polygon points="${area}" fill="rgba(226,69,60,.14)"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round"/>`;
    vs.forEach((v, i) => { g += `<circle class="pt" data-i="${i}" cx="${X(i)}" cy="${Y(v)}" r="4.4" fill="#0b1020" stroke="${color}" stroke-width="2.2"/>`; });
  }
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = g;
  const tip = $("#tooltip");
  $$(".pt", svg).forEach(el => {
    el.addEventListener("mousemove", ev => {
      const i = +el.dataset.i, box = svg.getBoundingClientRect();
      tip.style.display = "block";
      tip.style.left = Math.min(box.width - 150, Math.max(4, ev.clientX - box.left + 12)) + "px";
      tip.style.top = (ev.clientY - box.top - 14) + "px";
      tip.innerHTML = `<b>${fmt(vs[i], s.format)}</b> ${s.unit}<br>${ys[i]}`;
    });
    el.addEventListener("mouseleave", () => { tip.style.display = "none"; });
  });
  const sorted = [...vs].sort((a, b) => a - b);
  const first = vs[0], last = vs[vs.length - 1];
  const change = first !== 0 ? ((last - first) / Math.abs(first) * 100) : 0;
  $("#statline").innerHTML =
    `<span>Latest (${ys[ys.length - 1]})<br><b>${fmt(last, s.format)} ${s.unit}</b></span>` +
    `<span>Period low<br><b>${fmt(sorted[0], s.format)}</b></span>` +
    `<span>Period high<br><b>${fmt(sorted[sorted.length - 1], s.format)}</b></span>` +
    `<span>Change ${ys[0]} → ${ys[ys.length - 1]}<br><b class="${change >= 0 ? "up" : "down"}">${change >= 0 ? "+" : ""}${change.toFixed(1)}%</b></span>`;
  $("#chartsource").textContent = "Source: " + s.source + ". Unit: " + s.unit + ".";
  $("#charttitle").textContent = s.label;
}

/* ---------- sparklines on KPI cards ---------- */
function sparkline(el, values, format) {
  const W = 220, H = 44, min = Math.min(...values), max = Math.max(...values), span = (max - min) || 1;
  const pts = values.map((v, i) => `${(W * i / (values.length - 1)).toFixed(1)},${(H - 5 - (H - 10) * (v - min) / span).toFixed(1)}`).join(" ");
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#f2b63d" stroke-width="2"/></svg>`;
  el.title = "2005: " + fmt(values[0], format) + " → 2024: " + fmt(values[values.length - 1], format);
}

/* ---------- province explorer ---------- */
function renderProvinces() {
  const grid = $("#provgrid"); if (!grid) return;
  const q = ($("#provsearch").value || "").toLowerCase();
  const island = $("#provisland").value;
  const sort = $("#provsort").value;
  let rows = D.provinces.provinces.filter(p =>
    (island === "all" || p.island === island) &&
    (p.name.toLowerCase().includes(q) || p.capital.toLowerCase().includes(q) || (p.native || "").toLowerCase().includes(q)));
  const key = { pop: "population", gdp: "grdpPerCapitaUsd", hdi: "hdi", pov: "poverty" }[sort];
  rows.sort((a, b) => sort === "pov" ? a[key] - b[key] : b[key] - a[key]);
  const maxPop = Math.max(...D.provinces.provinces.map(p => p.population));
  grid.innerHTML = rows.map(p => {
    const dens = Math.round(p.population * 1e6 / p.areaKm2).toLocaleString("en-US");
    return `<article class="prov"><h3>${p.name}</h3><div class="cap">Capital: ${p.capital} · ${p.island}</div>` +
      `<div class="pop">${p.population.toFixed(2)}M <small>people</small></div>` +
      `<div class="bar"><i style="width:${(p.population / maxPop * 100).toFixed(1)}%"></i></div>` +
      `<dl><dt>Density</dt><dd>${dens}/km²</dd><dt>GRDP per capita</dt><dd>US$${p.grdpPerCapitaUsd.toLocaleString("en-US")}</dd>` +
      `<dt>HDI (IPM)</dt><dd>${p.hdi.toFixed(3)}</dd><dt>Poverty</dt><dd>${p.poverty.toFixed(2)}%</dd>` +
      `<dt>Unemployment</dt><dd>${p.unemployment.toFixed(2)}%</dd><dt>Urban share</dt><dd>${p.urbanPct}%</dd></dl></article>`;
  }).join("") || `<p style="color:var(--muted)">No province matches that search.</p>`;
  $("#provcount").textContent = rows.length + " of " + D.provinces.provinces.length + " largest provinces shown";
}

/* ---------- sortable tables ---------- */
function makeSortable(table) {
  const ths = $$("thead th", table); if (!ths.length) return;
  ths.forEach((th, idx) => th.addEventListener("click", () => {
    const body = $("tbody", table), rows = $$("tr", body);
    const dir = th.dataset.dir === "asc" ? -1 : 1; th.dataset.dir = dir === 1 ? "asc" : "desc";
    rows.sort((a, b) => {
      const av = a.children[idx].dataset.v ?? a.children[idx].textContent, bv = b.children[idx].dataset.v ?? b.children[idx].textContent;
      const an = parseFloat(String(av).replace(/[^0-9.\-]/g, "")), bn = parseFloat(String(bv).replace(/[^0-9.\-]/g, ""));
      return (!isNaN(an) && !isNaN(bn)) ? (an - bn) * dir : String(av).localeCompare(String(bv)) * dir;
    });
    rows.forEach(r => body.appendChild(r));
    ths.forEach(t => t.textContent = t.textContent.replace(/ [▲▼]$/, ""));
    th.textContent += dir === 1 ? " ▲" : " ▼";
  }));
}

/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  $$(".kpi").forEach(k => {
    const s = D.indicators.series[k.dataset.series]; if (!s) return;
    const el = $(".spark", k); if (el) sparkline(el, s.values, s.format);
    const prev = s.values[s.values.length - 2], last = s.values[s.values.length - 1];
    const d = $(".delta", k);
    if (d && prev) {
      const pc = (last - prev) / Math.abs(prev) * 100;
      const lowerBetter = k.dataset.good === "down";
      const good = lowerBetter ? pc <= 0 : pc >= 0;
      d.textContent = (pc >= 0 ? "▲ +" : "▼ ") + pc.toFixed(1) + "% vs 2023" + (lowerBetter ? (good ? " · improving" : " · worsening") : "");
      d.className = "delta " + (good ? "up" : "down");
    }
  });
  const sel = $("#indselect");
  if (sel) {
    sel.addEventListener("change", () => { state.key = sel.value; drawChart(); });
    $("#btnline").addEventListener("click", e => { state.type = "line"; e.target.classList.add("on"); $("#btnbar").classList.remove("on"); drawChart(); });
    $("#btnbar").addEventListener("click", e => { state.type = "bar"; e.target.classList.add("on"); $("#btnline").classList.remove("on"); drawChart(); });
    $("#rangefrom").addEventListener("change", e => { state.from = +e.target.value; if (state.from > state.to) { state.to = state.from; $("#rangeto").value = state.to; } drawChart(); });
    $("#rangeto").addEventListener("change", e => { state.to = +e.target.value; if (state.to < state.from) { state.from = state.to; $("#rangefrom").value = state.from; } drawChart(); });
    drawChart();
  }
  if ($("#provgrid")) {
    ["provsearch", "provisland", "provsort"].forEach(id => { $("#" + id).addEventListener("input", renderProvinces); $("#" + id).addEventListener("change", renderProvinces); });
    renderProvinces();
  }
  const dt = $("#datasearch");
  if (dt) dt.addEventListener("input", () => {
    const q = dt.value.toLowerCase();
    $$("#datatable tbody tr").forEach(r => r.style.display = r.textContent.toLowerCase().includes(q) ? "" : "none");
  });
  $$("table.sortable").forEach(makeSortable);
});
