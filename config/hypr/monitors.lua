-- Monitors: native 1920x1080 @ 60 Hz, 1:1 scaling (no oversized 1.5x UI).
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
