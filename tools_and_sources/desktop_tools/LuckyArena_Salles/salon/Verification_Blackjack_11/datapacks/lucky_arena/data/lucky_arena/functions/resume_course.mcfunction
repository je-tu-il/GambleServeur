tag @s add lb_course
execute unless score @s lb_cp matches 0..7 run scoreboard players set @s lb_cp 0
execute unless score @s lb_route matches 0..7 run scoreboard players operation @s lb_route = @s lb_cp
scoreboard players operation @s lb_pad = @s lb_cp
