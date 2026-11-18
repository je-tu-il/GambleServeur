tellraw @s [{"text":"[Blackjack] ","color":"gold"},{"text":"Vous restez à ","color":"white"},{"score":{"name":"@s","objective":"bj_p_score"},"color":"yellow","bold":true},{"text":". Le croupier joue son tour...","color":"white"}]

# Le croupier tire jusqu'à avoir au moins 17
execute if score #dealer bj_d_score matches ..16 run function lucky_arena:bj_dealer_hit
execute if score #dealer bj_d_score matches ..16 run function lucky_arena:bj_dealer_hit
execute if score #dealer bj_d_score matches ..16 run function lucky_arena:bj_dealer_hit

# Résolution
execute if score #dealer bj_d_score matches 22.. run function lucky_arena:bj_win_dealer_bust
execute if score #dealer bj_d_score matches ..21 run function lucky_arena:bj_compare
