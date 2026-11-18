# Aiguillage selon le mode
execute if score #current lb_mode matches 3 run function lucky_arena:start_casino
execute unless score #current lb_mode matches 3 run function lucky_arena:start_game
