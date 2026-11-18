# Hexagon Bedwars Slot 5
fill -19 68 -38 -11 75 -22 minecraft:air
function lucky_arena:build_island_hex_5
setblock -15 71 -26 minecraft:air

# Chemin obsidienne (2 blocs)
setblock -15 70 -30 minecraft:obsidian
setblock -15 70 -31 minecraft:obsidian

# Boite en obsidienne avec lit et coffre (PAS de coffre sur l'ile)
fill -17 70 -36 -13 70 -32 minecraft:obsidian
fill -17 71 -36 -13 73 -32 minecraft:obsidian
fill -16 71 -35 -14 72 -33 minecraft:air
setblock -15 71 -32 minecraft:iron_door[facing=north,half=lower,hinge=left]
setblock -15 72 -32 minecraft:iron_door[facing=north,half=upper,hinge=left]
setblock -15 71 -33 minecraft:stone_pressure_plate
setblock -15 73 -34 minecraft:sea_lantern
setblock -16 71 -34 minecraft:chest{Items:[{Slot:0b,id:"lucky:lucky_block",Count:16b},{Slot:1b,id:"lucky:pink_lucky_block",Count:16b},{Slot:2b,id:"lucky:elemental_lucky_block",Count:16b},{Slot:3b,id:"lucky:fire_lucky_block",Count:16b},{Slot:4b,id:"lucky:water_lucky_block",Count:16b},{Slot:5b,id:"lucky:chaosluckyblock",Count:16b},{Slot:6b,id:"lucky:summer_lucky_block",Count:16b},{Slot:7b,id:"lucky:eleice_lucky_block",Count:16b},{Slot:8b,id:"lucky:elefire_lucky_block",Count:16b},{Slot:9b,id:"lucky:elewind_lucky_block",Count:16b},{Slot:10b,id:"lucky:elergy_lucky_block",Count:16b},{Slot:11b,id:"lucky:desert_lucky_block",Count:16b},{Slot:12b,id:"lucky:amongus_lucky_block",Count:16b},{Slot:13b,id:"lucky:morbius_lucky_block",Count:16b},{Slot:14b,id:"lucky:toolluckyblock",Count:16b},{Slot:15b,id:"lucky:yummyluckyblock",Count:16b},{Slot:16b,id:"lucky:lucky_world_invasion_lucky_block",Count:16b},{Slot:17b,id:"minecraft:iron_pickaxe",Count:1b},{Slot:18b,id:"minecraft:water_bucket",Count:1b},{Slot:19b,id:"minecraft:cooked_beef",Count:16b}]}
setblock -14 71 -34 minecraft:white_bed[facing=north,part=foot]
setblock -14 71 -35 minecraft:white_bed[facing=north,part=head]
setblock -14 72 -31 minecraft:stone_button[face=wall,facing=south]
