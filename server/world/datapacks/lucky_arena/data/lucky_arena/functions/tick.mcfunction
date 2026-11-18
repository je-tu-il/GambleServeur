execute if score #current lb_mode matches 2 if score #current lb_state matches 1..2 run function lucky_arena:beds_check
execute unless score #premium lb_ui matches 7 in lucky_arena:salon if loaded -96 192 -31 if loaded 85 152 69 in minecraft:overworld run function lucky_arena:install_premium
execute if score #current lb_state matches 2 unless entity @a[tag=in_game] run function lucky_arena:solo_end
execute if score #current lb_state matches 3 run scoreboard players add #result lb_ui 1
execute if score #current lb_state matches 3 if score #result lb_ui matches 80.. run function lucky_arena:end_result
execute if score #current lb_state matches 3 unless entity @a[tag=lb_match] run function lucky_arena:end_result
execute as @a[tag=lb_arrived,tag=!in_game,tag=!lb_watch] at @s unless dimension lucky_arena:salon run function lucky_arena:join_lobby
execute as @a[tag=in_game] at @s unless dimension minecraft:overworld in minecraft:overworld run function lucky_arena:eliminate_one_player
execute if score #current lb_state matches 2 run scoreboard players add #countdown lb_ui 1
execute if score #current lb_state matches 2 if score #countdown lb_ui matches 82.. run function lucky_arena:countdown_go
execute if score #current lb_state matches 1 as @a[tag=in_game,gamemode=spectator] at @s run function lucky_arena:eliminate_one_player
execute as @a[tag=!lb_arrived,tag=!in_game] run function lucky_arena:join_lobby
execute as @a[tag=lb_course] at @s unless entity @s[y=151,dy=170] run function lucky_arena:rescue
execute as @a[tag=!lb_course,tag=!lb_casino,tag=!in_game,tag=!lb_watch,tag=!lb_gui] at @s unless entity @s[y=148,dy=172] run function lucky_arena:join_lobby
execute as @a[tag=lb_casino] at @s unless entity @s[x=-96,y=191,z=-31,dx=36,dy=16,dz=48] run tp @s -77.5 193 -14.5 0 0
execute if score #current lb_state matches 1 as @a[tag=in_game] at @s unless entity @s[y=26,dy=294] run function lucky_arena:eliminate_one_player
execute if score #current lb_state matches 1 as @a[tag=in_game,scores={lb_deaths=1..}] at @s run function lucky_arena:eliminate_one_player
execute if score #current lb_state matches 1 run function lucky_arena:check_game_status
execute unless score #current lb_state matches 0 as @a[scores={lb_trigger=3}] run tellraw @s {"text": "Une manche est déjà en cours. Le départ sera disponible à sa fin.", "color": "gold"}
execute as @a[scores={lb_trigger=1}] if score #current lb_state matches 0 run function lucky_arena:btn_toggle_mode
execute as @a[scores={lb_trigger=3}] if score #current lb_state matches 0 run function lucky_arena:start
execute as @a[scores={lb_trigger=5}] run function lucky_arena:join_lobby
execute as @a[scores={lb_trigger=6}] if score #current lb_state matches 0 run function lucky_arena:btn_toggle_players
execute as @a[scores={lb_trigger=7}] run function lucky_arena:menu
execute as @a[scores={lb_trigger=8}] run function lucky_arena:start_casino
execute as @a[scores={lb_trigger=9}] run function lucky_arena:parkour_start
execute as @a[scores={lb_trigger=10}] if score #current lb_state matches 0 run function lucky_arena:ready
scoreboard players set @a[scores={lb_trigger=1..}] lb_trigger 0
scoreboard players enable @a lb_trigger
execute as @a[tag=!lb_casino,tag=!in_game,tag=!lb_watch,tag=!lb_gui] store result score @s lb_items run data get entity @s Inventory
execute as @a[tag=!lb_casino,tag=!in_game,tag=!lb_watch,tag=!lb_gui] unless score @s lb_items matches 1 run function lucky_arena:kit_lobby
execute as @a[tag=!lb_casino,tag=!in_game,tag=!lb_watch,tag=!lb_gui] unless data entity @s Inventory[{Slot:0b,id:"minecraft:compass",Count:1b,tag:{lb_menu:1b}}] run function lucky_arena:kit_lobby
clear @a[tag=in_game] minecraft:compass{lb_menu:1b}
scoreboard players add #clock lb_ui 1
execute if score #clock lb_ui matches 20.. run function lucky_arena:lobby_hud
execute in lucky_arena:salon run execute as @a[tag=lb_course,x=26,y=154,z=-1,dx=2,dy=1,dz=2] unless score @s lb_pad matches 0 run function lucky_arena:pad_0
execute in lucky_arena:salon run tag @a[tag=lb_course,x=26,y=154,z=-1,dx=2,dy=1,dz=2] add lb_onpad
execute in lucky_arena:salon run execute as @a[tag=lb_course,x=80,y=154,z=8,dx=2,dy=1,dz=2] unless score @s lb_pad matches 1 run function lucky_arena:pad_1
execute in lucky_arena:salon run tag @a[tag=lb_course,x=80,y=154,z=8,dx=2,dy=1,dz=2] add lb_onpad
execute in lucky_arena:salon run execute as @a[tag=lb_course,x=26,y=154,z=17,dx=2,dy=1,dz=2] unless score @s lb_pad matches 2 run function lucky_arena:pad_2
execute in lucky_arena:salon run tag @a[tag=lb_course,x=26,y=154,z=17,dx=2,dy=1,dz=2] add lb_onpad
execute in lucky_arena:salon run execute as @a[tag=lb_course,x=80,y=154,z=26,dx=2,dy=1,dz=2] unless score @s lb_pad matches 3 run function lucky_arena:pad_3
execute in lucky_arena:salon run tag @a[tag=lb_course,x=80,y=154,z=26,dx=2,dy=1,dz=2] add lb_onpad
execute in lucky_arena:salon run execute as @a[tag=lb_course,x=26,y=154,z=35,dx=2,dy=1,dz=2] unless score @s lb_pad matches 4 run function lucky_arena:pad_4
execute in lucky_arena:salon run tag @a[tag=lb_course,x=26,y=154,z=35,dx=2,dy=1,dz=2] add lb_onpad
execute in lucky_arena:salon run execute as @a[tag=lb_course,x=80,y=154,z=44,dx=2,dy=1,dz=2] unless score @s lb_pad matches 5 run function lucky_arena:pad_5
execute in lucky_arena:salon run tag @a[tag=lb_course,x=80,y=154,z=44,dx=2,dy=1,dz=2] add lb_onpad
execute in lucky_arena:salon run execute as @a[tag=lb_course,x=26,y=154,z=53,dx=2,dy=1,dz=2] unless score @s lb_pad matches 6 run function lucky_arena:pad_6
execute in lucky_arena:salon run tag @a[tag=lb_course,x=26,y=154,z=53,dx=2,dy=1,dz=2] add lb_onpad
execute in lucky_arena:salon run execute as @a[tag=lb_course,x=80,y=154,z=62,dx=2,dy=1,dz=2] unless score @s lb_pad matches 7 run function lucky_arena:pad_7
execute in lucky_arena:salon run tag @a[tag=lb_course,x=80,y=154,z=62,dx=2,dy=1,dz=2] add lb_onpad
execute in lucky_arena:salon run execute as @a[tag=lb_course,x=26,y=154,z=62,dx=2,dy=1,dz=2] unless score @s lb_pad matches 8 run function lucky_arena:pad_8
execute in lucky_arena:salon run tag @a[tag=lb_course,x=26,y=154,z=62,dx=2,dy=1,dz=2] add lb_onpad
scoreboard players set @a[tag=lb_course,tag=!lb_onpad] lb_pad -1
tag @a[tag=lb_onpad] remove lb_onpad
execute as @a[tag=lb_casino,tag=!lb_gui] store result score @s lb_items run clear @s minecraft:compass{lb_menu:1b} 0
execute as @a[tag=lb_casino,tag=!lb_gui] unless score @s lb_items matches 1 run function lucky_arena:casino_compass
execute as @a[tag=lb_casino,tag=!lb_gui] unless data entity @s Inventory[{Slot:8b,Count:1b,id:"minecraft:compass",tag:{lb_menu:1b}}] run function lucky_arena:casino_compass

scoreboard players enable @a[tag=lb_casino] lb_machine
tag @a[tag=lb_casino,scores={lb_machine=1}] add lb_machine1
tag @a[tag=lb_casino,scores={lb_machine=2}] add lb_machine2
scoreboard players set @a[scores={lb_machine=1..}] lb_machine 0
execute in lucky_arena:salon run execute if loaded 25 152 0 unless block 25 152 0 prismarine_bricks run function lucky_arena:parkour_access
execute in lucky_arena:salon as @a[tag=!lb_course,tag=!lb_casino,tag=!in_game,tag=!lb_watch,x=26,y=154,z=-1,dx=2,dy=1,dz=2] at @s run function lucky_arena:walk_parkour
execute as @a[tag=lb_course] at @s if block ~ ~-1 ~ light_blue_stained_glass run function lucky_arena:rescue
execute in lucky_arena:salon run execute as @a[tag=!lb_course,tag=!in_game,tag=!lb_watch,tag=!lb_casino,x=23,y=149,z=-5,dx=62,dy=2,dz=74] at @s if block ~ ~-1 ~ light_blue_stained_glass run function lucky_arena:parkour_net
execute in lucky_arena:salon run execute if block -78 194 0 green_concrete run function lucky_arena:lower_blackjack
