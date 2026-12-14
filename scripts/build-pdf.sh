#!/usr/bin/env bash
# Genera el PDF A4 de la invitación a partir de pdf.html y config.js
set -euo pipefail

cd "$(dirname "$0")/.."

CHROME="${CHROME:-google-chrome}"
OUT="${1:-invitacion-fernando-camila.pdf}"
OUT_ABS="$(pwd)/$OUT"

if ! command -v "$CHROME" >/dev/null 2>&1; then
  echo "No encuentro Google Chrome. Probá: CHROME=/usr/bin/chromium bash scripts/build-pdf.sh" >&2
  exit 1
fi

"$CHROME" \
  --headless=new \
  --no-sandbox \
  --disable-gpu \
  --disable-dev-shm-usage \
  --hide-scrollbars \
  --force-color-profile=srgb \
  --font-render-hinting=none \
  --run-all-compositor-stages-before-draw \
  --virtual-time-budget=15000 \
  --no-pdf-header-footer \
  --print-to-pdf-no-header \
  --print-to-pdf="$OUT_ABS" \
  "file://$(pwd)/pdf.html"

echo "PDF generado: $OUT_ABS"
