scoreboard players set @s lb_pad 4
scoreboard players set @s lb_cp 4
tag @s remove lb_parkour_done
title @s actionbar {"text": "Relais 4/7", "color": "gold"}
execute if score @s lb_route matches 3 run scoreboard players set @s lb_route 4
