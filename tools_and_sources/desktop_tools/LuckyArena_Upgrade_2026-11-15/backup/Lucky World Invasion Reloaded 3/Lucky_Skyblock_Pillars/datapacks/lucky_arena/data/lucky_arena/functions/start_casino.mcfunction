# Mode Casino : teleporter autour de la table
scoreboard players set #current lb_state 1

tag @a remove in_game
tag @a remove dead
tag @a remove p1
tag @a remove p2
tag @a remove p3
tag @a remove p4
tag @a remove p5
tag @a remove p6

tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p1
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p2
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p3
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p4
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p5
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p6
tag @a[tag=p1] add in_game
tag @a[tag=p2] add in_game
tag @a[tag=p3] add in_game
tag @a[tag=p4] add in_game
tag @a[tag=p5] add in_game
tag @a[tag=p6] add in_game

# Placer autour de la table casino (-5 à -6, 152, -3 à 3)
tp @a[tag=p1] -5 152 -3 90 0
tp @a[tag=p2] -5 152 0 90 0
tp @a[tag=p3] -5 152 3 90 0
tp @a[tag=p4] -3 152 -3 -90 0
tp @a[tag=p5] -3 152 0 -90 0
tp @a[tag=p6] -3 152 3 -90 0

gamemode adventure @a[tag=in_game]

tellraw @a [{"text":"[CASINO] ","color":"gold","bold":true},{"text":"Bienvenue au Blackjack !","color":"yellow"}]
tellraw @a [{"text":"[CASINO] ","color":"gold","bold":true},{"text":"Jetez (Q) vos lingots d'or sur la table pour miser !","color":"aqua"}]
tellraw @a [{"text":"[CASINO] ","color":"gold","bold":true},{"text":"1 lingot = 1 point. L'interface s'ouvrira automatiquement.","color":"gray"}]

title @a times 10 50 10
title @a title {"text":"CASINO BLACKJACK","color":"gold","bold":true}
title @a subtitle {"text":"Jetez vos lingots pour miser !","color":"yellow"}
