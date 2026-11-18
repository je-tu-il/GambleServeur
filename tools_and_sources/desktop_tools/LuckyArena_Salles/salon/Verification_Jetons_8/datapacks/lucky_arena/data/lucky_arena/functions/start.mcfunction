execute if score #current lb_state matches 0 if entity @s[tag=!lb_course,tag=!lb_casino,tag=!in_game] run tag @s add lb_ready
execute if score #current lb_state matches 0 if entity @s[tag=lb_ready] in minecraft:overworld run function lucky_arena:start_game
