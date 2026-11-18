from pathlib import Path
import re, shutil
ROOT=Path(r'C:\Users\JulesR\Desktop\PrismLauncher-Windows-MinGW-w64-Portable-11.0.2\instances')
MC=ROOT/'Lucky World Invasion Reloaded(1)'/'minecraft'
FN=MC/'saves/Lucky_Skyblock_Pillars/datapacks/lucky_arena/data/lucky_arena/functions'
slots=[(30,0),(-30,0),(15,26),(-15,-26),(-15,26),(15,-26)]
p=FN/'start_game.mcfunction';s=p.read_text('utf-8')
s=s.replace('-0.5 79 0','-0.5 90 0').replace('-30 76 0 79 0','-29.5 76 0.5 90 0')
s=re.sub(r'tp @a\[tag=(p\d)\] (-?\d+) 76 (-?\d+) ',lambda m:f'tp @a[tag={m[1]}] {int(m[2])+0.5} 76 {int(m[3])+0.5} ',s)
cages=[]
for mode,y in [('unless',71),('if',76)]:
    for x,z in slots:
        prefix=f'execute {mode} score #current lb_mode matches 1 run '
        for a,b,c,d,e,f in [(x-2,y,z-2,x-2,y+3,z+2),(x+2,y,z-2,x+2,y+3,z+2),(x-2,y,z-2,x+2,y+3,z-2),(x-2,y,z+2,x+2,y+3,z+2),(x-2,y+3,z-2,x+2,y+3,z+2)]:
            cages.append(prefix+f'fill {a} {b} {c} {d} {e} {f} minecraft:barrier replace minecraft:air')
s=re.sub(r'# Cage de barriers.*?# 9\.', '# Hollow cages preserve all Lucky Blocks and chests.\n'+'\n'.join(cages)+'\n\n# 9.', s, flags=re.S)
p.write_text(s,'utf-8')
# Remove the entire matching shell at GO, including the highest ceiling.
p=FN/'countdown_go_active.mcfunction';s=p.read_text('utf-8')
s=re.sub(r'# Supprimer toutes.*?# Passer', '# Remove cages\n'+'\n'.join(f'fill {x-2} {y} {z-2} {x+2} {y+3} {z+2} air replace minecraft:barrier' for y in [71,76] for x,z in slots)+'\n# Passer',s,flags=re.S)
p.write_text(s,'utf-8')
for name in ['load','build_lobby']:
    p=FN/(name+'.mcfunction');s=p.read_text('utf-8').replace('forceload add -64 -48 79 47','forceload add -112 -112 111 111');p.write_text(s,'utf-8')
# Respawn on a clear part of the island rather than above the chest.
p=FN/'respawn_bedwars.mcfunction';s=p.read_text('utf-8')
s=re.sub(r'tp @s (-?\d+) 72 (-?\d+) ',lambda m:f'tp @s {int(m[1])+0.5} 71 {int(m[2])+0.5} ',s)
s=s.replace('30.5 71 0.5','29.5 71 -0.5').replace('-29.5 71 0.5','-29.5 71 -0.5')
p.write_text(s,'utf-8')
print('Cages, respawns, chunk loading finalized.')
