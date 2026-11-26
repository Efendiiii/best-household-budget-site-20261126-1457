# NestEgg — Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Efendiiii/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Efendiiii/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-22%2B-brightgreen.svg)](https://nodejs.org/)
[![make.fun](https://img.shields.io/badge/make.fun-household--budget-orange.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

NestEgg is a household budget site that runs entirely offline from static files: plan income, track spending by category, keep monthly budgets, pay bills on time and grow savings goals.

## What it does

- **Dashboard** — income, spending, money left and bills still due for the month, a spending-by-category donut, budgets to watch, recent transactions and upcoming bills.
- **Transactions** — add, edit, delete and search every dollar in and out, filtered by type and category.
- **Budgets** — a monthly limit per category with live progress; change a limit and the whole site updates.
- **Bills** — every recurring payment with its due day; mark bills paid, add new ones.
- **Savings** — goals with targets and progress; add funds or set a new goal.
- **Reports** — income vs spending over six months and spending by category.

All data is sample data for the Alvarez household (November 2026) and is stored in the browser's local storage — edit anything and it stays yours.

## Run it

```sh
cd app && python3 -m http.server 8080   # serves app/ on http://localhost:8080
```

or open `app/index.html` through any static server. No build step, no network requests: every script, style and image is a file under `app/`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.

## Layout

- `app/index.html` — page shell and navigation
- `app/main.js` — hash router and event wiring
- `app/views.js` — one render function per page
- `app/data.js` — seed data and the localStorage store
- `app/charts.js` — SVG donut and bar charts
- `app/format.js` — money and date formatting
- `app/style.css` — all styling, responsive to phones
- `screenshots/` — real renders of the site in a browser
