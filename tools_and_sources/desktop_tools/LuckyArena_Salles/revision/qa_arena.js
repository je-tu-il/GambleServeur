var seq=0,elapsed=0
PlayerEvents.tick(e=>{
 var p=e.player,s=p.server
 if(++elapsed%20 || seq>=22 || s.runCommandSilent('scoreboard players get #trial lb_ui')!==165)return
 function run(c){return s.runCommandSilent('execute as '+p.uuid+' at @s run '+c)}
 function check(n,c){console.info('ARENA165 '+n+' '+run(c))}
 seq++
 if(seq===1){run('function lucky_arena:join_lobby');run('scoreboard players set #current lb_state 2')}
 if(seq===2){check('unstick','execute if score #current lb_state matches 0');run('scoreboard players set #current lb_mode 1');run('function lucky_arena:start')}
 if(seq===6){check('pillars','execute if score #current lb_state matches 1 if entity @s[tag=in_game]');run('tp @s 30 20 0')}
 if(seq===7){check('void_lobby','execute if score #current lb_state matches 0 if entity @s[x=-1,y=151,z=-9,dx=3,dy=3,dz=3]');run('function lucky_arena:start')}
 if(seq===11){check('relaunch','execute if score #current lb_state matches 1');run('kill @s')}
 if(seq===13){check('death_lobby','execute if score #current lb_state matches 0 if entity @s[y=151,dy=4] unless entity @s[tag=in_game]');run('function lucky_arena:parkour_start');run('tp @s 81.5 154 9.5')}
 if(seq===14){check('checkpoint','execute if score @s lb_cp matches 1');run('tp @s 80 145 9')}
 if(seq===15){check('rescue','execute if entity @s[x=80,y=153,z=8,dx=3,dy=3,dz=3]');run('tp @s 27.5 154 63.5')}
 if(seq===16){check('finish','execute if entity @s[tag=lb_parkour_done]');run('function lucky_arena:parkour_start')}
 if(seq===17){check('replay','execute if score @s lb_cp matches 0 unless entity @s[tag=lb_parkour_done]');run('tag @s add lb_open_casino')}
 if(seq===19){check('seat','execute if entity @s[tag=lb_casino,x=-79,y=192,z=-12,dx=3,dy=3,dz=3]');check('buttons','execute if block -78 193 -9 stone_button if block -78 195 -9 stone_button if entity @e[tag=la_dealer,limit=1]');run('lobby')}
 if(seq===20)check('command_lobby','execute if entity @s[x=-1,y=151,z=-9,dx=3,dy=3,dz=3] unless entity @s[tag=lb_casino]')
 if(seq===22){console.info('ARENA165 COMPLETE');s.runCommandSilent('save-all flush');s.runCommandSilent('stop')}
})
