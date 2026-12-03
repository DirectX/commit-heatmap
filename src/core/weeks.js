// Понедельниковая сетка теплового месяца/года: колонка недели и строка дня.
//
// Сетка «как GitHub»: колонка 0 начинается с понедельника недели, в которую
// попадает 1 января (то есть слева могут висеть дни предыдущего года),
// строка = день недели при недеle Mon..Sun.

import {
  addDays,
  createDate,
  dayKey,
  diffDays,
  weekStartsOnMonday,
} from './dates.js';

/**
 * Построить сетку для года.
 * @param {number} year
 * @returns {{ colOf: Map<string, number>, rowOf: Map<string, number> }}
 *   ключ дня -> номер колонки (0..) и строки (0=Mon..6=Sun)
 */
export function weekGrid(year) {
  const jan1 = createDate(year, 1, 1);
  const firstMonday = addDays(jan1, -weekStartsOnMonday(jan1));
  const dec31 = createDate(year, 12, 31);

  const colOf = new Map();
  const rowOf = new Map();

  for (let d = firstMonday; d <= dec31; d = addDays(d, 1)) {
    const key = dayKey(d);
    const dayIndex = diffDays(d, jan1);
    const col = Math.floor(dayIndex / 7);
    colOf.set(key, col);
    rowOf.set(key, weekStartsOnMonday(d));
  }

  return { colOf, rowOf };
}
