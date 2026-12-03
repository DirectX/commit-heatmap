# Рабочий процесс команды (шпаргалка)

## 0. Один раз: форк и клонирование

1. В веб-интерфейсе upstream-проекта: **Fork** → в свою группу/личное.
2. Клонировать **свой** форк и добавить upstream:

```bash
git clone git@your-gitlab:<you>/commit-heatmap.git
cd commit-heatmap
git remote add upstream git@your-gitlab:<course>/commit-heatmap.git
git fetch upstream
npm ci
npm test        # должно быть зелено: падающие проверки — это test.fails
npm run dev     # демо: http://localhost:5173
```

## 1. Взять тикет

Преподаватель назначил вам issue `QA-00X`. Создать ветку **от актуального
upstream/main**:

```bash
git fetch upstream
git switch -c fix/QA-00X-short-slug upstream/main
```

## 2. Починить

1. Воспроизвести: красным тестом (`test.fails` уже есть) или на практике в демо.
2. Починить **только свой модуль** (см. шапку тикета).
3. Снять пометку `test.fails` -> `test` — тест должен стать зелёным.

```bash
npm run lint && npm test
```

## 3. Закоммитить и отправить

```bash
git add --all
git commit -m "fix(QA-00X): <что починили>"
git push -u origin fix/QA-00X-short-slug
```

## 4. Merge Request

Source — ваша ветка в форке, target — `main` **upstream**. В описании первой
строкой `Closes #<номер issue из upstream>` (шаблон подставится сам).
Пайплайн обязан позеленеть; затем — апрув команды-ревьюера.

## 5. main уехал вперёд — перебазируется

Пока вы чинили, другие команды уже залили изменения. До слияния:

```bash
git fetch upstream
git rebase upstream/main
# конфликтов быть не должно (вы трогали один свой файл); если всё же — зовите
# второй человека в команду, разбирайтесь вместе, потом:
git push --force-with-lease
```

## 6. После слияния

```bash
git switch main
git pull upstream main
git branch -d fix/QA-00X-short-slug
git push origin --delete fix/QA-00X-short-slug  # если автоудаление не сработало
```

Далее — ревью MR соседней команды (у ревьюера те же права на комментарий,
но не на merge вашего MR).

## Правила работы с репозиторием

- **Никогда** не пушить в main форка напрямую — только MR.
- `--force-with-lease` вместо `--force`.
- Один MR — один тикет. Мелкие правки чужих модулей заводятся отдельным
  issue.
- Сообщения коммитов: `fix(QA-00X): ...`, `feat(F-1XX): ...`, `docs: ...`.
