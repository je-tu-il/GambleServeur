from pathlib import Path
import json, re, shutil, hashlib, tomllib
ROOT=Path(r'C:\Users\JulesR\Desktop\PrismLauncher-Windows-MinGW-w64-Portable-11.0.2\instances')
TASK=Path(__file__).parent
MAIN=ROOT/'Lucky World Invasion Reloaded(1)'/'minecraft'
INSTANCES=['Lucky World Invasion Reloaded(1)','Lucky World Invasion Reloaded 2','Lucky World Invasion Reloaded 3']
packrel=Path('saves/Lucky_Skyblock_Pillars/datapacks/lucky_arena')

def write(p,s):p.write_text(s,encoding='utf-8')

for inst in INSTANCES:
    mc=ROOT/inst/'minecraft'
    backup=TASK/'backup'/inst
    if not (backup/'options.txt').exists():shutil.copy2(mc/'options.txt',backup/'options.txt')
    if mc!=MAIN:
        shutil.copytree(MAIN/packrel,mc/packrel,dirs_exist_ok=True)
    shutil.copy2(TASK/'arena_premium.js',mc/'kubejs/server_scripts/casino_blackjack.js')
    (mc/'resourcepacks').mkdir(exist_ok=True)
    if mc!=MAIN:shutil.copy2(MAIN/'resourcepacks/Lucky_Arena_Premium.zip',mc/'resourcepacks/Lucky_Arena_Premium.zip')
    cfg=mc/'config'
    p=cfg/'xaerominimap.txt';s=p.read_text('utf-8-sig')
    for key in ['minimap','showWaypoints','showIngameWaypoints','deathpoints','oldDeathpoints']:
        s=re.sub(r'(?m)^'+key+r':.*$',key+':false',s)
    write(p,s)
    # Xaero 2026 uses profiles; the legacy text file alone is ignored.
    for p in (cfg/'xaero/minimap/profiles').glob('*.cfg'):
        s=p.read_text('utf-8-sig')
        for key in ['display_minimap','display_radar','waypoints_in_world','waypoints_on_minimap','deathpoints','old_deathpoints','tracked_players_in_world']:
            s=re.sub(r'(?m)^'+key+r'\s*=.*$',key+' = false',s)
        write(p,s)
    p=cfg/'luckystats_hud.json';data=json.loads(p.read_text('utf-8-sig'));data['globalEnabled']=False;write(p,json.dumps(data,ensure_ascii=False,indent=2))
    p=cfg/'inventoryhud-client.toml';s=p.read_text('utf-8-sig')
    for key in ['showArmor','showMain','showOff','showEmpty','showHiddenEffects','Potions']:
        s=re.sub(r'(?m)^(\s*'+key+r'\s*=\s*).*$',r'\g<1>false',s)
    write(p,s)
    p=cfg/'improvedmobs/client.toml';s=p.read_text('utf-8-sig').replace('"Show Difficulty" = true','"Show Difficulty" = false');write(p,s)
    # A calmer screen; world information is available on demand through Jade's key.
    p=cfg/'jade/jade.json'
    if p.exists():
        s=p.read_text('utf-8-sig')
        s=re.sub(r'("displayTooltip"\s*:\s*)true',r'\g<1>false',s)
        write(p,s)
    p=mc/'options.txt';s=p.read_text('utf-8-sig')
    match=re.search(r'(?m)^resourcePacks:(.*)$',s)
    packs=json.loads(match[1]);name='file/Lucky_Arena_Premium.zip'
    if name not in packs:packs.append(name)
    s=s[:match.start(1)]+json.dumps(packs,ensure_ascii=False,separators=(',',':'))+s[match.end(1):]
    s=re.sub(r'(?m)^lang:.*$','lang:fr_fr',s)
    write(p,s)
    # Validate edited TOML before the next launch.
    for rel in ['inventoryhud-client.toml','improvedmobs/client.toml','luckytweaks-client.toml']:
        tomllib.loads((cfg/rel).read_text('utf-8-sig'))
    print('Installed and config checked:',inst)

# Validate pack references, JSON and fill volumes independently of Minecraft.
pack=MAIN/packrel;functions=pack/'data/lucky_arena/functions';errors=[]
for p in functions.glob('*.mcfunction'):
    raw=p.read_bytes()
    if raw.startswith(b'\xef\xbb\xbf'):errors.append(f'BOM: {p.name}')
    for i,line in enumerate(raw.decode('utf-8').splitlines(),1):
        if line.startswith('#'):continue
        for target in re.findall(r'(?:function|schedule clear) lucky_arena:([\w/]+)',line):
            if not (functions/(target+'.mcfunction')).exists():errors.append(f'{p.name}:{i}: missing {target}')
        if re.search(r'\b[xyz]=[-\d.]+\.\.',line):errors.append(f'{p.name}:{i}: invalid selector range')
        m=re.search(r'\bfill (-?\d+) (-?\d+) (-?\d+) (-?\d+) (-?\d+) (-?\d+)',line)
        if m:
            coords=list(map(int,m.groups()));volume=1
            for axis in range(3):volume*=abs(coords[axis]-coords[axis+3])+1
            if volume>32768:errors.append(f'{p.name}:{i}: fill volume {volume}')
for p in list(pack.rglob('*.json'))+[pack/'pack.mcmeta']:json.loads(p.read_text('utf8'))
if errors:raise SystemExit('\n'.join(errors))
for inst in INSTANCES[1:]:
    for p in pack.rglob('*'):
        if p.is_file():assert p.read_bytes()==(ROOT/inst/'minecraft'/packrel/p.relative_to(pack)).read_bytes(),p
print('PASS: JSON, UTF-8, function references, fill limits, identical datapacks in all three instances.')
