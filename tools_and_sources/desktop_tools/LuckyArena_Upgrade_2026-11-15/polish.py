from pathlib import Path
FN=Path(r'C:\Users\JulesR\Desktop\PrismLauncher-Windows-MinGW-w64-Portable-11.0.2\instances\Lucky World Invasion Reloaded(1)\minecraft\saves\Lucky_Skyblock_Pillars\datapacks\lucky_arena\data\lucky_arena\functions')
p=FN/'tick.mcfunction';s=p.read_text('utf8')
s=s.replace('execute if score #button lb_ui matches 1.. run scoreboard players remove #button lb_ui 1','execute if block -6 153 9 minecraft:stone_button[powered=false] if block -2 153 9 minecraft:stone_button[powered=false] if block 2 153 9 minecraft:stone_button[powered=false] if block 6 153 9 minecraft:stone_button[powered=false] run scoreboard players set #button lb_ui 0')
p.write_text(s,'utf8')
p=FN/'build_lobby.mcfunction';s=p.read_text('utf8').replace('billboard:"center",background','billboard:"center",alignment:"center",line_width:400,background');p.write_text(s,'utf8')
print('Physical buttons now use a press/release latch; text alignment explicit.')
