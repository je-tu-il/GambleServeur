var qTicks=0
PlayerEvents.tick(e=>{
 var p=e.player,s=p.server
 if(++qTicks%20 || qTicks>280 || s.runCommandSilent('scoreboard players get #test8 lb_ui')!==807)return
 function cmd(c){return s.runCommandSilent('execute as '+p.uuid+' at @s run '+c)}
 function log(t){console.info('JETONS8 '+t)}
 if(qTicks===20){cmd('function lucky_arena:join_lobby');cmd('casino');cmd('tag @s add lb_arcade');cmd('tp @s -87.5 193 -24 180 0')}
 if(qTicks===40){log('main='+p.mainHandItem+' position='+p.x+','+p.z);cmd('give @s compass{lb_menu:1b} 5')}
 if(qTicks===60){cmd('execute in lucky_arena:salon run tp @s -87.5 193 -24.5 180 0');log('rouge coords '+p.x+' '+p.y+' '+p.z+' rotation='+p.yRot+' native='+cmd('data get entity @s Rotation[0] 100')+' floor='+cmd('execute if block -88 192 -25 dark_oak_planks'));log('compasses='+cmd('clear @s compass{lb_menu:1b} 0')+' slot9='+cmd('execute if data entity @s Inventory[{Slot:8b,Count:1b,id:"minecraft:compass"}]'));cmd('item replace entity @s hotbar.0 with gold_nugget{la_chip:1b} 7');} if(qTicks===80){log('drop rouge='+p.drop(true))}
 if(qTicks===100){cmd('tp @s -69.5 193 -24 180 0');cmd('item replace entity @s hotbar.0 with gold_nugget{la_chip:1b} 4');log('machine coords '+p.x+' '+p.y+' '+p.z+' rotation='+p.yRot+' native='+cmd('data get entity @s Rotation[0] 100'));} if(qTicks===120){log('drop machine='+p.drop(true))}
 if(qTicks===140){cmd('tp @s -85.5 193 -24.5 180 18');cmd('item replace entity @s hotbar.0 with gold_nugget{la_chip:1b} 3')} if(qTicks===160){log('drop noir='+p.drop(true))} if(qTicks===180){log('items au sol='+cmd('execute if entity @e[type=item,nbt={Item:{tag:{la_chip:1b}}},distance=..12]'));cmd('function lucky_arena:join_lobby');log('fin')}
})