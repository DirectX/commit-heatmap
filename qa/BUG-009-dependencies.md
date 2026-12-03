# QA-009 · Пайплайн не учитывает ошибки на этапе проверки уязвимостей: `npm audit` игнорируется

**Статус:** открытый · **Сложность:** средняя · **Трогаем:** `package.json`,
`package-lock.json`, `.gitlab-ci.yml`

## Что наблюдаем

В пайплайне есть стадия `deps-audit` с `allow_failure: true` — уязвимости в
зависимостях никак не мешают смержить MR. Это было временной мерой.

## Нужно сделать

1. `npm audit` — найти high/critical, обновить зависимости (семвер-совместимо
   или с осмысленным major-bump и правкой кода, если потребуется).
2. Когда `npm audit --audit-level=high` начинает возвращать 0 — убрать
   `allow_failure: true` у джобы `deps-audit`, чтобы пайплайн стал строже.
3. Прогнать `npm run lint && npm test && npm run build` — регрессий нет.

## Ориентир (путь проверен Maintainer'ом на курсе)

Актуальная цепочка уязвимостей живёт в dev-зависимостях тестов:
`vitest@3 → tinypool` (critical RCE) и `@vitest/coverage-v8@3 → test-exclude
→ glob/minimatch`. Проверенный минимум обновлений:

```bash
npm i -D vitest@latest @vitest/coverage-v8@latest vite@latest
```

На момент выдачи тикета это vitest 5.x / vite 8.x. Что проверено после апгрейда:

- набор тестов проходит без изменений (`test.fails` в vitest 5 — тот же API,
  а в отчёте такие тесты подписаны как `expected fail`);
- `npx vitest run --coverage --reporter=default --reporter=junit
  --outputFile=reports/junit.xml` — junit-репортер по-прежнему встроен;
- `npm run build`, `npm run lint` — зелёные; `npm audit --audit-level=high` — 0.

## Критерии приёмки

- [ ] ветка `fix/QA-009-dependencies`
- [ ] `npm audit --audit-level=high` зелёный, `allow_failure` убран
- [ ] пайплайн зелёный

> Команда-ревьюер внимательно смотрит diff lock-файла: обновления должны
> быть обоснованы в описании MR.
