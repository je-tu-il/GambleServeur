gamerule keepInventory false
execute as @a[tag=in_game] run arena_remember_beds
scoreboard players set #bed1 lb_ui 0
execute if entity @a[tag=in_game,tag=p1] run scoreboard players set #bed1 lb_ui 1
scoreboard players set #bed2 lb_ui 0
execute if entity @a[tag=in_game,tag=p2] run scoreboard players set #bed2 lb_ui 1
scoreboard players set #bed3 lb_ui 0
execute if entity @a[tag=in_game,tag=p3] run scoreboard players set #bed3 lb_ui 1
scoreboard players set #bed4 lb_ui 0
execute if entity @a[tag=in_game,tag=p4] run scoreboard players set #bed4 lb_ui 1
scoreboard players set #bed5 lb_ui 0
execute if entity @a[tag=in_game,tag=p5] run scoreboard players set #bed5 lb_ui 1
scoreboard players set #bed6 lb_ui 0
execute if entity @a[tag=in_game,tag=p6] run scoreboard players set #bed6 lb_ui 1
