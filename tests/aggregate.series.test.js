// QA-002 (см. qa/BUG-002-empty-days-nan.md): дни без активности.
// Контракт dailySeries: каждый элемент — число, в пустые дни стоит 0.
// После фикса снять пометку `failing`.

import { describe, expect, test } from 'vitest';
import {
  dailySeries,
  sumSeries,
  totalCommits,
} from '../src/core/aggregate.js';
import { enumYearKeys } from '../src/core/dates.js';

const sparse = [
  { day: '2026-03-02', author: 'Petya', commits: 3 },
  { day: '2026-03-05', author: 'Ann', commits: 4 },
  { day: '2025-12-31', author: 'Petya', commits: 100 }, // другой год
];

describe('агрегация (регрессия)', () => {
  test('сумма ряда считается', () => {
    expect(sumSeries([1, 2, 3])).toBe(6);
    expect(sumSeries([])).toBe(0);
  });

  test('на плотных данных ряд заполнен целиком', () => {
    const dense = enumYearKeys(2026).map((day) => ({
      day,
      author: 'Petya',
      commits: 1,
    }));
    const series = dailySeries(dense, 2026);
    expect(series).toHaveLength(365);
    expect(series.every((v) => v === 1)).toBe(true);
  });

  test('данные других лет отсекаются', () => {
    const series = dailySeries([{ day: '2025-06-01', author: 'A', commits: 5 }], 2026);
    expect(series).toHaveLength(365);
  });
});

describe('QA-002: пустые дни не должны ломать сводку', () => {
  test.fails('в ряду нет undefined/NaN — пустые дни это 0', () => {
    const series = dailySeries(sparse, 2026);
    expect(series.every((v) => Number.isInteger(v) && v >= 0)).toBe(true);
  });

  test.fails('итог за год — число, а не NaN', () => {
    expect(totalCommits(sparse, 2026)).toBe(7);
  });
});
