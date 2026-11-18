from pathlib import Path
FN=Path(r'C:\Users\JulesR\Desktop\PrismLauncher-Windows-MinGW-w64-Portable-11.0.2\instances\Lucky World Invasion Reloaded(1)\minecraft\saves\Lucky_Skyblock_Pillars\datapacks\lucky_arena\data\lucky_arena\functions')
lines=['# Bounded full arena reset. Each fill is at most 32768 blocks.',
       'kill @e[type=!player,tag=!lb_decor,x=-112,y=-64,z=-112,dx=223,dy=204,dz=223]']
for x in range(-112,112,32):
    for z in range(-112,112,32):
        for y in range(-64,141,32):
            lines.append(f'fill {x} {y} {z} {x+31} {min(y+31,140)} {z+31} minecraft:air')
(FN/'clean_arena.mcfunction').write_text('\n'.join(lines)+'\n',encoding='utf8')
print('Full arena cleanup split into',len(lines)-2,'valid fill commands.')
