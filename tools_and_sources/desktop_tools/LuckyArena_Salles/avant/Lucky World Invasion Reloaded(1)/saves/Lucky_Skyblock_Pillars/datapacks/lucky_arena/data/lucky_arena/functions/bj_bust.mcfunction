tellraw @s [{"text":"[Blackjack] ","color":"red","bold":true},{"text":"BUST ! Votre score dépasse 21 (","color":"red"},{"score":{"name":"@s","objective":"bj_p_score"},"color":"yellow","bold":true},{"text":"). Le croupier gagne !","color":"red"}]
playsound minecraft:entity.villager.no master @s ~ ~ ~ 1 0.8
tellraw @s [{"text":"[ REJOUER AU BLACKJACK ]","color":"gold","bold":true,"clickEvent":{"action":"run_command","value":"/function lucky_arena:bj_start"}}]
