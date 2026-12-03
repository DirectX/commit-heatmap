// QA-003 (см. qa/BUG-003-top-bin.md): значения на границе бина.
// Контракт binIndex: сколько границ <= value; значение РОВНО на границе
// уходит в следующий (более интенсивный) бин.
// После фикса снять пометку `failing`.

import { describe, expect, test } from 'vitest';
import { binIndex, thresholds } from '../src/core/scale.js';

const edges = [5, 10, 20];

describe('шкала (регрессия)', () => {
  test('значения между границами кладутся в правильные бины', () => {
    expect(binIndex(0, edges)).toBe(0);
    expect(binIndex(7, edges)).toBe(1);
    expect(binIndex(15, edges)).toBe(2);
    expect(binIndex(21, edges)).toBe(3);
  });

  test('thresholds: количество, порядок, отсутствие мутаций', () => {
    const values = [3, 1, 4, 1, 5, 9, 2, 6];
    const snapshot = [...values];
    const result = thresholds(values, 4);
    expect(result).toHaveLength(3);
    expect(values).toEqual(snapshot);
    expect(result.every(Number.isFinite)).toBe(true);
    for (let i = 1; i < result.length; i += 1) {
      expect(result[i]).toBeGreaterThanOrEqual(result[i - 1]);
    }
  });
});

describe('QA-003: верхняя граница бина достижима', () => {
  test.fails('значение ровно на границе получает следующий бин', () => {
    expect(binIndex(5, edges)).toBe(1);
    expect(binIndex(10, edges)).toBe(2);
    expect(binIndex(20, edges)).toBe(3);
  });

  test.fails('самый высокий бин используется до абсолютного максимума', () => {
    const series = Array.from({ length: 100 }, (_, i) => i + 1);
    const result = thresholds(series, 5);
    expect(binIndex(result.at(-1), result)).toBe(4);
  });
});
