scoreboard players set #alive_count lb_alive 0
execute as @a[tag=in_game] run scoreboard players add #alive_count lb_alive 1

# MULTIJOUEUR (2+ joueurs au depart) :
# 1 seul survivant -> VICTOIRE
execute if score #total_players lb_alive matches 2.. if score #alive_count lb_alive matches 1 run function lucky_arena:win
# 0 survivant -> EGALITE
execute if score #total_players lb_alive matches 2.. if score #alive_count lb_alive matches 0 run function lucky_arena:draw

# SOLO (1 joueur) :
execute if score #total_players lb_alive matches 1 if score #alive_count lb_alive matches 0 run function lucky_arena:solo_end
