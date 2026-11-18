scoreboard players add @s lb_earned 0
scoreboard players add @s lb_change 0
scoreboard players operation @s lb_change += @s lb_earned
scoreboard players operation @s lb_earned = @s lb_change
scoreboard players operation @s lb_earned /= #rate lb_ui
scoreboard players operation @s lb_change %= #rate lb_ui
scoreboard players add @s lb_reward 0
scoreboard players operation @s lb_reward += @s lb_earned
execute if score @s lb_reward matches 1.. run tag @s add lb_credit
scoreboard players reset @s lb_earned
