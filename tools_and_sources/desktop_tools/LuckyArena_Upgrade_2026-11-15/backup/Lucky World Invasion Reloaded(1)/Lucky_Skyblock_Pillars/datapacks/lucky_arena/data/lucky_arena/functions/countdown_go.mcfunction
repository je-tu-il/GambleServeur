title @a[tag=in_game] times 5 30 10
title @a[tag=in_game] title {"text":"GO!","color":"green","bold":true}
title @a[tag=in_game] subtitle {"text":"Bonne chance !","color":"yellow"}

# Supprimer toutes les barriers des cages
execute unless score #current lb_mode matches 1 run fill 28 70 -2 32 74 2 minecraft:air replace minecraft:barrier
execute unless score #current lb_mode matches 1 run fill -32 70 -2 -28 74 2 minecraft:air replace minecraft:barrier
execute unless score #current lb_mode matches 1 run fill 13 70 24 17 74 28 minecraft:air replace minecraft:barrier
execute unless score #current lb_mode matches 1 run fill -17 70 -28 -13 74 -24 minecraft:air replace minecraft:barrier
execute unless score #current lb_mode matches 1 run fill -17 70 24 -13 74 28 minecraft:air replace minecraft:barrier
execute unless score #current lb_mode matches 1 run fill 13 70 -28 17 74 -24 minecraft:air replace minecraft:barrier

execute if score #current lb_mode matches 1 run fill 28 84 -2 32 90 2 minecraft:air replace minecraft:barrier
execute if score #current lb_mode matches 1 run fill -32 84 -2 -28 90 2 minecraft:air replace minecraft:barrier
execute if score #current lb_mode matches 1 run fill 13 84 24 17 90 28 minecraft:air replace minecraft:barrier
execute if score #current lb_mode matches 1 run fill -17 84 -28 -13 90 -24 minecraft:air replace minecraft:barrier
execute if score #current lb_mode matches 1 run fill -17 84 24 -13 90 28 minecraft:air replace minecraft:barrier
execute if score #current lb_mode matches 1 run fill 13 84 -28 17 90 -24 minecraft:air replace minecraft:barrier

# Passer en survie et donner les effets de debut
gamemode survival @a[tag=in_game]

# Effets debut (resistance 5s, regen 5s - PAS de saturation)
effect give @a[tag=in_game] minecraft:resistance 5 255 true
effect give @a[tag=in_game] minecraft:regeneration 5 255 true

playsound minecraft:entity.player.levelup master @a[tag=in_game] 0 70 0 1 1
