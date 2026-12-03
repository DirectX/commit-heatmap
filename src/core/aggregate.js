// Агрегация записей в дневной ряд выбранного года.

import { enumYearKeys } from './dates.js';

/**
 * Дневной ряд коммитов за год.
 * Контракт: длина — число дней года, КАЖДЫЙ элемент — целое >= 0;
 * в дни без активности стоит 0 (не пропуск, не undefined).
 *
 * @param {Array<{day: string, author: string, commits: number}>} records
 * @param {number} year
 * @returns {number[]}
 */
export function dailySeries(records, year) {
  const byDay = new Map();
  for (const rec of records) {
    if (!rec.day.startsWith(`${year}-`)) continue;
    byDay.set(rec.day, (byDay.get(rec.day) ?? 0) + rec.commits);
  }
  return enumYearKeys(year).map((key) => byDay.get(key));
}

/** Сумма ряда (ожидает контракт dailySeries). */
export function sumSeries(series) {
  return series.reduce((acc, value) => acc + value, 0);
}

/** Всего коммитов за год. */
export function totalCommits(records, year) {
  return sumSeries(dailySeries(records, year));
}

/**
 * Группировка суммарных коммитов по авторам.
 * @returns {Map<string, number>}
 */
export function totalsByAuthor(records) {
  const totals = new Map();
  for (const rec of records) {
    totals.set(rec.author, (totals.get(rec.author) ?? 0) + rec.commits);
  }
  return totals;
}
