# commit-heatmap — учебный репозиторий курса по Git/GitLab

Учебный проект: мини-библиотека, строящая **SVG-тепловую карту активности**
по CSV в духе `date,author,commits` (как вкладка Contributions в GitLab),
 плюс Vite-демо, Vitest-тесты и GitLab CI.

![Commit-heatmap screenshot](img/screenshot.png)

Смысл репозитория — не графический шедевр, а полигон: в коде намеренно
допущены **9 ошибок + 2 дополнительных**, каждая оформлена мини-тикетом от
QA (Quality Assurance — команды контроля качества) в каталоге
[`qa/`](qa/). Команды форкают проект, чинят **свой** тикет и возвращают
исправление через merge request в upstream. Перед боевым тикетом каждая команда
проходит разминку [`WARMUP-000`](qa/WARMUP-000-first-mr.md) — тот же
конвейер на изменении одного файла. Полный регламент —
[`docs/WORKFLOW.md`](docs/WORKFLOW.md).

## Быстрый старт

```bash
npm ci
npm test        # все тесты зелёные: известные баги закрыты test.fails вместо test
npm run lint
npm run dev     # демо на http://localhost:5173
npm run build   # готовая для публикации HTML+JS+CSS сборка в dist/
```

Данные — `data/commits.csv` (детерминированный генератор: `npm run gen-data`).

## Что где живёт

| Модуль                 | Ответственность                        | Тикет |
| ---------------------- | -------------------------------------- | ----- |
| `src/core/parse.js`    | CSV + ISO date парсинг                 | QA-005 |
| `src/core/dates.js`    | календарь, високосные, ключи дней      | QA-004 |
| `src/core/weeks.js`    | понедельникова сетка недель            | QA-001 |
| `src/core/aggregate.js`| дневной ряд, суммы                     | QA-002 |
| `src/core/trend.js`    | скользящее среднее                     | QA-007 |
| `src/core/scale.js`    | границы и номера бинов                 | QA-003 |
| `src/core/rank.js`     | топ авторов                            | QA-006 |
| `src/render/svg.js`    | SVG-рендер (строка без DOM)            | QA-008 |
| `src/index.js`         | сборка модели `buildChart`             | — |

Правило курса: **один тикет — один файл** — поэтому MR разных команд не
конфликтуют.

## Как устроены тесты с «ожидаемыми провалами»

Заготовки команд помечены `test.fails()` (встроенная фича Vitest): в этом случае
тело теста падает, и CI считает это зелёным. Починили баг — тест начал
проходить — Vitest краснеет с «expected to fail» — снимаете пометку, и в
репозитории остаётся ваш регрессионный тест.

Снапшот `tests/render.snap.test.js` «заморожен» с багом QA-008: после его
фикса снапшот станет красным — обновите `npx vitest run -u` и объясните diff
в MR.

## Пайплайн

`.gitlab-ci.yml`: lint → test (coverage + JUnit) → build → Pages (main);
информационная `deps-audit` (см. QA-009). Рассчитан на runner'а с
docker-executor (образы `node:22-alpine`).

## Правила курса в двух строках

Форк → ветка `fix/QA-0XX-...` от свежего `upstream/main` → красный тест →
фикс → MR с `Closes #N` → зелёный пайплайн + апрув чужой команды → merge.
Подробности: [`qa/README.md`](qa/README.md), [`docs/WORKFLOW.md`](docs/WORKFLOW.md).
