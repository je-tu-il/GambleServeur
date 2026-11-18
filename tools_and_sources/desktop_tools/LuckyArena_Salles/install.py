from pathlib import Path
import io, json, re, shutil, zipfile

base = Path(__file__).resolve().parent
desktop = base.parent
instances = sorted(desktop.glob('Prism*/instances/Lucky World Invasion Reloaded*/minecraft'))
assert len(instances) == 3
pack = Path('saves/Lucky_Skyblock_Pillars/datapacks/lucky_arena')
fs = Path('data/lucky_arena/functions')
js = Path('kubejs/server_scripts/casino_blackjack.js')
skin = Path('resourcepacks/Lucky_Arena_Premium.zip')
for m in instances:
    backup = base/'avant'/m.parent.name
    if not backup.exists():
        for rel in (pack, js, skin):
            dest = backup/rel
            dest.parent.mkdir(exist_ok=True, parents=True)
            if rel == pack: shutil.copytree(m/rel, dest)
            else: shutil.copy2(m/rel, dest)
source = base/'avant'/instances[0].parent.name/pack/fs
files = {p.stem:p.read_text('utf-8') for p in source.glob('*.mcfunction')}
def put(name, lines):
    files[name] = (lines if isinstance(lines,str) else '\n'.join(lines)).strip()+'\n'
def fn(name): return 'function lucky_arena:'+name
def msg(t): return json.dumps({'text':t,'color':'gold'},ensure_ascii=False)
def display(x,y,z,t,tag):
    scale='0.72f' if tag=='la_label' else '1f'
    transform='transformation:{left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],translation:[0f,0f,0f],scale:['+','.join([scale]*3)+']}'
    return f"summon text_display {x} {y} {z} "+'{Tags:["la_room","'+tag+'"],billboard:"center",alignment:"center",brightness:{sky:15,block:15},'+transform+',background:1611866652,line_width:240,text:'+repr(msg(t))+'}'
compass = next(l for l in files['join_lobby'].splitlines() if l.startswith('item replace'))
roles = ['in_game','dead','lb_casino','lb_course','lb_ready','lb_parkour_done','lb_open_casino'] + ['p'+str(i) for i in range(1,7)]
put('join_lobby', ['tag @s remove '+t for t in roles]+['tag @s add lb_arrived','scoreboard players reset @s lb_deaths','clear @s','effect clear @s','gamemode adventure @s','spawnpoint @s 0 152 -8','tp @s 0.5 152 -7.5 0 0',compass])
put('tp_lobby',fn('join_lobby'))
put('lobby_arrival','execute as @a[tag=!lb_casino,tag=!lb_course,tag=!in_game] run '+fn('join_lobby'))
put('perma_death',['tellraw @a[tag=in_game] [{"selector":"@s"},{"text":" quitte le combat.","color":"gold"}]',fn('join_lobby')])
for n in ('win','solo_end','draw'):
    before = files[n].split('tag @a remove in_game')[0]
    put(n,before.replace('@a ','@a[tag=in_game] ')+'execute as @a[tag=in_game] run '+fn('join_lobby')+'\n'+fn('clean_arena'))
put('ready', ['execute if score #current lb_state matches 0 if entity @s[tag=!lb_course,tag=!lb_casino,tag=!in_game] run tag @s add lb_ready','execute if entity @s[tag=lb_ready] run tellraw @s '+msg('Inscription confirmée. Un inscrit peut lancer depuis le panneau ou /arena.')])
put('start',['execute if score #current lb_state matches 0 if entity @s[tag=!lb_course,tag=!lb_casino,tag=!in_game] run tag @s add lb_ready','execute if score #current lb_state matches 0 if entity @s[tag=lb_ready] run '+fn('start_game')])
s=files['start_game']
s=s[:s.index('# 3.')] + s[s.index('# Assigner'):]; s=s.replace('@r[tag=!p1','@r[tag=lb_ready,tag=!p1')
s=s.replace('# Compter', '\n'.join(['clear @a[tag=in_game]','effect clear @a[tag=in_game]','scoreboard players reset @a[tag=in_game] lb_deaths','tag @a[tag=in_game] remove lb_ready','execute unless score #current lb_mode matches 1 run give @a[tag=in_game] bow','execute unless score #current lb_mode matches 1 run give @a[tag=in_game] arrow 3'])+'\n# Compter').replace('gamemode spectator @a[tag=!in_game]','')
put('start_game',s)
put('reset','execute if score #current lb_state matches 0 run '+fn('clean_arena')+'\nexecute if score #current lb_state matches 0 run '+fn('build_current_islands'))
put('btn_toggle_mode',files['btn_toggle_mode'].replace('matches 4..','matches 3..'))
put('start_casino','tag @s add lb_open_casino')
put('physical_lobby',fn('join_lobby'))
put('install_premium',[fn('build_lobby'),'scoreboard players set #premium lb_ui 4','execute as @a[tag=!in_game] run '+fn('join_lobby')])
put('load',files['load'].replace('matches 3 run function lucky_arena:install','matches 4 run function lucky_arena:install').replace('matches 0..3','matches 0..2').replace('spawnpoint @a 0 152 0',''))
menu = []
for title, choices in [('LUCKY ARENA',[('Mode',1),('Places',6),('S’inscrire',10),('Lancer',3)]),('DESTINATIONS',[('Parkour',9),('Casino',8),('Retour personnel',5)])]:
    parts=[{'text':title+'  ','color':'gold','bold':True}]
    for label,code in choices: parts.extend([{'text':'['+label+']','color':'aqua','clickEvent':{'action':'run_command','value':f'/trigger lb_trigger set {code}'}},{'text':'  '}])
    menu.append('tellraw @s '+json.dumps(parts,ensure_ascii=False))
put('menu',menu)
put('parkour_start',[fn('join_lobby'),'tag @s add lb_course','scoreboard players set @s lb_cp 0','tp @s 27.5 152 0.5 -90 0','tellraw @s '+msg('Les arches turquoise et améthyste enregistrent ton passage. Le filet te ramène au dernier relais.')])
# Three legs with increasing elevation, lateral turns and different landing widths.
path=[(27,151,0,2),(31,151,0,1),(34,152,1,1),(37,152,3,1),(40,153,4,1),(43,153,3,1),(46,154,1,1),(49,154,0,2),
      (52,154,-2,1),(54,155,-4,1),(56,155,-7,1),(58,156,-9,1),(61,156,-9,1),(64,157,-8,1),(67,157,-6,2),
      (70,157,-4,1),(71,158,-1,1),(70,158,2,1),(68,159,4,1),(68,159,7,1),(71,160,9,1),(74,160,9,2)]
course=['fill 24 148 -13 78 167 13 air','fill 24 149 -13 78 149 13 light_blue_stained_glass']
for i,(x,y,z,size) in enumerate(path):
    block = 'gold_block' if i==21 else ('prismarine_bricks' if i<8 else 'purpur_block' if i<15 else 'cut_copper')
    if size==2:
        course.extend([f'fill {x-1} {y} {z-1} {x+1} {y} {z+1} {block}',f'setblock {x} {y} {z} sea_lantern'])
        for side in (-2,2): course.append(f'fill {x} {y} {z+side} {x} {y+3} {z+side} {block}')
        course.append(f'fill {x} {y+4} {z-2} {x} {y+4} {z+2} {block}')
    else: course.append(f'setblock {x} {y} {z} {block}')
put('build_parkour',course)
put('parkour_finish',['tag @s add lb_parkour_done','title @s title '+msg('Parcours terminé !'),'tellraw @s '+json.dumps({'text':'[ Revenir au lobby ]','color':'aqua','clickEvent':{'action':'run_command','value':'/trigger lb_trigger set 5'}})])
put('rescue',['execute if score @s lb_cp matches 0 run tp @s 27.5 152 0.5 -90 0','execute if score @s lb_cp matches 1 run tp @s 49.5 155 0.5 -90 0','execute if score @s lb_cp matches 2 run tp @s 67.5 158 -5.5 -90 0'])
ordinary='tag=!lb_casino,tag=!in_game'
tick=['execute as @a[tag=!lb_arrived,tag=!in_game] run '+fn('join_lobby'),
      'execute as @a[tag=lb_course] at @s unless entity @s[y=151,dy=170] run '+fn('rescue'),
      'execute as @a[tag=!lb_course,'+ordinary+'] at @s unless entity @s[y=148,dy=172] run '+fn('join_lobby'),
      'execute as @a[tag=lb_casino] at @s unless entity @s[x=-100,y=191,z=-11,dx=44,dy=14,dz=22] run tp @s -77.5 193 -6.5 0 0']
for cp,i in enumerate([7,14],1):
    x,y,z,_=path[i]
    tick += [f'execute as @a[tag=lb_course,x={x-1},y={y+1},z={z-1},dx=2,dy=1,dz=2,scores={{lb_cp={cp-1}}}] run '+fn('checkpoint'+str(cp))]
    put('checkpoint'+str(cp),[f'scoreboard players set @s lb_cp {cp}','title @s actionbar '+msg(f'Relais {cp}/2 enregistré')])
tick+=['execute as @a[tag=lb_course,tag=!lb_parkour_done,x=73,y=161,z=8,dx=2,dy=1,dz=2] run '+fn('parkour_finish')]
tick +=[l for l in files['tick'].splitlines() if l.startswith('execute if score #current lb_state matches 1')]
tick+=['execute unless score #current lb_state matches 0 as @a[scores={lb_trigger=3}] run tellraw @s '+msg('Une manche est déjà en cours. Le départ sera disponible à sa fin.')]
for code,n in [(1,'btn_toggle_mode'),(3,'start'),(5,'join_lobby'),(6,'btn_toggle_players'),(7,'menu'),(8,'start_casino'),(9,'parkour_start'),(10,'ready')]:
    guard='if score #current lb_state matches 0 ' if code in (1,2,3,4,6,10) else ''
    tick.append(f'execute as @a[scores={{lb_trigger={code}}}] {guard}run '+fn(n))
tick+=['scoreboard players set @a[scores={lb_trigger=1..}] lb_trigger 0','scoreboard players enable @a lb_trigger']
# Count occupied inventory entries (list length), then require exactly one marked compass in hotbar slot zero.
tick.append('execute as @a['+ordinary+'] store result score @s lb_items run data get entity @s Inventory')
tick += ['execute as @a['+ordinary+'] unless score @s lb_items matches 1 run '+fn('kit_lobby'),'execute as @a['+ordinary+'] unless data entity @s Inventory[{Slot:0b,id:"minecraft:compass",Count:1b,tag:{lb_menu:1b}}] run '+fn('kit_lobby'),'clear @a[tag=in_game] minecraft:compass{lb_menu:1b}','scoreboard players add #clock lb_ui 1','execute if score #clock lb_ui matches 20.. run '+fn('lobby_hud')]
put('kit_lobby',['clear @s',compass])
put('lobby_hud',files['lobby_hud'].replace('title @a ','title @a[tag=!in_game,tag=!lb_casino,tag=!lb_course] '))
put('tick',tick)
put('load','scoreboard objectives add lb_cp dummy\nscoreboard objectives add lb_items dummy\n'+files['load'])
room=['fill -99 192 -10 -57 202 9 polished_deepslate hollow','fill -98 192 -9 -58 192 8 dark_oak_planks','fill -98 193 3 -58 193 6 green_concrete','fill -98 194 3 -58 194 6 green_carpet','fill -98 193 1 -58 193 1 polished_blackstone_bricks','fill -98 194 1 -58 194 1 polished_blackstone_bricks','fill -96 201 -7 -60 201 6 tinted_glass','kill @e[type=text_display,tag=la_room]']
for idx in range(6):
    x=-94+idx*6
    room.extend([f'setblock {x} 192 -3 gold_block',f'fill {x-1} 200 -4 {x+1} 200 -4 ochre_froglight',f'fill {x-1} 197 8 {x+1} 197 8 sea_lantern',f'fill {x-2} 194 3 {x+2} 194 3 green_carpet',f'setblock {x} 193 1 ochre_froglight',f'fill {x-2} 193 8 {x-2} 199 8 chiseled_quartz_block',display(x+0.5,195.7,1.5,'Place '+str(idx+1),'la_seat'+str(idx))])
    for off,label in enumerate(['Tirer','Rester','Doubler','Séparer']):
        bx=x-1+off
        room.extend([f'setblock {bx} 194 0 stone_button[face=wall,facing=north]',display(bx+.5,194.8,.5,label,'la_label')])
room.extend([display(-78,198,4,'Croupier','la_dealer'),display(-78,196,-8,'♠ SALON DES SIX   •   /lobby pour sortir','la_label')])
put('build_casino',room)
put('build_lobby',files['build_lobby'].replace('Retour général','Retour personnel').replace('Annuler la partie','Quitter seul').replace('10 sauts','21 sauts').replace('Bedwars / Casino','Bedwars').replace('spawnpoint @a 0 152 -8','')+fn('build_casino'))
for m in instances:
    for name,s in files.items(): (m/pack/fs/(name+'.mcfunction')).write_text(s,encoding='utf-8')
    shutil.copy2(base/'table.js',m/js)
    with zipfile.ZipFile(base/'avant'/m.parent.name/skin) as old, zipfile.ZipFile(m/skin,'w',zipfile.ZIP_DEFLATED) as new:
        for item in old.infolist(): new.writestr(item,old.read(item))
        for lang in ('fr_fr','en_us'):
            new.writestr(f'assets/luckytweaks/lang/{lang}.json',json.dumps({'luckytweaks.msg.died':'','luckytweaks.msg.down':'%1$s est au sol. Réanimez-le !' if lang=='fr_fr' else '%1$s is down. Revive them!'}))
print('Installed in',len(instances),'instances')
