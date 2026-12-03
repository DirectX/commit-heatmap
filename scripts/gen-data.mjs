#!/usr/bin/env node
// Детерминированный генератор учебного датасета data/commits.csv.
// Запуск: npm run gen-data
//
// Модель дня: коммиты ~ сезонность(день года) x день недели x события.
// Сезонность: пик к началу семестра/дедлайнов, провалы в январе и августе.
// Данные меняются только вместе с seed — график воспроизводим.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SEED = 20261202;

function lcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const rand = lcg(SEED);

const AUTHORS = [
  { name: 'Petya', weight: 1.0 }, // безусловный лидер рейтинга (якорь QA-006)
  { name: 'Ann & <QA>', weight: 0.72 }, // якорь экранирования QA-008
  { name: 'Masha', weight: 0.55 },
  { name: 'Ivan', weight: 0.4 },
  { name: 'Dev-Ops Bot', weight: 0.18 },
];

const DAY_MS = 86_400_000;

/** Мягкая годовая волна: зимой плотнее, к середине весны спад, осенний подъём. */
function seasonFactor(month, day) {
  const doy = Math.round((Date.UTC(2026, month - 1, day) - Date.UTC(2026, 0, 1)) / DAY_MS) % 365;
  const wave = 0.55 + 0.35 * Math.cos(((doy - 15) / 365) * Math.PI * 2);
  let factor = wave;
  if (month === 1 && day <= 10) factor *= 0.1; // новогодние каникулы
  if (month === 8 && day >= 1 && day <= 20) factor *= 0.25; // летние отпуска
  if (month === 12 && day >= 15) factor *= 1.7; // годовые дедлайны
  if (month === 5 && day >= 20) factor *= 1.4; // сессия/релизы
  return factor;
}

function weekdayFactor(dow) {
  if (dow === 0) return 0.15;
  if (dow === 6) return 0.3;
  if (dow === 1) return 1.15;
  return 1;
}

function dayStrength(date) {
  let lambda = 5.5 * seasonFactor(date.getUTCMonth() + 1, date.getUTCDate()) *
    weekdayFactor(date.getUTCDay());
  if (rand() < 0.05) lambda *= 3; // хакатоны и релизные дни
  let commits = 0;
  for (let trial = 0; trial < 14; trial += 1) {
    if (rand() < lambda / 14) commits += 1;
  }
  return commits;
}

function pushYear(lines, year, { firstMonth = 1, lastMonth = 12 }) {
  const start = new Date(Date.UTC(year, firstMonth - 1, 1));
  const end = new Date(Date.UTC(year, lastMonth, 0));
  for (let d = new Date(start); d <= end; d = new Date(d.getTime() + DAY_MS)) {
    const total = dayStrength(d);
    if (total === 0) continue;
    const key = d.toISOString().slice(0, 10);
    let left = total;
    for (const author of AUTHORS) {
      if (left <= 0) break;
      if (rand() > author.weight) continue;
      const commits = 1 + Math.floor(rand() * left);
      left -= commits;
      lines.push(`${key},${author.name},${commits}`);
    }
  }
}

const rows = [];
// 2000: весна високосного года — умеренно плотно, с обязательным 29.02 (QA-004)
pushYear(rows, 2000, { firstMonth: 1, lastMonth: 4 });
rows.push('2000-02-29,Petya,9');
rows.push('2000-02-29,"Ann & <QA>",4');
// 2026: полный год с сезоном, пиком декабря и «островами» каникул
pushYear(rows, 2026, { firstMonth: 1, lastMonth: 12 });

const lines = [
  '# Синтетическая активность учебного проекта (seed ' + SEED + ').',
  '# Формат: date,author,commits (см. src/core/parse.js).',
  'date,author,commits',
  ...rows.sort(),
];

const out = join(root, 'data', 'commits.csv');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${lines.join('\n')}\n`);
console.log(`wrote ${out}: ${lines.length} lines`);
