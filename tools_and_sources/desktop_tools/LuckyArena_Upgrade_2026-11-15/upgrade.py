from pathlib import Path
import json, re, shutil

ROOT = Path(r'C:\Users\JulesR\Desktop\PrismLauncher-Windows-MinGW-w64-Portable-11.0.2\instances')
MAIN = ROOT / 'Lucky World Invasion Reloaded(1)' / 'minecraft'
PACK = MAIN / 'saves/Lucky_Skyblock_Pillars/datapacks/lucky_arena'
FN = PACK / 'data/lucky_arena/functions'

def put(name, text):
    (FN / (name + '.mcfunction')).write_text(text.strip()+'\n', encoding='utf-8')

def comp(text, color='white', **kw):
    return json.dumps(dict(text=text, color=color, **kw), ensure_ascii=False, separators=(',',':'))

# Fix hard parser failures and remove the invalid vanilla PvP gamerule.
p = FN/'btn_toggle_mode.mcfunction'
p.write_text(p.read_text('utf-8-sig').replace('..(-1)', '..-1')+'\nfunction lucky_arena:update_signs\n', 'utf-8')
p = FN/'btn_toggle_players.mcfunction'
p.write_text(p.read_text('utf-8-sig')+'\nfunction lucky_arena:update_signs\n', 'utf-8')
p = FN/'load.mcfunction'
s=p.read_text('utf-8-sig').replace('gamerule pvp true','').replace('tag @a add admin','')
s=s.replace('lb_mode matches 0..','lb_mode matches 0..3').replace('lb_players matches 2..','lb_players matches 2..6')
s+='''
scoreboard objectives add lb_ui dummy
scoreboard players set #button lb_ui 0
scoreboard players set #clock lb_ui 0
scoreboard players enable @a lb_trigger
forceload add -64 -48 79 47
execute unless score #premium lb_ui matches 2 run function lucky_arena:install_premium
'''
put('load',s)
put('install_premium','''
function lucky_arena:build_lobby
scoreboard players set #premium lb_ui 2
execute if score #current lb_state matches 0 run function lucky_arena:lobby_arrival
''')
put('lobby_arrival','''
gamemode adventure @a
tp @a 0.5 152 -7.5 0 0
spawnpoint @a 0 152 -8
tag @a add lb_arrived
item replace entity @a hotbar.0 with minecraft:compass{lb_menu:1b,display:{Name:'{"text":"Lucky Arena • Menu","color":"gold","italic":false}'}} 1
''')

put('tick','''
# State 0 lobby, 1 combat, 2 protected countdown.
execute if score #current lb_state matches 0 as @a[tag=!lb_arrived] run function lucky_arena:join_lobby
execute if score #current lb_state matches 0 as @a[x=24,y=-64,z=-6,dx=54,dy=213,dz=12,gamemode=!spectator] run tp @s 27.5 153 0.5 -90 0
execute if score #current lb_state matches 0 as @a[y=-64,dy=212,gamemode=!spectator] run tp @s 0.5 152 -7.5 0 0
execute if score #current lb_state matches 0 run effect give @a minecraft:resistance 2 255 true
execute if score #current lb_state matches 0 run effect give @a minecraft:weakness 2 255 true
execute if score #current lb_state matches 0 as @a[x=68,y=151,z=-2,dx=5,dy=5,dz=4,tag=!lb_parkour_done] run function lucky_arena:parkour_finish
execute if score #current lb_state matches 1 as @a[tag=in_game,y=-64,dy=89] at @s run function lucky_arena:eliminate_one_player
execute if score #current lb_state matches 1 as @a[tag=in_game,scores={lb_deaths=1..}] at @s run function lucky_arena:eliminate_one_player
execute if score #current lb_state matches 1 run function lucky_arena:check_game_status

# Physical buttons are handled here: no command blocks or OP rights needed.
execute if score #button lb_ui matches 1.. run scoreboard players remove #button lb_ui 1
execute if score #current lb_state matches 0 if score #button lb_ui matches 0 if block -6 153 9 minecraft:stone_button[powered=true] run function lucky_arena:physical_mode
execute if score #current lb_state matches 0 if score #button lb_ui matches 0 if block -2 153 9 minecraft:stone_button[powered=true] run function lucky_arena:physical_players
execute if score #current lb_state matches 0 if score #button lb_ui matches 0 if block 2 153 9 minecraft:stone_button[powered=true] run function lucky_arena:physical_start
execute if score #button lb_ui matches 0 if block 6 153 9 minecraft:stone_button[powered=true] run function lucky_arena:physical_lobby

execute if score #current lb_state matches 0 as @a[scores={lb_trigger=1}] run function lucky_arena:btn_toggle_mode
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=2}] run function lucky_arena:reset
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=3}] run function lucky_arena:start
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=4}] run function lucky_arena:reset
execute as @a[scores={lb_trigger=5}] run function lucky_arena:tp_lobby
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=6}] run function lucky_arena:btn_toggle_players
execute as @a[scores={lb_trigger=7}] run tag @s add lb_open_menu
execute as @a[scores={lb_trigger=8}] run tag @s add lb_open_casino
execute if score #current lb_state matches 0 as @a[scores={lb_trigger=9}] run function lucky_arena:parkour_start
scoreboard players set @a lb_trigger 0
scoreboard players enable @a lb_trigger
scoreboard players add #clock lb_ui 1
execute if score #clock lb_ui matches 20.. run function lucky_arena:lobby_hud
''')
put('join_lobby','''
tag @s add lb_arrived
gamemode adventure @s
tp @s 0.5 152 -7.5 0 0
spawnpoint @s 0 152 -8
item replace entity @s hotbar.0 with minecraft:compass{lb_menu:1b,display:{Name:'{"text":"Lucky Arena • Menu","color":"gold","italic":false}'}} 1
tellraw @s {"text":"✦ LUCKY ARENA  •  Clic droit sur la boussole ou /arena","color":"gold"}
''')
for name, target in [('mode','btn_toggle_mode'),('players','btn_toggle_players'),('start','start'),('lobby','tp_lobby')]:
    put('physical_'+name, 'scoreboard players set #button lb_ui 25\nfunction lucky_arena:'+target)
put('lobby_hud','''
scoreboard players set #clock lb_ui 0
execute if score #current lb_state matches 0 if score #current lb_mode matches 0 run title @a actionbar [{"text":"✦ SKYBLOCK LUCKY","color":"aqua","bold":true},{"text":"   •   ","color":"dark_gray"},{"score":{"name":"#current","objective":"lb_players"},"color":"gold"},{"text":" places   •   Boussole : menu","color":"gray"}]
execute if score #current lb_state matches 0 if score #current lb_mode matches 1 run title @a actionbar {"text":"✦ PILIERS   •   Combat sans arc   •   Boussole : menu","color":"red"}
execute if score #current lb_state matches 0 if score #current lb_mode matches 2 run title @a actionbar {"text":"✦ LUCKY BEDWARS   •   Protégez votre lit   •   Boussole : menu","color":"green"}
execute if score #current lb_state matches 0 if score #current lb_mode matches 3 run title @a actionbar {"text":"✦ CASINO   •   Blackjack au salon ou /casino","color":"gold"}
''')

# Guard against repeated starts and cancel pending countdowns on return.
put('start','''
execute if score #current lb_state matches 0 if score #current lb_mode matches 3 run function lucky_arena:start_casino
execute if score #current lb_state matches 0 unless score #current lb_mode matches 3 run function lucky_arena:start_game
''')
s=(FN/'start_game.mcfunction').read_text('utf-8-sig').replace('set #current lb_state 1','set #current lb_state 2')
for tag,n in [('p4',2),('p2',3),('p5',4),('p3',5),('p6',6)]:
    s=s.replace('tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add '+tag,
        f'execute if score #current lb_players matches {n}.. run tag @r[tag=!p1,tag=!p2,tag=!p3,tag=!p4,tag=!p5,tag=!p6] add {tag}')
# Spawn next to the central chest and on top of the actual pillar (top block Y75).
s=re.sub(r'(tp @a\[tag=p\d\] -?\d+) 87 ',r'\1 76 ',s)
s=s.replace('tp @a[tag=p1] 30 72 0','tp @a[tag=p1] 29.5 71 -0.5').replace('tp @a[tag=p4] -30 72 0','tp @a[tag=p4] -29.5 71 -0.5')
s=re.sub(r'(-?\d+) 72 (-?\d+) (-?\d+) 0',lambda m: f'{int(m[1])+0.5} 71 {int(m[2])+0.5} {m[3]} 0',s)
# A hollow cage, never barriers inside the player's hitbox.
s=re.sub(r'run fill (-?\d+) (\d+) (-?\d+) (-?\d+) (\d+) (-?\d+) minecraft:barrier replace minecraft:air',lambda m:'run fill '+ ' '.join(m.groups())+' minecraft:barrier outline',s)
# Pillar cage must match the pillar's real height.
s=s.replace(' 84 ', ' 75 ').replace(' 90 ', ' 79 ')
put('start_game',s)
for name in ['countdown_2','countdown_1','countdown_go']:
    p=FN/(name+'.mcfunction'); s=p.read_text('utf-8-sig').replace(' 84 ',' 75 ').replace(' 90 ',' 79 ')
    # Scheduled functions cannot continue after a reset.
    put(name+'_active',s)
    put(name,'execute if score #current lb_state matches 2 run function lucky_arena:'+name+'_active')
p=FN/'countdown_go_active.mcfunction'; s=p.read_text('utf-8'); s+='\nscoreboard players set #current lb_state 1\n'; put('countdown_go_active',s)
for name in ['tp_lobby','win','draw','solo_end']:
    p=FN/(name+'.mcfunction'); s=p.read_text('utf-8-sig')
    s='\n'.join('schedule clear lucky_arena:'+n for n in ['countdown_2','countdown_1','countdown_go'])+'\n'+s
    s+='\nfunction lucky_arena:lobby_arrival\n'
    put(name,s)
put('start_casino','''
tp @a -18.5 152 0.5 90 0
tag @a add lb_open_casino
tellraw @a {"text":"✦ Salon Blackjack • Choisissez votre mise dans le menu.","color":"gold"}
''')
put('reset','''
function lucky_arena:clean_arena
function lucky_arena:build_current_islands
tellraw @a {"text":"✦ L'arène du mode sélectionné est prête.","color":"green"}
''')
# Scope entity cleanup to the arena so lobby displays and casino items survive.
p=FN/'clean_arena.mcfunction'; s=p.read_text('utf-8-sig'); s=s.replace('kill @e[type=item]','kill @e[type=item,y=-64,dy=205]').replace('kill @e[type=experience_orb]','kill @e[type=experience_orb,y=-64,dy=205]').replace('kill @e[type=!player,distance=..350,y=75]','kill @e[type=!player,tag=!lb_decor,x=-112,y=-64,z=-112,dx=224,dy=205,dz=224]');put('clean_arena',s)

# Premium floating hub. Every fill stays below the vanilla 32768 block limit.
b=['# Lucky Arena • Premium hub v2','forceload add -64 -48 79 47','kill @e[tag=lb_decor]']
for x in range(-34,35,12): b.append(f'fill {x} 148 -24 {min(x+11,34)} 176 24 air')
b+=['fill -17 149 -15 17 150 15 polished_deepslate','fill -15 151 -13 15 151 13 smooth_quartz','fill -17 151 -15 17 151 -14 polished_blackstone','fill -17 151 14 17 151 15 polished_blackstone','fill -17 151 -13 -16 151 13 polished_blackstone','fill 16 151 -13 17 151 13 polished_blackstone','fill -1 151 -13 1 151 13 polished_deepslate','fill -15 151 -1 15 151 1 polished_deepslate']
for x in [-16,16]:
    for z in range(-14,15): b.append(f'setblock {x} 152 {z} black_stained_glass_pane')
for z in [-14,14]:
    for x in range(-15,16): b.append(f'setblock {x} 152 {z} black_stained_glass_pane')
for x,z in [(-13,-11),(13,-11),(-13,11),(13,11)]:
    b += [f'fill {x-1} 151 {z-1} {x+1} 151 {z+1} polished_blackstone',f'fill {x} 152 {z} {x} 159 {z} quartz_pillar',f'setblock {x} 155 {z} gold_block',f'setblock {x} 160 {z} sea_lantern']
b+=['fill -13 160 -11 13 160 -11 smooth_quartz','fill -13 160 11 13 160 11 smooth_quartz','fill -13 160 -11 -13 160 11 smooth_quartz','fill 13 160 -11 13 160 11 smooth_quartz']
for x in [-10,-5,5,10]:
    for z in [-9,-4,4,9]: b.append(f'setblock {x} 151 {z} sea_lantern')
for x,z in [(-11,-8),(11,-8),(-11,7),(11,7)]:
    b += [f'setblock {x} 152 {z} quartz_bricks',f'setblock {x} 153 {z} flowering_azalea_leaves']
b += ['fill -9 152 10 9 155 10 polished_blackstone','fill -10 156 10 10 156 10 smooth_quartz','fill -9 157 10 9 157 10 gold_block']

def sign(x,y,z,lines,trigger=None,facing='north'):
    texts=[]
    for i,line in enumerate(lines):
        kw={'bold':i==0}
        if trigger:kw['clickEvent']={'action':'run_command','value':f'/trigger lb_trigger set {trigger}'}
        texts.append(comp(line,'gold' if i==0 else 'white',**kw))
    nbt="{is_waxed:1b,front_text:{has_glowing_text:1b,messages:["+','.join("'"+t.replace("'","\\'")+"'" for t in texts)+"]}}"
    return f'setblock {x} {y} {z} minecraft:dark_oak_wall_sign[facing={facing}]'+nbt

for x,lines,trig in [(-6,['MODE','Sky / Piliers','Bedwars / Casino','Changer →'],1),(-2,['JOUEURS','2 à 6 places','Changer →',''],6),(2,['JOUER','Lancer la partie','3 • 2 • 1','Clic pour jouer'],3),(6,['LOBBY','Retour général','Annuler la partie','Revenir →'],5)]:
    b += [f'setblock {x} 153 9 stone_button[facing=north]',sign(x,155,9,lines,trig)]

def display(x,y,z,text,scale=1):
    data=comp(text,'gold',bold=True)
    return f'summon minecraft:text_display {x} {y} {z} '+"{Tags:[\"lb_decor\"],billboard:\"center\",background:0,shadow:1b,view_range:1.5f,text:'"+data+"',transformation:{scale:["+','.join([str(scale)+'f']*3)+"]}}"

b += [display(0.5,159,9.4,'L U C K Y   A R E N A',1.5),display(0.5,157.9,9.4,'SÉLECTION • PRÉPARATION • COMBAT',0.65),display(0.5,154.8,-8,'BIENVENUE AU LOBBY',0.8),display(0.5,154,-8,'Boussole : menu   /arena',0.5)]
# West casino lounge, open passage in the railing.
b += ['fill -30 150 -8 -18 150 8 polished_deepslate','fill -29 151 -7 -16 151 7 dark_oak_planks','fill -17 152 -3 -16 153 3 air','fill -27 152 -3 -23 152 3 dark_oak_planks','fill -27 153 -3 -23 153 3 green_wool','fill -27 154 -3 -23 154 3 green_carpet']
for z in [-5,0,5]:
    b += [f'setblock -21 152 {z} dark_oak_stairs[facing=west]',f'setblock -29 152 {z} dark_oak_stairs[facing=east]']
for x in [-30,-18]:
    for z in [-8,8]: b += [f'fill {x} 151 {z} {x} 157 {z} polished_blackstone',f'setblock {x} 158 {z} sea_lantern']
b += ['fill -30 158 -8 -18 158 -8 dark_oak_planks','fill -30 158 8 -18 158 8 dark_oak_planks',sign(-23,155,0,['BLACKJACK','Ouvrir la table','Mises & cartes','Jouer →'],8,'east'),display(-25,157,0,'♠ LE SALON BLACKJACK ♣',0.85)]
# East access and south viewing deck.
b+=['fill 16 151 -2 25 151 2 smooth_quartz','fill 16 152 -2 16 153 2 air','fill -7 151 -21 7 151 -15 polished_deepslate','fill -6 151 -20 6 151 -15 smooth_quartz','fill -3 152 -14 3 153 -14 air',sign(14,153,0,['PARKOUR','10 sauts','Retour protégé','Départ →'],9,'west')]
b+=['function lucky_arena:build_parkour','function lucky_arena:update_signs','setworldspawn 0 152 -8','spawnpoint @a 0 152 -8']
put('build_lobby','\n'.join(b))

u=[]
for mode,label in enumerate(['SKYBLOCK LUCKY','PILIERS','LUCKY BEDWARS','CASINO BLACKJACK']):
    u.append(f'execute if score #current lb_mode matches {mode} run data modify block -6 155 9 front_text.messages[1] set value '+"'"+comp(label,'aqua',bold=True)+"'")
u.append('data modify block -2 155 9 front_text.messages[1] set value '+"'"+json.dumps({'score':{'name':'#current','objective':'lb_players'},'color':'yellow','bold':True},separators=(',',':'))+"'")
put('update_signs','\n'.join(u))
# Achievable jumps: no two-block vertical jump, max three blocks horizontal.
park=['fill 25 148 -6 77 170 6 air','fill 25 149 -5 76 149 5 barrier','fill 25 151 -2 29 151 2 smooth_quartz']
for i,(x,y,z) in enumerate([(32,151,0),(35,152,0),(38,153,1),(41,154,1),(44,154,-1),(47,155,-1),(50,155,1),(53,154,1),(56,153,0),(59,152,0)]):
    material=['white','yellow','orange','red','purple'][min(i//2,4)]+'_concrete'
    park.append(f'fill {x} {y} {z} {x+1} {y} {z+1} {material}')
park+=['fill 62 151 -2 72 151 2 smooth_quartz','fill 68 151 -2 72 151 2 gold_block',sign(72,153,0,['ARRIVÉE','Parcours terminé','Retour au lobby','Cliquez →'],5,'west')]
put('build_parkour','\n'.join(park))
put('parkour_start','tag @s remove lb_parkour_done\ntp @s 27.5 152 0.5 -90 0')
put('parkour_finish','''
tag @s add lb_parkour_done
title @s title {"text":"PARCOURS RÉUSSI !","color":"gold","bold":true}
playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 0.6 1.2
tellraw @s {"text":"✦ Bravo ! Boussole ou /arena pour revenir au menu.","color":"yellow"}
''')

# Normalize every file; no BOM, broken references or 1.20.2-only commands.
for p in PACK.rglob('*.mcfunction'):
    p.write_text(p.read_text('utf-8-sig'),encoding='utf-8')
print('Datapack premium generated:',len(list(FN.glob('*.mcfunction'))),'functions')
