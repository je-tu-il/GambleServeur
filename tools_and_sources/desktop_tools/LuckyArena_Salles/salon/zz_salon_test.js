var frames=0,n=0
PlayerEvents.tick(e=>{
 var p=e.player,s=p.server
 if(++frames%20 || n>=24 || s.runCommandSilent('scoreboard players get #qa7 lb_ui')!==167 || s.runCommandSilent('scoreboard players get #premium lb_ui')!==7)return
 n++
 function run(c){return s.runCommandSilent('execute as '+p.uuid+' at @s run '+c)}
 function chk(name,c){console.info('QA7 '+name+' '+run(c))}
 function bal(){return JSON.parse(String(s.persistentData.luckySix)).bank[String(p.uuid)]}
 if(n===1){run('function lucky_arena:join_lobby');run('casino');run('tag @s add lb_arcade');run('execute in lucky_arena:salon run tp @s -76.5 193 -25.5 180 0')}
 if(n===2){console.info('QA7 location '+p.x+' '+p.y+' '+p.z+' '+p.level.dimension+' '+p.tags);chk('slot sign','execute if block -77 194 -28 minecraft:oak_wall_sign if block -75 194 -28 minecraft:lever if entity @e[tag=la_slot0,limit=1]');console.info('QA7 balance before '+bal());console.info('QA7 trigger '+run('trigger lb_machine set 1'))}
 if(n===3){var hand=Java.loadClass('net.minecraft.world.InteractionHand').MAIN_HAND;var dir=Java.loadClass('net.minecraft.core.Direction').UP;var pos=new (Java.loadClass('net.minecraft.core.BlockPos'))(-77,194,-27);var hit=new (Java.loadClass('net.minecraft.world.phys.BlockHitResult'))(new (Java.loadClass('net.minecraft.world.phys.Vec3'))(-76.5,194.2,-26.5),dir,pos,false);p.gameMode.useItemOn(p,p.level,p.mainHandItem,hand,hit);console.info('QA7 physical slot balance '+bal())} if(n===4){console.info('QA7 balance after '+bal());chk('slot spun','execute unless entity @e[tag=la_slot0,nbt={text:\'{"text":"XXX"}\'}]');run('function lucky_arena:join_lobby');run('scoreboard players set #current lb_mode 2');run('function lucky_arena:start')}
 if(n===8){chk('bed alive','execute if score #bed1 lb_ui matches 1');run('give @s diamond');run('tp @s 30 12 0')}
 if(n===9){chk('void inventory','execute if entity @s[tag=in_game] unless data entity @s Inventory[{id:"minecraft:diamond"}]');run('setblock 39 71 1 air')}
 if(n===10){chk('bed latched','execute if score #bed1 lb_ui matches 2');run('setblock 38 71 1 red_bed[facing=east,part=foot]');run('setblock 39 71 1 red_bed[facing=east,part=head]')}
 if(n===11){chk('cannot restore','execute unless block 39 71 1 #minecraft:beds');run('tp @s 30 12 0')}
 if(n===12)chk('final loss','execute if entity @s[tag=lb_watch,gamemode=spectator]')
 if(n===18){chk('restored lobby','execute if dimension lucky_arena:salon if score #current lb_state matches 0');console.info('QA7 COMPLETE')}
})
