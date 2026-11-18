scoreboard players set @s lb_pad 1
scoreboard players set @s lb_cp 1
tag @s remove lb_parkour_done
title @s actionbar {"text": "Relais 1/7", "color": "gold"}
execute if score @s lb_route matches 0 run scoreboard players set @s lb_route 1
