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
execute in lucky_arena:salon run forceload add -112 -32 95 79
scoreboard objectives add lb_pad dummy

scoreboard objectives add lb_earned dummy
scoreboard objectives add lb_reward dummy
scoreboard objectives add lb_route dummy
scoreboard objectives add lb_change dummy
scoreboard players set #rate lb_ui 8
scoreboard objectives add lb_machine trigger
execute if score #current lb_mode matches 2 if score #current lb_state matches 1..2 run gamerule keepInventory false
gamerule doWeatherCycle false
weather clear
execute if score #current lb_state matches 1..2 run function lucky_arena:base_spawns
execute if score #current lb_mode matches 2 if score #current lb_state matches 1..2 run function lucky_arena:outside_buttons
execute if score #current lb_state matches 1..2 run schedule function lucky_arena:island_lighting 5t replace
scoreboard objectives add lb_wins_course dummy
scoreboard players set #gui_test lb_ui 118
