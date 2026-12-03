// QA-005 (см. qa/BUG-005-iso-parse.md): парсер ISO-дат.
// parseISODate("2026-04-07") обязан давать 7 апреля, а не 7 мая;
// декабрь не должен уезжать в январь следующего года.
// После фикса снять пометку `failing`.

import { describe, expect, test } from 'vitest';
import { parseISODate } from '../src/core/parse.js';
import { dayKey } from '../src/core/dates.js';

describe('парсинг ISO-дат: базовые проверки', () => {
  test('мусорные форматы отвергаются', () => {
    expect(() => parseISODate('07.04.2026')).toThrow();
    expect(() => parseISODate('2026-4-7')).toThrow();
    expect(() => parseISODate('')).toThrow();
  });
});

describe('QA-005: round-trip даты', () => {
  test.fails('дата возвращается без сдвига месяца', () => {
    expect(dayKey(parseISODate('2026-04-07'))).toBe('2026-04-07');
    expect(dayKey(parseISODate('2026-01-31'))).toBe('2026-01-31');
  });

  test.fails('декабрь не уезжает в январь следующего года', () => {
    expect(dayKey(parseISODate('2026-12-01'))).toBe('2026-12-01');
    expect(dayKey(parseISODate('2026-12-31'))).toBe('2026-12-31');
  });
});
