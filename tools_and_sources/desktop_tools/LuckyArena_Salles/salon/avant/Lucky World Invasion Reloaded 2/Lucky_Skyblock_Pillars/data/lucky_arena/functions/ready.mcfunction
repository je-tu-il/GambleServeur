execute if score #current lb_state matches 0 if entity @s[tag=!lb_course,tag=!lb_casino,tag=!in_game] run tag @s add lb_ready
execute if entity @s[tag=lb_ready] run tellraw @s {"text": "Inscription confirmée. Un inscrit peut lancer depuis le panneau ou /arena.", "color": "gold"}
