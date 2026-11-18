# Toggle joueurs (2, 3, 4, 5, 6)
scoreboard players add #current lb_players 1
execute if score #current lb_players matches 7.. run scoreboard players set #current lb_players 2
execute if score #current lb_players matches ..1 run scoreboard players set #current lb_players 2
execute if score #current lb_players matches 2 run tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Nombre d'îles configuré : ","color":"white"},{"text":"2 Joueurs","color":"yellow","bold":true}]
execute if score #current lb_players matches 3 run tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Nombre d'îles configuré : ","color":"white"},{"text":"3 Joueurs","color":"yellow","bold":true}]
execute if score #current lb_players matches 4 run tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Nombre d'îles configuré : ","color":"white"},{"text":"4 Joueurs","color":"yellow","bold":true}]
execute if score #current lb_players matches 5 run tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Nombre d'îles configuré : ","color":"white"},{"text":"5 Joueurs","color":"yellow","bold":true}]
execute if score #current lb_players matches 6 run tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Nombre d'îles configuré : ","color":"white"},{"text":"6 Joueurs","color":"yellow","bold":true}]

execute in lucky_arena:salon run function lucky_arena:update_signs
