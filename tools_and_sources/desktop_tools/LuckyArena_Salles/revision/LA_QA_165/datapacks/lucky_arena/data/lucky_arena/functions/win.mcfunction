schedule clear lucky_arena:countdown_2
schedule clear lucky_arena:countdown_1
schedule clear lucky_arena:countdown_go
scoreboard players set #current lb_state 0

playsound minecraft:ui.toast.challenge_complete master @a[tag=in_game] 0 151 0 1 1
title @a[tag=in_game] times 10 80 20
title @a[tag=in_game] title {"text":"VICTOIRE !","color":"gold","bold":true}
title @a[tag=in_game] subtitle [{"selector":"@a[tag=in_game]","color":"yellow","bold":true},{"text":" EST LE DERNIER SURVIVANT !","color":"green"}]

tellraw @a[tag=in_game] [{"text":"================================================","color":"gold","bold":true}]
tellraw @a[tag=in_game] [{"text":"  [Lucky Arena] LE GAGNANT EST : ","color":"gold","bold":true},{"selector":"@a[tag=in_game]","color":"yellow","bold":true}]
tellraw @a[tag=in_game] [{"text":"================================================","color":"gold","bold":true}]

execute as @a[tag=in_game] run function lucky_arena:join_lobby
function lucky_arena:clean_arena
