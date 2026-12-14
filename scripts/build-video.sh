#!/usr/bin/env bash
# Genera el MP4 animado (scroll continuo de la invitación) para subir a Google Drive.
# Uso: bash scripts/build-video.sh [salida.mp4]
set -euo pipefail

cd "$(dirname "$0")/.."
export LC_ALL=C

OUT="${1:-invitacion-fernando-camila.mp4}"
FULLPAGE="build/fullpage/full-page.png"
AUDIO="assets/audio/ambiente.mp3"
DURATION=48
HOLD_TOP=3
SCROLL_SECONDS=40

command -v ffmpeg >/dev/null 2>&1 || { echo "Falta ffmpeg." >&2; exit 1; }

if [ ! -f "$FULLPAGE" ]; then
  echo "Capturando la invitación completa…"
  node scripts/capture-full-page.mjs
fi

PAGE_HEIGHT=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$FULLPAGE")
SPEED=$(awk -v h="$PAGE_HEIGHT" -v d="$SCROLL_SECONDS" 'BEGIN { printf "%.2f", (h - 1920) / d }')

TMP="${OUT%.mp4}.tmp.mp4"

echo "Página de ${PAGE_HEIGHT}px · scroll a ${SPEED}px/s · ${DURATION}s"

ffmpeg -y -loglevel error \
  -loop 1 -i "$FULLPAGE" \
  -i "$AUDIO" \
  -filter_complex "[0:v]fps=30,crop=1080:1920:0:'min(max(0,(t-${HOLD_TOP})*${SPEED}),ih-oh)',fade=t=in:st=0:d=1.2:color=0xF7F3EA,fade=t=out:st=46.8:d=1.2:color=0xF7F3EA,format=yuv420p[v];[1:a]afade=t=out:st=45:d=3[a]" \
  -map "[v]" -map "[a]" \
  -t "$DURATION" -r 30 \
  -c:v libx264 -preset fast -crf 20 \
  -c:a aac -b:a 128k \
  -movflags +faststart \
  "$TMP"

mv "$TMP" "$OUT"

echo "Video generado: $(pwd)/$OUT"
