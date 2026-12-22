#!/usr/bin/env bash
# Material 3 clipboard history (cliphist + wofi)
set -u

swaync-client -cp >/dev/null 2>&1 || true

entry="$(cliphist list 2>/dev/null | wofi --dmenu --prompt "Clipboard history" \
    --width 640 --height 480 --cache-file /dev/null 2>/dev/null)"

[ -n "$entry" ] || exit 0

printf '%s\n' "$entry" | cliphist decode 2>/dev/null | wl-copy >/dev/null 2>&1
