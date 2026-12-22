-- Start the desktop session services (idempotent script).
local home = os.getenv("HOME")

hl.on("hyprland.start", function()
    hl.exec_cmd(home .. "/.config/hypr/scripts/autostart.sh")
end)
