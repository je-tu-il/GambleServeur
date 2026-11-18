scoreboard players set #clock lb_ui 0
execute if score #current lb_state matches 0 if score #current lb_mode matches 0 run title @a[tag=!in_game,tag=!lb_casino,tag=!lb_course,tag=!lb_survivalrun] actionbar [{"text":"✦ SKYBLOCK LUCKY","color":"aqua","bold":true},{"text":"   •   ","color":"dark_gray"},{"score":{"name":"#current","objective":"lb_players"},"color":"gold"},{"text":" places   •   Boussole : menu","color":"gray"}]
execute if score #current lb_state matches 0 if score #current lb_mode matches 1 run title @a[tag=!in_game,tag=!lb_casino,tag=!lb_course,tag=!lb_survivalrun] actionbar {"text":"✦ PILIERS   •   Combat sans arc   •   Boussole : menu","color":"red"}
execute if score #current lb_state matches 0 if score #current lb_mode matches 2 run title @a[tag=!in_game,tag=!lb_casino,tag=!lb_course,tag=!lb_survivalrun] actionbar {"text":"✦ LUCKY BEDWARS   •   Protégez votre lit   •   Boussole : menu","color":"green"}
execute if score #current lb_state matches 0 if score #current lb_mode matches 3 run title @a[tag=!in_game,tag=!lb_casino,tag=!lb_course,tag=!lb_survivalrun] actionbar {"text":"✦ CASINO   •   Blackjack au salon ou /casino","color":"gold"}
execute if score #current lb_state matches 1.. run title @a[tag=in_game] actionbar {"text": "/lobby • Quitter la manche et remonter", "color": "gold"}
execute in lucky_arena:salon run effect give @a[distance=0..,tag=!in_game] minecraft:saturation 1 20 true
execute store result score #sun lb_ui run time query daytime
execute unless score #sun lb_ui matches 6000 run time set noon
execute in lucky_arena:salon run effect clear @a[distance=0..] majruszsdifficulty:bleeding
execute in lucky_arena:salon run effect clear @a[distance=0..] relics:bleeding
