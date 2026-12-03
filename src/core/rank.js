// Рейтинг «топ авторов» для боковой панели дашборда.

import { totalsByAuthor } from './aggregate.js';

/**
 * N авторов с наибольшим числом коммитов.
 * Контракт: сортировка по убыванию коммитов, при равенстве — по алфавиту.
 * Входной массив не мутируется.
 *
 * @param {Array<{author: string, commits: number}>} records
 * @param {number} n
 * @returns {Array<{author: string, commits: number}>}
 */
export function topAuthors(records, n = 5) {
  const rows = [...totalsByAuthor(records).entries()].map(
    ([author, commits]) => ({ author, commits }),
  );
  rows.sort(
    (a, b) => a.commits - b.commits || a.author.localeCompare(b.author),
  );
  return rows.slice(0, n);
}
