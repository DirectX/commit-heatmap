// QA-006 (см. qa/BUG-006-top-authors-order.md): порядок в топе авторов.
// Контракт topAuthors: по убыванию коммитов, при равенстве — по алфавиту.
// После фикса снять пометку `failing`.

import { describe, expect, test } from 'vitest';
import { topAuthors } from '../src/core/rank.js';
import { totalsByAuthor } from '../src/core/aggregate.js';

const records = [
  { day: '2026-01-01', author: 'Petya', commits: 4 },
  { day: '2026-01-02', author: 'Petya', commits: 6 },
  { day: '2026-01-03', author: 'Ann', commits: 9 },
  { day: '2026-01-04', author: 'Bot', commits: 1 },
  { day: '2026-01-05', author: 'Ana', commits: 1 },
];

describe('рейтинг авторов (регрессия)', () => {
  test('суммы по авторам считаются по всем записям', () => {
    expect(totalsByAuthor(records).get('Petya')).toBe(10);
  });

  test('возвращается не больше N строк', () => {
    expect(topAuthors(records, 2)).toHaveLength(2);
    expect(topAuthors(records, 100)).toHaveLength(4);
  });

  test('при равенстве коммитов работает алфавитный порядок', () => {
    const rows = topAuthors(records, 4).map((r) => r.author);
    // Не зависим от абсолютных позиций (полный порядок — предмет бага):
    // просто среди равных по 1 коммиту Ana обязана идти раньше Bot.
    expect(rows.indexOf('Ana')).toBeGreaterThanOrEqual(0);
    expect(rows.indexOf('Ana')).toBeLessThan(rows.indexOf('Bot'));
  });
});

describe('QA-006: в топе — самые активные', () => {
  test.fails('первые места занимают лидеры по коммитам', () => {
    const rows = topAuthors(records, 3);
    expect(rows[0].author).toBe('Petya');
    expect(rows[1].author).toBe('Ann');
    expect(rows[0].commits).toBe(10);
  });

  test.fails('список отсортирован по убыванию коммитов', () => {
    const rows = topAuthors(records, 4);
    expect(rows.map((r) => r.commits)).toEqual([10, 9, 1, 1]);
  });
});
