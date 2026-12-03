# QA-002 · Дни без активности превращают сводку в NaN

**Статус:** открытый · **Сложность:** высокая · **Один файл:** `src/core/aggregate.js`

## Что наблюдаем

На карточке года в демо «Сводка: **NaN** коммитов». Видно в любой год: почти
всегда найдутся дни без коммитов.

## Шаг воспроизведения

```bash
node -e "
import('./src/core/aggregate.js').then(m => {
  const s = m.dailySeries([
    { day: '2026-03-02', author: 'Petya', commits: 3 },
    { day: '2026-03-05', author: 'Ann', commits: 4 },
  ], 2026);
  console.log('есть undefined:', s.includes(undefined));
  console.log('total:', m.totalCommits([
    { day: '2026-03-02', author: 'Petya', commits: 3 },
    { day: '2026-03-05', author: 'Ann', commits: 4 },
  ], 2026));
})"
```

## Ожидалось

Контракт `dailySeries` (описан в jsdoc модуля): длина — число дней года,
**каждый** элемент — целое `>= 0`; в пустые дни стоит `0`. После этого
`totalCommits` снова возвращает число.

## Как воспроизвести тестом

`tests/aggregate.series.test.js` — два `test.fails` → обычные тесты.

## Критерии приёмки

- [ ] ветка `fix/QA-002-empty-days-nan`
- [ ] тесты зелёные, `test.fails` не осталось
- [ ] в демо «Сводка» показывает число

## Быстрый старт

1. `npx vitest run tests/aggregate.series.test.js` — посмотрите, что требует `test.fails`: внутри уже
   записано эталонное поведение, это и есть ТЗ на фикс.
2. Правьте только модуль `src/core/aggregate.js` — остальное трогать не нужно.
3. Снимите пометку `test.fails(` → `test(` и прогоните файл снова.
4. `npm run lint && npm test` — всё зелёное, коммит и MR.
