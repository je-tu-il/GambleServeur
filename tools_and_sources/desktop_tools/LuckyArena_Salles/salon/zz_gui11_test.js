var bticks=0
PlayerEvents.tick(e=>{
 var p=e.player,s=p.server
 if(++bticks%20 || bticks>400 || s.runCommandSilent('scoreboard players get #gui_test lb_ui')!==118)return
 var n=bticks/20
 function cmd(c){return s.runCommandSilent('execute as '+p.uuid+' at @s run '+c)}
 function log(v){console.info('TEST_BJ11 '+v)}
 function bank(){return JSON.parse(String(s.persistentData.luckySix)).bank[String(p.uuid)]}
 function click(i){p.containerMenu.data.handleClick(i,Java.loadClass('net.minecraft.world.inventory.ClickType').PICKUP,0)}
 if(n===1){cmd('function lucky_arena:join_lobby');cmd('casino blackjack')}
 if(n===2){log('menu '+p.containerMenu.data.title.string+' slots='+p.containerMenu.data.slots.length+' before='+bank());log('table='+cmd('execute if block -78 193 0 green_concrete if block -78 194 0 air'));click(18);log('after bet='+bank());p.closeMenu()}
 if(n===3){var prev=bank();cmd('item replace entity @s hotbar.0 with netherite_block 2');cmd('jetons deposer');log('deposit two blocks delta='+(bank()-prev));cmd('jetons retirer 50000');log('withdraw delta='+(bank()-prev));cmd('tp @s -82.5 193 -10.5');cmd('casino blackjack');log('walk x='+p.x+' z='+p.z+' allin='+p.containerMenu.data.getSlot(7,2).item.displayName.string);click(25);log('after allin='+bank());click(26)}
 if(n===4){cmd('arena');click(30)}
 if(n===6){log('memory='+p.containerMenu.data.title.string+' stage='+p.containerMenu.data.getSlot(4,0).item.displayName.string)}
 if(n===8){log('memory prompt='+p.containerMenu.data.getSlot(4,0).item.displayName.string);p.closeMenu();cmd('casino blackjack')}
 if(n===16){log('cards='+p.containerMenu.data.getSlot(6,0).item.displayName.string);click(11);log('wallet='+bank());p.closeMenu();log('complete')}
})