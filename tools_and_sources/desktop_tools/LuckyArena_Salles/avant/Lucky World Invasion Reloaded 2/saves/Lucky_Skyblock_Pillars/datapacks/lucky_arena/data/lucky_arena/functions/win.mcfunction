schedule clear lucky_arena:countdown_2
schedule clear lucky_arena:countdown_1
schedule clear lucky_arena:countdown_go
scoreboard players set #current lb_state 0

playsound minecraft:ui.toast.challenge_complete master @a 0 151 0 1 1
title @a times 10 80 20
title @a title {"text":"VICTOIRE !","color":"gold","bold":true}
title @a subtitle [{"selector":"@a[tag=in_game]","color":"yellow","bold":true},{"text":" EST LE DERNIER SURVIVANT !","color":"green"}]

tellraw @a [{"text":"================================================","color":"gold","bold":true}]
tellraw @a [{"text":"  [Lucky Arena] LE GAGNANT EST : ","color":"gold","bold":true},{"selector":"@a[tag=in_game]","color":"yellow","bold":true}]
tellraw @a [{"text":"================================================","color":"gold","bold":true}]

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
tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Arena reinitialisee pour la prochaine manche !","color":"aqua"}]

function lucky_arena:lobby_arrival
