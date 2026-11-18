schedule clear lucky_arena:countdown_2
schedule clear lucky_arena:countdown_1
schedule clear lucky_arena:countdown_go
scoreboard players set #current lb_state 0
title @a[tag=in_game] times 10 40 10
title @a[tag=in_game] title {"text":"PARTIE TERMINEE","color":"red","bold":true}
tellraw @a[tag=in_game] [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Test solo termine. Retour au lobby.","color":"yellow"}]

execute as @a[tag=in_game] run function lucky_arena:join_lobby
function lucky_arena:clean_arena
