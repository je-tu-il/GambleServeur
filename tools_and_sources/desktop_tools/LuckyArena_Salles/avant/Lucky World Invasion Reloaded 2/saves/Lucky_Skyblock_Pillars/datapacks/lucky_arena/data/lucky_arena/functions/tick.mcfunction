# State 0 lobby, 1 combat, 2 protected countdown.
execute if score #current lb_state matches 0 as @a[tag=!lb_arrived] run function lucky_arena:join_lobby
execute if score #current lb_state matches 0 as @a[x=24,y=-64,z=-6,dx=54,dy=213,dz=12,gamemode=!spectator] run tp @s 27.5 153 0.5 -90 0
execute if score #current lb_state matches 0 as @a[y=-64,dy=212,gamemode=!spectator] run tp @s 0.5 152 -7.5 0 0
execute if score #current lb_state matches 0 run effect give @a minecraft:resistance 2 255 true
execute if score #current lb_state matches 0 run effect give @a minecraft:weakness 2 255 true
execute if score #current lb_state matches 0 as @a[x=68,y=151,z=-2,dx=5,dy=5,dz=4,tag=!lb_parkour_done] run function lucky_arena:parkour_finish
execute if score #current lb_state matches 1 as @a[tag=in_game,y=-64,dy=89] at @s run function lucky_arena:eliminate_one_player
execute if score #current lb_state matches 1 as @a[tag=in_game,scores={lb_deaths=1..}] at @s run function lucky_arena:eliminate_one_player
execute if score #current lb_state matches 1 run function lucky_arena:check_game_status

# Physical buttons are handled here: no command blocks or OP rights needed.
execute if block -6 153 9 minecraft:stone_button[powered=false] if block -2 153 9 minecraft:stone_button[powered=false] if block 2 153 9 minecraft:stone_button[powered=false] if block 6 153 9 minecraft:stone_button[powered=false] run scoreboard players set #button lb_ui 0
execute if score #current lb_state matches 0 if score #button lb_ui matches 0 if block -6 153 9 minecraft:stone_button[powered=true] run function lucky_arena:physical_mode
execute if score #current lb_state matches 0 if score #button lb_ui matches 0 if block -2 153 9 minecraft:stone_button[powered=true] run function lucky_arena:physical_players
execute if score #current lb_state matches 0 if score #button lb_ui matches 0 if block 2 153 9 minecraft:stone_button[powered=true] run function lucky_arena:physical_start
execute if score #button lb_ui matches 0 if block 6 153 9 minecraft:stone_button[powered=true] run function lucky_arena:physical_lobby

execute if score #current lb_state matches 0 as @a[scores={lb_trigger=1}] run function lucky_arena:btn_toggle_mode
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=2}] run function lucky_arena:reset
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=3}] run function lucky_arena:start
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=4}] run function lucky_arena:reset
execute as @a[scores={lb_trigger=5}] run function lucky_arena:tp_lobby
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=6}] run function lucky_arena:btn_toggle_players
execute as @a[scores={lb_trigger=7}] run tag @s add lb_open_menu
execute as @a[scores={lb_trigger=8}] run tag @s add lb_open_casino
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=9}] run function lucky_arena:parkour_start
scoreboard players set @a lb_trigger 0
scoreboard players enable @a lb_trigger
scoreboard players add #clock lb_ui 1
execute if score #clock lb_ui matches 20.. run function lucky_arena:lobby_hud
