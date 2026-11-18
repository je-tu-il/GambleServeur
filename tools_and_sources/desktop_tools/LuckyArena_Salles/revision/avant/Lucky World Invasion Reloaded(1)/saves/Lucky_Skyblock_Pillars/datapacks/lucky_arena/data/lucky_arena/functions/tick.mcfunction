execute as @a[tag=!lb_arrived,tag=!in_game] run function lucky_arena:join_lobby
execute as @a[tag=lb_course] at @s unless entity @s[y=151,dy=170] run function lucky_arena:rescue
execute as @a[tag=!lb_course,tag=!lb_casino,tag=!in_game] at @s unless entity @s[y=148,dy=172] run function lucky_arena:join_lobby
execute as @a[tag=lb_casino] at @s unless entity @s[x=-100,y=191,z=-11,dx=44,dy=14,dz=22] run tp @s -77.5 193 -6.5 0 0
execute as @a[tag=lb_course,x=48,y=155,z=-1,dx=2,dy=1,dz=2,scores={lb_cp=0}] run function lucky_arena:checkpoint1
execute as @a[tag=lb_course,x=66,y=158,z=-7,dx=2,dy=1,dz=2,scores={lb_cp=1}] run function lucky_arena:checkpoint2
execute as @a[tag=lb_course,tag=!lb_parkour_done,x=73,y=161,z=8,dx=2,dy=1,dz=2] run function lucky_arena:parkour_finish
execute if score #current lb_state matches 1 as @a[tag=in_game,y=-64,dy=89] at @s run function lucky_arena:eliminate_one_player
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
