tellraw @s [{"text":"[Blackjack] ","color":"green","bold":true},{"text":"Le croupier dépasse 21 ! Vous gagnez la partie !","color":"yellow","bold":true}]
playsound minecraft:entity.player.levelup master @s ~ ~ ~ 1 1
give @s lucky:lucky_block 1
tellraw @s [{"text":"[ REJOUER AU BLACKJACK ]","color":"gold","bold":true,"clickEvent":{"action":"run_command","value":"/function lucky_arena:bj_start"}}]
