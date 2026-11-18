execute if score #current lb_state matches 0 if entity @s[type=player,tag=!in_game,tag=!lb_watch] run function lucky_arena:register_player
execute if score #current lb_state matches 0 if entity @s[tag=lb_ready] store result score #ready lb_ui run execute if entity @a[tag=lb_ready]
execute if score #current lb_state matches 0 if entity @s[tag=lb_ready] run tellraw @s [{"text":"Inscrits : ","color":"gold"},{"score":{"name":"#ready","objective":"lb_ui"}},{"text":" / "},{"score":{"name":"#current","objective":"lb_players"}}]
