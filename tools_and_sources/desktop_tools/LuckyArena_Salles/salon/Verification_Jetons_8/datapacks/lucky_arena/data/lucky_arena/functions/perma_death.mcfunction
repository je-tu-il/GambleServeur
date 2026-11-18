tag @s remove in_game
tag @s add lb_watch
gamemode spectator @s
tp @s 0.5 94 0.5
title @s times 5 60 10
title @s title {"text": "DÉFAITE", "color": "red"}
title @s subtitle {"text": "Tu observes la fin de la manche.", "color": "gray"}
tellraw @a[tag=lb_match] [{"selector":"@s"},{"text":" a été éliminé.","color":"red"}]
