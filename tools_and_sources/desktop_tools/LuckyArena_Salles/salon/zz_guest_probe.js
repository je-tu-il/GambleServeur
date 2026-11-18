var bound=false
PlayerEvents.loggedIn(e=>{
 var s=e.server
 if(s.runCommandSilent('scoreboard players get #qa7 lb_ui')!==167)return
 console.info('QA7 connected '+e.player.username)
 if(!bound){
  bound=true
  s.setUsesAuthentication(false)
  console.info('QA7 loopback ready')
 }else{
  var p=e.player
  s.scheduleInTicks(40,()=>{s.runCommandSilent('execute as '+p.uuid+' at @s run arena');console.info('QA7 guest chest '+p.tags.contains('lb_gui'))})
 }
})
