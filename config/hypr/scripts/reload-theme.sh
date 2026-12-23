#!/usr/bin/env bash
# Reload everything that consumes matugen-generated theme files (Noctalia Shell / MYWIFEUI).
set -u

STATE_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/mywife-theme"
WALLPAPER="$(cat "$STATE_DIR/wallpaper" 2>/dev/null || true)"

# Hyprland (colors.lua + modules). hyprlock.conf is read fresh on each lock.
hyprctl reload >/dev/null 2>&1 || true

# Waybar stylesheet
pkill -SIGUSR2 -x waybar >/dev/null 2>&1 || true

# SwayNC config + stylesheet
swaync-client -R >/dev/null 2>&1 || true
swaync-client -rs >/dev/null 2>&1 || true

# Dynamic island + lyrics pick the new palette up from colors.json; wake it now
pkill -SIGUSR1 -f '^python3 .*/\.local/bin/mywife-island$' >/dev/null 2>&1 || true

# Kitty config (includes mywife-theme.conf)
pkill -SIGUSR1 -x kitty >/dev/null 2>&1 || true

# SwayOSD reads its stylesheet at startup, so restart it if it is running
if pgrep -x swayosd-server >/dev/null 2>&1; then
    pkill -x swayosd-server >/dev/null 2>&1 || true
    ( sleep 0.15; setsid env -u LD_PRELOAD -u GSK_RENDERER swayosd-server \
        --config "$HOME/.config/swayosd/config.toml" \
        --style "$HOME/.config/swayosd/style.css" >/dev/null 2>&1 & ) &
fi

# Keep the wallpaper in sync with the palette source
if [ -n "${WALLPAPER:-}" ] && [ -f "$WALLPAPER" ] && pgrep -x awww-daemon >/dev/null 2>&1; then
    awww img "$WALLPAPER" \
        --transition-type grow \
        --transition-pos 0.5,0.52 \
        --transition-duration 1.0 \
        --transition-fps 60 >/dev/null 2>&1 &
fi

exit 0