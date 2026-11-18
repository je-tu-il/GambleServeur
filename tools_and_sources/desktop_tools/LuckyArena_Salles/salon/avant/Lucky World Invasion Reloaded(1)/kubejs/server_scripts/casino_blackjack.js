// Lucky Arena • La table et son portefeuille sont enregistrés ensemble dans le monde.
var tableCache = null
var tableClock = 0
var cardLabels = ['A','2','3','4','5','6','7','8','9','10','V','D','R']
var suits = ['♠','♥','♦','♣']
function id(p) { return String(p.uuid) }
function has(p,t) { return p.tags.contains(t) }
function at(p,cmd) { return p.server.runCommandSilent('execute as '+id(p)+' at @s run '+cmd) }
function enabled(s) { return !!s && s.runCommandSilent('scoreboard players get #premium lb_ui') === 5 }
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
var stakesList=[1,50,100]
var coins=['gold_nugget','gold_ingot','diamond']
// Console centre, then unit vector pointing outwards from the table.
var stations=[[0,-8,0,-1],[7,-4,1,0],[7,4,1,0],[0,8,0,1],[-7,4,-1,0],[-7,-4,-1,0]]
function tokens(p,t) {
    var remaining=t.bank[id(p)]
    for(var i=2;i>=0;i--){
        var value=stakesList[i],count=Math.min(64,Math.floor(remaining/value))
        remaining-=count*value
        var item='minecraft:'+coins[i]+'{la_chip:1b,display:{Name:\'{"text":"Jeton '+value+'","color":"gold","italic":false}\'}} '+count
        at(p,'item replace entity @s hotbar.'+i+' with '+(count?item:'air'))
    }
}
function seatPosition(i){
    var a=stations[i]
    return [-77.5+a[0]+a[2]*3,a[1]+0.5+a[3]*3]
}
function place(p,i) {
    var pos=seatPosition(i)
    at(p,'tp @s '+pos[0]+' 193 '+pos[1]+' facing -77.5 195 0.5')
}
function wager(p,t,i,amount){
    if(i<0 || t.phase!=='bets' || amount<=0 || t.bank[id(p)]<amount){
        say(p,'Mise indisponible. Vérifie ton solde et l’ouverture des mises.');return
    }
    var pos=seatPosition(i)
    if(Math.abs(p.x-pos[0])>3.5 || Math.abs(p.z-pos[1])>3.5){say(p,'Reviens devant ta place pour miser.');return}
    t.bank[id(p)]-=amount;t.seats[i].bet+=amount;if(!t.timer)t.timer=12
    save(p.server);paint(p.server,t)
    say(p,'Mise : '+t.seats[i].bet+' • Solde disponible : '+t.bank[id(p)])
}
function admit(s,t,people) {
    if(t.phase!=='bets') return
    for(var i=0;i<6 && t.queue.length;i++){
        if(t.seats[i]) continue
        var p=people[t.queue.shift()]
        if(!p){i--;continue}
        t.seats[i]=newSeat(p)
        place(p,i);tokens(p,t)
        say(p,'Place '+(i+1)+' • Boutons du bas ou jetons jetés : pépite 1, lingot 50, diamant 100. Mises ouvertes pendant 12 s après la première mise.')
    }
}
function enter(p) {
    if(!enabled(p.server)) return
    var s=p.server,t=read(s),key=id(p)
    if(!has(p,'lb_casino')){
        at(p,'function lucky_arena:join_lobby')
        at(p,'clear @s');p.addTag('lb_casino')
        at(p,'tp @s -77.5 193 -14.5 0 0')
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
    var total=t.phase==='play'?points(t.dealer.slice(0,1)):points(t.dealer)
    floatText(s,'la_dealer','♠ CROUPIER ♠\n'+(dealer?dealer+'   = '+total+(t.phase==='play'?' + ?':''):'BLACKJACK')+'\n'+caption,'gold')
    t.seats.forEach((q,i)=>{
        var face='Place '+(i+1)+'  •  libre'
        if(q){
            face=q.name+'  •  '+(q.bet?'Mise '+q.bet:'Solde '+t.bank[q.key])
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
            at(people[q.key],'tp @s -77.5 193 -14.5 0 0')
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
    e.register(C.literal('arena').requires(src=>enabled(src.server)).executes(cmd(menu)))
    e.register(C.literal('menu').requires(src=>enabled(src.server)).executes(cmd(menu)))
    e.register(C.literal('lobby').requires(src=>enabled(src.server)).executes(cmd(p=>{if(enabled(p.server))at(p,'function lucky_arena:join_lobby')})))
    e.register(C.literal('casino').requires(src=>enabled(src.server)).executes(cmd(enter)).then(C.literal('start').executes(cmd(enter))).then(C.literal('blackjack').executes(cmd(enter))))
})
coins.forEach((coin,k)=>ItemEvents.dropped('minecraft:'+coin,e=>{
    var p=e.player
    if(!e.item.nbt || !e.item.nbt.la_chip || !has(p,'lb_casino') || !enabled(p.server))return
    var t=read(p.server),amount=Number(e.item.count)*stakesList[k]
    e.item.count=0
    wager(p,t,seatIndex(t,id(p)),amount)
}))
ItemEvents.rightClicked('minecraft:compass',e=>{if(e.item.nbt && e.item.nbt.lb_menu && enabled(e.player.server)){menu(e.player);e.cancel()}})
ItemEvents.dropped('minecraft:compass',e=>{if(e.item.nbt && e.item.nbt.lb_menu && enabled(e.player.server))e.cancel()})
BlockEvents.rightClicked(e=>{
    var p=e.player,b=e.block
    if(b.id==='minecraft:stone_button' && enabled(p.server)){
        if(b.y===153 && b.z===9 && [-6,-2,2,6].indexOf(b.x)>=0){
            var n={'-6':'btn_toggle_mode','-2':'btn_toggle_players','2':'start','6':'join_lobby'}[String(b.x)]
            if(n==='join_lobby'||p.server.runCommandSilent('scoreboard players get #current lb_state')===0)at(p,'function lucky_arena:'+n)
            else say(p,'Une manche est déjà en cours.')
            e.cancel()
        }
        if(has(p,'lb_casino') && (b.y===193 || b.y===195)){
            var t=read(p.server),i=seatIndex(t,id(p))
            if(i<0)return
            var a=stations[i],dx=b.x-(-78+a[0]+a[2]),dz=b.z-(a[1]+a[3])
            if(dx*a[2]+dz*a[3]!==0)return
            var offset=-dx*a[3]+dz*a[2]
            if(b.y===193 && offset>=-1 && offset<=1)wager(p,t,i,stakesList[offset+1])
            else if(b.y===195 && offset>=-1 && offset<=2 && choose(t,t.seats[i],offset+1)){
                if(allFinished(t))settle(t);save(p.server);paint(p.server,t)
            }else say(p,'Choix indisponible pour ta main.')
            e.cancel()
        }
    }
    if(e.item.id==='minecraft:compass' && e.item.nbt && e.item.nbt.lb_menu && enabled(p.server) && !String(b.id).endsWith('_sign')){menu(p);e.cancel()}
})
PlayerEvents.tick(e=>{if(has(e.player,'lb_open_casino') && enabled(e.player.server)){e.player.removeTag('lb_open_casino');enter(e.player)}})
PlayerEvents.loggedIn(e=>{if(enabled(e.server) && !has(e.player,'lb_casino'))at(e.player,'function lucky_arena:join_lobby')})
PlayerEvents.respawned(e=>{
    var p=e.player
    if(!enabled(p.server) || has(p,'in_game'))return
    if(has(p,'lb_casino'))enter(p)
    else at(p,'function lucky_arena:join_lobby')
})
EntityEvents.hurt('minecraft:player',e=>{if(has(e.entity,'lb_arrived') && !has(e.entity,'in_game') && enabled(e.entity.server))e.cancel()})
