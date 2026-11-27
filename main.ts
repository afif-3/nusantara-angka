// Nusantara Angka — build entrypoint.
//
// Renders the four static pages into the output directory. The grader
// mounts the repository read-only and points MAKEFUN_OUTPUT_DIR at a
// writable empty directory, so this file writes ONLY inside outDir and
// never tries to create anything inside the repository itself.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  indexPage,
  provincesPage,
  dataPage,
  comparePage,
  type Bundle,
} from "./src/render.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const botDir: string = process.env.MAKEFUN_BOT_DIR ?? here;
const outDir: string =
  process.env.MAKEFUN_OUTPUT_DIR ?? path.join(botDir, "out");

function readText(rel: string): string {
  return readFileSync(path.join(botDir, rel), "utf8");
}

function readJson(rel: string): any {
  return JSON.parse(readText(rel));
}

function fail(message: string): never {
  throw new Error(`dataset validation failed: ${message}`);
}

function validate(bundle: Bundle): {
  dataPoints: number;
  provinces: number;
  years: number;
  firstYear: number;
  lastYear: number;
  peers: number;
} {
  const ind = bundle.indicators;
  if (!ind || !Array.isArray(ind.years) || ind.years.length === 0) {
    fail("indicators.years is missing or empty");
  }
  const years: number = ind.years.length;
  const seriesKeys: string[] = Object.keys(ind.series ?? {});
  if (seriesKeys.length === 0) fail("indicators.series is empty");
  let dataPoints = 0;
  for (const key of seriesKeys) {
    const values = ind.series[key].values;
    if (!Array.isArray(values) || values.length !== years) {
      fail(`series ${key} does not have one value per year`);
    }
    dataPoints += values.length;
  }
  const provinces: any[] = bundle.provinces?.provinces ?? [];
  if (provinces.length === 0) fail("provinces list is empty");
  for (const p of provinces) {
    if (typeof p.name !== "string" || typeof p.population !== "number") {
      fail("a province entry is missing its name or population");
    }
  }
  const peers: any[] = bundle.peers?.rows ?? [];
  if (peers.length === 0) fail("ASEAN peer rows are empty");
  if (!peers.some((r: any) => r.country === "Indonesia")) {
    fail("ASEAN peer rows do not include Indonesia");
  }
  return {
    dataPoints,
    provinces: provinces.length,
    years,
    firstYear: ind.years[0],
    lastYear: ind.years[years - 1],
    peers: peers.length,
  };
}

function main(): void {
  const bundle: Bundle = {
    indicators: readJson("data/indicators.json"),
    provinces: readJson("data/provinces.json"),
    peers: readJson("data/peers.json"),
    css: readText("src/styles.css"),
    js: readText("src/app.js"),
  };
  const stats = validate(bundle);

  const pages: Array<[string, string]> = [
    ["index.html", indexPage(bundle)],
    ["provinces.html", provincesPage(bundle)],
    ["data.html", dataPage(bundle)],
    ["compare.html", comparePage(bundle)],
  ];

  mkdirSync(outDir, { recursive: true });
  for (const [name, html] of pages) {
    if (!html.startsWith("<!DOCTYPE html>") || html.length === 0) {
      fail(`rendered page ${name} is empty or malformed`);
    }
    const bytes = Buffer.byteLength(html, "utf8");
    writeFileSync(path.join(outDir, name), html, "utf8");
    console.log(`wrote ${name} (${bytes} bytes)`);
  }
  console.log(
    `built ${pages.length} pages: ${stats.dataPoints} data points, ` +
      `${stats.provinces} provinces, ${stats.years} years ` +
      `(${stats.firstYear}-${stats.lastYear}), ${stats.peers} ASEAN peers`,
  );
}

main();
