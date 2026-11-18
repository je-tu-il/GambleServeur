function lucky_arena:join_lobby
tag @s add lb_course
scoreboard players set @s lb_cp 0
scoreboard players set @s lb_pad -1
execute in lucky_arena:salon run tp @s 27.5 154 0.5 -90 0
tellraw @s {"text": "165 sauts • 7 relais • Repasse sur une balise pour la réactiver.", "color": "gold"}
scoreboard players set @s lb_route 0
