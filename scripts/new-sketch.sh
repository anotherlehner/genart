#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: npm run new -- <sketch-name> [year] [bare-js]"
  exit 1
fi

NAME="$1"
YEAR="${2:-$(date +%Y)}"
LANGUAGE="${3:-ts}"

if [[ ! "$NAME" =~ ^[a-z0-9]+([a-z0-9-]*[a-z0-9])?$ ]]; then
  echo "Error: sketch name must contain lowercase letters, numbers, and hyphens."
  exit 1
fi

if [[ ! "$YEAR" =~ ^[0-9]{4}$ ]]; then
  echo "Error: year must be four digits."
  exit 1
fi

DEST="sketches/${YEAR}-${NAME}"

if [ -d "$DEST" ]; then
  echo "Error: $DEST already exists."
  exit 1
fi

case "$LANGUAGE" in
  ts|typescript)
    mkdir -p "$DEST"
    cp -r _templates/ts/. "$DEST/"
    ;;
  js|bare-js)
    mkdir -p "$DEST"
    cp -r _templates/bare-js/. "$DEST/"
    ;;
  *)
    echo "Error: language must be ts or bare-js."
    exit 1
    ;;
esac

echo "Created $DEST"
