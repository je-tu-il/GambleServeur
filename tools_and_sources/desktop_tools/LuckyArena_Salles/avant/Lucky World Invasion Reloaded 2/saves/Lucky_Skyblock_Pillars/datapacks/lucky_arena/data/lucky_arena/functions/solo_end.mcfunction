schedule clear lucky_arena:countdown_2
schedule clear lucky_arena:countdown_1
schedule clear lucky_arena:countdown_go
scoreboard players set #current lb_state 0
title @a times 10 40 10
title @a title {"text":"PARTIE TERMINEE","color":"red","bold":true}
tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Test solo termine. Retour au lobby.","color":"yellow"}]

tag @a remove in_game
tag @a remove dead
tag @a remove p1
tag @a remove p2
tag @a remove p3
tag @a remove p4
tag @a remove p5
tag @a remove p6

clear @a
effect clear @a
gamemode adventure @a
tp @a 0 152 0 0 0
spawnpoint @a 0 152 0

function lucky_arena:clean_arena

function lucky_arena:lobby_arrival
