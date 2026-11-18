from pathlib import Path
from PIL import Image, ImageDraw
import json, zipfile, io
MC=Path(r'C:\Users\JulesR\Desktop\PrismLauncher-Windows-MinGW-w64-Portable-11.0.2\instances\Lucky World Invasion Reloaded(1)\minecraft')
FN=MC/'saves/Lucky_Skyblock_Pillars/datapacks/lucky_arena/data/lucky_arena/functions'
p=FN/'build_lobby.mcfunction';s=p.read_text('utf8')
# Layered roof frame and transparent skylight.
deco=['# Architectural finishing: skylight, alcoves, gardens, seating']
deco+=['fill -12 161 -10 12 161 10 light_blue_stained_glass','fill -13 161 -11 13 161 -11 polished_blackstone_slab','fill -13 161 11 13 161 11 polished_blackstone_slab','fill -13 161 -11 -13 161 11 polished_blackstone_slab','fill 13 161 -11 13 161 11 polished_blackstone_slab','fill -4 161 -4 4 161 4 air']
# Central floating chandelier, safely above walking height.
for x,z in [(-3,-3),(3,-3),(-3,3),(3,3)]:
    deco += [f'setblock {x} 159 {z} chain',f'setblock {x} 158 {z} lantern[hanging=true]']
deco+=['fill -3 160 -3 3 160 -3 gold_block','fill -3 160 3 3 160 3 gold_block','fill -3 160 -3 -3 160 3 gold_block','fill 3 160 -3 3 160 3 gold_block','setblock 0 159 0 sea_lantern','setblock 0 158 0 end_rod']
for side in [-1,1]:
    for z in [-7,5]:
        x=side*10
        deco += [f'fill {x-1} 152 {z-1} {x+1} 152 {z+1} quartz_bricks',f'fill {x-1} 153 {z-1} {x+1} 153 {z+1} moss_block',f'setblock {x} 154 {z} azalea_leaves',f'setblock {x} 155 {z} flowering_azalea_leaves',f'setblock {x} 156 {z} lantern']
    x=side*6
    for z in [-5,4]:
        deco += [f'fill {x-1} 152 {z} {x+1} 152 {z} dark_oak_stairs[facing={"north" if z<0 else "south"}]']
    x=side*13
    deco += [f'fill {x} 153 -4 {x} 156 -4 chiseled_quartz_block',f'fill {x} 153 4 {x} 156 4 chiseled_quartz_block',f'fill {x} 157 -4 {x} 157 4 smooth_quartz',f'setblock {x} 155 0 gold_block',f'setblock {x} 156 0 lantern']
# Illuminated inlaid lanes and a more finished viewing terrace.
for z in [-12,-10,-8,-6,-4,0,2,4,6,8]:
    for x in [-2,2]:deco.append(f'setblock {x} 151 {z} gilded_blackstone')
for x in range(-6,7):deco.append(f'setblock {x} 152 -21 black_stained_glass_pane')
deco+=['fill -7 152 -21 -7 152 -15 black_stained_glass_pane','fill 7 152 -21 7 152 -15 black_stained_glass_pane']
# Casino border, booth awning and wall lamps.
deco+=['fill -30 152 -8 -18 152 -8 dark_oak_fence','fill -30 152 8 -18 152 8 dark_oak_fence','fill -30 152 -8 -30 152 8 dark_oak_fence','fill -30 159 -8 -18 159 8 dark_oak_slab','fill -28 159 -6 -20 159 6 green_stained_glass','setblock -25 157 -5 lantern[hanging=true]','setblock -25 157 5 lantern[hanging=true]']
# Wider sign panels mounted at reachable height, title above them.
deco += ['fill -9 155 9 9 155 9 air']
for x in [-6,-2,2,6]:
    # Move original sign down one block; buttons stay at Y153.
    lines=[l for l in s.splitlines() if l.startswith(f'setblock {x} 155 9 minecraft:dark_oak_wall_sign')]
    if lines:deco.append(lines[0].replace(f'{x} 155 9',f'{x} 154 9',1))
s=s.replace('function lucky_arena:build_parkour','\n'.join(deco)+'\nfunction lucky_arena:build_parkour')
s=s.replace('0.5 159 9.4','0.5 158.5 9.4').replace('scale:[1.5f,1.5f,1.5f]','scale:[3f,3f,3f]')
s=s.replace('0.5 157.9 9.4','0.5 157.4 9.4').replace('scale:[0.65f,0.65f,0.65f]','scale:[1.2f,1.2f,1.2f]')
p.write_text(s,'utf8')
p=FN/'update_signs.mcfunction';s=p.read_text('utf8').replace('155 9','154 9');p.write_text(s,'utf8')

# Chest GUI skin: navy, brass, a crisp grid. This is a local, reversible resource pack.
im=Image.new('RGBA',(256,256),(0,0,0,0));d=ImageDraw.Draw(im)
navy=(18,24,34);rim=(48,56,68);gold=(189,150,73);ink=(11,16,24)
for box in [(0,0,175,124),(0,126,175,221)]:
    d.rounded_rectangle(box,radius=3,fill=navy,outline=gold,width=1)
    x0,y0,x1,y1=box;d.rectangle((x0+2,y0+2,x1-2,y1-2),outline=rim,width=1)
def slot(x,y):
    d.rectangle((x,y,x+17,y+17),fill=(29,37,50),outline=(65,73,85))
    d.rectangle((x+1,y+1,x+16,y+16),fill=ink)
    d.line((x+2,y+16,x+16,y+16),fill=(35,44,57))
for r in range(6):
    for c in range(9):slot(7+c*18,17+r*18)
for r in range(3):
    for c in range(9):slot(7+c*18,139+r*18)
for c in range(9):slot(7+c*18,197)
d.line((7,14,168,14),fill=gold)
for x in [7,168]:d.rectangle((x,130,x+1,134),fill=gold)
d.line((12,132,73,132),fill=rim);d.line((102,132,163,132),fill=rim)
d.polygon([(87,128),(91,132),(87,136),(83,132)],fill=gold)
bio=io.BytesIO();im.save(bio,format='PNG')
pack=MC/'resourcepacks/Lucky_Arena_Premium.zip';pack.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(pack,'w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('pack.mcmeta',json.dumps({'pack':{'pack_format':15,'description':'Lucky Arena • Premium interface'}}))
    z.writestr('assets/minecraft/textures/gui/container/generic_54.png',bio.getvalue())
    for lang in ['en_us','fr_fr']:
        z.writestr(f'assets/minecraft/lang/{lang}.json',json.dumps({'container.inventory':' '},ensure_ascii=False))
im.save(Path(__file__).parent/'premium_gui_preview.png')
print('Architecture and premium GUI resource pack ready.')
