// Парсер CSV — полностью зелёный модуль (регрессия курса).
// Баг QA-005 живёт в parseISODate (см. parse.iso.test.js), здесь только CSV.

import { describe, expect, test } from 'vitest';
import { parseCSV, splitCSVLine } from '../src/core/parse.js';

describe('splitCSVLine', () => {
  test('обычные поля', () => {
    expect(splitCSVLine('2026-01-05,Petya,3')).toEqual([
      '2026-01-05',
      'Petya',
      '3',
    ]);
  });

  test('кавычки и экранированные кавычки', () => {
    expect(splitCSVLine('2026-01-05,"Dev-Ops ""Bot""",2')).toEqual([
      '2026-01-05',
      'Dev-Ops "Bot"',
      '2',
    ]);
  });
});

describe('parseCSV', () => {
  const csv = [
    '# комментарий',
    'date,author,commits',
    '2026-01-05,Petya,3',
    '2026-01-05,Ann & <QA>,2',
    '2026-01-06,"Dev-Ops ""Bot""",1',
    'мусорная строка',
    '2026-1-99,Nope,1',
    '2026-01-07,Negative,-4',
    '2026-01-07,Empty,',
    ',,0',
    '',
  ].join('\n');

  test('разбирает валидные строки и пропускает мусор', () => {
    const records = parseCSV(csv);
    expect(records).toHaveLength(3);
    expect(records[0]).toEqual({
      day: '2026-01-05',
      author: 'Petya',
      commits: 3,
    });
  });

  test('кавычки в авторе сохраняются как текст', () => {
    const records = parseCSV(csv);
    expect(records[2].author).toBe('Dev-Ops "Bot"');
  });

  test('пробелы по краям полей не ломают разбор', () => {
    const records = parseCSV('2026-02-01, Petya , 4 \n');
    expect(records).toEqual([{ day: '2026-02-01', author: 'Petya', commits: 4 }]);
  });
});
