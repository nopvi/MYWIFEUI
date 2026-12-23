# MYWIFEUI — Kafka × Noctalia Shell for Hyprland

![MYWIFEUI desktop](docs/assets/img/desktop.webp)

A **Noctalia Shell–inspired** desktop for Hyprland, themed around **Kafka** from *Honkai: Star Rail*. Floating glass panels, one deep-navy / gold / teal palette, one set of motion curves — from the Waybar and SwayNC control center down to a GTK4 dynamic island with synced lyrics, a quick-settings panel with GPU screen recorder, and an interactive 3D showcase website.

## Highlights

- **Noctalia Shell palette & motion** — void `#0f1024`, surface `#111320`, border `#1e2030`, gold `#ffd54b`, teal `#10f2c1`, mint `#e2f4e7`, error/record red `#ff6b6b`, with standard `(0.2,0,0.2,1)`, emphasized `(0.25,0,0.1,1)` and spring `(0.34,1.4,0.64,1)` curves shared across desktop and website
- **Wallpaper-driven matugen pipeline** — `mywife-theme` renders every template from the active Kafka wallpaper, normalises the palette into `~/.local/state/mywife-theme/colors.json`, and reloads Hyprland, Waybar, SwayNC, the island, Kitty, SwayOSD and awww
- **Hyprland 0.57+ Lua config** — `hyprland.lua` with animations, binds, rules, monitors, colors, autostart, hypridle and hyprlock
- **Waybar + SwayNC + Wofi + SwayOSD** — floating glass bar modules (launcher, workspaces, window, tray, network, Bluetooth, audio, backlight, battery, uptime, pacman, power), notification/control center, app launcher and volume/brightness OSD
- **Dynamic Island** (`mywife-island`) — GTK4 layer-shell surface: compact clock pill at rest, expands on hover or track change to Now Playing with album art, previous/play-pause/next controls, progress bar and three synced lyric lines from [lrclib](https://lrclib.net/)
- **Quick Settings** (`mywife-quickpanel`) — a single GTK4 layer-shell daemon with a Unix-socket client; sections for Wi-Fi, Bluetooth, Sound, Display, Battery, Do Not Disturb and Screen Recorder
- **GPU Screen Recorder** — Mute / System sound / System + Mic sources, saved to `~/Videos/Recordings`, with a floating REC bar (pause/resume, stop, timer, audio icon)
- **4 bundled Kafka wallpapers** — 3840 × 2160
- **Installer** — `install.sh` with backup, dependency install, dry-run and skip-backup options
- **3D showcase website** — static site in `docs/` deployed to GitHub Pages, with live island/quick-settings demos and a Three.js r170 scene built from real desktop layer captures

## Quick Start

```bash
git clone https://github.com/nopvi/MYWIFEUI
cd MYWIFEUI

# 1. Install dependencies from packages.txt (Arch Linux)
./install.sh --deps

# 2. Full install: backups existing configs, copies dotfiles, applies the theme, restarts daemons
./install.sh

# Copy files only (no matugen, no daemon restart)
./install.sh --no-apply
```

Installer flags: `--deps`, `--no-backup`, `--no-apply`, `--help`.

Existing configs are backed up to `~/.local/state/mywifeui-backup-<timestamp>/`. The installer copies:

- Hyprland, Waybar, SwayNC, Wofi, Kitty, Matugen, GTK 3/4 and SwayOSD configs
- `mywife-theme`, `mywife-island`, `mywife-lyrics`, `mywife-quickpanel` into `~/.local/bin`
- Kafka wallpapers into `~/Pictures/Wallpapers/` and creates `~/Pictures/Screenshots` and `~/Videos/Recordings`
- Replaces `@HOME@` placeholders, runs `mywife-theme`, then restarts Waybar, SwayNC and the island/quick-panel daemons (or runs the Hyprland autostart script when present)

## Requirements

| Component | Requirement |
|-----------|-------------|
| OS | Arch Linux or derivative |
| Compositor | Hyprland 0.57+ (Lua config API) |
| Toolkit | GTK4 + gtk4-layer-shell |
| Audio | PipeWire + WirePlumber |
| Recorder | gpu-screen-recorder (VAAPI GPU) |
| Lyrics / media | playerctl, lrclib.net access (cached in `~/.cache/m3-ui/lyrics/`) |
| Display | 1920 × 1080 @ scale 1.0 (tuned) |

All packages are listed in [`packages.txt`](packages.txt).

## Dynamic Island

`mywife-island` is a clickable GTK4 layer-shell widget anchored top-centre. It polls MPRIS players via `playerctl`:

- **Idle** — compact pill showing the time; hover expands the clock/date card
- **Now Playing** — expands for ~2.8 s on track change or while hovered, showing cover art, title/artist, transport controls, progress bar and a three-line synced lyrics window (previous / current / next)
- **Lyrics** — fetched from lrclib, cached locally, with a state-file toggle watched by the daemon

```bash
mywife-lyrics toggle   # show/hide synced lyrics in the island
mywife-lyrics on
mywife-lyrics off
mywife-lyrics status
```

## Quick Settings

`mywife-quickpanel` keeps the panel and floating recorder bar in one daemon; the client talks to it over a Unix socket at `/run/user/<uid>/mywife-quickpanel-<uid>.sock` and starts the daemon if it is not running.

```bash
mywife-quickpanel toggle              # open/close the panel (home)
mywife-quickpanel toggle wifi         # open a specific section
mywife-quickpanel show recorder
mywife-quickpanel hide
```

Sections: `home`, `wifi`, `bluetooth`, `sound`, `display`, `battery`, `recorder`. The default hotkeys are `Super + Shift + Q` (toggle panel) and `Super + Shift + W` (open recorder). Recordings are saved as `~/Videos/Recordings/recording-<timestamp>.mp4`.

## Theme Pipeline

```bash
# Re-theme from the saved wallpaper + palette
~/.local/bin/mywife-theme

# Re-theme from another wallpaper
~/.local/bin/mywife-theme ~/Pictures/Wallpapers/mywife-kafka-dark.png

# Options
mywife-theme --mode dark|light|smart
mywife-theme --light
mywife-theme --dark
mywife-theme --scheme scheme-expressive
mywife-theme --index 0
```

State lives in `~/.local/state/mywife-theme/` (`wallpaper`, `mode`, `scheme`, `index`, `colors.json`). On each run:

1. matugen renders every template in `~/.config/matugen/config.toml` — Hyprland `colors.lua`, Kitty, Waybar, SwayNC, Wofi, SwayOSD, Starship, Hyprlock and GTK 3/4.
2. The raw matugen JSON is normalised into the Noctalia palette and written to `colors.json` so the Python GTK4 widgets share the exact tokens used by the other apps; the extracted wallpaper source colour is recorded too.
3. The reload hook (`~/.config/hypr/scripts/reload-theme.sh`, template index 99) runs last: `hyprctl reload`, Waybar `SIGUSR2`, SwayNC reload/restyle, island `SIGUSR1`, Kitty `SIGUSR1`, SwayOSD restart, and awww wallpaper refresh. A desktop notification confirms the active wallpaper, mode and scheme.

## Keybinds

| Key | Action |
|-----|--------|
| `Super + Q` | Open terminal (Kitty) |
| `Super + E` | Open file manager (Nautilus) |
| `Super + R` | Application launcher (Wofi) |
| `Super + M` | Power menu |
| `Super + L` | Lock screen (Hyprlock) |
| `Super + N` | Toggle notification center (SwayNC) |
| `Super + Shift + Q` | Toggle Quick Settings panel |
| `Super + Shift + W` | Open Quick Settings → Screen Recorder |
| `Super + Alt + L` | Toggle island synced lyrics |
| `Super + Alt + V` | Clipboard history |
| `Super + Shift + R` | Reload theme (matugen outputs) |
| `Print` / `Super + Print` / `Super + Shift + Print` | Screenshot region / full screen / window |
| `Super + [1–0]` / `Super + Shift + [1–0]` | Focus workspace / move window to workspace |
| `Super + S` / `Super + Shift + S` | Toggle scratchpad / move window to scratchpad |
| `Super + C` / `V` / `P` / `J` / `F` | Close / float / pseudo / toggle split / fullscreen |
| `Super + Tab` | Cycle windows |
| `Super + mouse drag` / right-drag | Move / resize window |
| `Super + scroll` | Cycle workspaces |
| `XF86Audio*` / `XF86MonBrightness*` | Media keys and SwayOSD volume/brightness OSD |

## Screenshots

| Desktop | Dynamic Island | Quick Settings | Recorder |
|---------|----------------|----------------|----------|
| ![Desktop](docs/assets/img/desktop.webp) | ![Island](docs/assets/img/island.webp) | ![Quick Settings](docs/assets/img/quick-settings.webp) | ![Recorder](docs/assets/img/recorder.webp) |

The desktop, island, quick-panel and recorder-bar layers are also exported as transparent/masked layers (`docs/assets/img/layer-*.webp`) for the 3D scene.

## Website

Live at **https://nopvi.github.io/MYWIFEUI/** (served from `docs/` on `main`).

The site is a dark-only static page mirroring the Noctalia palette and motion. Sections: Shell slideshow, Dynamic Island demo, Quick Settings + recorder state machine, 3D Showcase, Install, Plugins and Community. The island and quick-settings demos are interactive; the 3D showcase uses vendored Three.js r170 with real layer captures (drag to orbit, click a layer or toolbar chip to focus, auto-orbit toggle) and falls back to a flat capture without WebGL. `prefers-reduced-motion` is respected throughout.

## Wallpapers

| File | Resolution | Description |
|------|------------|-------------|
| `wallpapers/mywife-kafka-main.png` | 3840 × 2160 | Main Kafka artwork |
| `wallpapers/mywife-kafka-dark.png` | 3840 × 2160 | Dark atmosphere |
| `wallpapers/mywife-kafka-stellaron.jpg` | 3840 × 2160 | Stellaron Hunter |
| `wallpapers/mywife-kafka-cyberpunk.png` | 3840 × 2160 | Cyberpunk cityscape |

## Project Structure

```text
config/            Hyprland, Waybar, SwayNC, Wofi, Kitty, Matugen, SwayOSD, GTK, Starship
local/bin/         mywife-theme, mywife-island, mywife-lyrics, mywife-quickpanel
wallpapers/        Four Kafka wallpapers (3840 × 2160)
docs/              Static showcase website (index.html, assets/, img/, vendor/)
install.sh         Backup + copy + theme + daemon restart
packages.txt       Arch package list used by ./install.sh --deps
```

## License

MIT License — Copyright (c) 2026 nopvi. See [`LICENSE`](LICENSE).

Kafka character and artwork © HoYoverse / COGNOSPHERE. This is a fan-made desktop theme; not affiliated with or endorsed by HoYoverse. Noctalia Shell is an independent project and is not affiliated with MYWIFEUI.

## Credits

- [Noctalia Shell](https://noctalia.dev/) — palette, glass surfaces and motion inspiration
- [matugen](https://github.com/InioX/matugen) — Material You color extraction and template rendering
- [Hyprland](https://hypr.land/) — Wayland compositor with Lua configuration
- [gpu-screen-recorder](https://github.com/GFXprim/gpu-screen-recorder) — GPU-accelerated screen recording
- [lrclib](https://lrclib.net/) — synced lyrics API
- [Three.js](https://threejs.org/) — 3D showcase (r170, vendored locally)
- [Inter](https://rsms.me/inter/) — website typeface (SIL OFL, license included in `docs/assets/fonts/`)
- Wallpapers sourced from Wallhaven.cc and HoYoTransparents
