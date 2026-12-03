// QA-008 (см. qa/BUG-008-svg-injection.md): экранирование и уникальные id.
// Имена авторов и другие строки обязаны экранироваться; id внутри SVG —
// использовать opts.idPrefix, иначе две карты на странице конфликтуют
// (общий linearGradient, «чужие» тултипы и т.п.).
// После фикса снять пометку `failing`.

import { describe, expect, test } from 'vitest';
import { renderHeatmapSVG, escapeText } from '../src/render/svg.js';
import { makeRenderChart } from './helpers/fixture.js';

describe('рендер (регрессия)', () => {
  test('escapeText работает сам по себе', () => {
    expect(escapeText('a & b < c > "d"')).toBe(
      'a &amp; b &lt; c &gt; &quot;d&quot;',
    );
  });

  test('по умолчанию id используют префикс hm', () => {
    const svg = renderHeatmapSVG(makeRenderChart());
    expect(svg).toContain('id="hm-grad"');
  });

  test('на выходе валидоподобный SVG-каркас', () => {
    const svg = renderHeatmapSVG(makeRenderChart(), { idPrefix: 'x1' });
    expect(svg.startsWith('<svg ')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).toContain('role="img"');
  });
});

describe('QA-008: имена и id не ломают разметку', () => {
  test.fails('имена авторов с & и < выводятся экранированными', () => {
    const chart = makeRenderChart({
      cells: [
        {
          key: '2026-01-05',
          col: 0,
          row: 0,
          value: 2,
          authors: ['Ann & <QA>'],
        },
      ],
      top: [{ author: 'Ann & <QA>', commits: 4 }],
    });
    const svg = renderHeatmapSVG(chart, { idPrefix: 'esc' });
    expect(svg).toContain('Ann &amp; &lt;QA&gt;');
    expect(svg).not.toContain('Ann & <QA>');
  });

  test.fails('idPrefix задаёт уникальность id на странице', () => {
    const chart = makeRenderChart();
    const svg = renderHeatmapSVG(chart, { idPrefix: 'chart-a' });
    expect(svg).toContain('id="chart-a-grad"');
    expect(svg).not.toContain('id="hm-grad"');
  });
});
