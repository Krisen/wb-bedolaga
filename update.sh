#!/usr/bin/env bash
# Сборка кабинета Bedolaga с дизайном WhiteBird и выкладка в /srv/cabinet.
#
#   ./update.sh            # проверенная версия из файла CABINET_VERSION
#   ./update.sh latest     # последний релиз кабинета
#   ./update.sh v1.83.0    # конкретная версия
#
# Если дизайн не ложится на версию или сборка упала, скрипт останавливается
# и /srv/cabinet не трогает: кабинет продолжает работать как был.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="https://github.com/BEDOLAGA-DEV/bedolaga-cabinet.git"
BASE="${BASE:-/opt/cabinet-build}"    # исходники, сборка и бэкапы
DEST="${DEST:-/srv/cabinet}"          # папка, которую отдаёт Caddy
WORK="$BASE/src"
OUT="$BASE/dist"
BACKUPS="$BASE/backups"
IMAGE="whitebird-cabinet"

log() { printf '\n==> %s\n' "$*"; }
die() { printf '\n!!! %s\n' "$*" >&2; exit 1; }

command -v git >/dev/null || die "нет git: apt install -y git"
command -v docker >/dev/null || die "нет docker"
[ -d "$DEST" ] || die "нет папки $DEST"

mkdir -p "$BASE" "$BACKUPS"

TAG="${1:-$(cat "$HERE/CABINET_VERSION")}"
if [ "$TAG" = latest ]; then
  log "Ищу последний релиз кабинета"
  TAG=$(git ls-remote --tags --refs --sort=-v:refname "$REPO" 'v*' | awk 'NR==1 {sub(/.*refs\/tags\//, ""); print}')
  [ -n "$TAG" ] || die "не удалось получить список релизов"
fi
log "Версия кабинета: $TAG"

log "Скачиваю исходники"
rm -rf "$WORK"
git -c advice.detachedHead=false clone -q --depth 1 --branch "$TAG" "$REPO" "$WORK"

log "Накладываю дизайн WhiteBird"
"$HERE/apply.sh" "$WORK" || die "Дизайн не ложится на $TAG: в кабинете поменялся код. $DEST не тронут."

log "Собираю (2-5 минут)"
docker build -q -t "$IMAGE:$TAG" \
  --build-arg VITE_API_URL=/api \
  --build-arg VITE_TELEGRAM_BOT_USERNAME= \
  --build-arg VITE_APP_NAME=Cabinet \
  --build-arg VITE_APP_LOGO=V \
  "$WORK" >/dev/null

log "Достаю собранные файлы"
rm -rf "$OUT" && mkdir -p "$OUT"
docker rm -f whitebird_cabinet_tmp >/dev/null 2>&1 || true
docker create --name whitebird_cabinet_tmp "$IMAGE:$TAG" >/dev/null
docker cp whitebird_cabinet_tmp:/usr/share/nginx/html/. "$OUT/"
docker rm whitebird_cabinet_tmp >/dev/null
[ -s "$OUT/index.html" ] && [ -d "$OUT/assets" ] || die "в сборке нет index.html или assets. $DEST не тронут."

log "Бэкап текущего кабинета"
BACKUP="$BACKUPS/cabinet-$(date +%Y%m%d-%H%M%S).tgz"
tar czf "$BACKUP" -C "$(dirname "$DEST")" "$(basename "$DEST")"
ls -1t "$BACKUPS"/cabinet-*.tgz | tail -n +6 | xargs -r rm -f    # хранить последние 5

log "Выкладываю в $DEST"
# Копируем поверх, не удаляя папку: Caddy смонтировал именно её.
# Свои файлы (banner.png, miniapp/) остаются на месте.
cp -a "$OUT/." "$DEST/"

log "Убираю старые образы сборки"
docker images "$IMAGE" --format '{{.Tag}}' | grep -vx "$TAG" | xargs -r -I{} docker rmi "$IMAGE:{}" >/dev/null 2>&1 || true

echo "$TAG" > "$BASE/VERSION"
log "Готово: кабинет $TAG с дизайном WhiteBird"
echo "Откат: tar xzf $BACKUP -C $(dirname "$DEST")"
