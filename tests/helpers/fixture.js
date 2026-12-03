// Детерминированная фикстура чарта для render-тестов.

export function makeRenderChart(overrides = {}) {
  const days = [
    ['2026-01-01', 0, 0, 0],
    ['2026-01-02', 0, 1, 1],
    ['2026-01-05', 1, 0, 2],
  ];
  const cells = days.map(([key, col, row, value]) => ({
    key,
    col,
    row,
    value,
    authors: ['Petya'],
  }));
  return {
    year: 2026,
    keys: cells.map((c) => c.key),
    series: cells.map((c) => c.value),
    cells,
    edges: [1, 2],
    levels: 3,
    total: 3,
    top: [{ author: 'Petya', commits: 3 }],
    trend: [0, 1, 2],
    ...overrides,
  };
}
