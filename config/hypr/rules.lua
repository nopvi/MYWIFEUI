-- Window & layer rules for the Noctalia Shell desktop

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

-- Noctalia floating dialogs: centered, rounded, soft proportions
hl.window_rule({
    name  = "noctalia-float-pavucontrol",
    match = { class = "^(pavucontrol|org\\.pulseaudio\\.pavucontrol)$" },
    float = true,
    center = true,
    size  = { "monitor_w * 0.52", "monitor_h * 0.70" },
    rounding = 14,
})

hl.window_rule({
    name  = "noctalia-float-blueman",
    match = { class = "^blueman-manager$" },
    float = true,
    center = true,
    size  = { "monitor_w * 0.48", "monitor_h * 0.62" },
    rounding = 14,
})

hl.window_rule({
    name  = "noctalia-float-nm-connection-editor",
    match = { class = "^nm-connection-editor$" },
    float = true,
    center = true,
    size  = { "monitor_w * 0.48", "monitor_h * 0.68" },
    rounding = 14,
})

hl.window_rule({
    name  = "noctalia-picture-in-picture",
    match = { title = "^(Picture-in-Picture)$" },
    float = true,
    keep_aspect_ratio = true,
    rounding = 12,
})

-- Layer rules: frosted glass behind the Noctalia surfaces
hl.layer_rule({
    name  = "noctalia-blur-waybar",
    match = { namespace = "^waybar$" },
    blur  = true,
    ignore_alpha = 0.2,
})

hl.layer_rule({
    name  = "noctalia-blur-swaync-control-center",
    match = { namespace = "^swaync-control-center$" },
    blur  = true,
    ignore_alpha = 0.2,
})

hl.layer_rule({
    name  = "noctalia-blur-swaync-notifications",
    match = { namespace = "^swaync-notification-window$" },
    blur  = true,
    ignore_alpha = 0.2,
})

hl.layer_rule({
    name  = "noctalia-blur-wofi",
    match = { namespace = "^wofi$" },
    blur  = true,
    ignore_alpha = 0.15,
})

hl.layer_rule({
    name  = "noctalia-blur-swayosd",
    match = { namespace = "^swayosd$" },
    blur  = true,
    ignore_alpha = 0.15,
})

hl.layer_rule({
    name  = "noctalia-blur-island",
    match = { namespace = "^mywife-island$" },
    blur  = true,
    ignore_alpha = 0.15,
})

-- The island and quick settings panel animate themselves with Noctalia
-- container transforms, so Hyprland must not scale the whole layer surface.
hl.layer_rule({
    name  = "noctalia-no-anim-island",
    match = { namespace = "^mywife-island$" },
    no_anim = true,
})

hl.layer_rule({
    name  = "noctalia-no-anim-quickpanel",
    match = { namespace = "^mywife-quickpanel$" },
    no_anim = true,
})

hl.layer_rule({
    name  = "noctalia-no-anim-recorder-bar",
    match = { namespace = "^mywife-recorder-bar$" },
    no_anim = true,
})