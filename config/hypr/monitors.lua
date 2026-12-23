-- Monitors: native 1920x1080 @ 60 Hz, 1:1 scaling (Noctalia default).
hl.monitor({
    output   = "eDP-1",
    mode     = "preferred",
    position = "auto",
    scale    = 1.0,
})

-- Fallback for any other display that gets plugged in
hl.monitor({
    output   = "",
    mode     = "preferred",
    position = "auto",
    scale    = 1.0,
})