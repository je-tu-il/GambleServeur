function lucky_arena:join_lobby
tag @s add lb_course
scoreboard players set @s lb_cp 0
tp @s 27.5 152 0.5 -90 0
tellraw @s {"text": "Les arches turquoise et améthyste enregistrent ton passage. Le filet te ramène au dernier relais.", "color": "gold"}
