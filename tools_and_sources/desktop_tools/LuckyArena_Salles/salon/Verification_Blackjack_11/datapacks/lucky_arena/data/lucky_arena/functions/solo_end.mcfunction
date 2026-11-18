schedule clear lucky_arena:countdown_1
schedule clear lucky_arena:countdown_2
schedule clear lucky_arena:countdown_go
scoreboard players set #current lb_state 3
scoreboard players set #result lb_ui 0
execute as @a[tag=lb_match] run function lucky_arena:cashout
tellraw @a[tag=lb_match] {"text": "Défaite en solo • aucun survivant.", "color": "yellow"}
