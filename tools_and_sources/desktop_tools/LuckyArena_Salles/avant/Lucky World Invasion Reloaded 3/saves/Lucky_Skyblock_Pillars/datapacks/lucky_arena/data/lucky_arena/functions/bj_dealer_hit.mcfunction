execute store result score #temp bj_rand run time query gametime
scoreboard players set #c13 bj_rand 10
scoreboard players operation #temp bj_rand %= #c13 bj_rand
scoreboard players add #temp bj_rand 2
scoreboard players operation #dealer bj_d_score += #temp bj_rand
tellraw @s [{"text":"[Blackjack] ","color":"gold"},{"text":"Le croupier tire une carte d'une valeur de ","color":"white"},{"score":{"name":"#temp","objective":"bj_rand"},"color":"light_purple","bold":true},{"text":" (Total croupier: ","color":"white"},{"score":{"name":"#dealer","objective":"bj_d_score"},"color":"light_purple","bold":true},{"text":")","color":"white"}]
