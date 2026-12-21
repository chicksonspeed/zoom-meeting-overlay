#!/bin/zsh
set -euo pipefail

ZMO_DIR="${0:A:h}"
ZMO_PORT="${ZMO_PORT:-8000}"
ZMO_URL="http://localhost:${ZMO_PORT}/obs-sticker.html"

cd "$ZMO_DIR"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required to run the local ZMO server."
  echo "Install Python 3, then double-click this file again."
  read -r "?Press Return to close."
  exit 1
fi

if lsof -nP -iTCP:"$ZMO_PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Port ${ZMO_PORT} is already in use."
  echo "If ZMO is already running, use this OBS Browser Source URL:"
  echo "$ZMO_URL"
  echo
  read -r "?Press Return to close."
  exit 0
fi

echo "ZMO is ready for OBS."
echo
echo "Browser Source URL:"
echo "$ZMO_URL"
echo
echo "Set Width to 1280 and Height to 720."
echo "Keep this window open while OBS is using the overlay."
echo "Press Control-C to stop ZMO."
echo

python3 -m http.server "$ZMO_PORT" --bind 127.0.0.1
