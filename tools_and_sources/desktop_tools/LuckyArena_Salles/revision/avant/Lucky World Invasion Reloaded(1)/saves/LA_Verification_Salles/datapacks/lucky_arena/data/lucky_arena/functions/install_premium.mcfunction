function lucky_arena:build_lobby
scoreboard players set #premium lb_ui 4
execute as @a[tag=!in_game] run function lucky_arena:join_lobby
