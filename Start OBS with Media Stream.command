#!/bin/zsh
set -euo pipefail

if /usr/bin/pgrep -x OBS >/dev/null 2>&1; then
  echo "OBS is already running, so the launch flag cannot be applied to that session."
  echo "Quit OBS completely, then run this launcher again."
  read -r "?Press Return to close."
  exit 1
fi

if ! /usr/bin/open -a "OBS" --args --enable-media-stream; then
  echo "Could not launch OBS. Check that OBS Studio is installed."
  read -r "?Press Return to close."
  exit 1
fi
