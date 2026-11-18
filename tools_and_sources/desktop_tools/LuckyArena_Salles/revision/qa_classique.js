var classicTicks=0
PlayerEvents.tick(e=>{
 if(++classicTicks!==60)return
 var p=e.player,s=p.server
 if(s.runCommandSilent('scoreboard players get #test qa165')!==165)return
 var lives=Java.loadClass('com.lwi.luckytweaks.SharedLives')
 lives.setUsed(s,0)
 console.info('CLASSIC165 max='+lives.maxLives(s)+' remaining='+lives.remaining(s)+' arena='+s.runCommandSilent('scoreboard players get #premium lb_ui'))
 s.runCommandSilent('gamemode survival '+p.uuid)
 s.runCommandSilent('kill '+p.uuid)
 console.info('CLASSIC165 after death remaining='+lives.remaining(s)+' gameOver='+lives.isGameOver())
 s.runCommandSilent('save-all flush')
 s.runCommandSilent('stop')
})
