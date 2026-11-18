from pathlib import Path
import json, math, re, shutil, zipfile

work=Path(__file__).resolve().parent
root=next(work.parents[1].glob('PrismLauncher-*-Portable-*'))
instances=sorted(root.glob('instances/Lucky World Invasion Reloaded*/minecraft'))
archive=zipfile.ZipFile(root/'instances/Lucky World Invasion Reloaded.zip')
prefix='Lucky World Invasion Reloaded/minecraft/'
def copy_before(m,p):
    out=work/'avant'/m.parent.name/p.relative_to(m)
    if p.is_file() and not out.exists():
        out.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,out)
def write(m,p,s):
    copy_before(m,p);p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf8')
def fn(k):return 'function lucky_arena:'+k
def component(t):return json.dumps(dict(text=t,color='gold'),ensure_ascii=False)
def display(x,y,z,label,tag,scale=1):
    data='Tags:["la_room","'+tag+'"],billboard:"center",alignment:"center",brightness:{sky:15,block:15},shadow:1b,line_width:280,background:1208555811'
    if tag=='la_dealer':data+=',see_through:1b'
    data+=',transformation:{translation:[0f,0f,0f],left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],scale:['+','.join([str(scale)+'f']*3)+']}'
    return f'summon text_display {x} {y} {z} '+'{'+data+",text:'"+component(label)+"'}"

stations=[(0,-8,0,-1),(7,-4,1,0),(7,4,1,0),(0,8,0,1),(-7,4,-1,0),(-7,-4,-1,0)]
room=['kill @e[tag=la_room]','fill -100 192 -17 -56 205 17 air']
for z in range(-16,17):
    w=math.isqrt(16**2-z*z)
    room += [f'fill {-78-w} 192 {z} {-78+w} 192 {z} dark_oak_planks',f'fill {-78-w} 202 {z} {-78+w} 202 {z} tinted_glass']
    for x in range(-w,w+1):
        if (abs(x)+1)**2+z*z>256 or x*x+(abs(z)+1)**2>256:
            room.append(f'fill {x-78} 193 {z} {x-78} 201 {z} polished_deepslate')
            room.append(f'setblock {x-78} 198 {z} honeycomb_block')
    if abs(z)<=7:
        v=math.isqrt(49-z*z)
        room+= [f'fill {-78-v} 193 {z} {-78+v} 193 {z} polished_blackstone',f'fill {-78-v} 194 {z} {-78+v} 194 {z} green_concrete']
for i,(x,z,nx,nz) in enumerate(stations):
    x-=78
    facing={(0,-1):'north',(1,0):'east',(0,1):'south',(-1,0):'west'}[nx,nz]
    room.extend([f'setblock {x+3*nx} 192 {z+3*nz} ochre_froglight',f'setblock {x+2*nx} 201 {z+2*nz} ochre_froglight',display(x+.5,196.3,z+.5,f'Place {i+1}',f'la_seat{i}',.8)])
    for k in range(-1,3):
        bx,bz=x-k*nz,z+k*nx
        room.append(f'fill {bx} 193 {bz} {bx} 195 {bz} polished_blackstone_bricks')
        for y,labels in [(193,['+1','+50','+100']),(195,['Tirer','Rester','Doubler','Séparer'])]:
            if k+1>=len(labels):continue
            room.append(f'setblock {bx+nx} {y} {bz+nz} stone_button[face=wall,facing={facing}]')
            room.append(display(bx+.5+.68*nx,y+.83,bz+.5+.68*nz,labels[k+1],'la_label',.65))
room += ['setblock -78 195 0 sea_lantern',display(-77.5,198.2,.5,'♠ CROUPIER ♠','la_dealer',2.6)]

# Eight traverses, three jumps per turn. Relays sit on wide, level landings.
path=[(27,153,0)]
for lane in range(8):
    start=27 if lane%2==0 else 81
    direction=1 if lane%2==0 else -1
    for j in range(1,19):
        path.append((start+direction*j*3,153+min(j//3,(18-j)//3),9*lane+[0,0,1,1,0,-1,-1,0,0][(j-1)%9]))
    if lane<7:
        for j in range(1,4):path.append((path[-1][0],153,9*lane+3*j))
assert len(path)==166 and len(set(path))==166
relays=[21*i for i in range(8)]
materials=['prismarine_bricks','moss_block','smooth_sandstone','packed_ice','purpur_block','waxed_cut_copper','warped_planks','quartz_bricks']
course=['fill 24 148 -13 78 167 13 air','fill 23 149 -5 85 149 69 light_blue_stained_glass']
for i,(x,y,z) in enumerate(path):
    block=materials[min(i//21,7)]
    if i in relays or i==165:
        course += [f'fill {x-1} {y} {z-1} {x+1} {y} {z+1} '+('gold_block' if i==165 else block),f'setblock {x} {y} {z} sea_lantern',f'setblock {x} {y-1} {z} sea_lantern']
    else:
        course.append(f'setblock {x} {y} {z} {block}')
        if i%5==0:course.append(f'setblock {x} {y-1} {z} shroomlight')

cfgkeys={'luckytweaks-common.toml':['sharedLivesBase','sharedLivesPerPlayer'],'luckytweaks-client.toml':['offsetX','offsetY'],
         'inventoryhud-client.toml':['showArmor','showMain','showOff','showEmpty','showHiddenEffects','Potions'],
         'improvedmobs/client.toml':['"Show Difficulty"'],'xaerominimap.txt':['minimap','showWaypoints','showIngameWaypoints','deathpoints','oldDeathpoints'],
         'xaero/minimap/profiles/default.cfg':['display_minimap','display_radar','waypoints_in_world','waypoints_on_minimap','deathpoints','old_deathpoints','tracked_players_in_world']}
def restore(m):
    for rel,keys in cfgkeys.items():
        ref=archive.read(prefix+'config/'+rel).decode('utf-8-sig')
        paths=[m/'config'/rel] if not rel.endswith('default.cfg') else list((m/'config/xaero/minimap/profiles').glob('*.cfg'))
        for p in paths:
            if not p.exists():continue
            s=p.read_text('utf-8-sig')
            for k in keys:
                pat=r'(?m)^([ \t]*'+re.escape(k)+r'[ \t]*[=:][ \t]*)([^\r\n]*)'
                match=re.search(pat,ref)
                if match:s=re.sub(pat,lambda v:v[1]+match[2],s)
            if rel=='xaerominimap.txt':
                s=s.replace('module;id=xaerominimap:minimap;active=false;', 'module;id=xaerominimap:minimap;active=true;')
            write(m,p,s)
    for rel,key in [('luckystats_hud.json','globalEnabled'),('jade/jade.json','displayTooltip')]:
        p=m/'config'/rel;ref=archive.read(prefix+'config/'+rel).decode('utf-8-sig')
        pat=r'("'+key+r'"\s*:\s*)(true|false)'
        value=re.search(pat,ref)[2]
        write(m,p,re.sub(pat,lambda v:v[1]+value,p.read_text('utf-8-sig')))
    p=m/'options.txt'
    s=re.sub(r'(?m)^(resourcePacks|incompatibleResourcePacks):(.+)$',lambda v:v[1]+':'+json.dumps([a for a in json.loads(v[2]) if a!='file/Lucky_Arena_Premium.zip'],ensure_ascii=False,separators=(',',':')),p.read_text('utf-8-sig'))
    write(m,p,s)

def update_world(m,world):
    f=world/'datapacks/lucky_arena/data/lucky_arena/functions'
    def put(n,v):write(m,f/(n+'.mcfunction'),(v if isinstance(v,str) else '\n'.join(v)).strip()+'\n')
    def orig(n):
        p=f/(n+'.mcfunction');copy_before(m,p)
        return (work/'avant'/m.parent.name/p.relative_to(m)).read_text('utf8')
    put('world_marker','# This function identifies an enabled Lucky Arena datapack.')
    put('bj_start',fn('start_casino'))
    put('build_casino',room);put('build_parkour',course)
    put('build_lobby',orig('build_lobby').replace('21 sauts','165 sauts'))
    put('load',orig('load').replace('matches 4 run function lucky_arena:install_premium','matches 5 run function lucky_arena:install_premium')+'scoreboard objectives add lb_pad dummy\n')
    put('install_premium',[fn('build_lobby'),'scoreboard players set #premium lb_ui 5','execute as @a[tag=lb_course] run '+fn('parkour_start')])
    put('join_lobby',orig('join_lobby').replace('tp @s 0.5','execute in minecraft:overworld run tp @s 0.5').replace('spawnpoint @s','execute in minecraft:overworld run spawnpoint @s'))
    put('tp_lobby',['execute if entity @s[type=player] run '+fn('join_lobby'),'execute unless entity @s[type=player] as @a run '+fn('join_lobby')])
    put('parkour_start',[fn('join_lobby'),'tag @s add lb_course','scoreboard players set @s lb_cp 0','scoreboard players set @s lb_pad -1','tp @s 27.5 154 0.5 -90 0','tellraw @s '+component('165 sauts • 7 relais • Repasse sur une balise pour la réactiver.')])
    put('rescue',[f'execute if score @s lb_cp matches {k} run tp @s {path[i][0]+.5} {path[i][1]+1} {path[i][2]+.5} '+('-90' if k%2==0 else '90')+' 0' for k,i in enumerate(relays)])
    pads=[]
    for k,i in enumerate(relays+[165]):
        x,y,z=path[i]
        name=f'pad_{k}'
        selector=f'@a[tag=lb_course,x={x-1},y={y+1},z={z-1},dx=2,dy=1,dz=2]'
        pads+= [f'execute as {selector} unless score @s lb_pad matches {k} run '+fn(name),f'tag {selector} add lb_onpad']
        commands=[f'scoreboard players set @s lb_pad {k}']
        if i==165:commands.append(fn('parkour_finish'))
        else:
            commands += [f'scoreboard players set @s lb_cp {k}','tag @s remove lb_parkour_done','title @s actionbar '+component(f'Relais {k}/7' if k else 'Nouveau départ • 165 sauts')]
        put(name,commands)
    pads+=['scoreboard players set @a[tag=lb_course,tag=!lb_onpad] lb_pad -1','tag @a[tag=lb_onpad] remove lb_onpad']
    tick=orig('tick').splitlines()
    tick=[l for l in tick if not any(x in l for x in ('run function lucky_arena:checkpoint','run function lucky_arena:parkour_finish'))]
    tick=[l.replace('x=-100,y=191,z=-11,dx=44,dy=14,dz=22','x=-95,y=191,z=-17,dx=34,dy=16,dz=34').replace('tp @s -77.5 193 -6.5','tp @s -77.5 193 -14.5').replace('as @a[tag=in_game,y=-64,dy=89] at @s','as @a[tag=in_game] at @s unless entity @s[y=26,dy=294]') for l in tick]
    put('tick',['execute if score #current lb_state matches 1.. unless entity @a[tag=in_game] run '+fn('solo_end'),
                'execute if score #current lb_state matches 2 run scoreboard players add #countdown lb_ui 1','execute if score #current lb_state matches 2 if score #countdown lb_ui matches 82.. run '+fn('countdown_go'),
                'execute if score #current lb_state matches 1 as @a[tag=in_game,gamemode=spectator] at @s run '+fn('eliminate_one_player'),
                'execute if score #current lb_state matches 1 as @a[tag=in_game] at @s if entity @s[x=-18,y=150,z=-24,dx=37,dy=20,dz=40] run '+fn('join_lobby')]+tick+pads)
    put('respawn_bedwars',orig('respawn_bedwars')+'gamemode survival @s\n')
    put('start_game','scoreboard players set #countdown lb_ui 0\n'+orig('start_game'))
    put('lobby_hud',orig('lobby_hud')+'execute if score #current lb_state matches 1.. run title @a[tag=in_game] actionbar '+component('/lobby • Quitter la manche et remonter')+'\n')
    # The integrated server loads this resource pack only for this save.
    p=world/'resources.zip';copy_before(m,p);shutil.copy2(m/'resourcepacks/Lucky_Arena_Premium.zip',p)

jar=work/'lucky-arena-rules.jar'
with zipfile.ZipFile(jar,'w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('pack.mcmeta',json.dumps({'pack':{'pack_format':15,'description':'Lucky Arena • Règles locales'}}))
    z.writestr('META-INF/MANIFEST.MF','Manifest-Version: 1.0\r\nMixinConfigs: lucky_arena_rules.mixins.json\r\n\r\n')
    z.writestr('META-INF/mods.toml','modLoader="lowcodefml"\nloaderVersion="[47,)"\nlicense="MIT"\n[[mods]]\nmodId="lucky_arena_rules"\nversion="1.0"\ndisplayName="Lucky Arena - règles du monde"\ndisplayTest="IGNORE_ALL_VERSION"\n')
    z.writestr('lucky_arena_rules.mixins.json',json.dumps(dict(required=True,minVersion='0.8',package='lucky.arena.compat',compatibilityLevel='JAVA_17',mixins=['ArenaLivesMixin'],injectors={'defaultRequire':1})))
    for p in (work/'classes').rglob('*.class'):z.write(p,p.relative_to(work/'classes'))
for m in instances:
    restore(m)
    write(m,m/'kubejs/server_scripts/casino_blackjack.js',(work/'table.js').read_text('utf8'))
    p=m/'kubejs/server_scripts/zz_salles_test.js'
    if p.exists():copy_before(m,p);p.rename(p.with_suffix('.js.disabled'))
    shutil.copy2(jar,m/'mods'/jar.name)
    for world in (m/'saves').iterdir():
        if (world/'datapacks/lucky_arena/data/lucky_arena/functions/start_game.mcfunction').is_file():update_world(m,world)
    print(m.parent.name)
