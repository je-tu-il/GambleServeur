execute if score #current lb_state matches 0 if score #current lb_mode matches 3 run function lucky_arena:start_casino
execute if score #current lb_state matches 0 unless score #current lb_mode matches 3 run function lucky_arena:start_game
