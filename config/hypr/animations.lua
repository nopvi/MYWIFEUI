-- Material 3 motion system for Hyprland
-- Easing tokens: https://m3.material.io/styles/motion/easing-and-duration/tokens-specs
-- Curves are cubic-bezier; springs give that soft, living Material feel.

hl.curve("m3Emphasized",      { type = "bezier", points = { {0.2, 0.0},  {0.0, 1.0}  } })
hl.curve("m3EmphasizedDecel", { type = "bezier", points = { {0.05, 0.7}, {0.1, 1.0}  } })
hl.curve("m3EmphasizedAccel", { type = "bezier", points = { {0.3, 0.0},  {0.8, 0.15} } })
hl.curve("m3Standard",        { type = "bezier", points = { {0.2, 0.0},  {0.0, 1.0}  } })
hl.curve("m3StandardDecel",   { type = "bezier", points = { {0.0, 0.0},  {0.0, 1.0}  } })
hl.curve("m3StandardAccel",   { type = "bezier", points = { {0.3, 0.0},  {1.0, 1.0}  } })
hl.curve("m3Quick",           { type = "bezier", points = { {0.15, 0.0}, {0.1, 1.0}  } })

-- Physical springs (mass = 1)
-- m3Spatial: expressive, a hint of bounce
hl.curve("m3Spatial", { type = "spring", mass = 1, stiffness = 320, damping = 28 })
-- m3Smooth: critically damped, no overshoot
hl.curve("m3Smooth",  { type = "spring", mass = 1, stiffness = 260, damping = 32 })
-- m3Snappy: fast and lively
hl.curve("m3Snappy",  { type = "spring", mass = 1, stiffness = 440, damping = 36 })

-- Global fallback
hl.animation({ leaf = "global", enabled = true, speed = 8.0, bezier = "m3EmphasizedDecel" })

-- Borders & windows
hl.animation({ leaf = "border",      enabled = true, speed = 5.0, bezier = "m3Standard" })
hl.animation({ leaf = "windows",     enabled = true, speed = 5.0, spring = "m3Spatial" })
hl.animation({ leaf = "windowsIn",   enabled = true, speed = 4.6, spring = "m3Spatial", style = "popin 88%" })
hl.animation({ leaf = "windowsOut",  enabled = true, speed = 2.2, bezier = "m3EmphasizedAccel", style = "popin 92%" })
hl.animation({ leaf = "windowsMove", enabled = true, speed = 4.8, spring = "m3Smooth" })

-- Fades
hl.animation({ leaf = "fadeIn",         enabled = true, speed = 2.6, bezier = "m3EmphasizedDecel" })
hl.animation({ leaf = "fadeOut",        enabled = true, speed = 2.0, bezier = "m3EmphasizedAccel" })
hl.animation({ leaf = "fadeSwitch",     enabled = true, speed = 2.4, bezier = "m3Standard" })
hl.animation({ leaf = "fadeShadow",     enabled = true, speed = 2.4, bezier = "m3Standard" })
hl.animation({ leaf = "fadeDim",        enabled = true, speed = 2.4, bezier = "m3Standard" })
hl.animation({ leaf = "fadeLayersIn",   enabled = true, speed = 2.0, bezier = "m3EmphasizedDecel" })
hl.animation({ leaf = "fadeLayersOut",  enabled = true, speed = 1.7, bezier = "m3EmphasizedAccel" })
hl.animation({ leaf = "fadePopupsIn",   enabled = true, speed = 2.0, bezier = "m3EmphasizedDecel" })
hl.animation({ leaf = "fadePopupsOut",  enabled = true, speed = 1.6, bezier = "m3EmphasizedAccel" })
hl.animation({ leaf = "fadeDpms",       enabled = true, speed = 3.2, bezier = "m3Standard" })

-- Layers: Waybar, Wofi, Control Center, notifications, OSD
hl.animation({ leaf = "layers",    enabled = true, speed = 4.0, bezier = "m3EmphasizedDecel" })
hl.animation({ leaf = "layersIn",  enabled = true, speed = 4.2, bezier = "m3EmphasizedDecel", style = "popin 92%" })
hl.animation({ leaf = "layersOut", enabled = true, speed = 2.2, bezier = "m3EmphasizedAccel", style = "popin 95%" })

-- Workspaces: soft slide + fade, expressive scratchpad
hl.animation({ leaf = "workspaces",       enabled = true, speed = 4.6, spring = "m3Snappy", style = "slidefade 20%" })
hl.animation({ leaf = "workspacesIn",     enabled = true, speed = 4.4, bezier = "m3EmphasizedDecel", style = "slidefade 20%" })
hl.animation({ leaf = "workspacesOut",    enabled = true, speed = 3.8, bezier = "m3EmphasizedAccel", style = "slidefade 20%" })
hl.animation({ leaf = "specialWorkspace", enabled = true, speed = 4.5, bezier = "m3Emphasized", style = "slidefadevert 20%" })

hl.animation({ leaf = "zoomFactor",   enabled = true, speed = 6.0, bezier = "m3Standard" })
hl.animation({ leaf = "monitorAdded", enabled = true, speed = 3.0, bezier = "m3EmphasizedDecel" })
