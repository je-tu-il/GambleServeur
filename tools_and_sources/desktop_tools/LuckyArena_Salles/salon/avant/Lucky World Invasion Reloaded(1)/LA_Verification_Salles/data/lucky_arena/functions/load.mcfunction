scoreboard objectives add lb_cp dummy
scoreboard objectives add lb_items dummy
scoreboard objectives add lb_deaths deathCount
scoreboard objectives add lb_state dummy
scoreboard objectives add lb_mode dummy
scoreboard objectives add lb_players dummy
scoreboard objectives add lb_alive dummy
scoreboard objectives add lb_dummy dummy
scoreboard objectives add lb_trigger trigger

execute unless score #current lb_state matches 0.. run scoreboard players set #current lb_state 0
execute unless score #current lb_mode matches 0..2 run scoreboard players set #current lb_mode 0
execute unless score #current lb_players matches 2..6 run scoreboard players set #current lb_players 2
execute unless score #total_players lb_alive matches 0.. run scoreboard players set #total_players lb_alive 0


gamerule keepInventory true
gamerule doImmediateRespawn true

gamerule commandBlockOutput false
gamerule sendCommandFeedback false
gamerule doDaylightCycle false
gamerule showDeathMessages false
time set noon
difficulty normal

# Spawn principal au lobby
setworldspawn 0 152 0


tellraw @a [{"text":"[Lucky Arena] ","color":"gold","bold":true},{"text":"Datapack Lucky Arena charge avec succes !","color":"green"}]

scoreboard objectives add lb_ui dummy
scoreboard players set #button lb_ui 0
scoreboard players set #clock lb_ui 0
scoreboard players enable @a lb_trigger
forceload add -112 -112 111 111
execute unless score #premium lb_ui matches 5 run function lucky_arena:install_premium
scoreboard players set #trial lb_ui 41
function lucky_arena:build_casino
scoreboard objectives add lb_pad dummy
