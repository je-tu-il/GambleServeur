execute if score #current lb_mode matches 2 run clear @s
# Verification si en Bedwars (lb_mode == 2)
scoreboard players set @s lb_dummy 0

# Test du lit pour chaque slot bedwars (position du lit dans la boite en obsidienne)
execute if score #current lb_mode matches 2 if entity @s[tag=p1] if score #bed1 lb_ui matches 1 if block 39 71 1 #minecraft:beds run scoreboard players set @s lb_dummy 1
execute if score #current lb_mode matches 2 if entity @s[tag=p4] if score #bed4 lb_ui matches 1 if block -39 71 1 #minecraft:beds run scoreboard players set @s lb_dummy 1
execute if score #current lb_mode matches 2 if entity @s[tag=p2] if score #bed2 lb_ui matches 1 if block 14 71 35 #minecraft:beds run scoreboard players set @s lb_dummy 1
execute if score #current lb_mode matches 2 if entity @s[tag=p5] if score #bed5 lb_ui matches 1 if block -14 71 -35 #minecraft:beds run scoreboard players set @s lb_dummy 1
execute if score #current lb_mode matches 2 if entity @s[tag=p3] if score #bed3 lb_ui matches 1 if block -14 71 35 #minecraft:beds run scoreboard players set @s lb_dummy 1
execute if score #current lb_mode matches 2 if entity @s[tag=p6] if score #bed6 lb_ui matches 1 if block 14 71 -35 #minecraft:beds run scoreboard players set @s lb_dummy 1

# CAS 1: RESPAWN EN BEDWARS (Lit toujours intact)
execute if score @s lb_dummy matches 1 run function lucky_arena:respawn_bedwars

# CAS 2: ELIMINATION DEFINITIVE (Pas en bedwars OU lit detruit)
execute if score @s lb_dummy matches 0 run function lucky_arena:perma_death
