-- Noctalia Shell motion system for Hyprland
-- Based on Noctalia's cubic-bezier tokens: standard (0.2, 0, 0, 1), emphasized (0.25, 0, 0.1, 1), spring (0.34, 1.4, 0.64, 1)

hl.curve("noctaliaStandard",        { type = "bezier", points = { {0.2, 0.0},  {0.0, 1.0}  } })
hl.curve("noctaliaEmphasized",      { type = "bezier", points = { {0.25, 0.0}, {0.1, 1.0}  } })
hl.curve("noctaliaSpring",          { type = "bezier", points = { {0.34, 1.4}, {0.64, 1.0} } })
hl.curve("noctaliaQuick",           { type = "bezier", points = { {0.15, 0.0}, {0.1, 1.0}  } })

-- Physical springs (mass = 1)
-- Noctalia Spatial: expressive, a hint of bounce
hl.curve("noctaliaSpatial", { type = "spring", mass = 1, stiffness = 300, damping = 26 })
-- Noctalia Smooth: critically damped, no overshoot
hl.curve("noctaliaSmooth",  { type = "spring", mass = 1, stiffness = 240, damping = 30 })
-- Noctalia Snappy: fast and lively
hl.curve("noctaliaSnappy",  { type = "spring", mass = 1, stiffness = 400, damping = 34 })

-- Global fallback
hl.animation({ leaf = "global", enabled = true, speed = 7.5, bezier = "noctaliaStandard" })

-- Borders & windows
hl.animation({ leaf = "border",      enabled = true, speed = 4.8, bezier = "noctaliaStandard" })
hl.animation({ leaf = "windows",     enabled = true, speed = 4.8, spring = "noctaliaSpatial" })
hl.animation({ leaf = "windowsIn",   enabled = true, speed = 4.4, spring = "noctaliaSpatial", style = "popin 88%" })
hl.animation({ leaf = "windowsOut",  enabled = true, speed = 2.0, bezier = "noctaliaEmphasized", style = "popin 92%" })
hl.animation({ leaf = "windowsMove", enabled = true, speed = 4.6, spring = "noctaliaSmooth" })

-- Fades
hl.animation({ leaf = "fadeIn",         enabled = true, speed = 2.4, bezier = "noctaliaStandard" })
hl.animation({ leaf = "fadeOut",        enabled = true, speed = 1.8, bezier = "noctaliaEmphasized" })
hl.animation({ leaf = "fadeSwitch",     enabled = true, speed = 2.2, bezier = "noctaliaStandard" })
hl.animation({ leaf = "fadeShadow",     enabled = true, speed = 2.2, bezier = "noctaliaStandard" })
hl.animation({ leaf = "fadeDim",        enabled = true, speed = 2.2, bezier = "noctaliaStandard" })
hl.animation({ leaf = "fadeLayersIn",   enabled = true, speed = 1.8, bezier = "noctaliaStandard" })
hl.animation({ leaf = "fadeLayersOut",  enabled = true, speed = 1.5, bezier = "noctaliaEmphasized" })
hl.animation({ leaf = "fadePopupsIn",   enabled = true, speed = 1.8, bezier = "noctaliaStandard" })
hl.animation({ leaf = "fadePopupsOut",  enabled = true, speed = 1.4, bezier = "noctaliaEmphasized" })
hl.animation({ leaf = "fadeDpms",       enabled = true, speed = 3.0, bezier = "noctaliaStandard" })

-- Layers: Waybar, Wofi, Control Center, notifications, OSD
hl.animation({ leaf = "layers",    enabled = true, speed = 3.8, bezier = "noctaliaStandard" })
hl.animation({ leaf = "layersIn",  enabled = true, speed = 4.0, bezier = "noctaliaStandard", style = "popin 92%" })
hl.animation({ leaf = "layersOut", enabled = true, speed = 2.0, bezier = "noctaliaEmphasized", style = "popin 95%" })

-- Workspaces: soft slide + fade, expressive scratchpad
hl.animation({ leaf = "workspaces",       enabled = true, speed = 4.4, spring = "noctaliaSnappy", style = "slidefade 18%" })
hl.animation({ leaf = "workspacesIn",     enabled = true, speed = 4.2, bezier = "noctaliaStandard", style = "slidefade 18%" })
hl.animation({ leaf = "workspacesOut",    enabled = true, speed = 3.6, bezier = "noctaliaEmphasized", style = "slidefade 18%" })
hl.animation({ leaf = "specialWorkspace", enabled = true, speed = 4.2, bezier = "noctaliaEmphasized", style = "slidefadevert 18%" })

hl.animation({ leaf = "zoomFactor",   enabled = true, speed = 5.5, bezier = "noctaliaStandard" })
hl.animation({ leaf = "monitorAdded", enabled = true, speed = 2.8, bezier = "noctaliaStandard" })