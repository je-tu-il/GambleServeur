tag @s add lb_parkour_done
title @s title {"text": "Parcours terminé !", "color": "gold"}
tellraw @s {"text": "[ Revenir au lobby ]", "color": "aqua", "clickEvent": {"action": "run_command", "value": "/trigger lb_trigger set 5"}}
execute if score @s lb_route matches 7 run scoreboard players add @s lb_reward 2
execute if score @s lb_route matches 7 run tag @s add lb_credit
scoreboard players reset @s lb_route
