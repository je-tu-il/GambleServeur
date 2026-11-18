scoreboard players set #countdown lb_ui 0
# 1. Etat de la partie actif
scoreboard players set #current lb_state 2

# 2. Nettoyage complet automatique
function lucky_arena:clean_arena
function lucky_arena:build_current_islands

# Assigner les joueurs presents aux slots disponibles
tag @r[tag=lb_ready,tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p1
execute if score #current lb_players matches 2.. run tag @r[tag=lb_ready,tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p4
execute if score #current lb_players matches 3.. run tag @r[tag=lb_ready,tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p2
execute if score #current lb_players matches 4.. run tag @r[tag=lb_ready,tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p5
execute if score #current lb_players matches 5.. run tag @r[tag=lb_ready,tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p3
execute if score #current lb_players matches 6.. run tag @r[tag=lb_ready,tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p6

tag @a[tag=p1] add in_game
tag @a[tag=p4] add in_game
tag @a[tag=p2] add in_game
tag @a[tag=p5] add in_game
tag @a[tag=p3] add in_game
tag @a[tag=p6] add in_game

tag @a[tag=in_game] add lb_match
execute as @a[tag=in_game,tag=lb_gui] run arena_close_inventory
clear @a[tag=in_game]
effect clear @a[tag=in_game]
scoreboard players reset @a[tag=in_game] lb_deaths
tag @a[tag=in_game] remove lb_ready
execute unless score #current lb_mode matches 1 run give @a[tag=in_game] bow
execute unless score #current lb_mode matches 1 run give @a[tag=in_game] arrow 3
# Compter le total reel de joueurs
scoreboard players set #total_players lb_alive 0
execute as @a[tag=in_game] run scoreboard players add #total_players lb_alive 1

# 6. Teleportation Skyblock / Bedwars (Y=72)
execute unless score #current lb_mode matches 1 run tp @a[tag=p1] 30.5 71 -0.5 -90 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p4] -29.5 71 -0.5 90 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p2] 15.5 71 25.5 -150 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p5] -14.5 71 -26.5 30 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p3] -14.5 71 25.5 150 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p6] 15.5 71 -26.5 -30 0

# 7. Teleportation Piliers (Y=87)
execute if score #current lb_mode matches 1 run tp @a[tag=p1] 30.5 76 0.5 -90 0
execute if score #current lb_mode matches 1 run tp @a[tag=p4] -29.5 76 0.5 90 0
execute if score #current lb_mode matches 1 run tp @a[tag=p2] 15.5 76 26.5 -150 0
execute if score #current lb_mode matches 1 run tp @a[tag=p5] -14.5 76 -25.5 30 0
execute if score #current lb_mode matches 1 run tp @a[tag=p3] -14.5 76 26.5 150 0
execute if score #current lb_mode matches 1 run tp @a[tag=p6] 15.5 76 -25.5 -30 0

# 8. Mode aventure + barriers invisibles pendant le countdown
gamemode adventure @a[tag=in_game]


# Hollow cages preserve all Lucky Blocks and chests.
execute unless score #current lb_mode matches 1 run fill 28 71 -2 28 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 32 71 -2 32 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 28 71 -2 32 74 -2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 28 71 2 32 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 28 74 -2 32 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -32 71 -2 -32 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -28 71 -2 -28 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -32 71 -2 -28 74 -2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -32 71 2 -28 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -32 74 -2 -28 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 71 24 13 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 17 71 24 17 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 71 24 17 74 24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 71 28 17 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 74 24 17 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 71 -28 -17 74 -24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -13 71 -28 -13 74 -24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 71 -28 -13 74 -28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 71 -24 -13 74 -24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 74 -28 -13 74 -24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 71 24 -17 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -13 71 24 -13 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 71 24 -13 74 24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 71 28 -13 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 74 24 -13 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 71 -28 13 74 -24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 17 71 -28 17 74 -24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 71 -28 17 74 -28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 71 -24 17 74 -24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 74 -28 17 74 -24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 28 76 -2 28 79 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 32 76 -2 32 79 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 28 76 -2 32 79 -2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 28 76 2 32 79 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 28 79 -2 32 79 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -32 76 -2 -32 79 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -28 76 -2 -28 79 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -32 76 -2 -28 79 -2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -32 76 2 -28 79 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -32 79 -2 -28 79 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 76 24 13 79 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 17 76 24 17 79 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 76 24 17 79 24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 76 28 17 79 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 79 24 17 79 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 76 -28 -17 79 -24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -13 76 -28 -13 79 -24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 76 -28 -13 79 -28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 76 -24 -13 79 -24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 79 -28 -13 79 -24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 76 24 -17 79 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -13 76 24 -13 79 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 76 24 -13 79 24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 76 28 -13 79 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 79 24 -13 79 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 76 -28 13 79 -24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 17 76 -28 17 79 -24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 76 -28 17 79 -28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 76 -24 17 79 -24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 79 -28 17 79 -24 minecraft:barrier replace minecraft:air

# 9. Countdown 3... 2... 1... GO!
title @a[tag=in_game] times 2 16 2
title @a[tag=in_game] title {"text":"3","color":"red","bold":true}

schedule function lucky_arena:countdown_2 1s replace
execute unless score #current lb_mode matches 2 run spawnpoint @a[tag=in_game] 0 96 0
execute if score #current lb_mode matches 2 run function lucky_arena:beds_init
function lucky_arena:base_spawns
schedule function lucky_arena:island_lighting 2t replace
