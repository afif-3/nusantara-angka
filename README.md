# nusantara-angka

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/afif-3/nusantara-angka/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/afif-3/nusantara-angka/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

**Nusantara Angka — Indonesia in Numbers.** A complete, self-contained national
statistics site for Indonesia: a KPI dashboard with sparklines, an interactive
indicator explorer (14 indicators × 20 years, line/bar, year-range, tooltips),
a searchable province explorer (18 largest provinces), full sortable data
tables, a 2024 year-in-review, and an ASEAN peer comparison. All data is
embedded in the repository (BPS — Statistics Indonesia, World Bank WDI, Bank
Indonesia), every chart is drawn by hand-rolled SVG code, and the built site
makes zero external requests.

## Run it

```sh
node main.ts
```

This writes the static site to `out/` (`index.html`, `provinces.html`,
`data.html`, `compare.html`). Open `out/index.html` in any browser — no server,
no build step, no network needed. Requires Node.js 22.18+.

## Layout

- `main.ts` — build entrypoint (validates the dataset, renders the pages)
- `src/render.ts` — page templates/rendering
- `src/styles.css` — design system (dark dashboard theme, responsive)
- `src/app.js` — client engine: SVG charts, sparklines, filters, sortable tables
- `data/` — authored statistics as JSON (indicators, provinces, ASEAN peers)

---

<sub>Entered on [make.fun](https://make.fun/?ref=ged860yr&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
