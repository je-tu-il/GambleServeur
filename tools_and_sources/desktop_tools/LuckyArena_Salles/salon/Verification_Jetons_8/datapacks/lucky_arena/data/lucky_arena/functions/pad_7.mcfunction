scoreboard players set @s lb_pad 7
scoreboard players set @s lb_cp 7
tag @s remove lb_parkour_done
title @s actionbar {"text": "Relais 7/7", "color": "gold"}
execute if score @s lb_route matches 6 run scoreboard players set @s lb_route 7
