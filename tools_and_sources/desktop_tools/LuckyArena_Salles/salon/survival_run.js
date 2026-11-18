// Couloirs parallèles à l'axe Z, en dehors des constructions du salon.
var runModes=[
    {name:'Facile',ticks:80,rate:1},
    {name:'Normal',ticks:52,rate:2},
    {name:'Expert',ticks:32,rate:4}
]
var runState=null
function runs(s){
    if(runState===null)runState=s.persistentData.survivalCourses?JSON.parse(String(s.persistentData.survivalCourses)):{}
    return runState
}
function saveRuns(s){s.persistentData.survivalCourses=JSON.stringify(runState)}
function runAt(p,command){return p.server.runCommandSilent('execute as '+p.uuid+' at @s run '+command)}
function laneCenter(slot){return {x:328+128*slot,z:4}}
function nextPad(run){
    var last=run.path[run.path.length-1],axis=laneCenter(run.slot).x
    var dx=Math.floor(Math.random()*3)-1
    if(Math.abs(last.x+dx-axis)>4)dx=-dx
    return {x:last.x+dx,z:last.z+2+Math.floor(Math.random()*2)}
}
function winnings(r){
    if(!r.version)return r.jumps?Math.floor(r.elapsed/20)*runModes[r.mode].rate:0
    var seconds=Math.floor((r.scoredTicks||0)/20),minutes=Math.min(5,Math.floor(seconds/60))
    var factor=Math.pow(2,minutes)
    var units=60*(factor-1)+(seconds-minutes*60)*factor
    return (r.previousPay||0)+Math.floor(units*runModes[r.mode].rate/3)
}
function ticket(s,action,q){s.runCommandSilent('execute in lucky_arena:salon run forceload '+action+' '+q.x+' '+q.z)}
function loaded(s,q){return !!s.runCommandSilent('execute in lucky_arena:salon if loaded '+q.x+' 156 '+q.z)}
function tile(s,pos,block){s.runCommandSilent('execute in lucky_arena:salon run setblock '+pos.x+' 156 '+pos.z+' '+block)}
function drawPads(s,r){
    tile(s,r.path[0],'sea_lantern');tile(s,r.path[1],'lime_concrete');tile(s,r.path[2],'light_blue_concrete')
}
var tidy=null
function cleanups(s){
    if(tidy===null)tidy=s.persistentData.runCleanup?JSON.parse(String(s.persistentData.runCleanup)):{}
    return tidy
}
function cleanReleased(s){
    var list=cleanups(s)
    Object.keys(list).forEach(slot=>{
        var path=list[slot]
        if(!path.every(q=>loaded(s,q)))return
        path.forEach(q=>tile(s,q,'air'))
        path.forEach(q=>ticket(s,'remove',q))
        delete list[slot];s.persistentData.runCleanup=JSON.stringify(list)
    })
}
function closeLane(s,key,r){
    delete runState[key];saveRuns(s)
    if(!r.version || r.path.every(q=>loaded(s,q))){
        r.path.forEach(q=>tile(s,q,'air'))
        if(r.waiting)ticket(s,'remove',laneCenter(r.slot))
    }else{
        var list=cleanups(s);list[r.slot]=r.path;s.persistentData.runCleanup=JSON.stringify(list)
        r.path.forEach(q=>ticket(s,'add',q))
    }
    var pay=winnings(r)
    if(pay)s.runCommandSilent('scoreboard players add '+r.owner+' lb_reward '+pay)
    return pay
}
function prepareLane(s,r){
    var center=laneCenter(r.slot)
    r.version=2;r.waiting=true;r.path=[center];r.grace=50;r.age=0
    r.path.push(nextPad(r));r.path.push(nextPad(r))
    ticket(s,'add',center);saveRuns(s)
}
function finishRun(p,returnLobby){
    var s=p.server,key=String(p.uuid),r=runs(s)[key]
    if(!r)return
    var pay=closeLane(s,key,r)
    p.removeTag('lb_survivalrun')
    var secs=Math.floor(r.elapsed/20)
    if(pay)p.addTag('lb_credit')
    if(returnLobby)runAt(p,'function lucky_arena:join_lobby')
    p.tell(Text.of(runModes[r.mode].name+' • '+secs+' s • '+r.jumps+' sauts • +'+pay+' jetons').color('gold'))
}
function startRun(p,mode){
    var s=p.server,key=String(p.uuid)
    if(p.tags.contains('in_game') || p.tags.contains('lb_watch'))return
    finishRun(p,false)
    var all=runs(s),slot=0,used={},online={}
    s.players.forEach(player=>{online[String(player.uuid)]=true})
    Object.keys(all).forEach(k=>{
        if(!online[k])closeLane(s,k,all[k])
        else if(k!==key)used[all[k].slot]=true
    })
    cleanReleased(s)
    while(used[slot] || cleanups(s)[slot])slot++
    if(slot>=12){p.tell(Text.of('Les 12 couloirs sont occupés.'));return}
    runAt(p,'function lucky_arena:join_lobby')
    var r={owner:String(p.username),slot:slot,mode:mode,elapsed:0,scoredTicks:0,jumps:0}
    all[key]=r;p.addTag('lb_survivalrun');prepareLane(s,r)
    p.tell(Text.of('Avance vers le vert. Les gains accélèrent chaque minute de survie.').color('green'))
}
function runTick(p,r){
    if(!p.tags.contains('lb_survivalrun') || String(p.level.dimension)!=='lucky_arena:salon'){finishRun(p,false);return}
    if(!r.version){
        r.previousPay=winnings(r);r.offset=r.elapsed;r.scoredTicks=0
        r.path.forEach(q=>tile(p.server,q,'air'));prepareLane(p.server,r)
    }
    if(r.waiting){
        var center=r.path[0]
        if(!loaded(p.server,center))return
        drawPads(p.server,r)
        if(!runAt(p,'execute in lucky_arena:salon run tp @s '+(center.x+.5)+' 157 '+(center.z+.5)+' 0 0'))return
        ticket(p.server,'remove',center);r.waiting=false;saveRuns(p.server);return
    }
    if(p.y<155 || p.y>162 || Math.abs(p.x-(laneCenter(r.slot).x+.5))>7){finishRun(p,true);return}
    var mode=runModes[r.mode],target=r.path[1]
    var landed=Math.floor(p.x)===target.x && Math.floor(p.z)===target.z && Math.abs(p.y-157)<0.015
    if(r.grace>0 && !landed){r.grace--;return}
    r.grace=0;r.age++;r.elapsed++
    if(landed){
        var next=nextPad(r)
        if(!loaded(p.server,next)){r.age--;r.elapsed--;return}
        tile(p.server,r.path.shift(),'air');r.path.push(next);drawPads(p.server,r)
        r.age=0;r.jumps++;r.scoredTicks=r.elapsed-(r.offset||0);saveRuns(p.server)
    }else if(r.age===mode.ticks-10)tile(p.server,r.path[0],'orange_concrete')
    else if(r.age===mode.ticks)tile(p.server,r.path[0],'air')
    else if(r.age>mode.ticks+10){finishRun(p,true);return}
    if(r.elapsed%5===0)runAt(p,'title @s actionbar '+JSON.stringify({text:mode.name+' • '+Math.floor(r.elapsed/20)+' s • '+winnings(r)+' jetons   |   Saut : '+(Math.max(0,mode.ticks-r.age)/20).toFixed(1)+' s',color:r.age>=mode.ticks-10?'red':'aqua'}))
    if(r.elapsed%20===0)saveRuns(p.server)
}
ServerEvents.commandRegistry(e=>{
    var C=e.commands,root=C.literal('parcours').requires(src=>src.server.runCommandSilent('scoreboard players get #premium lb_ui')===7)
    ;['facile','normal','expert'].forEach((name,i)=>root.then(C.literal(name).executes(ctx=>{var p=ctx.source.player;if(p)startRun(p,i);return 1})))
    e.register(root)
})
PlayerEvents.tick(e=>{
    var p=e.player
    if(!p.tags.contains('lb_survivalrun') && runState===null && !p.server.persistentData.survivalCourses)return
    var r=runs(p.server)[String(p.uuid)]
    if(r)runTick(p,r)
})
PlayerEvents.loggedOut(e=>{if(e.player.tags.contains('lb_survivalrun') || e.server.persistentData.survivalCourses)finishRun(e.player,false)})
var cleanupClock=0
ServerEvents.tick(e=>{
    if(++cleanupClock%10===0 && (tidy!==null || e.server.persistentData.runCleanup))cleanReleased(e.server)
})
ServerEvents.loaded(()=>{runState=null;tidy=null})
