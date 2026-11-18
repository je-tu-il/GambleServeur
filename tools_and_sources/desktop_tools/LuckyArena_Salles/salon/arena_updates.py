from pathlib import Path
import re

def update_arena(f):
    def read(n): return (f/(n+'.mcfunction')).read_text(encoding='utf-8')
    def write(n,s):
        path=f/(n+'.mcfunction')
        data=s.rstrip()+'\n'
        if not path.exists() or path.read_text(encoding='utf-8')!=data:path.write_text(data,encoding='utf-8')
    def append(n,s):
        if s not in read(n): write(n,read(n)+s)
    salon='execute in lucky_arena:salon run '
    fn='function lucky_arena:'
    write('lower_blackjack','fill -85 193 -7 -71 193 7 green_concrete replace polished_blackstone\nfill -85 194 -7 -71 194 7 air replace green_concrete')
    append('build_casino',fn+'lower_blackjack')
    append('tick',salon+'execute if block -78 194 0 green_concrete run '+fn+'lower_blackjack')
    write('clear_bleeding','revive @s\neffect clear @s majruszsdifficulty:bleeding\neffect clear @s relics:bleeding')
    for boundary in ['join_lobby','respawn_bedwars']:
        append(boundary,fn+'clear_bleeding')
    append('lobby_hud',salon+'effect clear @a[distance=0..] majruszsdifficulty:bleeding\n'+salon+'effect clear @a[distance=0..] relics:bleeding')
    steps=['fill 17 151 -1 24 151 1 polished_deepslate','fill 25 152 -1 25 152 1 prismarine_bricks']
    write('parkour_access','\n'.join(steps))
    append('build_parkour',fn+'parkour_access')
    append('tick',salon+'execute if loaded 25 152 0 unless block 25 152 0 prismarine_bricks run '+fn+'parkour_access')
    cross='execute in lucky_arena:salon as @a[tag=!lb_course,tag=!lb_casino,tag=!in_game,tag=!lb_watch,x=26,y=154,z=-1,dx=2,dy=1,dz=2] at @s run '
    write('join_lobby',read('join_lobby').replace('scoreboard players reset @s lb_route\n',''))
    write('resume_course','\n'.join(['tag @s add lb_course','execute unless score @s lb_cp matches 0..7 run scoreboard players set @s lb_cp 0','execute unless score @s lb_route matches 0..7 run scoreboard players operation @s lb_route = @s lb_cp','scoreboard players operation @s lb_pad = @s lb_cp']))
    write('walk_parkour',fn+'resume_course\nexecute if score @s lb_cp matches 1..7 run '+fn+'rescue')
    write('parkour_start',fn+'join_lobby\n'+fn+'resume_course\n'+salon+fn+'rescue')
    write('parkour_finish',read('parkour_finish').replace('scoreboard players reset @s lb_route','scoreboard players set @s lb_route 0'))
    append('load','scoreboard objectives add lb_wins_course dummy')
    payout='execute if score @s lb_route matches 7 run '
    write('parkour_finish',read('parkour_finish').replace(payout+'scoreboard players add @s lb_reward 2',payout+fn+'pay_course'))
    write('pay_course','\n'.join(['execute if score @s lb_wins_course matches 1.. run scoreboard players add @s lb_reward 100','execute unless score @s lb_wins_course matches 1.. run scoreboard players add @s lb_reward 200','scoreboard players set @s lb_wins_course 1']))
    append('join_lobby','tag @s remove lb_survivalrun')
    append('join_lobby','tag @s remove lb_blackjack')
    write('lobby_hud',read('lobby_hud').replace('tag=!lb_casino,tag=!lb_course] actionbar','tag=!lb_casino,tag=!lb_course,tag=!lb_survivalrun] actionbar'))
    append('parkour_finish','scoreboard players set @s lb_cp 0')
    append('tick',cross+fn+'walk_parkour')
    append('tick','execute as @a[tag=lb_course] at @s if block ~ ~-1 ~ light_blue_stained_glass run '+fn+'rescue')
    write('parkour_net','tag @s add lb_course\nexecute unless score @s lb_cp matches 0..7 run scoreboard players set @s lb_cp 0\n'+fn+'rescue')
    append('tick',salon+'execute as @a[tag=!lb_course,tag=!in_game,tag=!lb_watch,tag=!lb_casino,x=23,y=149,z=-5,dx=62,dy=2,dz=74] at @s if block ~ ~-1 ~ light_blue_stained_glass run '+fn+'parkour_net')
    append('lobby_hud','execute store result score #sun lb_ui run time query daytime\nexecute unless score #sun lb_ui matches 6000 run time set noon')
    append('load','gamerule doWeatherCycle false\nweather clear')
    spawn=[];doors=[];lights=[]
    for i,(x,z,dx,dz,face) in enumerate([(30,0,1,0,'west'),(15,26,0,1,'north'),(-15,26,0,1,'north'),(-30,0,-1,0,'east'),(-15,-26,0,-1,'south'),(15,-26,0,-1,'south')],1):
        plate=f'{x+5*dx} 71 {z+5*dz}'
        b=f'{x+5*dx+abs(dz)} 72 {z+5*dz+abs(dx)}'
        wall=f'{x+6*dx+abs(dz)} 72 {z+6*dz+abs(dx)}'
        base=f'{x+4*dx} 71 {z+4*dz}'
        button=f'setblock {b} minecraft:stone_button[face=wall,facing={face}]'
        name='build_bedwars_hex_'+str(i)
        s=read(name).replace(f'setblock {plate} minecraft:stone_pressure_plate\n','')
        write(name,s);append(name,button)
        doors.extend([f'execute if block {plate} stone_pressure_plate if block {wall} obsidian run setblock {plate} air',f'execute if block {wall} obsidian if block {b} air run {button}'])
        spawn.append(f'execute if score #current lb_mode matches 2 run spawnpoint @a[tag=in_game,tag=p{i}] {base}')
        name='respawn_bedwars'; lines=read(name).splitlines()
        for k,line in enumerate(lines):
            if f'@s[tag=p{i}] run tp @s ' in line:
                angle=line.split()[-2]
                lines[k]=f'execute if entity @s[tag=p{i}] run tp @s {x+4*dx+0.5} 71 {z+4*dz+0.5} {angle} 0'
        write(name,'\n'.join(lines))
        for y,mode in [(72,'unless score #current lb_mode matches 1'),(76,'if score #current lb_mode matches 1')]:
            for a,c in [(-3,-3),(3,-3),(-3,3),(3,3)]:
                pos=f'{x+a} {y} {z+c}'
                places={1:2,4:2,2:3,5:4,3:5,6:6}[i]
                lights.append(f'execute {mode} if score #current lb_players matches {places}.. if block {pos} air run setblock {pos} light[level=15]')
    write('island_lighting','\n'.join(lights))
    dim_lights=[]
    for line in lights:
        left,right=line.split(' air run setblock ')
        dim_lights.append(left+' light[level=15] run setblock '+right.replace('level=15','level=14'))
    restore=[line.replace(' air run setblock ', ' light[level=14] run setblock ') for line in lights]
    write('refresh_island_lights','\n'.join(dim_lights+['schedule function lucky_arena:restore_island_lights 3t replace']))
    write('restore_island_lights','\n'.join(restore))
    append('island_lighting','schedule function lucky_arena:refresh_island_lights 30t replace')
    append('respawn_bedwars','schedule function lucky_arena:refresh_island_lights 20t replace')
    write('base_spawns','\n'.join(spawn));write('outside_buttons','\n'.join(doors))
    s=read('start_game').replace('spawnpoint @a[tag=in_game] 0 96 0','execute unless score #current lb_mode matches 2 run spawnpoint @a[tag=in_game] 0 96 0') if 'execute unless score #current lb_mode matches 2 run spawnpoint' not in read('start_game') else read('start_game')
    write('start_game',s)
    append('start_game',fn+'base_spawns\nschedule function lucky_arena:island_lighting 2t replace')
    append('load','execute if score #current lb_state matches 1..2 run '+fn+'base_spawns\nexecute if score #current lb_mode matches 2 if score #current lb_state matches 1..2 run '+fn+'outside_buttons\nexecute if score #current lb_state matches 1..2 run schedule function lucky_arena:island_lighting 5t replace')

if __name__=='__main__':
    root=Path(__file__).resolve().parents[2]
    for f in root.glob('Prism*/instances/Lucky World Invasion Reloaded*/minecraft/saves/*/datapacks/lucky_arena/data/lucky_arena/functions'):
        if (f/'world_marker.mcfunction').exists():update_arena(f)
