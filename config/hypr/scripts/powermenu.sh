#!/usr/bin/env bash
# Noctalia Shell power menu (wofi dmenu)
set -u

# Close the control center if it is open so the menu opens cleanly
swaync-client -cp >/dev/null 2>&1 || true

choice="$(printf '%s\n' \
    "󰌾  Lock" \
    "󰍃  Log out" \
    "󰒲  Suspend" \
    "󰜉  Reboot" \
    "󰐥  Shut down" \
    | wofi --dmenu --insensitive --prompt "Power menu" \
        --width 360 --height 400 --cache-file /dev/null 2>/dev/null)"

[ -n "$choice" ] || exit 0

case "$choice" in
    *Lock*)      pidof hyprlock >/dev/null 2>&1 || hyprlock ;;
    *"Log out"*) hyprctl dispatch 'hl.dsp.exit()' ;;
    *Suspend*)   systemctl suspend ;;
    *Reboot*)    systemctl reboot ;;
    *"Shut down"*) systemctl poweroff ;;
esac