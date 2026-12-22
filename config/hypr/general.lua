-- Material 3 look & feel (colours come from the generated colors.lua)
local c = require("colors")

local function rgba(hex, alpha)
    return "rgba(" .. hex .. alpha .. ")"
end

hl.config({
    general = {
        gaps_in  = 7,
        gaps_out = 18,

        border_size = 2,

        col = {
            -- Expressive Material You gradient: primary -> tertiary -> secondary
            active_border = {
                colors = {
                    rgba(c.primary, "ff"),
                    rgba(c.tertiary, "ff"),
                    rgba(c.secondary, "ff"),
                },
                angle = 45,
            },
            inactive_border = rgba(c.outline_variant, "99"),
        },

        resize_on_border = true,
        allow_tearing    = false,
        layout           = "dwindle",
    },

    decoration = {
        rounding       = 24,
        rounding_power = 2.6,

        active_opacity     = 1.0,
        inactive_opacity   = 0.96,
        fullscreen_opacity = 1.0,

        dim_inactive = true,
        dim_strength = 0.12,

        shadow = {
            enabled        = true,
            range          = 28,
            render_power   = 3,
            color          = rgba(c.scrim, "80"),
            color_inactive = rgba(c.scrim, "4d"),
            offset         = { 0, 6 },
            scale          = 1.0,
            sharp          = false,
        },

        blur = {
            enabled           = true,
            size              = 7,
            passes            = 3,
            vibrancy          = 0.30,
            vibrancy_darkness = 0.25,
            noise             = 0.012,
            contrast          = 0.92,
            brightness        = 0.92,
            xray              = false,
            popups            = true,
            new_optimizations = true,
        },
    },

    animations = {
        enabled = true,
    },

    dwindle = {
        preserve_split = true,
        smart_split    = false,
        smart_resizing = true,
        force_split    = 0,
    },

    master = {
        new_status = "master",
    },

    scrolling = {
        fullscreen_on_one_column = true,
    },

    misc = {
        force_default_wallpaper     = 0,
        disable_hyprland_logo       = true,
        disable_splash_rendering    = true,
        background_color            = rgba(c.surface, "ff"),
        focus_on_activate           = true,
        mouse_move_enables_dpms     = true,
        key_press_enables_dpms      = true,
        animate_manual_resizes      = true,
        animate_mouse_windowdragging = true,
        enable_swallow              = true,
        swallow_regex               = "^(kitty)$",
        close_special_on_empty      = true,
    },

    layers = {
        allow_new_top_layers_over_existing_fullscreen = true,
    },

    input = {
        kb_layout  = "us",
        kb_variant = "",
        kb_model   = "",
        kb_options = "",
        kb_rules   = "",

        follow_mouse = 1,
        sensitivity  = 0,
        repeat_rate  = 35,
        repeat_delay = 300,

        touchpad = {
            natural_scroll    = true,
            tap_to_click      = true,
            disable_while_typing = true,
        },
    },

    binds = {
        workspace_back_and_forth        = false,
        allow_workspace_cycles          = false,
        hide_special_on_workspace_change = true,
        pass_mouse_when_bound           = false,
        focus_preferred_method          = 0,
        scroll_event_delay              = 150,
    },
})

-- Three-finger horizontal swipe switches workspaces
hl.gesture({
    fingers   = 3,
    direction = "horizontal",
    action    = "workspace",
})
