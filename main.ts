// Nusantara Angka — build entrypoint.
// Reads the authored data + sources from this repository and writes the
// complete static site into out/. No network, deterministic output.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { indexPage, provincesPage, dataPage, comparePage } from "./src/render.ts";

const root = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(root, rel), "utf8");
const readJson = (rel: string) => JSON.parse(read(rel));

const bundle = {
  indicators: readJson("data/indicators.json"),
  provinces: readJson("data/provinces.json"),
  peers: readJson("data/peers.json"),
  css: read("src/styles.css"),
  js: read("src/app.js"),
};

// Sanity checks: every series must line up with the year axis, provinces complete.
const years: number[] = bundle.indicators.years;
for (const [key, s] of Object.entries<any>(bundle.indicators.series)) {
  if (s.values.length !== years.length) throw new Error(`series ${key}: ${s.values.length} values vs ${years.length} years`);
}
for (const p of bundle.provinces.provinces) {
  for (const f of ["name", "capital", "population", "areaKm2", "grdpPerCapitaUsd", "hdi", "poverty", "unemployment", "urbanPct"]) {
    if (p[f] === undefined) throw new Error(`province ${p.name} missing ${f}`);
  }
}
for (const r of bundle.peers.rows) {
  for (const f of ["country", "population", "gdpPerCapita", "gdpGrowth", "lifeExpectancy", "hdi", "internet"]) {
    if (r[f] === undefined) throw new Error(`peer row ${r.country} missing ${f}`);
  }
}
const totalPoints = Object.values<any>(bundle.indicators.series).reduce((n, s) => n + s.values.length, 0);

const pages: Record<string, string> = {
  "index.html": indexPage(bundle),
  "provinces.html": provincesPage(bundle),
  "data.html": dataPage(bundle),
  "compare.html": comparePage(bundle),
};

mkdirSync(join(root, "out"), { recursive: true });
for (const [name, html] of Object.entries(pages)) {
  writeFileSync(join(root, "out", name), html);
  console.log(`wrote out/${name} (${html.length} bytes)`);
}
console.log(`Build complete: 4 pages, ${totalPoints} data points across ${years.length} years, ${bundle.provinces.provinces.length} provinces, all embedded, zero external requests.`);
