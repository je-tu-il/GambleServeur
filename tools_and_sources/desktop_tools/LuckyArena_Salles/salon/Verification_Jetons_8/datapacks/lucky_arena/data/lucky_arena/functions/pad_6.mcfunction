scoreboard players set @s lb_pad 6
scoreboard players set @s lb_cp 6
tag @s remove lb_parkour_done
title @s actionbar {"text": "Relais 6/7", "color": "gold"}
execute if score @s lb_route matches 5 run scoreboard players set @s lb_route 6
