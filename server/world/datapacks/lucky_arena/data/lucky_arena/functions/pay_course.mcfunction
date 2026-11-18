execute if score @s lb_wins_course matches 1.. run scoreboard players add @s lb_reward 100
execute unless score @s lb_wins_course matches 1.. run scoreboard players add @s lb_reward 200
scoreboard players set @s lb_wins_course 1
