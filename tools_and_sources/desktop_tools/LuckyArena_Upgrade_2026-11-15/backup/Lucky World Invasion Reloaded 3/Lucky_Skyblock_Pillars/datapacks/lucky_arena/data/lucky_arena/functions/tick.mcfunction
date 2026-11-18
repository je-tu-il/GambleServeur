# Anti-chute au lobby pour les personnes qui tombent dans le vide
execute as @a[y=135,dy=-200,gamemode=!spectator] if score #current lb_state matches 0 run tp @s 0 152 0
# Anti-chute parkour
execute as @a[x=9..65,y=135..150,gamemode=adventure] if score #current lb_state matches 0 run tp @s 12 153 0

# AU LOBBY (lb_state == 0) : Anti-PvP
execute if score #current lb_state matches 0 as @a run effect give @s minecraft:resistance 2 255 true
execute if score #current lb_state matches 0 as @a run effect give @s minecraft:weakness 2 255 true

# EN JEU (lb_state == 1) : Elimination si tombe dans le vide ou meurt (sauf Casino)
execute if score #current lb_state matches 1 unless score #current lb_mode matches 3 as @a[tag=in_game,y=25,dy=-100] run function lucky_arena:eliminate_one_player
execute if score #current lb_state matches 1 unless score #current lb_mode matches 3 as @a[tag=in_game,scores={lb_deaths=1..}] run function lucky_arena:eliminate_one_player

# Verifier victoire (sauf Casino)
execute if score #current lb_state matches 1 unless score #current lb_mode matches 3 run function lucky_arena:check_game_status

# Triggers des boutons
scoreboard players enable @a lb_trigger
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=1}] run function lucky_arena:btn_toggle_mode
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=2}] run function lucky_arena:reset
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=3}] run function lucky_arena:start
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=4}] run function lucky_arena:reset
execute as @a[scores={lb_trigger=5}] run function lucky_arena:tp_lobby
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=6}] run function lucky_arena:btn_toggle_players
execute as @a[scores={lb_trigger=1..}] run scoreboard players reset @s lb_trigger
