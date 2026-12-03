// Работа с датами учебного проекта.
//
// СОГЛАШЕНИЕ: вся библиотечная логика оперирует «локальными полуночными»
// объектами Date (год, месяц, день в локальной таймзоне). Никаких
// new Date("YYYY-MM-DD") и toISOString() — иначе поведение зависит от
// таймзоны машины. Ключ дня — строка "YYYY-MM-DD" (см. dayKey).

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Високосный ли год по григорианскому календарю. */
export function isLeapYear(year) {
  return year % 4 === 0 && year % 100 !== 0;
}

/**
 * Количество дней в месяце.
 * @param {number} year
 * @param {number} month номер месяца, 1..12
 */
export function daysInMonth(year, month) {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }
  return DAYS_IN_MONTH[month - 1];
}

/** Локальная полночь заданной календарной даты. */
export function createDate(year, month, day) {
  return new Date(year, month - 1, day);
}

/** Ключ дня "YYYY-MM-DD" по локальным полям даты. */
export function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Копия даты со сдвигом на n дней (через setDate — устойчиво к переходам DST). */
export function addDays(date, n) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + n);
  return copy;
}

/** Индекс дня недели при понедельниковой неделе: Mon=0 .. Sun=6. */
export function weekStartsOnMonday(date) {
  return (date.getDay() + 6) % 7;
}

/** Целочисленная разница a - b в днях (для дат-полуночей). */
export function diffDays(a, b) {
  return Math.round((a - b) / 86_400_000);
}

/**
 * Ключи всех дней года по порядку: ["2026-01-01", ...].
 * Длина массива — длина года (365 или 366).
 */
export function enumYearKeys(year) {
  const keys = [];
  const start = createDate(year, 1, 1);
  const yearLength = isLeapYear(year) ? 366 : 365;
  for (let i = 0; i < yearLength; i += 1) {
    keys.push(dayKey(addDays(start, i)));
  }
  return keys;
}
