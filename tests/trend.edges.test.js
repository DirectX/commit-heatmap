// QA-007 (см. qa/BUG-007-trend-edges.md): тренд на краях ряда.
// На краях среднее считается по доступным точкам, а не делится на всё окно.
// После фикса снять пометку `failing`.

import { describe, expect, test } from 'vitest';
import { movingAverage } from '../src/core/trend.js';

describe('скользящее среднее (регрессия)', () => {
  test('длина ряда сохраняется, середина считать умеет', () => {
    const flat = [2, 2, 2, 2, 2];
    const result = movingAverage(flat, 3);
    expect(result).toHaveLength(5);
    expect(result[2]).toBe(2);
  });

  test('окно по умолчанию — 7', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    expect(movingAverage(values)).toHaveLength(values.length);
    // центральная точка окна 7 вокруг index 4: (2+3+...+8)/7
    expect(movingAverage(values, 7)[4]).toBeCloseTo(5, 6);
  });
});

describe('QA-007: корректные края ряда', () => {
  test.fails('край ряда: среднее по фактическому числу точек', () => {
    expect(movingAverage([1, 2, 3, 4], 3)).toEqual([1.5, 2, 3, 3.5]);
  });

  test.fails('пик на самом краю не „уезжает“ вниз', () => {
    expect(movingAverage([9, 0, 0, 0, 0], 3)[0]).toBe(4.5);
  });
});
