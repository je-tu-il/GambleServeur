tag @s remove in_game
tag @s add dead
scoreboard players reset @s lb_deaths

# Supprimer les cadavres du mod Corpse
kill @e[type=corpse:corpse,distance=..15]

clear @s
effect clear @s
# Mettre en spectateur pour regarder la fin
gamemode spectator @s

# TP vers le centre de l'arène pour observer
tp @s 0 100 0

tellraw @a [{"text":"[Lucky Arena] ","color":"red","bold":true},{"selector":"@s","color":"yellow","bold":true},{"text":" a ete elimine ! Il observe la fin en spectateur.","color":"gray"}]
playsound minecraft:entity.lightning_bolt.thunder master @a 0 70 0 0.5 1
playsound minecraft:block.bell.use master @s 0 70 0 1 0.8
