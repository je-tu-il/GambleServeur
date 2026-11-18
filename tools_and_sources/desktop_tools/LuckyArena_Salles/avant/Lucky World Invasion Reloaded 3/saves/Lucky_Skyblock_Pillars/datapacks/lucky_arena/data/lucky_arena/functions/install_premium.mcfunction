function lucky_arena:build_lobby
scoreboard players set #premium lb_ui 3
execute if score #current lb_state matches 0 run function lucky_arena:lobby_arrival
