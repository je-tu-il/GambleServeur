tag @s add lb_arrived
gamemode adventure @s
tp @s 0.5 152 -7.5 0 0
spawnpoint @s 0 152 -8
item replace entity @s hotbar.0 with minecraft:compass{lb_menu:1b,display:{Name:'{"text":"Lucky Arena • Menu","color":"gold","italic":false}'}} 1
tellraw @s {"text":"✦ LUCKY ARENA  •  Clic droit sur la boussole ou /arena","color":"gold"}
