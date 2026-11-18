# 1. État de la partie actif
scoreboard players set #current lb_state 1

# 2. Nettoyage complet automatique
function lucky_arena:clean_arena
function lucky_arena:build_current_islands

# 3. Reset inventaires et effets
clear @a
effect clear @a
scoreboard players reset @a lb_deaths

# 4. Équipement selon le mode de jeu
# - Mode Skyblock (0) ou Bedwars (2) : 1 arc + 3 flèches
execute if score #current lb_mode matches 0 run give @a minecraft:bow 1
execute if score #current lb_mode matches 0 run give @a minecraft:arrow 3
execute if score #current lb_mode matches 2 run give @a minecraft:bow 1
execute if score #current lb_mode matches 2 run give @a minecraft:arrow 3
# - Mode Piliers (1) : AUCUN arc, AUCUNE flèche !

# 5. Tags joueurs
tag @a remove in_game
tag @a remove dead
tag @a remove p1
tag @a remove p2
tag @a remove p3
tag @a remove p4
tag @a remove p5
tag @a remove p6

# Assigner les joueurs présents aux slots disponibles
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

# Compter le total réel de joueurs qui jouent
scoreboard players set #total_players lb_alive 0
execute as @a[tag=in_game] run scoreboard players add #total_players lb_alive 1

# 6. Téléportation Skyblock / Bedwars (Y=71)
execute unless score #current lb_mode matches 1 run tp @a[tag=p1] 30 71 0 -90 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p4] -30 71 0 90 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p2] 15 71 26 -150 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p5] -15 71 -26 30 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p3] -15 71 26 150 0
execute unless score #current lb_mode matches 1 run tp @a[tag=p6] 15 71 -26 -30 0

# 7. Téléportation Piliers (Y=86)
execute if score #current lb_mode matches 1 run tp @a[tag=p1] 30 86 0 -90 0
execute if score #current lb_mode matches 1 run tp @a[tag=p4] -30 86 0 90 0
execute if score #current lb_mode matches 1 run tp @a[tag=p2] 15 86 26 -150 0
execute if score #current lb_mode matches 1 run tp @a[tag=p5] -15 86 -26 30 0
execute if score #current lb_mode matches 1 run tp @a[tag=p3] -15 86 26 150 0
execute if score #current lb_mode matches 1 run tp @a[tag=p6] 15 86 -26 -30 0

# 8. Mettre les joueurs en survie
gamemode survival @a[tag=in_game]
gamemode spectator @a[tag=!in_game]

# 9. Effets début
effect give @a[tag=in_game] minecraft:resistance 5 255 true
effect give @a[tag=in_game] minecraft:regeneration 5 255 true
effect give @a[tag=in_game] minecraft:saturation 5 255 true

title @a times 10 40 10
title @a title {"text":"QUE LE MEILLEUR GAGNE !","color":"gold","bold":true}
title @a subtitle {"text":"Bonne chance !","color":"yellow"}
