var qaStep=0,qaTicks=0
PlayerEvents.tick(e=>{
 var p=e.player,s=p.server
 if(++qaTicks%20 || qaStep>=18 || s.runCommandSilent('scoreboard players get #trial lb_ui')!==41)return
 var run=c=>s.runCommandSilent('execute as '+p.uuid+' at @s run '+c)
 var check=(label,cmd)=>console.info('LA-QA '+label+' = '+run(cmd))
 qaStep++
 if(qaStep===14){run("function lucky_arena:join_lobby");run("kill @s")}
 if(qaStep===17){check("deathKit","execute if entity @s[y=151,dy=4,gamemode=adventure] if data entity @s Inventory[{Slot:0b,tag:{lb_menu:1b}}]")}
 if(qaStep===1){run('function lucky_arena:join_lobby');run('give @s diamond 4')}
 if(qaStep===2){check('kit','execute unless data entity @s Inventory[{id:"minecraft:diamond"}] if data entity @s Inventory[{tag:{lb_menu:1b}}]');run('clear @s')}
 if(qaStep===3){check('restore','execute if data entity @s Inventory[{tag:{lb_menu:1b}}]');run('function lucky_arena:start')}
 if(qaStep===4){check('countdown','execute if score #current lb_state matches 2 if entity @s[tag=in_game] unless data entity @s Inventory[{tag:{lb_menu:1b}}]');run('function lucky_arena:start');run('function lucky_arena:reset')}
 if(qaStep===7){check('combat','execute if score #current lb_state matches 1');run('function lucky_arena:join_lobby');check('personal','execute if score #current lb_state matches 1 unless entity @s[tag=in_game]')}
 if(qaStep===8){run('scoreboard players set #current lb_state 2');run('tp @s 0 143 0')}
 if(qaStep===9){check('fallLocked','execute if entity @s[y=151,dy=4]');run('function lucky_arena:parkour_start');run('tp @s 49.5 155 0.5')}
 if(qaStep===10){run('tp @s 50 146 0')}
 if(qaStep===11){check('checkpoint','execute if score @s lb_cp matches 1 if entity @s[x=48,y=154,z=-1,dx=3,dy=3,dz=3]');run('tag @s add lb_open_casino')}
 if(qaStep===13){check('casino','execute if entity @s[tag=lb_casino,x=-95,y=192,z=-4,dx=3,dy=3,dz=3] if data entity @s Inventory[{tag:{la_chip:1b}}]');check('table','execute if entity @e[tag=la_dealer,limit=1] if block -95 194 0 minecraft:stone_button');run('scoreboard players set #current lb_state 0')}
})

