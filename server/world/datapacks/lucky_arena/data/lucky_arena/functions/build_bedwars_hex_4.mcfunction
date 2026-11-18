# Hexagon Bedwars Slot 4
fill -42 68 -4 -26 75 4 minecraft:air
function lucky_arena:build_island_hex_4
setblock -30 71 0 minecraft:air

# Chemin obsidienne (2 blocs)
setblock -34 70 0 minecraft:obsidian
setblock -35 70 0 minecraft:obsidian

# Boite en obsidienne avec lit et coffre (PAS de coffre sur l'ile)
fill -40 70 -2 -36 70 2 minecraft:obsidian
fill -40 71 -2 -36 73 2 minecraft:obsidian
fill -39 71 -1 -37 72 1 minecraft:air
setblock -36 71 0 minecraft:iron_door[facing=west,half=lower,hinge=left]
setblock -36 72 0 minecraft:iron_door[facing=west,half=upper,hinge=left]
setblock -37 71 0 minecraft:stone_pressure_plate
setblock -38 73 0 minecraft:sea_lantern
setblock -38 71 -1 minecraft:chest{Items:[{Slot:0b,id:"lucky:lucky_block",Count:16b},{Slot:1b,id:"lucky:pink_lucky_block",Count:16b},{Slot:2b,id:"lucky:elemental_lucky_block",Count:16b},{Slot:3b,id:"lucky:fire_lucky_block",Count:16b},{Slot:4b,id:"lucky:water_lucky_block",Count:16b},{Slot:5b,id:"lucky:chaosluckyblock",Count:16b},{Slot:6b,id:"lucky:summer_lucky_block",Count:16b},{Slot:7b,id:"lucky:eleice_lucky_block",Count:16b},{Slot:8b,id:"lucky:elefire_lucky_block",Count:16b},{Slot:9b,id:"lucky:elewind_lucky_block",Count:16b},{Slot:10b,id:"lucky:elergy_lucky_block",Count:16b},{Slot:11b,id:"lucky:desert_lucky_block",Count:16b},{Slot:12b,id:"lucky:amongus_lucky_block",Count:16b},{Slot:13b,id:"lucky:morbius_lucky_block",Count:16b},{Slot:14b,id:"lucky:toolluckyblock",Count:16b},{Slot:15b,id:"lucky:yummyluckyblock",Count:16b},{Slot:16b,id:"lucky:lucky_world_invasion_lucky_block",Count:16b},{Slot:17b,id:"minecraft:iron_pickaxe",Count:1b},{Slot:18b,id:"minecraft:water_bucket",Count:1b},{Slot:19b,id:"minecraft:cooked_beef",Count:16b}]}
setblock -38 71 1 minecraft:blue_bed[facing=west,part=foot]
setblock -39 71 1 minecraft:blue_bed[facing=west,part=head]
setblock -35 72 1 minecraft:stone_button[face=wall,facing=east]
