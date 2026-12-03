// Публичный API commit-heatmap.

import { dailySeries, sumSeries } from './core/aggregate.js';
import { enumYearKeys } from './core/dates.js';
import { thresholds } from './core/scale.js';
import { topAuthors } from './core/rank.js';
import { movingAverage } from './core/trend.js';
import { weekGrid } from './core/weeks.js';

export { parseCSV, parseISODate } from './core/parse.js';
export { renderHeatmapSVG } from './render/svg.js';
export { dailySeries, sumSeries, totalCommits } from './core/aggregate.js';
export { movingAverage } from './core/trend.js';
export { binIndex, thresholds } from './core/scale.js';
export { topAuthors } from './core/rank.js';
export { weekGrid } from './core/weeks.js';
export * as dates from './core/dates.js';

/**
 * Собрать модель графика года по записям.
 *
 * @param {object} input
 * @param {Array<{day: string, author: string, commits: number}>} input.records
 * @param {number} input.year
 * @param {number} [input.levels] число цветовых уровней
 * @param {number} [input.topN] размер рейтинга
 */
export function buildChart({ records, year, levels = 5, topN = 5 }) {
  const keys = enumYearKeys(year);
  const series = dailySeries(records, year);
  const grid = weekGrid(year);

  const authorsByDay = new Map();
  for (const rec of records) {
    if (!rec.day.startsWith(`${year}-`)) continue;
    if (!authorsByDay.has(rec.day)) authorsByDay.set(rec.day, []);
    authorsByDay.get(rec.day).push(rec.author);
  }

  const cells = keys.map((key, index) => ({
    key,
    col: grid.colOf.get(key),
    row: grid.rowOf.get(key),
    value: series[index],
    authors: authorsByDay.get(key) ?? [],
  }));

  return {
    year,
    keys,
    series,
    cells,
    edges: thresholds(series, levels),
    levels,
    total: sumSeries(series),
    top: topAuthors(records, topN),
    trend: movingAverage(series, 7),
  };
}
