gamerule keepInventory true
execute as @a[tag=lb_match] run function lucky_arena:join_lobby
execute in minecraft:overworld run function lucky_arena:clean_arena
scoreboard players set #current lb_state 0
