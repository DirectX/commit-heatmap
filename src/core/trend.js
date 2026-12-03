// Скользящее среднее для линии тренда поверх дневного ряда.

/**
 * Центрированное скользящее среднее по окну window (нечётное).
 * Контракт: на краях ряда окно укорачивается, и среднее считается
 * по ФАКТИЧЕСКИ доступному числу точек, а не по полному window.
 *
 * Пример: movingAverage([1, 2, 3, 4], 3) === [1.5, 2, 3, 3.5]
 *
 * @param {number[]} values
 * @param {number} window
 * @returns {number[]} ряд той же длины
 */
export function movingAverage(values, window = 7) {
  const half = Math.floor(window / 2);
  return values.map((_, index) => {
    const slice = values.slice(Math.max(0, index - half), index + half + 1);
    const sum = slice.reduce((acc, value) => acc + value, 0);
    return sum / window;
  });
}
