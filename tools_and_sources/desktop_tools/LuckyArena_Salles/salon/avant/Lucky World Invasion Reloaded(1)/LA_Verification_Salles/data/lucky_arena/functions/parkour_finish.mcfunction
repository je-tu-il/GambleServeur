tag @s add lb_parkour_done
title @s title {"text": "Parcours terminé !", "color": "gold"}
tellraw @s {"text": "[ Revenir au lobby ]", "color": "aqua", "clickEvent": {"action": "run_command", "value": "/trigger lb_trigger set 5"}}
