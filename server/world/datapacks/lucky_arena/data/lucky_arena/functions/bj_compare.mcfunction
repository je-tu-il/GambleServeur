execute if score @s bj_p_score > #dealer bj_d_score run tellraw @s [{"text":"[Blackjack] ","color":"green","bold":true},{"text":"VICTOIRE ! Votre score (","color":"green"},{"score":{"name":"@s","objective":"bj_p_score"},"color":"yellow"},{"text":") bat le croupier (","color":"green"},{"score":{"name":"#dealer","objective":"bj_d_score"},"color":"red"},{"text":") !","color":"green"}]
execute if score @s bj_p_score > #dealer bj_d_score run playsound minecraft:entity.player.levelup master @s ~ ~ ~ 1 1
execute if score @s bj_p_score > #dealer bj_d_score run give @s lucky:lucky_block 1

execute if score @s bj_p_score < #dealer bj_d_score run tellraw @s [{"text":"[Blackjack] ","color":"red","bold":true},{"text":"DÉFAITE ! Le croupier (","color":"red"},{"score":{"name":"#dealer","objective":"bj_d_score"},"color":"yellow"},{"text":") bat votre score (","color":"red"},{"score":{"name":"@s","objective":"bj_p_score"},"color":"gray"},{"text":") !","color":"red"}]
execute if score @s bj_p_score < #dealer bj_d_score run playsound minecraft:entity.villager.no master @s ~ ~ ~ 1 0.8

execute if score @s bj_p_score = #dealer bj_d_score run tellraw @s [{"text":"[Blackjack] ","color":"yellow","bold":true},{"text":"ÉGALITÉ ! Égalité des scores (","color":"white"},{"score":{"name":"@s","objective":"bj_p_score"},"color":"yellow"},{"text":") !","color":"white"}]

tellraw @s [{"text":"[ REJOUER AU BLACKJACK ]","color":"gold","bold":true,"clickEvent":{"action":"run_command","value":"/function lucky_arena:bj_start"}}]
