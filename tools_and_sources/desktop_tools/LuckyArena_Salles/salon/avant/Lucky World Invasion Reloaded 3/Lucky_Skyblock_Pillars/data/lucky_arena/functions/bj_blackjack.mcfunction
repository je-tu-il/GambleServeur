tellraw @s [{"text":"[Blackjack] ","color":"green","bold":true},{"text":"BLACKJACK 21 ! C'est une victoire parfaite !","color":"yellow","bold":true}]
playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 1 1.2
give @s lucky:lucky_block 3
tellraw @s [{"text":"Vous recevez 3 Lucky Blocks en récompense !","color":"gold"}]
tellraw @s [{"text":"[ REJOUER AU BLACKJACK ]","color":"gold","bold":true,"clickEvent":{"action":"run_command","value":"/function lucky_arena:bj_start"}}]
