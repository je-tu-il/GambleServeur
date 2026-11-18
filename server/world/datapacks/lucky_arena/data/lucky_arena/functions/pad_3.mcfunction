scoreboard players set @s lb_pad 3
scoreboard players set @s lb_cp 3
tag @s remove lb_parkour_done
title @s actionbar {"text": "Relais 3/7", "color": "gold"}
execute if score @s lb_route matches 2 run scoreboard players set @s lb_route 3
