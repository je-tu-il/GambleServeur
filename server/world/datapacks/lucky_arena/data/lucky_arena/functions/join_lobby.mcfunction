function lucky_arena:cashout
tag @s remove lb_arcade
tag @s remove lb_match
tag @s remove lb_watch
tag @s remove in_game
tag @s remove dead
tag @s remove lb_casino
tag @s remove lb_course
tag @s remove lb_ready
tag @s remove lb_parkour_done
tag @s remove lb_open_casino
tag @s remove p1
tag @s remove p2
tag @s remove p3
tag @s remove p4
tag @s remove p5
tag @s remove p6
tag @s add lb_arrived
scoreboard players reset @s lb_deaths
clear @s
effect clear @s
gamemode adventure @s
execute in lucky_arena:salon run spawnpoint @s 0 152 -8
execute in lucky_arena:salon run tp @s 0.5 152 -7.5 0 0
item replace entity @s hotbar.0 with minecraft:compass{lb_menu:1b,display:{Name:'{"text":"Lucky Arena • Menu","color":"gold","italic":false}'}} 1
function lucky_arena:clear_bleeding
tag @s remove lb_survivalrun
tag @s remove lb_blackjack
