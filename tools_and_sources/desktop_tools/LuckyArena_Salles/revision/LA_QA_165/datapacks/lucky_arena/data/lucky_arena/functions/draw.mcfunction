schedule clear lucky_arena:countdown_2
schedule clear lucky_arena:countdown_1
schedule clear lucky_arena:countdown_go
scoreboard players set #current lb_state 0
title @a[tag=in_game] times 10 60 20
title @a[tag=in_game] title {"text":"EGALITE !","color":"red","bold":true}
title @a[tag=in_game] subtitle {"text":"Aucun survivant restant !","color":"gray"}
tellraw @a[tag=in_game] [{"text":"[Lucky Arena] ","color":"red","bold":true},{"text":"Tous les joueurs sont morts ! Egalite.","color":"gray"}]

execute as @a[tag=in_game] run function lucky_arena:join_lobby
function lucky_arena:clean_arena
