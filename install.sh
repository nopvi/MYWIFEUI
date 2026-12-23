#!/usr/bin/env bash
# MYWIFEUI Installer — Noctalia Shell (Kafka) Desktop for Hyprland
#
#   ./install.sh              install everything (backup, copy, theme, restart)
#   ./install.sh --deps       install pacman packages from packages.txt
#   ./install.sh --no-backup  skip backing up existing configs
#   ./install.sh --no-apply   copy files only; skip matugen and daemon restart
#   ./install.sh --help       show this help
#
# Requires: Arch Linux (or derivative), Hyprland 0.57+ (Lua config), GTK4, PipeWire
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOME_DIR="${HOME}"
BACKUP_DIR="${XDG_STATE_HOME:-$HOME_DIR/.local/state}/mywifeui-backup-$(date +%s)"
STATE_DIR="${XDG_STATE_HOME:-$HOME_DIR/.local/state}/mywife-theme"

DO_DEPS=false
DO_BACKUP=true
DO_APPLY=true

while [ $# -gt 0 ]; do
    case "$1" in
        --deps) DO_DEPS=true; shift ;;
        --no-backup) DO_BACKUP=false; shift ;;
        --no-apply) DO_APPLY=false; shift ;;
        -h|--help)
            sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
            exit 0 ;;
        *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
done

log() { printf '\033[1;36m[MYWIFEUI]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[WARN]\033[0m %s\n' "$*" >&2; }
err() { printf '\033[1;31m[ERR]\033[0m %s\n' "$*" >&2; exit 1; }

if [ "$(id -u)" -eq 0 ]; then
    err "Do not run as root. Run as your normal user."
fi

if ! command -v hyprctl >/dev/null 2>&1; then
    warn "hyprctl not found — are you on Hyprland?"
fi

# --- 1. Optional: install pacman packages ---
if [ "$DO_DEPS" = true ]; then
    if [ -f "$REPO_ROOT/packages.txt" ]; then
        log "Installing packages from packages.txt..."
        sudo pacman -S --needed -- < "$REPO_ROOT/packages.txt"
    else
        warn "packages.txt not found, skipping package install."
    fi
fi

# --- 2. Backup existing configs ---
if [ "$DO_BACKUP" = true ]; then
    log "Backing up existing configs to $BACKUP_DIR"
    mkdir -p "$BACKUP_DIR"
    for target in \
        "$HOME_DIR/.config/hypr" \
        "$HOME_DIR/.config/waybar" \
        "$HOME_DIR/.config/swaync" \
        "$HOME_DIR/.config/wofi" \
        "$HOME_DIR/.config/kitty" \
        "$HOME_DIR/.config/matugen" \
        "$HOME_DIR/.config/gtk-3.0" \
        "$HOME_DIR/.config/gtk-4.0" \
        "$HOME_DIR/.config/starship.toml" \
        "$HOME_DIR/.config/swayosd" \
        "$HOME_DIR/.local/bin/mywife-theme" \
        "$HOME_DIR/.local/bin/mywife-island" \
        "$HOME_DIR/.local/bin/mywife-lyrics" \
        "$HOME_DIR/.local/bin/mywife-quickpanel" \
        "$HOME_DIR/Pictures/Wallpapers/mywife-kafka-main.png" \
        "$HOME_DIR/Pictures/Wallpapers/mywife-kafka-dark.png" \
        "$HOME_DIR/Pictures/Wallpapers/mywife-kafka-stellaron.jpg" \
        "$HOME_DIR/Pictures/Wallpapers/mywife-kafka-cyberpunk.png"; do
        if [ -e "$target" ]; then
            mkdir -p "$BACKUP_DIR/$(dirname "$target")"
            cp -r "$target" "$BACKUP_DIR/$target"
        fi
    done
fi

# --- 3. Copy config directories ---
log "Copying Hyprland, Waybar, SwayNC, Wofi, Kitty, Matugen, GTK, SwayOSD configs..."
mkdir -p "$HOME_DIR/.config"
cp -r "$REPO_ROOT/config/hypr" "$HOME_DIR/.config/"
cp -r "$REPO_ROOT/config/waybar" "$HOME_DIR/.config/"
cp -r "$REPO_ROOT/config/swaync" "$HOME_DIR/.config/"
cp -r "$REPO_ROOT/config/wofi" "$HOME_DIR/.config/"
cp -r "$REPO_ROOT/config/kitty" "$HOME_DIR/.config/"
cp -r "$REPO_ROOT/config/matugen" "$HOME_DIR/.config/"
cp -r "$REPO_ROOT/config/swayosd" "$HOME_DIR/.config/"
mkdir -p "$HOME_DIR/.config/gtk-3.0" "$HOME_DIR/.config/gtk-4.0"
cp "$REPO_ROOT/config/gtk-3.0/gtk.css" "$HOME_DIR/.config/gtk-3.0/" 2>/dev/null || true
cp "$REPO_ROOT/config/gtk-3.0/settings.ini" "$HOME_DIR/.config/gtk-3.0/" 2>/dev/null || true
cp "$REPO_ROOT/config/gtk-4.0/gtk.css" "$HOME_DIR/.config/gtk-4.0/" 2>/dev/null || true
cp "$REPO_ROOT/config/gtk-4.0/settings.ini" "$HOME_DIR/.config/gtk-4.0/" 2>/dev/null || true
cp "$REPO_ROOT/config/starship.toml" "$HOME_DIR/.config/" 2>/dev/null || true

# --- 4. Copy local bin scripts ---
log "Installing mywife-* scripts to ~/.local/bin..."
mkdir -p "$HOME_DIR/.local/bin"
cp "$REPO_ROOT/local/bin/mywife-theme" "$HOME_DIR/.local/bin/"
cp "$REPO_ROOT/local/bin/mywife-island" "$HOME_DIR/.local/bin/"
cp "$REPO_ROOT/local/bin/mywife-lyrics" "$HOME_DIR/.local/bin/"
cp "$REPO_ROOT/local/bin/mywife-quickpanel" "$HOME_DIR/.local/bin/"
chmod +x "$HOME_DIR/.local/bin/mywife-"*

# --- 5. Copy wallpapers ---
log "Copying Kafka wallpapers to ~/Pictures/Wallpapers..."
mkdir -p "$HOME_DIR/Pictures/Wallpapers"
cp "$REPO_ROOT/wallpapers/mywife-kafka-main.png" "$HOME_DIR/Pictures/Wallpapers/"
cp "$REPO_ROOT/wallpapers/mywife-kafka-dark.png" "$HOME_DIR/Pictures/Wallpapers/"
cp "$REPO_ROOT/wallpapers/mywife-kafka-stellaron.jpg" "$HOME_DIR/Pictures/Wallpapers/"
cp "$REPO_ROOT/wallpapers/mywife-kafka-cyberpunk.png" "$HOME_DIR/Pictures/Wallpapers/"

# --- 6. Create media directories ---
mkdir -p "$HOME_DIR/Pictures/Screenshots"
mkdir -p "$HOME_DIR/Videos/Recordings"

# --- 7. Replace @HOME@ placeholders in installed copies ---
log "Filling in @HOME@ placeholders..."
python3 - "$HOME_DIR" <<'PY' 2>/dev/null || true
import sys, pathlib, os
home = sys.argv[1]
for root, _, files in os.walk(os.path.join(home, ".config")):
    for f in files:
        path = pathlib.Path(root) / f
        try:
            text = path.read_text(encoding="utf-8")
            if "@HOME@" in text:
                path.write_text(text.replace("@HOME@", home), encoding="utf-8")
        except Exception:
            pass
for root, _, files in os.walk(os.path.join(home, ".local", "bin")):
    for f in files:
        path = pathlib.Path(root) / f
        try:
            text = path.read_text(encoding="utf-8")
            if "@HOME@" in text:
                path.write_text(text.replace("@HOME@", home), encoding="utf-8")
        except Exception:
            pass
PY

# Fallback with sed for any missed files
find "$HOME_DIR/.config" "$HOME_DIR/.local/bin" -type f \( -name "*.lua" -o -name "*.conf" -o -name "*.css" -o -name "*.toml" -o -name "*.ini" -o -name "*.sh" -o -name "mywife-*" \) 2>/dev/null | while read -r file; do
    if grep -q '@HOME@' "$file" 2>/dev/null; then
        escaped_home=$(printf '%s\n' "$HOME_DIR" | sed 's/[[\.*^$()+?{|/]/\\&/g')
        sed -i "s|@HOME@|$escaped_home|g" "$file"
    fi
done

# --- 8. Apply theme (matugen + reload daemons) ---
if [ "$DO_APPLY" = true ]; then
    if ! command -v matugen >/dev/null 2>&1; then
        warn "matugen is not installed — skipping theme generation. Run with --deps first."
    else
        log "Generating Noctalia theme from Kafka wallpaper..."
        if "$HOME_DIR/.local/bin/mywife-theme" "$HOME_DIR/Pictures/Wallpapers/mywife-kafka-main.png"; then
            log "Theme applied successfully."
        else
            warn "mywife-theme failed — check the matugen output above."
        fi
    fi

    # Restart daemons
    log "Restarting Waybar, SwayNC, and launching island/quickpanel..."
    pkill -x waybar >/dev/null 2>&1 || true
    pkill -x swaync >/dev/null 2>&1 || true
    pkill -f '^python3 .*/\.local/bin/mywife-island$' >/dev/null 2>&1 || true
    pkill -f '^python3 .*/\.local/bin/mywife-quickpanel( --daemon)?$' >/dev/null 2>&1 || true
    sleep 0.4

    # Remove old socket
    rm -f "/run/user/$(id -u)/mywife-quickpanel-$(id -u).sock"

    # Start daemons. The island and quick panel are GTK4 layer-shell surfaces,
    # so they must be launched with libgtk4-layer-shell preloaded (the autostart
    # script handles that, plus wallpaper/OSD/idle/clipboard helpers).
    start_daemons() {
        if [ -x "$HOME_DIR/.config/hypr/scripts/autostart.sh" ]; then
            "$HOME_DIR/.config/hypr/scripts/autostart.sh" >/dev/null 2>&1 || true
            return
        fi
        local layer_env=()
        if [ -f /usr/lib/libgtk4-layer-shell.so ]; then
            layer_env=(env LD_PRELOAD=/usr/lib/libgtk4-layer-shell.so GSK_RENDERER=cairo)
        fi
        if command -v waybar >/dev/null 2>&1; then
            setsid waybar >/dev/null 2>&1 &
        fi
        if command -v swaync >/dev/null 2>&1; then
            setsid swaync >/dev/null 2>&1 &
        fi
        if [ -x "$HOME_DIR/.local/bin/mywife-island" ]; then
            setsid "${layer_env[@]}" "$HOME_DIR/.local/bin/mywife-island" >/dev/null 2>&1 &
        fi
        if [ -x "$HOME_DIR/.local/bin/mywife-quickpanel" ]; then
            setsid "${layer_env[@]}" "$HOME_DIR/.local/bin/mywife-quickpanel" --daemon >/dev/null 2>&1 &
        fi
    }
    start_daemons

    log "MYWIFEUI (Noctalia Shell) installed! Use Super+Shift+Q for quick settings and Super+Shift+W for the screen recorder."
else
    log "Skipping apply (--no-apply): matugen was not run and no processes were touched."
    log "Run 'mywife-theme' manually to generate the theme."
fi