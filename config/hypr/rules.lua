-- Window & layer rules for the Material 3 desktop

-- Ignore maximize requests from all apps
hl.window_rule({
    name  = "suppress-maximize-events",
    match = { class = ".*" },
    suppress_event = "maximize",
})

-- Fix XWayland drag issues
hl.window_rule({
    name  = "fix-xwayland-drags",
    match = {
        class      = "^$",
        title      = "^$",
        xwayland   = true,
        float      = true,
        fullscreen = false,
        pin        = false,
    },
    no_focus = true,
})

-- Hyprland-run helper
hl.window_rule({
    name  = "move-hyprland-run",
    match = { class = "hyprland-run" },
    move  = "20 monitor_h-120",
    float = true,
})

-- Material floating dialogs: centered, rounded, soft M3 proportions
hl.window_rule({
    name  = "m3-float-pavucontrol",
    match = { class = "^(pavucontrol|org\\.pulseaudio\\.pavucontrol)$" },
    float = true,
    center = true,
    size  = { "monitor_w * 0.56", "monitor_h * 0.74" },
    rounding = 24,
})

hl.window_rule({
    name  = "m3-float-blueman",
    match = { class = "^blueman-manager$" },
    float = true,
    center = true,
    size  = { "monitor_w * 0.50", "monitor_h * 0.66" },
    rounding = 24,
})

hl.window_rule({
    name  = "m3-float-nm-connection-editor",
    match = { class = "^nm-connection-editor$" },
    float = true,
    center = true,
    size  = { "monitor_w * 0.50", "monitor_h * 0.72" },
    rounding = 24,
})

hl.window_rule({
    name  = "m3-picture-in-picture",
    match = { title = "^(Picture-in-Picture)$" },
    float = true,
    keep_aspect_ratio = true,
    rounding = 20,
})

-- Layer rules: frosted glass behind the M3 surfaces
hl.layer_rule({
    name  = "m3-blur-waybar",
    match = { namespace = "^waybar$" },
    blur  = true,
    ignore_alpha = 0.25,
})

hl.layer_rule({
    name  = "m3-blur-swaync-control-center",
    match = { namespace = "^swaync-control-center$" },
    blur  = true,
    ignore_alpha = 0.25,
})

hl.layer_rule({
    name  = "m3-blur-swaync-notifications",
    match = { namespace = "^swaync-notification-window$" },
    blur  = true,
    ignore_alpha = 0.25,
})

hl.layer_rule({
    name  = "m3-blur-wofi",
    match = { namespace = "^wofi$" },
    blur  = true,
    ignore_alpha = 0.15,
})

hl.layer_rule({
    name  = "m3-blur-swayosd",
    match = { namespace = "^swayosd$" },
    blur  = true,
    ignore_alpha = 0.15,
})

hl.layer_rule({
    name  = "mywife-blur-island",
    match = { namespace = "^mywife-island$" },
    blur  = true,
    ignore_alpha = 0.18,
})

-- The island and quick settings panel animate themselves with Material 3
-- container transforms, so Hyprland must not scale the whole layer surface.
hl.layer_rule({
    name  = "mywife-no-anim-island",
    match = { namespace = "^mywife-island$" },
    no_anim = true,
})

hl.layer_rule({
    name  = "mywife-no-anim-quickpanel",
    match = { namespace = "^mywife-quickpanel$" },
    no_anim = true,
})

hl.layer_rule({
    name  = "mywife-no-anim-recorder-bar",
    match = { namespace = "^mywife-recorder-bar$" },
    no_anim = true,
})

