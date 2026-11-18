schedule clear lucky_arena:countdown_2
schedule clear lucky_arena:countdown_1
schedule clear lucky_arena:countdown_go
scoreboard players set #current lb_state 0
title @a times 10 60 20
title @a title {"text":"EGALITE !","color":"red","bold":true}
title @a subtitle {"text":"Aucun survivant restant !","color":"gray"}
tellraw @a [{"text":"[Lucky Arena] ","color":"red","bold":true},{"text":"Tous les joueurs sont morts ! Egalite.","color":"gray"}]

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
