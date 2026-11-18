var frames=0,step=0
PlayerEvents.tick(e=>{
 var p=e.player,s=p.server
 if(++frames%20 || step>=33 || s.runCommandSilent('scoreboard players get #qa6 lb_ui')!==166 || s.runCommandSilent('scoreboard players get #premium lb_ui')!==6)return
 step++
 function run(c){return s.runCommandSilent('execute as '+p.uuid+' at @s run '+c)}
 function ck(name,c){console.info('QA6 '+name+' = '+run(c))}
 if(step===1){run('function lucky_arena:join_lobby');run('arena')}
 if(step===2){ck('menu','execute if entity @s[tag=lb_gui]');p.closeMenu();ck('salon','execute if dimension lucky_arena:salon if block 0 151 0 polished_deepslate');run('scoreboard players set #current lb_mode 1');run('function lucky_arena:start')}
 if(step===6){ck('game','execute if dimension minecraft:overworld if entity @s[tag=in_game] if score #current lb_state matches 1');var api=Java.loadClass('com.lwi.luckytweaks.api.LuckyTweaksApi');var xp=Java.loadClass('com.lwi.luckyxp.xp.BreakXp');var loc=Java.loadClass('net.minecraft.resources.ResourceLocation');xp.onBroken(p,new loc('lucky:lucky_block'),p.blockPosition(),0);xp.onLegendaryDrop(p,p.blockPosition());ck('nativeXP','execute if score @s lb_earned matches 8');run('tp @s 30 20 0')}
 if(step===7){ck('spec','execute if entity @s[tag=lb_watch,gamemode=spectator] if score #current lb_state matches 3')}
 if(step===12){ck('returned','execute if dimension lucky_arena:salon if score #current lb_state matches 0');run('casino')}
 if(step===14){ck('compass','execute if data entity @s Inventory[{Slot:8b,tag:{lb_menu:1b}}]');ck('nuggets','execute if data entity @s Inventory[{Slot:0b,Count:64b}]');ck('ingots','execute if data entity @s Inventory[{Slot:1b,id:"minecraft:gold_ingot"}]');ck('wheel','execute if block -88 194 -27 stone_button if entity @e[tag=la_wheel,limit=1]');run('function lucky_arena:parkour_start')}
 if(step>=15 && step<=21){var k=step-14;run('tp @s '+(k%2?81.5:27.5)+' 154 '+(9*k+0.5))}
 if(step===22){ck('ordered','execute if score @s lb_route matches 7');run('tp @s 27.5 154 63.5')}
 if(step===23){ck('finish','execute if entity @s[tag=lb_parkour_done]');run('function lucky_arena:join_lobby');run('function lucky_arena:start')}
 if(step===28){run('scoreboard players set #total_players lb_alive 2')}
 if(step===29){ck('winner','execute if score #current lb_state matches 3 if entity @s[tag=lb_match,in_game=1]'.replace('in_game=1','tag=in_game'))}
 if(step===33){console.info('QA6 COMPLETE');p.closeMenu()}
})

