// Рендерер тепловой карты: chart -> строка SVG (ядро принципиально без DOM;
// svg.js подключается только в демо для интерактива).

import { binIndex } from '../core/scale.js';

const CELL = 12;
const GAP = 3;
const ROW_LABELS = ['Пн', '', 'Ср', '', 'Пт', '', 'Вс'];

const XML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

/** Экранирование текста для вставки в SVG/XML. */
export function escapeText(value) {
  return String(value).replace(/[&<>"]/g, (ch) => XML_ESCAPES[ch]);
}

/**
 * Собрать строку SVG по чарту из buildChart().
 *
 * @param {object} chart результат buildChart()
 * @param {object} [opts]
 * @param {string} [opts.idPrefix] префикс id внутри SVG (для нескольких
 *   карт на одной странице)
 * @param {boolean} [opts.showTop] рисовать ли панель топ-авторов
 * @returns {string} SVG-разметка
 */
export function renderHeatmapSVG(chart, opts = {}) {
  const { idPrefix = 'hm', showTop = true } = opts;
  const gradId = 'hm-grad';

  const step = CELL + GAP;
  const cols = Math.max(...chart.cells.map((c) => c.col)) + 1;
  const rows = 7;
  const legendH = 26;
  const width = cols * step + 44;
  const height = rows * step + 30 + legendH + (showTop ? 20 : 0);
  const legendY = 20 + rows * step + 12;
  const topY = height - 5;

  const stops = [];
  for (let level = 0; level < chart.levels; level += 1) {
    const from = chart.edges[level - 1] ?? 0;
    const to = chart.edges[level] ?? 0;
    stops.push(
      `<stop offset="${level}%" stop-color="#4c1" stop-opacity="${(
        0.2 +
        (0.8 * level) / Math.max(1, chart.levels - 1)
      ).toFixed(2)}" data-from="${escapeText(from)}" data-to="${escapeText(to)}"/>`,
    );
  }

  const rects = chart.cells
    .map((cell) => {
      const bin = binIndex(cell.value, chart.edges);
      const x = 44 + cell.col * step;
      const y = 20 + cell.row * step;
      const who = cell.authors.length ? ` · ${cell.authors.join(', ')}` : '';
      const title = `${cell.key}: ${cell.value} commits${who}`;
      return `<rect class="ch-cell ch-bin-${bin}" data-key="${escapeText(cell.key)}" x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2"><title>${title}</title></rect>`;
    })
    .join('');

  const labels = ROW_LABELS.map(
    (label, row) =>
      (label &&
        `<text class="ch-row-label" x="0" y="${20 + row * step + 10}" font-size="10">${label}</text>`) ||
      '',
  ).join('');

  // Легенда «как GitHub»: Меньше [5 свотчей] Больше; цифры под свотчами —
  // квантильные границы бинов (значение >= границы окрашивается темнее).
  const legendSwatches = Array.from(
    { length: chart.levels },
    (_, level) =>
      `<rect class="ch-bin-${level}" x="${44 + level * 16}" y="${legendY}" width="10" height="10" rx="2"/>`,
  ).join('');
  const legendNumbers = chart.edges
    .map(
      (edge, index) =>
        `<text class="ch-legend" x="${44 + (index + 1) * 16 - 6}" y="${legendY + 19}" font-size="7">&ge;${escapeText(edge)}</text>`,
    )
    .join('');
  const legend =
    `<text class="ch-legend" x="0" y="${legendY + 9}" font-size="8">Меньше</text>` +
    legendSwatches +
    `<text class="ch-legend" x="${60 + chart.levels * 16}" y="${legendY + 9}" font-size="8">Больше</text>` +
    legendNumbers;

  const top = showTop
    ? chart.top
        .map(
          (row, index) =>
            `<text class="ch-top" x="${44 + index * 130}" y="${topY}" font-size="9">${index + 1}. ${row.author}: ${row.commits}</text>`,
        )
        .join('')
    : '';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="ch-root" role="img" ` +
    `aria-label="${escapeText(idPrefix)}: тепловая карта ${escapeText(chart.year)}" ` +
    `width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs><linearGradient id="${gradId}">${stops.join('')}</linearGradient></defs>` +
    `<title>Commit heatmap ${chart.year}</title>` +
    rects +
    labels +
    legend +
    top +
    `</svg>`
  );
}
