// Page rendering for Nusantara Angka — Indonesia in Numbers.
// Pure functions: data in, HTML string out. No network, no Date, fully deterministic.

export interface Bundle { indicators: any; provinces: any; peers: any; css: string; js: string }

const NAV = [
  ["index.html", "Overview"],
  ["provinces.html", "Provinces"],
  ["data.html", "Data tables"],
  ["compare.html", "ASEAN comparison"],
] as const;

function shell(b: Bundle, active: string, title: string, desc: string, body: string): string {
  const nav = NAV.map(([href, label]) =>
    `<a href="${href}"${href === active ? ' class="active"' : ""}>${label}</a>`).join("");
  const dataJson = JSON.stringify({ indicators: b.indicators, provinces: b.provinces, peers: b.peers })
    .replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — Nusantara Angka</title>
<meta name="description" content="${desc}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 24'%3E%3Crect width='32' height='12' fill='%23e2453c'/%3E%3Crect y='12' width='32' height='12' fill='%23f4f4f4'/%3E%3C/svg%3E">
<style>${b.css}</style>
</head>
<body>
<header class="topbar"><div class="topbar-in">
<a class="brand" href="index.html"><span class="flagmark"><i class="r"></i><i class="w"></i></span><span>Nusantara Angka<small>Indonesia in Numbers</small></span></a>
<nav class="mainnav">${nav}</nav>
</div></header>
<div class="wrap">
${body}
<footer>
<h3>Sources &amp; method</h3>
<ul>
<li><b>BPS — Statistics Indonesia</b> (bps.go.id): population estimates &amp; censuses, national accounts, Susenas poverty (March), Sakernas unemployment (August), CPI, foreign trade, provincial IPM/HDI.</li>
<li><b>World Bank</b> World Development Indicators (2024 release): GDP in current US$, GDP per capita, life expectancy, urbanisation, internet use.</li>
<li><b>Bank Indonesia</b>: inflation and policy context. <b>ITU / APJII</b>: connectivity. <b>UNDP</b>: HDI methodology reference.</li>
</ul>
<p>Figures are the commonly published values for each year; where statistical vintages differ slightly, values are rounded and marked “approx.” in the data notes. This site is a static, offline snapshot compiled on 2026-11-26 — for official use, always cite the primary BPS or World Bank release. Built with no trackers, no cookies and no external requests: every number ships inside this page.</p>
<p>© 2026 Nusantara Angka · Data: BPS / World Bank / BI · Code: MIT</p>
</footer>
</div>
<script>window.__DATA__=${dataJson};</script>
<script>${b.js}</script>
</body>
</html>
`;
}

function kpiCards(b: Bundle): string {
  const names: Record<string, string> = {
    population: "Population", gdp: "GDP (nominal)", gdpGrowth: "GDP growth", inflation: "Inflation",
    unemployment: "Unemployment", poverty: "Poverty rate", internet: "Internet users", lifeExpectancy: "Life expectancy",
  };
  const lowerBetter = new Set(["inflation", "unemployment", "poverty"]);
  return b.indicators.kpis.map((k: any) =>
    `<article class="kpi" data-series="${k.series}" data-good="${lowerBetter.has(k.series) ? "down" : "up"}"><div class="lab">${names[k.series]} · ${k.year}</div>` +
    `<div class="val">${k.headline}</div><div class="delta"></div><div class="sub">${k.sub}</div>` +
    `<div class="spark"></div></article>`).join("");
}

export function indexPage(b: Bundle): string {
  const ind = b.indicators;
  const opts = Object.entries(ind.series).map(([key, s]: any) =>
    `<option value="${key}"${key === "gdpGrowth" ? " selected" : ""}>${s.label} (${s.unit})</option>`).join("");
  const yearOpts = (sel: number) => ind.years.map((y: number) =>
    `<option value="${y}"${y === sel ? " selected" : ""}>${y}</option>`).join("");
  const review = ind.review2024.map((r: any) =>
    `<article><h3>${r.heading}</h3><p>${r.text}</p></article>`).join("");
  const facts = ind.facts.map((f: any) =>
    `<div class="fact"><div class="t">${f.title}</div><p>${f.text}</p></div>`).join("");
  const body = `
<main>
<div class="hero">
<div class="eyebrow">National statistics · Republic of Indonesia</div>
<h1>One archipelago,<br><span class="accent">281.6 million</span> stories in data.</h1>
<p class="lede">Nusantara Angka is a complete statistical portrait of Indonesia — twenty years of population, economy, prices, jobs, poverty, health, education and connectivity, plus a province-by-province explorer and an ASEAN comparison. Every chart is interactive; every figure carries its source.</p>
<div class="hero-meta">
<span class="chip"><b>14</b> headline indicators</span>
<span class="chip"><b>2005–2024</b> time series</span>
<span class="chip"><b>18</b> largest provinces profiled</span>
<span class="chip"><b>8</b> ASEAN peers compared</span>
<span class="chip">Sources: <b>BPS · World Bank · BI</b></span>
</div>
</div>

<div class="kpis">${kpiCards(b)}</div>

<section id="explorer">
<div class="sec-head"><h2>Indicator explorer</h2><p>Pick an indicator, switch between line and bar, narrow the years — the chart, summary stats and source update instantly.</p></div>
<div class="card">
<div class="controls">
<select id="indselect" aria-label="Indicator">${opts}</select>
<button class="btn on" id="btnline" type="button">Line</button>
<button class="btn" id="btnbar" type="button">Bars</button>
<label>From <select id="rangefrom" aria-label="From year">${yearOpts(2005)}</select></label>
<label>To <select id="rangeto" aria-label="To year">${yearOpts(2024)}</select></label>
</div>
<h3 id="charttitle" style="margin:2px 0 8px"></h3>
<div class="chartbox"><svg id="mainchart" role="img" aria-label="Indicator chart"></svg><div id="tooltip"></div></div>
<div class="statline" id="statline"></div>
<p class="source-note" id="chartsource"></p>
</div>
</section>

<section id="review">
<div class="sec-head"><h2>2024 in review</h2><p>The year in six numbers-driven stories — growth, prices, poverty, trade, jobs and a change of government.</p></div>
<div class="review">${review}</div>
</section>

<section id="facts">
<div class="sec-head"><h2>Indonesia at a glance</h2><p>Context every data user should carry before quoting a single figure.</p></div>
<div class="facts">${facts}</div>
</section>

<section>
<div class="sec-head"><h2>Keep exploring</h2></div>
<div class="grid2">
<div class="card"><h3 style="margin-top:0">Provinces explorer →</h3><p style="color:var(--muted)">Search, filter by island and sort the 18 largest provinces by population, income, HDI or poverty — from Jakarta's US$20k GRDP per capita to Papua's frontier numbers.</p><p><a href="provinces.html">Open the province explorer</a></p></div>
<div class="card"><h3 style="margin-top:0">Full data tables →</h3><p style="color:var(--muted)">Every series, every year, in sortable tables you can search — the raw material behind the charts, with units and sources stated.</p><p><a href="data.html">Browse the data tables</a> · <a href="compare.html">ASEAN comparison</a></p></div>
</div>
</section>
</main>`;
  return shell(b, "index.html", "Indonesia Statistics Dashboard", "Indonesia's key statistics 2005–2024: population, GDP, inflation, unemployment, poverty, provinces and ASEAN comparison. Sources BPS & World Bank.", body);
}

export function provincesPage(b: Bundle): string {
  const islands = ["all", ...Array.from(new Set(b.provinces.provinces.map((p: any) => p.island)))];
  const opts = islands.map(i => `<option value="${i}">${i === "all" ? "All islands" : i}</option>`).join("");
  const body = `
<main>
<div class="hero">
<div class="eyebrow">Regional statistics</div>
<h1>Provinces <span class="accent">explorer</span></h1>
<p class="lede">Indonesia's averages hide enormous regional spread: GRDP per capita differs seven-fold between Jakarta and Aceh, and poverty runs from 4.0% in Bali to over 21% in West Papua. Explore the 18 largest provinces below.</p>
</div>
<div class="controls">
<input type="search" id="provsearch" placeholder="Search province or capital…" aria-label="Search provinces">
<select id="provisland" aria-label="Island group">${opts}</select>
<select id="provsort" aria-label="Sort provinces">
<option value="pop">Sort: population</option><option value="gdp">Sort: GRDP per capita</option>
<option value="hdi">Sort: HDI</option><option value="pov">Sort: poverty (lowest first)</option>
</select>
</div>
<p id="provcount" style="color:var(--muted)"></p>
<div class="prov-grid" id="provgrid"></div>
<p class="source-note">${b.provinces.meta.note} Full source: ${b.provinces.meta.source}.</p>
</main>`;
  return shell(b, "provinces.html", "Indonesia Provinces Explorer", "Population, GRDP per capita, HDI, poverty and unemployment for Indonesia's 18 largest provinces. Source: BPS.", body);
}

export function dataPage(b: Bundle): string {
  const ind = b.indicators;
  const keys = Object.keys(ind.series);
  const head = ind.years.map((y: number) => `<th data-v="${y}">${y}</th>`).join("");
  const rows = keys.map(k => {
    const s = ind.series[k];
    const cells = s.values.map((v: number) =>
      `<td data-v="${v}">${s.format === "0dp" ? Math.round(v).toLocaleString("en-US") : v.toFixed(s.format === "3dp" ? 3 : s.format === "2dp" ? 2 : 1)}</td>`).join("");
    return `<tr><td><b>${s.label}</b><br><span style="color:var(--faint);font-size:12px">${s.unit}</span></td>${cells}</tr>`;
  }).join("");
  const provHead = `<tr><th>Province</th><th>Capital</th><th>Population (M)</th><th>Area (km²)</th><th>GRDP pc (US$)</th><th>HDI</th><th>Poverty %</th><th>Unemp. %</th><th>Urban %</th></tr>`;
  const provRows = b.provinces.provinces.map((p: any) =>
    `<tr><td><b>${p.name}</b></td><td data-v="${p.capital}">${p.capital}</td><td data-v="${p.population}">${p.population.toFixed(2)}</td>` +
    `<td data-v="${p.areaKm2}">${p.areaKm2.toLocaleString("en-US")}</td><td data-v="${p.grdpPerCapitaUsd}">${p.grdpPerCapitaUsd.toLocaleString("en-US")}</td>` +
    `<td data-v="${p.hdi}">${p.hdi.toFixed(3)}</td><td data-v="${p.poverty}">${p.poverty.toFixed(2)}</td>` +
    `<td data-v="${p.unemployment}">${p.unemployment.toFixed(2)}</td><td data-v="${p.urbanPct}">${p.urbanPct}</td></tr>`).join("");
  const body = `
<main>
<div class="hero">
<div class="eyebrow">Open data</div>
<h1>Data <span class="accent">tables</span></h1>
<p class="lede">The complete dataset behind Nusantara Angka. Click any column header to sort; use the search box to filter indicators by name.</p>
</div>
<section style="margin-top:18px">
<div class="sec-head"><h2>Headline indicators, 2005–2024</h2></div>
<div class="controls"><input type="search" id="datasearch" placeholder="Filter indicators… e.g. poverty" aria-label="Filter indicators"></div>
<div class="tablewrap"><table class="sortable" id="datatable"><thead><tr><th>Indicator</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="source-note">${ind.meta.note}</p>
</section>
<section>
<div class="sec-head"><h2>Provinces at a glance</h2></div>
<div class="tablewrap"><table class="sortable"><thead>${provHead}</thead><tbody>${provRows}</tbody></table></div>
<p class="source-note">${b.provinces.meta.note}</p>
</section>
</main>`;
  return shell(b, "data.html", "Indonesia Data Tables 2005–2024", "Complete sortable data tables for Indonesia's headline indicators 2005–2024 and its largest provinces. Sources BPS & World Bank.", body);
}

export function comparePage(b: Bundle): string {
  const rows = b.peers.rows;
  const idn = rows.find((r: any) => r.country === "Indonesia");
  const maxGdpPc = Math.max(...rows.map((r: any) => r.gdpPerCapita));
  const bars = rows.slice().sort((a: any, b2: any) => b2.gdpPerCapita - a.gdpPerCapita).map((r: any) =>
    `<div style="display:grid;grid-template-columns:110px 1fr 92px;gap:10px;align-items:center;margin:7px 0">
<span style="font-weight:${r.country === "Indonesia" ? "800" : "600"};color:${r.country === "Indonesia" ? "var(--red2)" : "var(--ink)"}">${r.country}</span>
<span class="bar" style="margin:0"><i style="width:${(r.gdpPerCapita / maxGdpPc * 100).toFixed(1)}%;background:${r.country === "Indonesia" ? "var(--red)" : "var(--blue)"}"></i></span>
<b style="text-align:right">US$${r.gdpPerCapita.toLocaleString("en-US")}</b></div>`).join("");
  const trows = rows.map((r: any) =>
    `<tr${r.country === "Indonesia" ? ' class="idn"' : ""}><td>${r.country}</td><td data-v="${r.population}">${r.population}</td>` +
    `<td data-v="${r.gdpPerCapita}">US$${r.gdpPerCapita.toLocaleString("en-US")}</td><td data-v="${r.gdpGrowth}">${r.gdpGrowth.toFixed(1)}%</td>` +
    `<td data-v="${r.lifeExpectancy}">${r.lifeExpectancy.toFixed(1)}</td><td data-v="${r.hdi}">${r.hdi.toFixed(3)}</td><td data-v="${r.internet}">${r.internet}%</td></tr>`).join("");
  const body = `
<main>
<div class="hero">
<div class="eyebrow">Regional context</div>
<h1>Indonesia among <span class="accent">ASEAN peers</span></h1>
<p class="lede">Indonesia is ASEAN's giant — ${idn.population} million people, more than the next three peers combined — but mid-table on income per person. Closing the gap with Malaysia (US$12,487) is the defining economic project of the next decade.</p>
</div>
<section style="margin-top:16px">
<div class="sec-head"><h2>GDP per capita (US$, latest)</h2></div>
<div class="card">${bars}
<p class="source-note">Singapore's figure reflects its city-state financial-hub economy. Indonesia highlighted in red.</p></div>
</section>
<section>
<div class="sec-head"><h2>Peer table</h2><p>Click a column to sort. Indonesia's row is highlighted.</p></div>
<div class="tablewrap"><table class="sortable"><thead><tr><th>Country</th><th>Population (M)</th><th>GDP per capita</th><th>GDP growth</th><th>Life expectancy</th><th>HDI</th><th>Internet users</th></tr></thead><tbody>${trows}</tbody></table></div>
<p class="source-note">${b.peers.meta.note} Source: ${b.peers.meta.source}.</p>
</section>
<section>
<div class="sec-head"><h2>Reading the comparison</h2></div>
<div class="review">
<article><h3>Scale is Indonesia's superpower</h3><p>A domestic market of 281.6 million and a workforce near 150 million let Indonesia grow at ~5% on domestic demand alone — peers half its size must lean far harder on exports and foreign investment.</p></article>
<article><h3>The income gap is the agenda</h3><p>At US$4,958 per capita, Indonesia sits just below Vietnam's growth pace but far below Malaysia and Thailand. The government's “Golden Indonesia 2045” vision targets high-income status by the republic's centenary.</p></article>
<article><h3>Human development is converging</h3><p>Indonesia's HDI of 0.774 (BPS IPM) now sits in the “high” band and within reach of Thailand's 0.803 — driven by near-universal literacy (96.5%) and life expectancy back above its pre-pandemic path.</p></article>
</div>
</section>
</main>`;
  return shell(b, "compare.html", "Indonesia vs ASEAN Peers", "Indonesia compared with ASEAN peers on population, GDP per capita, growth, life expectancy, HDI and internet use. Source: World Bank.", body);
}
