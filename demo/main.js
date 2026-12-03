// Демослой: svg.js — sparkline-тренд, тултип — свой (ядро остаётся без DOM).

import csv from '../data/commits.csv?raw';
import SVG from 'svg.js';
import { parseCSV, buildChart, parseISODate } from '../src/index.js';
import { renderHeatmapSVG, escapeText } from '../src/render/svg.js';

const records = parseCSV(csv);

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

// Единственный тултип на страницу.
const tip = document.createElement('div');
tip.className = 'ch-tip';
tip.hidden = true;
document.body.append(tip);

function showTip(cell, event) {
  const count = Number.isFinite(cell.value) ? String(cell.value) : '—';
  const who = cell.authors.length
    ? cell.authors.join(', ')
    : 'в этот день тишина';
  tip.innerHTML = `
    <b>${dateFormat.format(parseISODate(cell.key))}</b>
    <span>${count} ${plural(cell.value)}</span>
    <i>${who}</i>`;
  tip.hidden = false;
  const edge = 16;
  const box = tip.getBoundingClientRect();
  let x = event.clientX + 14;
  let y = event.clientY + 14;
  if (x + box.width > window.innerWidth - edge) x = event.clientX - box.width - 14;
  if (y + box.height > window.innerHeight - edge) y = event.clientY - box.height - 14;
  tip.style.left = `${x}px`;
  tip.style.top = `${y}px`;
}

function plural(value) {
  if (!Number.isFinite(value)) return 'коммитов (данные теряются? см. QA-002)';
  const n = Math.abs(value) % 100;
  const d = n % 10;
  if (n > 10 && n < 20) return 'коммитов';
  if (d > 1 && d < 5) return 'коммита';
  if (d === 1) return 'коммит';
  return 'коммитов';
}

function sparkline(mountId, values, width = 420, height = 40) {
  const finite = values.map((v) => (Number.isFinite(v) ? v : 0));
  const max = Math.max(1, ...finite);
  const points = finite
    .map((v, i) => {
      const x = (i / Math.max(1, finite.length - 1)) * width;
      const y = height - (v / max) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  // ВАЖНО: svg.js v2 принимает элемент или id БЕЗ решётки (внутри getElementById).
  SVG(document.getElementById(mountId))
    .clear()
    .size(width, height)
    .polyline(points)
    .fill('none')
    .stroke({ color: '#39d353', width: 1.5 });
}

function mountYear(year, idPrefix) {
  const chart = buildChart({ records, year });
  const host = document.getElementById(`chart-${year}`);

  // ВРЕМЕННЫЙ КОСТЫЛЬ курса (до merged-фикса QA-008 в src/render/svg.js):
  // HTML-парсер «съедает» всё после неэкранированного & / < внутри <title>
  // и <text class="ch-top">. Демо экранирует эти места на своей стороне,
  // чтобы страница жила, пока команда чинит рендерер. После фикса QA-008
  // обе замены удалить: тесты core останутся красными до фикса, а
  // санитайзер станет мёртвым кодом.
  const safeSvg = renderHeatmapSVG(chart, { idPrefix })
    .replace(
      /<title>([\s\S]*?)<\/title>/g,
      (_m, text) => `<title>${escapeText(text)}</title>`,
    )
    .replace(
      /(<text class="ch-top"[^>]*>)([\s\S]*?)(<\/text>)/g,
      (_m, open, text, close) => open + escapeText(text) + close,
    );
  host.innerHTML = safeSvg;

  // Демо заменяет нативные <title>rich-тултипом; в standalone-SVG ядро
  // по-прежнему оставляет <title> (доступность).
  host.querySelectorAll('svg title').forEach((el) => el.remove());

  const cellByKey = new Map(chart.cells.map((cell) => [cell.key, cell]));
  host.addEventListener('pointermove', (event) => {
    const rect = event.target.closest?.('.ch-cell');
    const cell = rect && cellByKey.get(rect.getAttribute('data-key'));
    if (cell) {
      showTip(cell, event);
    } else {
      tip.hidden = true;
    }
  });
  host.addEventListener('pointerleave', () => {
    tip.hidden = true;
  });

  document.getElementById(`total-${year}`).textContent = String(chart.total);
  sparkline(`spark-${year}`, chart.trend);
}

mountYear(2026, 'hm26');
mountYear(2000, 'hm00');
