// Снапшот рендера — «замороженное» текущее поведение.
// ВНИМАНИЕ (учебный момент): после фикса QA-008 (id + экранирование)
// этот снапшот станет красным. Это ожидаемо: перечитайте diff, убедитесь,
// что изменения — ровно ваш фикс, и обновите снапшот `vitest run -u`.

import { describe, expect, test } from 'vitest';
import { renderHeatmapSVG } from '../src/render/svg.js';
import { makeRenderChart } from './helpers/fixture.js';

describe('снапшот рендера', () => {
  test('фикстура рендерится детерминированно', () => {
    expect(renderHeatmapSVG(makeRenderChart(), { idPrefix: 'snap' }))
      .toMatchSnapshot();
  });
});
