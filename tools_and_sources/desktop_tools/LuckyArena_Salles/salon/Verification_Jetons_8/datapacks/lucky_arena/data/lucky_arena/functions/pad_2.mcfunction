scoreboard players set @s lb_pad 2
scoreboard players set @s lb_cp 2
tag @s remove lb_parkour_done
title @s actionbar {"text": "Relais 2/7", "color": "gold"}
execute if score @s lb_route matches 1 run scoreboard players set @s lb_route 2
