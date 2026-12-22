# MYWIFEUI — Kafka (Honkai: Star Rail) Material 3 Desktop for Hyprland

![MYWIFEUI](assets/img/desktop.webp)

A Material 3 dark desktop theme for Hyprland featuring **Kafka** from *Honkai: Star Rail*. Dynamic colors via matugen, a dynamic island with live lyrics, quick settings panel with GPU screen recorder, and a 3D showcase website.

## Features

- **Dynamic Material 3 theming** — Colors extracted from Kafka wallpapers via matugen (scheme-vibrant, dark mode)
- **4 bundled Kafka wallpapers** — Main, Dark, Stellaron Hunter, Cyberpunk (all 3840×2160)
- **Dynamic Island** — Clock/Now Playing modes, live lyrics (lrclib), progress seek, keyboard + hover interaction
- **Quick Settings Panel** — Wi-Fi, Bluetooth, Sound, Display, Battery, Do Not Disturb, Screen Recorder
- **GPU Screen Recorder** — Mute / System sound / System + Mic audio sources, floating REC bar
- **Waybar + SwayNC + Wofi + SwayOSD** — Fully themed, Material 3 motion
- **Installer** — `install.sh` with backup, dependency install, dry-run mode
- **3D Showcase Website** — Interactive Three.js scene with real desktop layer captures

## Quick Start

```bash
git clone https://github.com/nopvi/MYWIFEUI
cd MYWIFEUI

# Install dependencies (Arch Linux)
./install.sh --deps

# Full install (backs up existing configs, applies theme, restarts daemons)
./install.sh

# Or just copy files without applying theme
./install.sh --no-apply
```

## Requirements

| Component | Version |
|-----------|---------|
| OS | Arch Linux or derivative |
| Compositor | Hyprland 0.57+ (Lua config) |
| Toolkit | GTK4 + gtk4-layer-shell |
| Audio | PipeWire + WirePlumber |
| Recorder | gpu-screen-recorder (VAAPI GPU) |
| Display | 1920 × 1080 @ scale 1.0 (tuned) |

## Keybinds (defaults)

| Key | Action |
|-----|--------|
| `Super + Q` | Open Quick Settings |
| `Super + I` | Toggle Dynamic Island |
| `Super + L` | Toggle Lyrics |
| `Super + Shift + S` | Screenshot |
| `Super + Shift + R` | Start/Stop Recording |
| `Super + E` | File Manager |
| `Super + Return` | Terminal (Kitty) |

## Theme Switching

```bash
# Re-theme from any wallpaper
mywife-theme ~/Pictures/Wallpapers/mywife-kafka-dark.png
mywife-theme --mode light
mywife-theme --scheme scheme-expressive
mywife-theme --index 0
```

State persists in `~/.local/state/mywife-theme/`.

## Quick Settings CLI

```bash
mywife-quickpanel toggle wifi
mywife-quickpanel show recorder
mywife-quickpanel toggle dnd
```

## Screenshots

| Desktop | Dynamic Island | Quick Settings | Recorder |
|---------|----------------|----------------|----------|
| ![Desktop](docs/screenshots/desktop.webp) | ![Island](docs/screenshots/island.webp) | ![QS](docs/screenshots/quick-settings.webp) | ![Recorder](docs/screenshots/recorder.webp) |

## Website

Live at: **https://nopvi.github.io/MYWIFEUI/**

The website mirrors the desktop's Material 3 palette and motion, with:
- Interactive Dynamic Island demo (real lyrics, 2 tracks)
- Quick Settings + Recorder state machine
- 3D WebGL showcase (drag to orbit, click layers to focus)
- Gallery lightbox, copy-to-clipboard, reduced-motion support

## Wallpapers

| Name | Resolution | Preview |
|------|------------|---------|
| `mywife-kafka-main.png` | 3840×2160 | Main Kafka artwork |
| `mywife-kafka-dark.png` | 3840×2160 | Dark atmosphere |
| `mywife-kafka-stellaron.jpg` | 3840×2160 | Stellaron Hunter |
| `mywife-kafka-cyberpunk.png` | 3840×2160 | Cyberpunk cityscape |

## License

MIT License — Copyright (c) 2026 nopvi

Kafka character and artwork © HoYoverse / COGNOSPHERE. This is a fan-made desktop theme. Not affiliated with or endorsed by HoYoverse.

## Credits

- [matugen](https://github.com/InioX/matugen) — Material You color extraction
- [gpu-screen-recorder](https://github.com/GFXprim/gpu-screen-recorder) — GPU-accelerated recording
- [lrclib](https://lrclib.net/) — Synced lyrics API
- [Three.js](https://threejs.org/) — 3D showcase
- Wallpapers sourced from Wallhaven.cc and HoYoTransparents
- Kafka character design by HoYoverse