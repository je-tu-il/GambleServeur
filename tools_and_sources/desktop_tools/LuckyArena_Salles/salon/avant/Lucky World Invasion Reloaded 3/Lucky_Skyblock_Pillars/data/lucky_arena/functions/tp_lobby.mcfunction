execute if entity @s[type=player] run function lucky_arena:join_lobby
execute unless entity @s[type=player] as @a run function lucky_arena:join_lobby
