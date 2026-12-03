// Цветовые бины (шкала интенсивности) для тепловой карты.

/**
 * Границы бинанов по квантилям непустых значений.
 * @param {number[]} values дневной ряд
 * @param {number} levels количество цветовых уровней (>= 2)
 * @returns {number[]} edges.length === levels - 1, по возрастанию;
 *   исходный массив НЕ мутируется
 */
export function thresholds(values, levels) {
  const sorted = values.filter(Number.isFinite).slice().sort((a, b) => a - b);
  const edges = [];
  for (let i = 1; i < levels; i += 1) {
    const index = Math.min(
      sorted.length - 1,
      Math.floor((i * sorted.length) / levels),
    );
    edges.push(sorted.length ? sorted[index] : 0);
  }
  return edges;
}

/**
 * Номер бина значения: сколько границ <= value.
 * Контракт: значения РОВНО на границе и выше последней границы попадают
 * в следующий (более интенсивный) бин; диапазон результата 0..edges.length.
 *
 * Пример: binIndex(20, [5, 10, 20]) === 3
 */
export function binIndex(value, edges) {
  let index = 0;
  for (const edge of edges) {
    if (value > edge) index += 1;
  }
  return index;
}
