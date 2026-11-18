scoreboard players set @s lb_pad 5
scoreboard players set @s lb_cp 5
tag @s remove lb_parkour_done
title @s actionbar {"text": "Relais 5/7", "color": "gold"}
execute if score @s lb_route matches 4 run scoreboard players set @s lb_route 5
