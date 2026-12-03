// QA-004 (см. qa/BUG-004-leap-year.md): високосные годы.
// Правила григорианского календаря: /4, но НЕ /100, и всё-таки /400.
// После фикса снять пометку `failing` — тесты станут обычной регрессией.

import { describe, expect, test } from 'vitest';
import { daysInMonth, enumYearKeys, isLeapYear } from '../src/core/dates.js';

describe('календарь: високосные годы (регрессия)', () => {
  test('обычные проверки не зависят от спорных вековых лет', () => {
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(1900)).toBe(false); // не високосный: делится на 100
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2026, 1)).toBe(31);
    expect(enumYearKeys(2026)).toHaveLength(365);
  });
});

describe('QA-004: високосный 2000 год', () => {
  test.fails('2000 високосный: делится на 400', () => {
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(2400)).toBe(true);
  });

  test.fails('в 2000-м 366 дней и февраль заканчивается 29-м', () => {
    const keys = enumYearKeys(2000);
    expect(keys).toContain('2000-02-29');
    expect(keys).toHaveLength(366);
    expect(daysInMonth(2000, 2)).toBe(29);
  });
});
