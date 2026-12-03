#!/usr/bin/env bash
# Тираж md-тикетов qa/*.md в GitLab Issues (id выдаются на экран, а нумерация
# MR/issue связывается через "Closes #" в описании MR).
#
# Требования: curl, git. Переменные:
#   GITLAB_URL   (по умолчанию https://gitlab.com)
#   GITLAB_TOKEN обязательна: project access token с scope api
#   PROJECT_ID   обязательна: числовой id проекта (см. на главной проекта)
#   LABEL_QA     метка для тикетов (по умолчанию "QA")
set -euo pipefail

GITLAB_URL="${GITLAB_URL:-https://gitlab.com}"
: "${GITLAB_TOKEN:?set GITLAB_TOKEN (project access token with api scope)}"
: "${PROJECT_ID:?set PROJECT_ID (numeric project id)}"
LABEL_QA="${LABEL_QA:-QA}"

here="$(cd "$(dirname "$0")/.." && pwd)"
api="$GITLAB_URL/api/v4/projects/$PROJECT_ID"

# метка, если её нет
curl -sf -X POST "$api/labels" \
  --header "PRIVATE-TOKEN: $GITLAB_TOKEN" \
  --data-urlencode "name=$LABEL_QA" \
  --data-urlencode "color=#d49f2e" >/dev/null || true

for f in "$here"/qa/{BUG,F}-*.md; do
  title="$(head -n 1 "$f" | sed 's/^#\+\s*//')"
  slug="$(basename "$f" .md)"
  echo "-> $slug: $title"
  curl -sf -X POST "$api/issues" \
    --header "PRIVATE-TOKEN: $GITLAB_TOKEN" \
    --data-urlencode "title=$title" \
    --data-urlencode "description=Источник: \`qa/$slug.md\` (в репозитории курса).

$(cat "$f")" \
    --data-urlencode "labels=$LABEL_QA" |
    sed -E 's/.*"iid":([0-9]+).*/   issue #\1/; t; d'
done

echo "готово; раздайте issue командам (assignee + метка team/N)"
