schedule clear lucky_arena:countdown_2
schedule clear lucky_arena:countdown_1
schedule clear lucky_arena:countdown_go
scoreboard players set #current lb_state 0
tag @a remove in_game
tag @a remove dead
tag @a remove p1
tag @a remove p2
tag @a remove p3
tag @a remove p4
tag @a remove p5
tag @a remove p6
scoreboard players reset @a lb_deaths

clear @a
effect clear @a
gamemode adventure @a
tp @a 0 152 0 0 0
spawnpoint @a 0 152 0

function lucky_arena:clean_arena
tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Retour au Lobby. Toute l'arene a ete nettoyee !","color":"yellow"}]
playsound minecraft:entity.player.levelup master @a 0 151 0 1 1

function lucky_arena:lobby_arrival

title @a clear
