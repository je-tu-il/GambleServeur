tag @s add lb_parkour_done
title @s title {"text":"PARCOURS RÉUSSI !","color":"gold","bold":true}
playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 0.6 1.2
tellraw @s {"text":"✦ Bravo ! Boussole ou /arena pour revenir au menu.","color":"yellow"}
