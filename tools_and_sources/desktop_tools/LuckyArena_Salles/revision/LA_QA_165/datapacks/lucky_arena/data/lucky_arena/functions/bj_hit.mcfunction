# Tirer une carte (valeur de 2 à 11)
# On simule un tirage pseudo-aléatoire basé sur le temps
execute store result score #temp bj_rand run time query gametime
scoreboard players set #c13 bj_rand 10
scoreboard players operation #temp bj_rand %= #c13 bj_rand
# Valeur entre 2 et 11
scoreboard players add #temp bj_rand 2

# Ajouter au score du joueur
scoreboard players operation @s bj_p_score += #temp bj_rand

tellraw @s [{"text":"[Blackjack] ","color":"gold"},{"text":"Vous tirez une carte d'une valeur de ","color":"white"},{"score":{"name":"#temp","objective":"bj_rand"},"color":"yellow","bold":true},{"text":" ! (Total: ","color":"white"},{"score":{"name":"@s","objective":"bj_p_score"},"color":"aqua","bold":true},{"text":")","color":"white"}]

# Vérification du score
execute if score @s bj_p_score matches 22.. run function lucky_arena:bj_bust
execute if score @s bj_p_score matches 21 run function lucky_arena:bj_blackjack
execute if score @s bj_p_score matches ..20 run tellraw @s ["",{"text":"[ TIRER ] ","color":"green","bold":true,"clickEvent":{"action":"run_command","value":"/function lucky_arena:bj_hit"}},{"text":"[ RESTER ]","color":"red","bold":true,"clickEvent":{"action":"run_command","value":"/function lucky_arena:bj_stand"}}]
