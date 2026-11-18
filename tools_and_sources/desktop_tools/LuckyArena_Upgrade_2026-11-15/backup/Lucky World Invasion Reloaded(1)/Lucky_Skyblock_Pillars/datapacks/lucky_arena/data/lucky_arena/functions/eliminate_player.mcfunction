tag @s remove alive
tag @s add eliminated
scoreboard players reset @s lb_deaths
clear @s
effect clear @s
gamemode adventure @s
tp @s 0 151 0

tellraw @a [{"text":"[Lucky Arena] ","color":"red","bold":true},{"selector":"@s","color":"yellow","bold":true},{"text":" a été éliminé et renvoyé au Lobby !","color":"gray"}]
playsound minecraft:entity.lightning_bolt.thunder master @a 0 151 0 0.5 1
playsound minecraft:block.bell.use master @s 0 151 0 1 0.8
