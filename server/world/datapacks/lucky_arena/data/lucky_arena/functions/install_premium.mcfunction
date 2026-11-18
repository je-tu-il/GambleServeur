execute in lucky_arena:salon run function lucky_arena:build_lobby
scoreboard players set #premium lb_ui 7
execute if score #current lb_mode matches 2 if score #current lb_state matches 1..2 unless score #bed1 lb_ui matches 0..2 run function lucky_arena:beds_init
execute as @a[tag=!in_game,tag=!lb_watch] run function lucky_arena:join_lobby
function lucky_arena:retire_old_lobby
