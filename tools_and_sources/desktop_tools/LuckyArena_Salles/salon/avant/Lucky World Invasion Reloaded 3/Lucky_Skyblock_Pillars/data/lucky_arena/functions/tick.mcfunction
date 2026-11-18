execute if score #current lb_state matches 1.. unless entity @a[tag=in_game] run function lucky_arena:solo_end
execute if score #current lb_state matches 2 run scoreboard players add #countdown lb_ui 1
execute if score #current lb_state matches 2 if score #countdown lb_ui matches 82.. run function lucky_arena:countdown_go
execute if score #current lb_state matches 1 as @a[tag=in_game,gamemode=spectator] at @s run function lucky_arena:eliminate_one_player
execute if score #current lb_state matches 1 as @a[tag=in_game] at @s if entity @s[x=-18,y=150,z=-24,dx=37,dy=20,dz=40] run function lucky_arena:join_lobby
execute as @a[tag=!lb_arrived,tag=!in_game] run function lucky_arena:join_lobby
execute as @a[tag=lb_course] at @s unless entity @s[y=151,dy=170] run function lucky_arena:rescue
execute as @a[tag=!lb_course,tag=!lb_casino,tag=!in_game] at @s unless entity @s[y=148,dy=172] run function lucky_arena:join_lobby
execute as @a[tag=lb_casino] at @s unless entity @s[x=-95,y=191,z=-17,dx=34,dy=16,dz=34] run tp @s -77.5 193 -14.5 0 0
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
execute as @a[tag=!lb_casino,tag=!in_game] store result score @s lb_items run data get entity @s Inventory
execute as @a[tag=!lb_casino,tag=!in_game] unless score @s lb_items matches 1 run function lucky_arena:kit_lobby
execute as @a[tag=!lb_casino,tag=!in_game] unless data entity @s Inventory[{Slot:0b,id:"minecraft:compass",Count:1b,tag:{lb_menu:1b}}] run function lucky_arena:kit_lobby
clear @a[tag=in_game] minecraft:compass{lb_menu:1b}
scoreboard players add #clock lb_ui 1
execute if score #clock lb_ui matches 20.. run function lucky_arena:lobby_hud
execute as @a[tag=lb_course,x=26,y=154,z=-1,dx=2,dy=1,dz=2] unless score @s lb_pad matches 0 run function lucky_arena:pad_0
tag @a[tag=lb_course,x=26,y=154,z=-1,dx=2,dy=1,dz=2] add lb_onpad
execute as @a[tag=lb_course,x=80,y=154,z=8,dx=2,dy=1,dz=2] unless score @s lb_pad matches 1 run function lucky_arena:pad_1
tag @a[tag=lb_course,x=80,y=154,z=8,dx=2,dy=1,dz=2] add lb_onpad
execute as @a[tag=lb_course,x=26,y=154,z=17,dx=2,dy=1,dz=2] unless score @s lb_pad matches 2 run function lucky_arena:pad_2
tag @a[tag=lb_course,x=26,y=154,z=17,dx=2,dy=1,dz=2] add lb_onpad
execute as @a[tag=lb_course,x=80,y=154,z=26,dx=2,dy=1,dz=2] unless score @s lb_pad matches 3 run function lucky_arena:pad_3
tag @a[tag=lb_course,x=80,y=154,z=26,dx=2,dy=1,dz=2] add lb_onpad
execute as @a[tag=lb_course,x=26,y=154,z=35,dx=2,dy=1,dz=2] unless score @s lb_pad matches 4 run function lucky_arena:pad_4
tag @a[tag=lb_course,x=26,y=154,z=35,dx=2,dy=1,dz=2] add lb_onpad
execute as @a[tag=lb_course,x=80,y=154,z=44,dx=2,dy=1,dz=2] unless score @s lb_pad matches 5 run function lucky_arena:pad_5
tag @a[tag=lb_course,x=80,y=154,z=44,dx=2,dy=1,dz=2] add lb_onpad
execute as @a[tag=lb_course,x=26,y=154,z=53,dx=2,dy=1,dz=2] unless score @s lb_pad matches 6 run function lucky_arena:pad_6
tag @a[tag=lb_course,x=26,y=154,z=53,dx=2,dy=1,dz=2] add lb_onpad
execute as @a[tag=lb_course,x=80,y=154,z=62,dx=2,dy=1,dz=2] unless score @s lb_pad matches 7 run function lucky_arena:pad_7
tag @a[tag=lb_course,x=80,y=154,z=62,dx=2,dy=1,dz=2] add lb_onpad
execute as @a[tag=lb_course,x=26,y=154,z=62,dx=2,dy=1,dz=2] unless score @s lb_pad matches 8 run function lucky_arena:pad_8
tag @a[tag=lb_course,x=26,y=154,z=62,dx=2,dy=1,dz=2] add lb_onpad
scoreboard players set @a[tag=lb_course,tag=!lb_onpad] lb_pad -1
tag @a[tag=lb_onpad] remove lb_onpad
