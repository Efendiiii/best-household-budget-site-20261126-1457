// charts.js — small SVG charts drawn from the household's own numbers.
// No library, no network: pure string building, rendered as inline SVG.

import { CATEGORY_COLORS } from './data.js';
import { money, moneyShort } from './format.js';

// Donut of spending by category. Returns { svg, legend } HTML.
export function spendingDonut(byCategory) {
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  if (!total) return { svg: '<p class="empty">No spending recorded this month yet.</p>', legend: '' };

  const size = 190;
  const r = 78;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const rings = entries.map(([category, value]) => {
    const frac = value / total;
    const dash = frac * circumference;
    const gap = circumference - dash;
    const circle = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${CATEGORY_COLORS[category] || '#8a978f'}" stroke-width="26" stroke-dasharray="${dash.toFixed(1)} ${gap.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += dash;
    return circle;
  }).join('');
  const top = entries.slice(0, 6);
  const svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category chart">
    <g transform="rotate(-90 ${cx} ${cy})">${rings}</g>
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="#22302a">${moneyShort(total)}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="#5a6b62">spent</text>
  </svg>`;
  const legend = '<ul class="legend">' + top.map(([category, value]) => {
    const color = CATEGORY_COLORS[category] || '#8a978f';
    return `<li><span class="swatch" style="background:${color}"></span>${category}<span class="amt">${money(value)}</span></li>`;
  }).join('') + '</ul>';
  return { svg, legend };
}

// Grouped bars: income vs spending for a list of { key, label, income, spent }.
export function incomeVsSpendingBars(months) {
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.spent]));
  const cols = months.map((m) => {
    const inH = Math.max(2, Math.round((m.income / max) * 150));
    const outH = Math.max(2, Math.round((m.spent / max) * 150));
    return `<div class="col"><div class="pair">
      <span class="in" style="height:${inH}px" title="Income ${money(m.income)}"></span>
      <span class="out" style="height:${outH}px" title="Spent ${money(m.spent)}"></span>
    </div><span class="lbl">${m.label}</span></div>`;
  }).join('');
  return `<div class="chart-bars">${cols}</div>
  <div class="chart-key"><span><span class="swatch" style="background:#2e7d5b"></span>Income</span><span><span class="swatch" style="background:#b7791f"></span>Spending</span></div>`;
}

// Horizontal bars: spending by category, largest first.
export function categoryBars(byCategory) {
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...entries.map(([, v]) => v));
  if (!entries.length) return '<p class="empty">No spending recorded this month yet.</p>';
  return entries.map(([category, value]) => {
    const width = Math.max(2, Math.round((value / max) * 100));
    const color = CATEGORY_COLORS[category] || '#8a978f';
    return `<div class="budget-row"><div class="row-top"><strong>${category}</strong><span class="spent">${money(value)}</span></div>
      <div class="bar"><span style="width:${width}%;background:${color}"></span></div></div>`;
  }).join('');
}
