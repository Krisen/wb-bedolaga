#!/usr/bin/env bash
# Накладывает дизайн WhiteBird на исходники кабинета Bedolaga.
#   ./apply.sh ПАПКА_С_ИСХОДНИКАМИ
# Не легло на эту версию кабинета — в исходниках ничего не меняется.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="${1:?укажи папку с исходниками кабинета: ./apply.sh ../cabinet}"

cd "$SRC"
# Вне корня репозитория git apply молча пропускает файлы.
[ -e .git ] && [ -f src/styles/globals.css ] || {
  echo "в $SRC нет исходников кабинета (нужен git clone)" >&2
  exit 1
}

git apply --check "$HERE/whitebird.patch"
git apply "$HERE/whitebird.patch"
cp -R "$HERE/files/." .
cat "$HERE/whitebird.css" >> src/styles/globals.css
