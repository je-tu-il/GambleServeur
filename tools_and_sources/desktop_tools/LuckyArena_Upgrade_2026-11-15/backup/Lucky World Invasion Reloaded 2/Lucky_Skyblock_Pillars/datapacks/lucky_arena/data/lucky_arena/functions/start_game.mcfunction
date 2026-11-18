# 1. Etat de la partie actif
scoreboard players set #current lb_state 1

# 2. Nettoyage complet automatique
function lucky_arena:clean_arena
function lucky_arena:build_current_islands

# 3. Reset inventaires et effets
clear @a
effect clear @a
scoreboard players reset @a lb_deaths

# 4. Equipement selon le mode de jeu
# - Mode Skyblock (0) ou Bedwars (2) : 1 arc + 3 fleches
execute if score #current lb_mode matches 0 run give @a minecraft:bow 1
execute if score #current lb_mode matches 0 run give @a minecraft:arrow 3
execute if score #current lb_mode matches 2 run give @a minecraft:bow 1
execute if score #current lb_mode matches 2 run give @a minecraft:arrow 3
# - Mode Piliers (1) : AUCUN arc, AUCUNE fleche !

# 5. Tags joueurs
tag @a remove in_game
tag @a remove dead
tag @a remove p1
tag @a remove p2
tag @a remove p3
tag @a remove p4
tag @a remove p5
tag @a remove p6

# Assigner les joueurs presents aux slots disponibles
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p1
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p4
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p2
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p5
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p3
tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add p6

tag @a[tag=p1] add in_game
tag @a[tag=p4] add in_game
tag @a[tag=p2] add in_game
tag @a[tag=p5] add in_game
tag @a[tag=p3] add in_game
tag @a[tag=p6] add in_game

# Compter le total reel de joueurs
scoreboard players set #total_players lb_alive 0
execute as @a[tag=in_game] run scoreboard players add #total_players lb_alive 1

# 6. Teleportation Skyblock / Bedwars (Y=72)
execute unless score #current lb_mode matches 1 run tp @a[tag=p1] 30 72 0 -90 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p4] -30 72 0 90 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p2] 15 72 26 -150 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p5] -15 72 -26 30 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p3] -15 72 26 150 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p6] 15 72 -26 -30 0

# 7. Teleportation Piliers (Y=87)
execute if score #current lb_mode matches 1 run tp @a[tag=p1] 30 87 0 -90 0
execute if score #current lb_mode matches 1 run tp @a[tag=p4] -30 87 0 90 0
execute if score #current lb_mode matches 1 run tp @a[tag=p2] 15 87 26 -150 0
execute if score #current lb_mode matches 1 run tp @a[tag=p5] -15 87 -26 30 0
execute if score #current lb_mode matches 1 run tp @a[tag=p3] -15 87 26 150 0
execute if score #current lb_mode matches 1 run tp @a[tag=p6] 15 87 -26 -30 0

# 8. Mode aventure + barriers invisibles pendant le countdown
gamemode adventure @a[tag=in_game]
gamemode spectator @a[tag=!in_game]

# Cage de barriers autour de chaque joueur (countdown)
execute unless score #current lb_mode matches 1 run fill 28 70 -2 32 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -32 70 -2 -28 74 2 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 70 24 17 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 70 -28 -13 74 -24 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill -17 70 24 -13 74 28 minecraft:barrier replace minecraft:air
execute unless score #current lb_mode matches 1 run fill 13 70 -28 17 74 -24 minecraft:barrier replace minecraft:air

execute if score #current lb_mode matches 1 run fill 28 84 -2 32 90 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -32 84 -2 -28 90 2 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 84 24 17 90 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 84 -28 -13 90 -24 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill -17 84 24 -13 90 28 minecraft:barrier replace minecraft:air
execute if score #current lb_mode matches 1 run fill 13 84 -28 17 90 -24 minecraft:barrier replace minecraft:air

# 9. Countdown 3... 2... 1... GO!
title @a[tag=in_game] times 2 16 2
title @a[tag=in_game] title {"text":"3","color":"red","bold":true}

schedule function lucky_arena:countdown_2 1s replace
