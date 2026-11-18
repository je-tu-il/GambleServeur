scoreboard players add #current lb_mode 1
execute if score #current lb_mode matches 3.. run scoreboard players set #current lb_mode 0
execute if score #current lb_mode matches ..-1 run scoreboard players set #current lb_mode 0

execute if score #current lb_mode matches 0 run tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Mode : ","color":"white"},{"text":"SKYBLOCK LUCKY","color":"aqua","bold":true},{"text":" (Ile + Lucky Blocks)","color":"gray"}]
execute if score #current lb_mode matches 1 run tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Mode : ","color":"white"},{"text":"PILIERS","color":"red","bold":true},{"text":" (Combat sur colonnes sans arc)","color":"gray"}]
execute if score #current lb_mode matches 2 run tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Mode : ","color":"white"},{"text":"LUCKY BEDWARS","color":"green","bold":true},{"text":" (Lit en obsidienne + respawn)","color":"gray"}]
execute if score #current lb_mode matches 3 run tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Mode : ","color":"white"},{"text":"CASINO BLACKJACK","color":"yellow","bold":true},{"text":" (Table de jeu)","color":"gray"}]

execute if score #current lb_mode matches 0 run title @a actionbar {"text":"Mode: SKYBLOCK","color":"aqua","bold":true}
execute if score #current lb_mode matches 1 run title @a actionbar {"text":"Mode: PILIERS","color":"red","bold":true}
execute if score #current lb_mode matches 2 run title @a actionbar {"text":"Mode: BEDWARS","color":"green","bold":true}
execute if score #current lb_mode matches 3 run title @a actionbar {"text":"Mode: CASINO","color":"gold","bold":true}

execute in lucky_arena:salon run function lucky_arena:update_signs
