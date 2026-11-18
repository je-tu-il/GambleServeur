execute if score #current lb_state matches 0 if entity @s[type=player,tag=!in_game,tag=!lb_watch] run function lucky_arena:register_player
execute if score #current lb_state matches 0 if entity @s[tag=lb_ready,tag=!in_game,tag=!lb_watch] in minecraft:overworld run function lucky_arena:start_game
