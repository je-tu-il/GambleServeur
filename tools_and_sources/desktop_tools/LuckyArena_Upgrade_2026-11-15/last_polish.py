from pathlib import Path
import re
FN=Path(r'C:\Users\JulesR\Desktop\PrismLauncher-Windows-MinGW-w64-Portable-11.0.2\instances\Lucky World Invasion Reloaded(1)\minecraft\saves\Lucky_Skyblock_Pillars\datapacks\lucky_arena\data\lucky_arena\functions')
p=FN/'build_lobby.mcfunction';s=p.read_text('utf8')
s=re.sub(r'\b((?:flowering_)?azalea_leaves)(?!\[)',r'\1[persistent=true]',s)
s=s.replace('kill @e[tag=lb_decor]','kill @e[tag=lb_decor]\nkill @e[type=item,x=-34,y=148,z=-24,dx=111,dy=28,dz=48]')
s=s.replace('fill -27 152 -3 -23 152 3 dark_oak_planks','fill -27 151 -3 -23 151 3 dark_oak_planks').replace('fill -27 153 -3 -23 153 3 green_wool','fill -27 152 -3 -23 152 3 green_wool').replace('fill -27 154 -3 -23 154 3 green_carpet','fill -27 153 -3 -23 153 3 green_carpet')
s=s.replace('setblock -23 155 0 minecraft:dark_oak_wall_sign','setblock -24 155 0 polished_blackstone\nsetblock -24 156 0 lantern\nsetblock -23 155 0 minecraft:dark_oak_wall_sign')
p.write_text(s,'utf8')
for name in ['load','install_premium']:
    p=FN/(name+'.mcfunction');s=p.read_text('utf8').replace('#premium lb_ui matches 2','#premium lb_ui matches 3').replace('set #premium lb_ui 2','set #premium lb_ui 3');p.write_text(s,'utf8')
print('Casino table height, durable planting and final migration ready.')
