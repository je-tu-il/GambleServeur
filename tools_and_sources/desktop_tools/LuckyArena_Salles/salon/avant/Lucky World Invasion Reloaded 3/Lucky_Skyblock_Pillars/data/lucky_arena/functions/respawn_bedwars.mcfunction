# Respawn sur l'ile si le lit est encore intact
execute if entity @s[tag=p1] run tp @s 30.5 71 -0.5 -90 0
execute if entity @s[tag=p4] run tp @s -29.5 71 -0.5 90 0
execute if entity @s[tag=p2] run tp @s 15.5 71 25.5 -150 0
execute if entity @s[tag=p5] run tp @s -14.5 71 -26.5 30 0
execute if entity @s[tag=p3] run tp @s -14.5 71 25.5 150 0
execute if entity @s[tag=p6] run tp @s 15.5 71 -26.5 -30 0

effect give @s minecraft:resistance 3 255 true
effect give @s minecraft:regeneration 3 255 true
scoreboard players reset @s lb_deaths

tellraw @a [{"text":"[Lucky Arena] ","color":"aqua","bold":true},{"selector":"@s","color":"yellow","bold":true},{"text":" est ressuscite (lit intact) !","color":"aqua"}]
gamemode survival @s
