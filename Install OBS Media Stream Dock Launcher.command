#!/bin/zsh
set -euo pipefail

apps_dir="$HOME/Applications"
wrapper_app="$apps_dir/OBS Media Stream.app"
source_file="$(/usr/bin/mktemp -t obs-media-stream-launcher)"
trap 'rm -f "$source_file"' EXIT

obs_app="$(/usr/bin/osascript -e 'POSIX path of (path to application "OBS")' 2>/dev/null | /usr/bin/tr -d '\r')"
if [[ ! -d "$obs_app" ]]; then
  echo "Could not find OBS Studio. Install OBS, then run this installer again."
  read -r "?Press Return to close."
  exit 1
fi

if [[ -e "$wrapper_app" ]]; then
  echo "The launcher already exists at:"
  echo "$wrapper_app"
  echo "Remove it first if you want to recreate it."
  read -r "?Press Return to close."
  exit 1
fi

/bin/mkdir -p "$apps_dir"

cat > "$source_file" <<'APPLESCRIPT'
on run
  set obsIsRunning to false
  try
    do shell script "/usr/bin/pgrep -x OBS"
    set obsIsRunning to true
  end try

  if obsIsRunning then
    display dialog "OBS is already running. Quit it completely, then launch it from this Dock icon so the media-stream flag is applied." buttons {"OK"} default button "OK"
  else
    do shell script "/usr/bin/open -a OBS --args --enable-media-stream"
  end if
end run
APPLESCRIPT

/usr/bin/osacompile -l AppleScript -o "$wrapper_app" "$source_file"

icon_name="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIconFile' "$obs_app/Contents/Info.plist" 2>/dev/null || true)"
if [[ -n "$icon_name" ]]; then
  icon_path="$obs_app/Contents/Resources/$icon_name"
  [[ "$icon_path" == *.icns ]] || icon_path="$icon_path.icns"
  if [[ -f "$icon_path" ]]; then
    /bin/cp "$icon_path" "$wrapper_app/Contents/Resources/OBS.icns"
    /usr/libexec/PlistBuddy -c 'Set :CFBundleIconFile OBS' "$wrapper_app/Contents/Info.plist"
  fi
fi

/usr/bin/open -R "$wrapper_app"
echo "Installed: $wrapper_app"
echo "Drag this app into the Dock, then remove the original OBS Dock icon."
echo "Quit OBS before launching from the new Dock icon."
read -r "?Press Return to close."
