scoreboard players set #clock lb_ui 0
execute if score #current lb_state matches 0 if score #current lb_mode matches 0 run title @a actionbar [{"text":"✦ SKYBLOCK LUCKY","color":"aqua","bold":true},{"text":"   •   ","color":"dark_gray"},{"score":{"name":"#current","objective":"lb_players"},"color":"gold"},{"text":" places   •   Boussole : menu","color":"gray"}]
execute if score #current lb_state matches 0 if score #current lb_mode matches 1 run title @a actionbar {"text":"✦ PILIERS   •   Combat sans arc   •   Boussole : menu","color":"red"}
execute if score #current lb_state matches 0 if score #current lb_mode matches 2 run title @a actionbar {"text":"✦ LUCKY BEDWARS   •   Protégez votre lit   •   Boussole : menu","color":"green"}
execute if score #current lb_state matches 0 if score #current lb_mode matches 3 run title @a actionbar {"text":"✦ CASINO   •   Blackjack au salon ou /casino","color":"gold"}
