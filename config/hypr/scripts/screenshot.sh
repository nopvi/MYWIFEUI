#!/usr/bin/env bash
# Material 3 screenshot helper
#   screenshot.sh region   (default) select a region with slurp
#   screenshot.sh full     whole monitor
#   screenshot.sh window   active window
# Saves into ~/Pictures/Screenshots and copies the PNG to the clipboard.
set -u

mode="${1:-region}"
pics="$(xdg-user-dir PICTURES 2>/dev/null || true)"
if [ -z "$pics" ] || [ "$pics" = "$HOME" ]; then
    pics="$HOME/Pictures"
fi
dir="$pics/Screenshots"
mkdir -p "$dir"
file="$dir/$(date +%Y-%m-%d_%H-%M-%S).png"

# Match the selection overlay to the active Material palette
colors="$HOME/.config/hypr/colors.lua"
primary="$(sed -n 's/^[[:space:]]*primary = "\([0-9a-fA-F]\{6\}\)".*/\1/p' "$colors" 2>/dev/null | head -n1)"
surface="$(sed -n 's/^[[:space:]]*surface = "\([0-9a-fA-F]\{6\}\)".*/\1/p' "$colors" 2>/dev/null | head -n1)"
primary="${primary:-78d7c2}"
surface="${surface:-161219}"

case "$mode" in
    full)
        grim "$file" || exit 1
        ;;
    window)
        geom="$(hyprctl activewindow -j 2>/dev/null | jq -r 'select(.at != null) | "\(.at[0]),\(.at[1]) \(.size[0])x\(.size[1])"')"
        [ -n "$geom" ] || exit 1
        grim -g "$geom" "$file" || exit 1
        ;;
    region|*)
        geom="$(slurp -b "${surface}cc" -c "${primary}ff" -w 2 2>/dev/null)" || exit 0
        [ -n "$geom" ] || exit 0
        grim -g "$geom" "$file" || exit 1
        ;;
esac

# Clipboard + notification
wl-copy < "$file" >/dev/null 2>&1 || true
notify-send -a "Screenshot" -i "$file" "Screenshot saved" \
    "$(basename "$file") · copied to clipboard" >/dev/null 2>&1 || true
