// Lucky Arena • La table et son portefeuille sont enregistrés ensemble dans le monde.
var tableCache = null
var tableClock = 0
var cardLabels = ['A','2','3','4','5','6','7','8','9','10','V','D','R']
var suits = ['♠','♥','♦','♣']
function id(p) { return String(p.uuid) }
function has(p,t) { return p.tags.contains(t) }
function at(p,cmd) { return p.server.runCommandSilent('execute as '+id(p)+' at @s run '+cmd) }
function enabled(s) { return s.runCommandSilent('scoreboard players get #premium lb_ui') === 4 }
function read(s) {
    if (!tableCache) {
        var saved = s.persistentData.luckySix
        tableCache = saved ? JSON.parse(String(saved)) : {bank:{}, queue:[], seats:[null,null,null,null,null,null], dealer:[], phase:'bets', timer:0}
    }
    return tableCache
}
function save(s) { s.persistentData.luckySix = JSON.stringify(tableCache) }
function card() { return Math.floor(Math.random()*52) }
function points(cards) {
    var total=0, aces=0
    cards.forEach(c => { var r=c%13; total+=r===0?11:Math.min(r+1,10); if(r===0) aces++ })
    while(total>21 && aces>0){total-=10; aces--}
    return total
}
function natural(h) { return h.length===2 && points(h)===21 }
function describe(h) { return h.map(c=>cardLabels[c%13]+suits[Math.floor(c/13)]).join('  ') }
function online(s) {
    var result={}
    s.players.forEach(p=>{if(has(p,'lb_casino')) result[id(p)]=p})
    return result
}
function seatIndex(t,key) { return t.seats.findIndex(q=>q && q.key===key) }
function say(p,t) { p.tell(Text.of(t).color('gold')) }
function newSeat(p) {
    return {key:id(p),name:String(p.username),bet:0,hands:[],stakes:[],active:0,result:''}
}
function account(p,t) {
    if(typeof t.bank[id(p)]==='number') return
    var balance=p.persistentData.laWelcome?Number(p.persistentData.laChips||0):64
    if(p.persistentData.laRound){
        var legacy=JSON.parse(String(p.persistentData.laRound))
        if(!legacy.settled) legacy.stakes.forEach(v=>{balance+=v})
    }
    t.bank[id(p)]=balance
}
function tokens(p,t) {
    var amount=Math.min(64,t.bank[id(p)])
    var stack='minecraft:gold_nugget{la_chip:1b,display:{Name:\'{"text":"Jetons • jeter pour miser","color":"gold","italic":false}\'}}'
    if(amount>0) at(p,'item replace entity @s hotbar.0 with '+stack+' '+amount)
    else at(p,'item replace entity @s hotbar.0 with air')
}
function place(p,i) { at(p,'tp @s '+(-93.5+i*6)+' 193 -2.5 0 0') }
function admit(s,t,people) {
    if(t.phase!=='bets') return
    for(var i=0;i<6 && t.queue.length;i++){
        if(t.seats[i]) continue
        var p=people[t.queue.shift()]
        if(!p){i--;continue}
        t.seats[i]=newSeat(p)
        place(p,i);tokens(p,t)
        say(p,'Place '+(i+1)+' • Jette un jeton ou une pile pour miser. Les mises ferment 12 s après le premier jet.')
    }
}
function enter(p) {
    if(!enabled(p.server)) return
    var s=p.server,t=read(s),key=id(p)
    if(!has(p,'lb_casino')){
        at(p,'function lucky_arena:join_lobby')
        at(p,'clear @s');p.addTag('lb_casino')
        at(p,'tp @s -77.5 193 -6.5 0 0')
    }
    account(p,t)
    var i=seatIndex(t,key)
    if(i>=0) place(p,i)
    else if(t.queue.indexOf(key)<0){
        t.queue.push(key)
        say(p,'Bienvenue au salon. La prochaine place libre est pour la file, entre deux mains. /lobby pour sortir.')
    }
    admit(s,t,online(s));save(s);paint(s,t)
}
function floatText(s,tag,label,color){
    var component=JSON.stringify({text:label,color:color})
    var snbt="'"+component.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'"
    s.runCommandSilent('data modify entity @e[type=text_display,tag='+tag+',limit=1] text set value '+snbt)
}
function paint(s,t){
    var dealer=t.phase==='play' ? describe(t.dealer.slice(0,1))+'   ▧' : describe(t.dealer)
    var caption=t.phase==='bets'?'MISES OUVERTES'+(t.timer?' • '+t.timer+' s':''):t.phase==='play'?'À VOUS • '+t.timer+' s':'RÉSULTATS'
    floatText(s,'la_dealer','♠ CROUPIER   '+dealer+'\n'+caption+'   •   File '+t.queue.length,'gold')
    t.seats.forEach((q,i)=>{
        var face='Place '+(i+1)+'  •  libre'
        if(q){
            face=q.name+'  •  '+(q.bet?'Mise '+q.bet:'Solde '+t.bank[q.key])
            if(t.phase!=='bets')face+='\nCroupier   '+dealer
            q.hands.forEach((h,j)=>{face+='\n'+(j===q.active && t.phase==='play'?'▸ ':'')+describe(h)+'  = '+points(h)})
            if(q.result) face+='\n'+q.result
        }
        floatText(s,'la_seat'+i,face,'aqua')
    })
}
function deal(t){
    t.dealer=[card(),card()];t.phase='play';t.timer=35
    t.seats.forEach(q=>{
        if(!q || !q.bet)return
        q.hands=[[card(),card()]];q.stakes=[q.bet];q.active=natural(q.hands[0]) || natural(t.dealer)?1:0
    })
}
function settle(t){
    if(t.phase!=='play')return
    while(points(t.dealer)<17)t.dealer.push(card())
    var dealer=points(t.dealer),bj=natural(t.dealer)
    t.seats.forEach(q=>{
        if(!q || !q.hands.length)return
        var paid=0
        q.hands.forEach((h,j)=>{
            var value=points(h),bet=q.stakes[j],blackjack=q.hands.length===1 && natural(h)
            if(blackjack) paid+=bj?bet:Math.floor(bet*2.5)
            else if(value<=21 && !bj) paid+=dealer>21 || value>dealer?bet*2:value===dealer?bet:0
        })
        t.bank[q.key]+=paid;q.result=paid?'Versement : '+paid:'Mise perdue'
    })
    t.phase='result';t.timer=6
}
function choose(t,q,choice){
    if(t.phase!=='play'||!q||q.active>=q.hands.length)return false
    var j=q.active,h=q.hands[j],bet=q.stakes[j]
    if(choice===0){h.push(card());if(points(h)>=21)q.active++}
    else if(choice===1)q.active++
    else if(choice===2 && h.length===2 && t.bank[q.key]>=bet){
        t.bank[q.key]-=bet;q.stakes[j]+=bet;h.push(card());q.active++
    }else if(choice===3 && q.hands.length===1 && h.length===2 && t.bank[q.key]>=bet && Math.min(h[0]%13,9)===Math.min(h[1]%13,9)){
        t.bank[q.key]-=bet;q.hands.push([h.pop(),card()]);h.push(card());q.stakes.push(bet)
    }else return false
    return true
}
function allFinished(t){return t.seats.every(q=>!q || q.active>=q.hands.length)}
function rotateSeats(t,people){
    var free=t.seats.filter(q=>!q || !people[q.key]).length
    var rotate=Math.max(0,Math.min(6,t.queue.length)-free)
    t.seats=t.seats.map(q=>{
        if(!q || !people[q.key])return null
        if(rotate>0){
            rotate--;t.queue.push(q.key)
            at(people[q.key],'tp @s -77.5 193 -6.5 0 0')
            at(people[q.key],'clear @s')
            return null
        }
        return newSeat(people[q.key])
    })
}
function cycle(s,t,people){
    t.queue=t.queue.filter(key=>people[key])
    t.seats.forEach((q,i)=>{
        if(!q || people[q.key])return
        if(t.phase==='bets'){t.bank[q.key]+=q.bet;t.seats[i]=null}
        else q.active=q.hands.length
    })
    if(t.phase==='bets'){
        admit(s,t,people)
        if(!t.seats.some(q=>q && q.bet)){
            t.timer=0
            t.idle=t.queue.length?(t.idle||0)+1:0
            if(t.idle>=30){rotateSeats(t,people);admit(s,t,people);t.idle=0}
        }
        else if(--t.timer<=0)deal(t)
    }else if(t.phase==='play'){
        if(--t.timer<=0 || allFinished(t)) settle(t)
    }else if(--t.timer<=0){
        t.phase='bets';t.dealer=[];t.timer=0
        // Give arrivals priority at the next deal. Keep the remaining players seated.
        rotateSeats(t,people)
        admit(s,t,people)
    }
    t.seats.forEach(q=>{if(q && people[q.key])tokens(people[q.key],t)})
    save(s);paint(s,t)
}
ServerEvents.loaded(e=>{tableCache=null;tableClock=0})
ServerEvents.tick(e=>{
    if(++tableClock%20!==0 || !enabled(e.server))return
    var t=read(e.server)
    if(t.queue.length || t.seats.some(q=>q) || t.phase!=='bets')cycle(e.server,t,online(e.server))
})
function menu(p){if(enabled(p.server))at(p,'function lucky_arena:menu')}
ServerEvents.commandRegistry(e=>{
    var C=e.commands
    function cmd(f){return ctx=>{var p=ctx.source.player;if(p)f(p);return 1}}
    e.register(C.literal('arena').executes(cmd(menu)))
    e.register(C.literal('menu').executes(cmd(menu)))
    e.register(C.literal('lobby').executes(cmd(p=>{if(enabled(p.server))at(p,'function lucky_arena:join_lobby')})))
    e.register(C.literal('casino').executes(cmd(enter)).then(C.literal('start').executes(cmd(enter))).then(C.literal('blackjack').executes(cmd(enter))))
})
ItemEvents.dropped('minecraft:gold_nugget',e=>{
    if(!e.item.nbt || !e.item.nbt.la_chip)return
    var p=e.player,t=read(p.server),key=id(p),i=seatIndex(t,key),amount=Number(e.item.count)
    e.item.count=0
    if(!has(p,'lb_casino') || i<0 || t.phase!=='bets' || amount<=0 || t.bank[key]<amount)return
    var x=-93.5+i*6
    if(Math.abs(p.x-x)>2.8 || Math.abs(p.z+2.5)>3){say(p,'Reviens devant ta place pour miser.');return}
    t.bank[key]-=amount;t.seats[i].bet+=amount;if(!t.timer)t.timer=12
    save(p.server);paint(p.server,t)
    say(p,'Mise totale : '+t.seats[i].bet+' • Solde : '+t.bank[key])
})
ItemEvents.rightClicked('minecraft:compass',e=>{if(e.item.nbt && e.item.nbt.lb_menu){menu(e.player);e.cancel()}})
ItemEvents.dropped('minecraft:compass',e=>{if(e.item.nbt && e.item.nbt.lb_menu)e.cancel()})
BlockEvents.rightClicked(e=>{
    var p=e.player,b=e.block
    if(b.id==='minecraft:stone_button' && enabled(p.server)){
        if(b.y===153 && b.z===9 && [-6,-2,2,6].indexOf(b.x)>=0){
            var n={'-6':'btn_toggle_mode','-2':'btn_toggle_players','2':'start','6':'join_lobby'}[String(b.x)]
            if(n==='join_lobby'||p.server.runCommandSilent('scoreboard players get #current lb_state')===0)at(p,'function lucky_arena:'+n)
            else say(p,'Une manche est déjà en cours.')
            e.cancel()
        }
        if(has(p,'lb_casino') && b.y===194 && b.z===0){
            var t=read(p.server),i=seatIndex(t,id(p)),choice=b.x-(-95+i*6)
            if(i<0 || choice<0 || choice>3 || !choose(t,t.seats[i],choice))say(p,'Choix indisponible. Utilise les boutons de ta place pendant ta main.')
            else {if(allFinished(t))settle(t);save(p.server);paint(p.server,t)}
            e.cancel()
        }
    }
    if(e.item.id==='minecraft:compass' && e.item.nbt && e.item.nbt.lb_menu && !String(b.id).endsWith('_sign')){menu(p);e.cancel()}
})
PlayerEvents.tick(e=>{if(has(e.player,'lb_open_casino')){e.player.removeTag('lb_open_casino');enter(e.player)}})
PlayerEvents.loggedIn(e=>{if(enabled(e.server) && !has(e.player,'lb_casino'))at(e.player,'function lucky_arena:join_lobby')})
PlayerEvents.respawned(e=>{
    var p=e.player
    if(!enabled(p.server) || has(p,'in_game'))return
    if(has(p,'lb_casino'))enter(p)
    else at(p,'function lucky_arena:join_lobby')
})
EntityEvents.hurt('minecraft:player',e=>{if(has(e.entity,'lb_arrived') && !has(e.entity,'in_game'))e.cancel()})
