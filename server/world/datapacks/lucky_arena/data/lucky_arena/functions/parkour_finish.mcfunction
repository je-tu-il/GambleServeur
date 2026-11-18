tag @s add lb_parkour_done
title @s title {"text": "Parcours terminé !", "color": "gold"}
tellraw @s {"text": "[ Revenir au lobby ]", "color": "aqua", "clickEvent": {"action": "run_command", "value": "/trigger lb_trigger set 5"}}
execute if score @s lb_route matches 7 run function lucky_arena:pay_course
execute if score @s lb_route matches 7 run tag @s add lb_credit
scoreboard players set @s lb_route 0
scoreboard players set @s lb_cp 0
