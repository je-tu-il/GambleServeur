from pathlib import Path
import json,re,shutil,zipfile
from arena_updates import update_arena

work=Path(__file__).resolve().parent
root=next(work.parents[1].glob('PrismLauncher-*-Portable-*'))
dim='lucky_arena:salon'
pub='execute in '+dim+' run '
over='execute in minecraft:overworld run '
def fn(n):return 'function lucky_arena:'+n
def j(s,col='gold'):return json.dumps({'text':s,'color':col},ensure_ascii=False)
def write_match_entry(f):
    def write(name,commands):
        (f/(name+'.mcfunction')).write_text('\n'.join(commands)+'\n',encoding='utf8')
    write('register_player',[
        'execute if entity @s[tag=lb_casino] run '+fn('join_lobby'),
        'execute if entity @s[tag=lb_course] run '+fn('join_lobby'),
        'tag @s add lb_ready'])
    idle='execute if score #current lb_state matches 0 if entity @s[type=player,tag=!in_game,tag=!lb_watch] '
    write('ready',[idle+'run '+fn('register_player'),
        'execute if score #current lb_state matches 0 if entity @s[tag=lb_ready] store result score #ready lb_ui run execute if entity @a[tag=lb_ready]',
        'execute if score #current lb_state matches 0 if entity @s[tag=lb_ready] run tellraw @s [{"text":"Inscrits : ","color":"gold"},{"score":{"name":"#ready","objective":"lb_ui"}},{"text":" / "},{"score":{"name":"#current","objective":"lb_players"}}]'])
    write('start',[idle+'run '+fn('register_player'),
        'execute if score #current lb_state matches 0 if entity @s[tag=lb_ready,tag=!in_game,tag=!lb_watch] in minecraft:overworld run '+fn('start_game')])
def label(x,y,z,s,tag,scale=.6):
    return f'summon text_display {x} {y} {z} '+('{Tags:["la_room","'+tag+'"],billboard:"center",alignment:"center",shadow:0b,background:1074794520,line_width:300,transformation:{translation:[0f,0f,0f],left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],scale:['+','.join([str(scale)+'f']*3)+"]},text:'"+j(s,'white')+"'}")
def apply(m,w):
    pack=w/'datapacks/lucky_arena'
    f=pack/'data/lucky_arena/functions'
    backup=work/'avant'/m.parent.name/w.name
    if not backup.exists():shutil.copytree(pack,backup)
    def old(n):return (backup/'data/lucky_arena/functions'/(n+'.mcfunction')).read_text('utf8')
    def put(n,s):
        (f/(n+'.mcfunction')).write_text((s if isinstance(s,str) else '\n'.join(s)).strip()+'\n',encoding='utf8')
    d=pack/'data/lucky_arena/dimension/salon.json';d.parent.mkdir(exist_ok=True)
    d.write_text(json.dumps({'type':'minecraft:overworld','generator':{'type':'minecraft:flat','settings':{'biome':'minecraft:the_void','layers':[{'block':'minecraft:air','height':1}],'lakes':False,'features':False,'structure_overrides':[]}}}),encoding='utf8')
    put('load',old('load').replace('execute unless score #premium lb_ui matches 5 run function lucky_arena:install_premium',pub+'forceload add -112 -32 95 79')+'\n'+'\n'.join('scoreboard objectives add '+n+' dummy' for n in ['lb_earned','lb_reward','lb_route','lb_change'])+'\nscoreboard players set #rate lb_ui 8\nscoreboard objectives add lb_machine trigger\nexecute if score #current lb_mode matches 2 if score #current lb_state matches 1..2 run gamerule keepInventory false')
    put('install_premium',[pub+fn('build_lobby'),'scoreboard players set #premium lb_ui 7','execute if score #current lb_mode matches 2 if score #current lb_state matches 1..2 unless score #bed1 lb_ui matches 0..2 run '+fn('beds_init'),'execute as @a[tag=!in_game,tag=!lb_watch] run '+fn('join_lobby'),fn('retire_old_lobby')])
    retired=['kill @e[tag=lb_decor,distance=0..]','kill @e[tag=la_room,distance=0..]']
    for xmin,xmax,zmin,zmax,ymin,ymax in [(-34,34,-24,24,148,176),(24,85,-13,69,148,168),(-100,-56,-17,17,192,205)]:
        for x in range(xmin,xmax+1,12):retired.append(f'fill {x} {ymin} {zmin} {min(xmax,x+11)} {ymax} {zmax} air')
        retired.append(f'kill @e[type=item,x={xmin},y={ymin-3},z={zmin},dx={xmax-xmin},dy={ymax-ymin+6},dz={zmax-zmin}]')
    put('retire_old_lobby',retired)
    lobby=old('build_lobby').replace('forceload add -112 -112 111 111','').replace('setworldspawn 0 152 -8','')
    lobby=re.sub(r'(?m)^(setblock -?\d+ \d+ -?\d+) lantern(?:\[.*?\])?$',r'\1 ochre_froglight',lobby)
    lobby=lobby.replace(' green_carpet',' green_wool').replace('has_glowing_text:1b','has_glowing_text:0b')
    lobby=re.sub(r'(?m)^(setblock (?:-6|-2|2|6)) (153|154|155) 9 ',lambda a:a[1]+' '+str(int(a[2])-1)+' 9 ',lobby)
    lobby=lobby.replace('fill -9 155 9 9 155 9 air','fill -9 154 9 9 154 9 air')
    put('build_lobby',lobby)
    put('update_signs',old('update_signs').replace(' 154 9 ',' 153 9 '))
    # Preserve the room shell and table. The new consoles sit beside each chair.
    room=old('build_casino').splitlines()
    room=room[:next(i for i,l in enumerate(room) if l=='setblock -78 192 -11 ochre_froglight')]
    stations=[(0,-8,0,-1),(7,-4,1,0),(7,4,1,0),(0,8,0,1),(-7,4,-1,0),(-7,-4,-1,0)]
    for i,(x,z,nx,nz) in enumerate(stations):
        sx,sz=-78+x+3*nx,z+3*nz
        room += [f'setblock {sx} 192 {sz} ochre_froglight',label(-77.5+x,195,z+.5,'Place '+str(i+1),'la_seat'+str(i),.85)]
        for side,names in [(2,['Tirer','Rester','Doubler','Séparer']),(3,['+1','+50','+100'])]:
            for k,name in enumerate(names):
                bx,bz=sx-side*nz+(k-1)*nx,sz+side*nx+(k-1)*nz
                room += [f'setblock {bx} 192 {bz} polished_blackstone',f'setblock {bx} 193 {bz} stone_button[face=floor]',label(bx+.5,193.32,bz+.5,name,'la_label',.58)]
    room+=[label(-77.5,200,.5,'♠','la_dealer',3.8),'fill -80 193 -16 -76 196 -14 air','fill -91 192 -30 -65 192 -16 dark_oak_planks','fill -91 193 -30 -65 198 -30 polished_blackstone_bricks','fill -91 193 -30 -91 197 -16 tinted_glass','fill -65 193 -30 -65 197 -16 tinted_glass','fill -91 193 -16 -81 195 -16 polished_blackstone_bricks','fill -75 193 -16 -65 195 -16 polished_blackstone_bricks']
    for x,name in [(-88,'Rouge ×2'),(-86,'Noir ×2'),(-84,'Zéro ×36'),(-77,'Machine I'),(-70,'Machine II')]:
        block={-88:'red_concrete',-86:'black_concrete',-84:'green_concrete'}.get(x,'gold_block')
        room += [f'setblock {x} 193 -27 {block}',f'setblock {x} 194 -27 stone_button[face=floor]',label(x+.5,194.55,-26.5,name,'la_label'),f'setblock {x} 197 -30 ochre_froglight']
    for x in (-77,-70):
        room += [f'fill {x-2} 193 -29 {x+2} 197 -29 gilded_blackstone',f'fill {x-1} 195 -28 {x+1} 195 -28 black_concrete',f'fill {x-1} 197 -29 {x+1} 197 -29 ochre_froglight',f'setblock {x+2} 194 -28 lever[face=wall,facing=south]',label(x+.5,196.55,-27.6,'Triple ×6   •   Paire ×1','la_label',.65)]
    rim=[(-1,2),(0,2),(1,2),(2,1),(2,0),(2,-1),(1,-2),(0,-2),(-1,-2),(-2,-1),(-2,0),(-2,1)]
    for i,(dx,dy) in enumerate(rim):
        room.append(f'setblock {-86+dx} {195+dy} -29 '+('green_concrete' if i==0 else 'red_concrete' if i%2 else 'black_concrete'))
    room+=['setblock -86 195 -29 gold_block',label(-85.5,198,-28.5,'ROULETTE • 0–36','la_wheel',1.3),label(-76.5,195.15,-27.45,'♠   ♥   ♦','la_slot0',1.2),label(-69.5,195.15,-27.45,'♣   ♦   ♥','la_slot1',1.2),label(-77.5,196,-15.5,'Roulette et machines →','la_label',.85),label(-79.5,194.4,-20,'Mise : jeton tenu • Main vide : 1','la_label',.7)]
    put('build_casino',room)
    for i,x in enumerate([-77,-70],1):
        lines=[json.dumps({'text':s,'clickEvent':{'action':'run_command','value':f'/trigger lb_machine set {i}'}},ensure_ascii=False) for s in ['JOUER','Machine '+str(i),'Mise : jeton tenu','Clic droit']]
        room.append(f"setblock {x} 194 -28 oak_wall_sign[facing=south]"+'{is_waxed:1b,front_text:{messages:['+','.join("'"+s+"'" for s in lines)+']}}')
    put('build_casino',room)
    put('cashout',['scoreboard players add @s lb_earned 0','scoreboard players add @s lb_change 0','scoreboard players operation @s lb_change += @s lb_earned','scoreboard players operation @s lb_earned = @s lb_change','scoreboard players operation @s lb_earned /= #rate lb_ui','scoreboard players operation @s lb_change %= #rate lb_ui','scoreboard players add @s lb_reward 0','scoreboard players operation @s lb_reward += @s lb_earned','execute if score @s lb_reward matches 1.. run tag @s add lb_credit','scoreboard players reset @s lb_earned'])
    put('join_lobby',[fn('cashout'),'tag @s remove lb_arcade','tag @s remove lb_match','tag @s remove lb_watch','scoreboard players reset @s lb_route',old('join_lobby').replace('minecraft:overworld',dim)])
    put('parkour_start',old('parkour_start').replace('tp @s ',pub+'tp @s ')+'scoreboard players set @s lb_route 0\n')
    for i in range(1,8):put('pad_'+str(i),old('pad_'+str(i))+f'execute if score @s lb_route matches {i-1} run scoreboard players set @s lb_route {i}\n')
    put('pad_0',old('pad_0')+'scoreboard players set @s lb_route 0\n')
    put('parkour_finish',old('parkour_finish')+'execute if score @s lb_route matches 7 run scoreboard players add @s lb_reward 2\nexecute if score @s lb_route matches 7 run tag @s add lb_credit\nscoreboard players reset @s lb_route\n')
    write_match_entry(f)
    put('start_game',old('start_game').replace('clear @a[tag=in_game]','tag @a[tag=in_game] add lb_match\nexecute as @a[tag=in_game,tag=lb_gui] run arena_close_inventory\nclear @a[tag=in_game]',1)+'spawnpoint @a[tag=in_game] 0 96 0\n')
    put('perma_death',['tag @s remove in_game','tag @s add lb_watch','gamemode spectator @s','tp @s 0.5 94 0.5','title @s times 5 60 10','title @s title '+j('DÉFAITE','red'),'title @s subtitle '+j('Tu observes la fin de la manche.','gray'),'tellraw @a[tag=lb_match] [{"selector":"@s"},{"text":" a été éliminé.","color":"red"}]'])
    for n in ['win','draw','solo_end']:
        lines=['schedule clear lucky_arena:'+v for v in ['countdown_1','countdown_2','countdown_go']]
        lines+=['scoreboard players set #current lb_state 3','scoreboard players set #result lb_ui 0','execute as @a[tag=lb_match] run '+fn('cashout')]
        if n=='win':
            lines+=['title @a[tag=in_game] title '+j('VICTOIRE !'),'tellraw @a[tag=lb_match] [{"text":"Vainqueur : ","color":"gold"},{"selector":"@a[tag=in_game]"}]']
        else:lines+=['tellraw @a[tag=lb_match] '+j('Égalité • aucun survivant.' if n=='draw' else 'Défaite en solo • aucun survivant.','yellow')]
        put(n,lines)
    put('end_result',['gamerule keepInventory true','execute as @a[tag=lb_match] run '+fn('join_lobby'),over+fn('clean_arena'),'scoreboard players set #current lb_state 0'])
    put('menu','tag @s add lb_open_menu')
    tick=old('tick').splitlines()
    tick=[l for l in tick if not ('unless entity @a[tag=in_game] run function lucky_arena:solo_end' in l or 'x=-18,y=150' in l)]
    tick=[l.replace('tag=!lb_casino,tag=!in_game','tag=!lb_casino,tag=!in_game,tag=!lb_watch,tag=!lb_gui').replace('tag=lb_casino] at @s unless entity @s[x=-95,y=191,z=-17,dx=34,dy=16,dz=34]','tag=lb_casino] at @s unless entity @s[x=-96,y=191,z=-31,dx=36,dy=16,dz=48]') for l in tick]
    tick=[pub+l if ('tag=lb_course,x=' in l) else l for l in tick]
    tick=['execute unless score #premium lb_ui matches 7 in '+dim+' if loaded -96 192 -31 if loaded 85 152 69 in minecraft:overworld run '+fn('install_premium'),
          'execute if score #current lb_state matches 2 unless entity @a[tag=in_game] run '+fn('solo_end'),
          'execute if score #current lb_state matches 3 run scoreboard players add #result lb_ui 1',
          'execute if score #current lb_state matches 3 if score #result lb_ui matches 80.. run '+fn('end_result'),
          'execute if score #current lb_state matches 3 unless entity @a[tag=lb_match] run '+fn('end_result'),
          'execute as @a[tag=lb_arrived,tag=!in_game,tag=!lb_watch] at @s unless dimension '+dim+' run '+fn('join_lobby'),
          'execute as @a[tag=in_game] at @s unless dimension minecraft:overworld in minecraft:overworld run '+fn('eliminate_one_player')]+tick
    put('tick',tick)
    compass=next(l for l in old('join_lobby').splitlines() if l.startswith('item replace'))
    put('casino_compass',['clear @s minecraft:compass{lb_menu:1b}',compass.replace('hotbar.0','hotbar.8')])
    casino='execute as @a[tag=lb_casino,tag=!lb_gui] '
    put('tick',tick+[casino+'store result score @s lb_items run clear @s minecraft:compass{lb_menu:1b} 0',casino+'unless score @s lb_items matches 1 run '+fn('casino_compass'),casino+'unless data entity @s Inventory[{Slot:8b,Count:1b,id:"minecraft:compass",tag:{lb_menu:1b}}] run '+fn('casino_compass')])
    beds=[];init=[];elim=old('eliminate_one_player')
    for i in range(1,7):
        line=next(l for l in old('build_bedwars_hex_'+str(i)).splitlines() if 'part=head' in l)
        pos=' '.join(line.split()[1:4]);team=line.split(':')[1].split('_bed')[0]
        foot=next(' '.join(l.split()[1:4]) for l in old('build_bedwars_hex_'+str(i)).splitlines() if 'part=foot' in l)
        init.extend([f'scoreboard players set #bed{i} lb_ui 0',f'execute if entity @a[tag=in_game,tag=p{i}] run scoreboard players set #bed{i} lb_ui 1'])
        beds+= [f'execute if score #bed{i} lb_ui matches 1 unless block {pos} #minecraft:beds run '+fn(f'bed_gone_{i}'),f'execute if score #bed{i} lb_ui matches 2 if block {pos} #minecraft:beds run setblock {pos} air',f'execute if score #bed{i} lb_ui matches 2 if block {foot} #minecraft:beds run setblock {foot} air']
        put(f'bed_gone_{i}',[f'scoreboard players set #bed{i} lb_ui 2','tellraw @a[tag=lb_match] '+json.dumps([{'text':'Lit de ','color':'red'},{'nbt':'owner'+str(i),'storage':'lucky_arena:round'},{'text':' détruit !','color':'red'}],ensure_ascii=False)])
        elim=elim.replace('if block '+pos+' #minecraft:beds',f'if score #bed{i} lb_ui matches 1 if block '+pos+' #minecraft:beds')
    put('eliminate_one_player','execute if score #current lb_mode matches 2 run clear @s\n'+elim)
    put('beds_init',['gamerule keepInventory false','execute as @a[tag=in_game] run arena_remember_beds']+init)
    put('beds_check',beds)
    p=f/'start_game.mcfunction';put('start_game',p.read_text('utf8')+'execute if score #current lb_mode matches 2 run '+fn('beds_init'))
    p=f/'tick.mcfunction';put('tick',['execute if score #current lb_mode matches 2 if score #current lb_state matches 1..2 run '+fn('beds_check'),p.read_text('utf8'),'scoreboard players enable @a[tag=lb_casino] lb_machine','tag @a[tag=lb_casino,scores={lb_machine=1}] add lb_machine1','tag @a[tag=lb_casino,scores={lb_machine=2}] add lb_machine2','scoreboard players set @a[scores={lb_machine=1..}] lb_machine 0'])
    put('lobby_hud',old('lobby_hud')+'execute in '+dim+' run effect give @a[distance=0..,tag=!in_game] minecraft:saturation 1 20 true\n')
    # Target a single player's arena menu without changing signs in the combat world.
    for n in ['btn_toggle_mode','btn_toggle_players']:
        put(n,old(n).replace(fn('update_signs'),pub+fn('update_signs')))

    update_arena(f)

for m in sorted(root.glob('instances/Lucky World Invasion Reloaded*/minecraft')):
    for w in [m/'saves/Lucky_Skyblock_Pillars',m/'saves/LA_Verification_Salles']:
        if (w/'datapacks/lucky_arena/data/lucky_arena/functions/world_marker.mcfunction').exists():apply(m,w)
    startup=m/'kubejs/startup_scripts/arena_xp.js'
    if startup.exists() and startup.read_bytes()==(work/'arena_xp.js').read_bytes():startup.unlink()
    for rel,source in [('kubejs/server_scripts/casino_blackjack.js','table.js'),('kubejs/server_scripts/arena_revive.js','arena_revive.js'),('kubejs/server_scripts/arena_lighting.js','arena_lighting.js'),('kubejs/server_scripts/survival_run.js','survival_run.js')]:
        p=m/rel;bak=work/'avant'/m.parent.name/rel
        if p.exists() and not bak.exists():bak.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,bak)
        shutil.copy2(work/source,p)
    mod=m/'mods/lucky-arena-rules.jar'
    bak=work/'avant'/m.parent.name/'mods'/mod.name
    if not bak.exists():bak.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(mod,bak)
    with zipfile.ZipFile(bak) as src,zipfile.ZipFile(mod.with_suffix('.tmp'),'w',zipfile.ZIP_DEFLATED) as dest:
        for name in src.namelist():
            data=src.read(name)
            if name=='lucky_arena_rules.mixins.json':
                meta=json.loads(data);meta['mixins'].append('ArenaXpMixin');data=json.dumps(meta)
            dest.writestr(name,data)
        name='lucky/arena/compat/ArenaXpMixin.class';dest.write(work/'classes'/name,name)
    mod.with_suffix('.tmp').replace(mod)
    print(m.parent.name)
