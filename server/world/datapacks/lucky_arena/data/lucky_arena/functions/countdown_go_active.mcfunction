title @a[tag=in_game] times 5 30 10
title @a[tag=in_game] title {"text":"GO!","color":"green","bold":true}
title @a[tag=in_game] subtitle {"text":"Bonne chance !","color":"yellow"}

# Remove cages
fill 28 71 -2 32 74 2 air replace minecraft:barrier
fill -32 71 -2 -28 74 2 air replace minecraft:barrier
fill 13 71 24 17 74 28 air replace minecraft:barrier
fill -17 71 -28 -13 74 -24 air replace minecraft:barrier
fill -17 71 24 -13 74 28 air replace minecraft:barrier
fill 13 71 -28 17 74 -24 air replace minecraft:barrier
fill 28 76 -2 32 79 2 air replace minecraft:barrier
fill -32 76 -2 -28 79 2 air replace minecraft:barrier
fill 13 76 24 17 79 28 air replace minecraft:barrier
fill -17 76 -28 -13 79 -24 air replace minecraft:barrier
fill -17 76 24 -13 79 28 air replace minecraft:barrier
fill 13 76 -28 17 79 -24 air replace minecraft:barrier
# Passer en survie et donner les effets de debut
gamemode survival @a[tag=in_game]

# Effets debut (resistance 5s, regen 5s - PAS de saturation)
effect give @a[tag=in_game] minecraft:resistance 5 255 true
effect give @a[tag=in_game] minecraft:regeneration 5 255 true

playsound minecraft:entity.player.levelup master @a[tag=in_game] 0 70 0 1 1

scoreboard players set #current lb_state 1
