// Lucky Arena • La table et son portefeuille sont enregistrés ensemble dans le monde.
var tableCache = null
var tableClock = 0
var cardLabels = ['A','2','3','4','5','6','7','8','9','10','V','D','R']
var suits = ['♠','♥','♦','♣']
var luckyBlocks=Java.loadClass('com.lwi.luckytweaks.api.LuckyTweaksApi')
function protectedBlock(e){
    return String(e.block.dimension)==='lucky_arena:salon' && luckyBlocks.isLuckyBlock(e.block.blockState)
}
BlockEvents.broken(e=>{if(protectedBlock(e))e.cancel()})
BlockEvents.placed(e=>{if(protectedBlock(e))e.cancel()})
function id(p) { return String(p.uuid) }
function has(p,t) { return p.tags.contains(t) }
function at(p,cmd) { return p.server.runCommandSilent('execute as '+id(p)+' at @s run '+cmd) }
function enabled(s) { return !!s && s.runCommandSilent('scoreboard players get #premium lb_ui') === 7 }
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
    s.players.forEach(p=>{if(has(p,'lb_casino') && (!has(p,'lb_arcade') || has(p,'lb_blackjack'))) result[id(p)]=p})
    return result
}
function seatIndex(t,key) { return t.seats.findIndex(q=>q && q.key===key) }
function say(p,t) { p.tell(Text.of(t).color('gold')) }
function newSeat(p) {
    return {key:id(p),name:String(p.username),bet:0,hands:[],stakes:[],active:0,result:''}
}
function account(p,t) {
    if(typeof t.bank[id(p)]==='number') return
    var balance=p.persistentData.laWelcome?Number(p.persistentData.laChips||0):16
    if(p.persistentData.laRound){
        var legacy=JSON.parse(String(p.persistentData.laRound))
        if(!legacy.settled) legacy.stakes.forEach(v=>{balance+=v})
    }
    t.bank[id(p)]=balance
}
var stakesList=[1,50,100,500,1000,5000,50000]
var coins=['gold_nugget','gold_ingot','diamond','gold_block','diamond_block','netherite_ingot','netherite_block']
var coinNames=[
    'Jeton 1 (Pépite)',
    'Jeton 50 (Lingot d’or)',
    'Jeton 100 (Diamant)',
    'Jeton 500 (Bloc d’or)',
    'Jeton 1 000 (Bloc de diamant)',
    'Jeton 5 000 (Lingot de netherite)',
    'Jeton 50 000 (Bloc de netherite)'
]
var coinColors=['gold','gold','aqua','yellow','dark_aqua','dark_purple','dark_red']
// Console centre, then unit vector pointing outwards from the table.
var stations=[[0,-8,0,-1],[7,-4,1,0],[7,4,1,0],[0,8,0,1],[-7,4,-1,0],[-7,-4,-1,0]]
function tokens(p,t) {
    if(has(p,'lb_gui'))return
    var remaining=t.bank[id(p)]
    for(var i=coins.length-1;i>=0;i--){
        var value=stakesList[i],count=Math.min(64,Math.floor(remaining/value))
        var color=coinColors[i]||'gold'
        var item='minecraft:'+coins[i]+'{la_chip:1b,display:{Name:\'{"text":"'+coinNames[i]+'","color":"'+color+'","italic":false}\'}} '+count
        at(p,'item replace entity @s hotbar.'+i+' with '+(count?item:'air'))
    }
    if(remaining>0){
        var allInItem='minecraft:nether_star{la_chip:1b,la_all_in:1b,Enchantments:[{}],display:{Name:\'{"text":"Jeton ALL IN ('+remaining+')","color":"light_purple","bold":true,"italic":false}\',Lore:[\'{"text":"Mise la totalité de ton solde disponible ('+remaining+' jetons)","color":"gray","italic":false}\',\'{"text":"Jette le jeton (Q) ou clic droit pour miser tout","color":"dark_purple","italic":false}\']}} 1'
        at(p,'item replace entity @s hotbar.7 with '+allInItem)
    }else{
        at(p,'item replace entity @s hotbar.7 with air')
    }
}
function selectChips(p){
    p.inventory.selected=0
    var SelectSlot=Java.loadClass('net.minecraft.network.protocol.game.ClientboundSetCarriedItemPacket')
    p.connection.send(new SelectSlot(0))
}
function seatPosition(i){
    var a=stations[i]
    return [-77.5+a[0]+a[2]*3,a[1]+0.5+a[3]*3]
}
function wager(p,t,i,amount,fromMenu){
    if(i<0 || t.phase!=='bets' || amount<=0 || t.bank[id(p)]<amount){
        say(p,'Mise indisponible. Vérifie ton solde et l’ouverture des mises.');return
    }
    var pos=seatPosition(i)
    if(!fromMenu && (Math.abs(p.x-pos[0])>3.5 || Math.abs(p.z-pos[1])>3.5)){say(p,'Pour miser ici, ouvre Blackjack dans ta boussole.');return}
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
        tokens(p,t)
        say(p,'Place '+(i+1)+' • Ta main reste disponible dans la boussole pendant que tu te promènes.')
    }
}
function enter(p) {
    if(!enabled(p.server)) return
    var s=p.server,t=read(s),key=id(p)
    if(!has(p,'lb_casino')){
        at(p,'function lucky_arena:join_lobby')
        at(p,'clear @s');p.addTag('lb_casino')
        at(p,'execute in lucky_arena:salon run tp @s -77.5 193 -14.5 0 0')
    }
    p.removeTag('lb_arcade');p.addTag('lb_blackjack')
    account(p,t)
    var i=seatIndex(t,key)
    if(i<0 && t.queue.indexOf(key)<0){
        t.queue.push(key)
        say(p,'Bienvenue au salon. La prochaine place libre est pour la file, entre deux mains. /lobby pour sortir.')
    }
    admit(s,t,online(s));save(s);paint(s,t);tokens(p,t);openBlackjack(p)
}
function floatText(s,tag,label,color){
    var component=JSON.stringify({text:label,color:color})
    var snbt="'"+component.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'"
    s.runCommandSilent('execute in lucky_arena:salon run data modify entity @e[type=text_display,tag='+tag+',limit=1] text set value '+snbt)
}
function paint(s,t){
    var dealer=t.phase==='play' ? describe(t.dealer.slice(0,1))+'   ▧' : describe(t.dealer)
    floatText(s,'la_dealer',dealer || '♠','white')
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
function settle(t,s){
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
        var player=online(s)[q.key],stake=q.stakes.reduce((sum,v)=>sum+v,0)
        if(player)showPayout(player,paid,stake)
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
        if(--t.timer<=0 || allFinished(t)) settle(t,s)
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
    e.server.players.forEach(p=>{if(blackjackViews[id(p)])renderBlackjack(p)})
})
var blackjackViews={}
function guiItem(gui,index,item,name){
    gui.getSlot(index%9,Math.floor(index/9)).item=Item.of('minecraft:'+item).withName(Text.of(name).color('gold'))
}
function renderBlackjack(p){
    var view=blackjackViews[id(p)]
    if(!view)return
    var t=read(p.server),q=t.seats[seatIndex(t,id(p))],playing=q && t.phase==='play' && q.active<q.hands.length
    var dealer=t.phase==='play'?describe(t.dealer.slice(0,1))+'   ▧':describe(t.dealer)
    guiItem(view,0,'paper','Croupier • '+(dealer || 'En attente'))
    guiItem(view,2,'gold_ingot','Solde • '+t.bank[id(p)]+' jetons')
    guiItem(view,4,'book',q?'Mise • '+(q.stakes.length?q.stakes.reduce((a,b)=>a+b,0):q.bet):'File • place '+(t.queue.indexOf(id(p))+1))
    guiItem(view,8,'clock',t.phase==='bets'?(t.timer?'Mises • '+t.timer+' s':'Mises ouvertes'):t.phase==='play'?'Décisions • '+t.timer+' s':'Résultats • '+t.timer+' s')
    guiItem(view,6,'map',q && q.hands.length?q.hands.map((h,j)=>(playing && j===q.active?'▶ ':'')+describe(h)+' ('+points(h)+')').join(' / '):'Ta main • en attente')
    ;['Tirer','Rester','Doubler','Séparer'].forEach((name,i)=>{
        var can=playing && (i<2 || (q.hands[q.active].length===2 && t.bank[id(p)]>=q.stakes[q.active] && (i===2 || (q.hands.length===1 && Math.min(q.hands[0][0]%13,9)===Math.min(q.hands[0][1]%13,9)))))
        guiItem(view,10+i,can?['feather','shield','emerald','shears'][i]:'gray_dye',name)
    })
    if(q && q.result)guiItem(view,15,'sunflower',q.result)
    else guiItem(view,15,'paper',q?'Place '+(seatIndex(t,id(p))+1):'En attente de la prochaine main')
    stakesList.forEach((v,i)=>guiItem(view,18+i,q && t.phase==='bets' && t.bank[id(p)]>=v?coins[i]:'gray_dye','Miser '+v))
    guiItem(view,25,'nether_star','All-in • '+t.bank[id(p)]+' jetons')
    guiItem(view,26,'oak_door','Fermer et se promener')
}
function openBlackjack(p){
    if(has(p,'lb_gui'))p.closeMenu()
    p.addTag('lb_gui')
    p.openChestGUI(Text.of('Blackjack').color('gold'),3,gui=>{
        blackjackViews[id(p)]=gui
        gui.closed=()=>{if(blackjackViews[id(p)]===gui)delete blackjackViews[id(p)];p.removeTag('lb_gui')}
        function click(slot,act){
            gui.getSlot(slot%9,Math.floor(slot/9)).leftClicked=()=>{
                if(blackjackViews[id(p)]!==gui || !has(p,'lb_casino'))return
                var t=read(p.server),i=seatIndex(t,id(p))
                act(t,i);renderBlackjack(p)
            }
        }
        stakesList.forEach((value,k)=>click(18+k,(t,i)=>wager(p,t,i,value,true)))
        click(25,(t,i)=>wager(p,t,i,t.bank[id(p)],true))
        click(26,()=>p.closeMenu())
        ;[0,1,2,3].forEach(k=>click(10+k,(t,i)=>{
            if(i<0 || !choose(t,t.seats[i],k))return
            if(allFinished(t))settle(t,p.server)
            save(p.server);paint(p.server,t)
        }))
        renderBlackjack(p)
    })
}
var memoryGames={}
var lanternChoices=[['red','Rouge'],['blue','Bleu'],['yellow','Jaune'],['lime','Vert']]
function startMemory(p){
    if(has(p,'in_game') || has(p,'lb_watch') || has(p,'lb_survivalrun')){say(p,'Termine ta manche avant de lancer Mémoire.');return}
    var key=id(p),s=p.server,g={sequence:[Math.floor(Math.random()*4)],ready:false,index:0}
    if(has(p,'lb_gui'))p.closeMenu()
    p.addTag('lb_gui')
    p.openChestGUI(Text.of('Mémoire des lanternes').color('aqua'),3,gui=>{
        memoryGames[key]=g
        gui.closed=()=>{if(memoryGames[key]===g)delete memoryGames[key];p.removeTag('lb_gui')}
        function later(delay,action){s.scheduleInTicks(delay,()=>{if(memoryGames[key]===g)action()})}
        function row(lit){
            lanternChoices.forEach((v,i)=>guiItem(gui,10+i*2,i===lit?v[0]+'_stained_glass':g.ready?v[0]+'_concrete':'gray_concrete',v[1]))
        }
        function show(){
            g.sequence.push(Math.floor(Math.random()*4));g.ready=false;g.index=0
            guiItem(gui,4,'clock','Regarde la suite • Niveau '+(g.sequence.length-1));row(-1)
            g.sequence.forEach((color,i)=>{
                later(8+i*14,()=>{row(color);at(p,'playsound minecraft:block.note_block.bell master @s ~ ~ ~ 0.5 '+[0.7,0.9,1.15,1.45][color])})
                later(18+i*14,()=>row(-1))
            })
            later(8+g.sequence.length*14,()=>{g.ready=true;row(-1);guiItem(gui,4,'lime_dye','À toi • répète la suite')})
        }
        function pick(color){
            if(memoryGames[key]!==g || !g.ready)return
            if(g.sequence[g.index]!==color){
                g.ready=false;guiItem(gui,4,'redstone','Fin • '+(g.sequence.length-2)+' niveaux réussis')
                row(-1);later(32,()=>p.closeMenu());return
            }
            if(++g.index!==g.sequence.length){guiItem(gui,4,'lime_dye','À toi • '+g.index+' / '+g.sequence.length);return}
            g.ready=false
            var level=g.sequence.length-1,prize=level*2,t=read(s);account(p,t)
            t.bank[key]+=prize;save(s);guiItem(gui,4,'sunflower','Niveau '+level+' réussi • +'+prize+' jetons');row(-1)
            later(25,show)
        }
        lanternChoices.forEach((v,i)=>{gui.getSlot((10+i*2)%9,1).leftClicked=()=>pick(i)})
        guiItem(gui,26,'oak_door','Quitter');gui.getSlot(8,2).leftClicked=()=>p.closeMenu()
        show()
    })
}
PlayerEvents.loggedOut(e=>{delete memoryGames[id(e.player)];delete blackjackViews[id(e.player)]})
function menu(p){
    if(!enabled(p.server))return
    var t=read(p.server);account(p,t);save(p.server)
    var current=Number(p.server.runCommandSilent('scoreboard players get #current lb_mode'))
    var places=Number(p.server.runCommandSilent('scoreboard players get #current lb_players'))
    var free=()=>Number(p.server.runCommandSilent('scoreboard players get #current lb_state'))===0
    if(has(p,'lb_gui'))p.closeMenu()
    p.addTag('lb_gui')
    p.openChestGUI(Text.of('Lucky Arena   •   '+t.bank[id(p)]+' jetons').color('gold'),4,gui=>{
        gui.closed=()=>p.removeTag('lb_gui')
        function button(n,item,name,action){
            gui.slot(n%9,Math.floor(n/9),cell=>{
                cell.item=Item.of('minecraft:'+item).withName(Text.of(name).color('gold'))
                cell.leftClicked=()=>{
                    p.closeMenu()
                    p.removeTag('lb_gui')
                    p.server.scheduleInTicks(1,()=>action())
                }
            })
        }
        function available(action){if(free())action();else say(p,'Une manche est en cours.')}
        ;['Skyblock','Piliers','Bedwars'].forEach((name,i)=>button(10+i,['grass_block','end_rod','red_bed'][i],(i===current?'✓ ':'')+name,()=>available(()=>{
            at(p,'scoreboard players set #current lb_mode '+i)
            at(p,'execute in lucky_arena:salon run function lucky_arena:update_signs');menu(p)
        })))
        button(14,'player_head',places+' places',()=>available(()=>{at(p,'function lucky_arena:btn_toggle_players');menu(p)}))
        button(15,'paper','S’inscrire',()=>available(()=>at(p,'function lucky_arena:ready')))
        button(16,'emerald','Lancer la manche',()=>available(()=>at(p,'function lucky_arena:start')))
        button(19,'golden_boots','Parcours classique • 200 puis 100 jetons',()=>at(p,'function lucky_arena:parkour_start'))
        button(27,'lime_concrete','Survie facile • 4 s • gains ×1',()=>at(p,'parcours facile'))
        button(28,'orange_concrete','Survie normale • 2,6 s • gains ×2',()=>at(p,'parcours normal'))
        button(29,'red_concrete','Survie expert • 1,6 s • gains ×4',()=>at(p,'parcours expert'))
        button(30,'sea_lantern','Mémoire des lanternes',()=>startMemory(p))
        button(21,'gold_ingot','Blackjack',()=>enter(p))
        button(22,'redstone','Roulette',()=>arcade(p,-85.5))
        button(23,'amethyst_shard','Machines à sous',()=>arcade(p,-76.5))
        button(25,'compass','Revenir au lobby',()=>at(p,'function lucky_arena:join_lobby'))
        button(31,'gold_nugget','Envoyer des jetons',()=>at(p,'tellraw @s '+JSON.stringify({text:'Clique ici, puis indique le joueur et le montant.',color:'gold',clickEvent:{action:'suggest_command',value:'/jetons envoyer '}})))
        button(32,'gold_block','Déposer lingots / blocs',()=>at(p,'tellraw @s '+JSON.stringify({text:'Maintiens en main le lingot ou le bloc puis clique ici pour le convertir en jetons.',color:'yellow',clickEvent:{action:'run_command',value:'/jetons deposer'}})))
        button(33,'netherite_ingot','Retirer des jetons',()=>at(p,'tellraw @s '+JSON.stringify({text:'Clique ici pour choisir le montant à retirer.',color:'dark_purple',clickEvent:{action:'suggest_command',value:'/jetons retirer '}})))
    })
}
function arcade(p,x){
    if(!has(p,'lb_casino')){at(p,'function lucky_arena:join_lobby');at(p,'clear @s');p.addTag('lb_casino')}
    p.addTag('lb_arcade')
    var t=read(p.server);account(p,t);save(p.server)
    at(p,'execute in lucky_arena:salon run tp @s '+x+' 193 -24 180 0');tokens(p,t);selectChips(p)
    say(p,t.bank[id(p)]>0?'Vise une couleur ou une machine. Jette un jeton ou une pile pour miser sa valeur.':'Solde : 0 jeton. Termine un parcours pour gagner des jetons.')
}
var redNumbers=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]
function showPayout(p,paid,stake){
    var net=paid-stake
    at(p,'title @s times 3 34 8')
    at(p,'title @s subtitle '+JSON.stringify({text:'Mise '+stake+'   •   Versement '+paid,color:'white'}))
    at(p,'title @s title '+JSON.stringify({text:net>0?'+'+net+' jetons':net===0?'Mise rendue':'−'+Math.abs(net)+' jetons',color:net>0?'gold':net===0?'aqua':'red',bold:true}))
    if(net>0){
        at(p,'particle minecraft:totem_of_undying ~ ~1.6 ~ 0.5 0.4 0.5 0.12 24 force @s')
        at(p,'playsound minecraft:entity.player.levelup master @s ~ ~ ~ 0.7 1.3')
    }
}
var animationId={}
function animateSpin(p,x,tag,result,paid,bet){
    var s=p.server,sequence=(animationId[tag]||0)+1
    animationId[tag]=sequence
    var wheel=tag==='la_wheel',cx=wheel?-85.5:x+.5
    var frames=wheel?['◉  12','◉  29','◉  7','◉  18']:['♠   ◆   ♥','♥   ♣   ◆',result.split('   ')[0]+'   ♠   ♣',result.slice(0,-1)+'◆']
    ;[0,3,6,10,15].forEach((delay,i)=>{
        s.scheduleInTicks(delay+1,()=>{
            if(animationId[tag]===sequence){
                floatText(s,tag,i===4?result:frames[i],i===4?'gold':'aqua')
                var pos=wheel?(cx+[0,1.5,0,-1.5,0][i])+' '+[197,195.6,193.7,195.6,197][i]+' -27.8':cx+' 195.3 -27.1'
                s.runCommandSilent('execute in lucky_arena:salon positioned '+pos+' run particle minecraft:end_rod ~ ~ ~ 0.16 0.12 0.12 0.01 6')
            }
            if(i===4 && has(p,'lb_casino'))showPayout(p,paid,bet)
        })
    })
}
function spin(p,x,amount){
    var t=read(p.server);account(p,t)
    var held=p.mainHandItem,index=coins.indexOf(String(held.id).replace('minecraft:',''))
    var isAllIn=held.nbt && held.nbt.la_all_in
    var bet=amount===undefined?(isAllIn?t.bank[id(p)]:(index>=0 && held.nbt && held.nbt.la_chip?stakesList[index]:1)):amount
    if(bet<=0 || t.bank[id(p)]<bet){say(p,'Solde insuffisant pour une mise de '+bet+'.');return}
    var paid=0,result='',tag=''
    if(x===-88 || x===-86 || x===-84){
        var n=Math.floor(Math.random()*37)
        var color=n===0?'Zéro':redNumbers.indexOf(n)>=0?'Rouge':'Noir'
        if(color===({'-88':'Rouge','-86':'Noir','-84':'Zéro'})[String(x)])paid=bet*(n===0?36:2)
        result=n+' • '+color;tag='la_wheel'
    }else{
        var a=card()%4,b=card()%4,c=card()%4
        paid=bet*(a===b && b===c?6:a===b || a===c || b===c?1:0)
        result=suits[a]+'   '+suits[b]+'   '+suits[c];tag=x===-77?'la_slot0':'la_slot1'
    }
    t.bank[id(p)]+=paid-bet;save(p.server);tokens(p,t)
    animateSpin(p,x,tag,result,paid,bet)
    say(p,result+' • Mise '+bet+' • Versement '+paid+' • Solde '+t.bank[id(p)])
    at(p,'playsound minecraft:block.note_block.chime master @s ~ ~ ~ 0.6 '+(paid?'1.4':'0.8'))
}
var lastSpin={}
function isCasinoAdmin(p){
    return !!p && id(p)==='2c608f92-6caa-4c69-8293-8b88901a06e9'
}
function grantCoins(sender,recipient,amount){
    if(!isCasinoAdmin(sender))return 0
    if(!(amount>=1 && amount<=2147483647 && Math.floor(amount)===amount)){
        say(sender,'Le montant doit être un entier positif.');return 0
    }
    var t=read(sender.server);account(recipient,t)
    var key=id(recipient)
    if(t.bank[key]+amount>9007199254740991){say(sender,'Le solde maximum serait dépassé.');return 0}
    t.bank[key]+=amount
    save(sender.server)
    if(has(recipient,'lb_casino'))tokens(recipient,t)
    say(recipient,'+'+amount+' jetons de Jetuill • Solde '+t.bank[key])
    if(id(sender)!==key)say(sender,amount+' jetons ajoutés au solde de '+recipient.username+'.')
    return 1
}
function transfer(sender,recipient,amount){
    if(id(sender)===id(recipient) || !(amount>=1 && amount<=2147483647 && Math.floor(amount)===amount)){say(sender,'Choisis un autre joueur et un montant positif.');return 0}
    var t=read(sender.server);account(sender,t);account(recipient,t)
    if(t.bank[id(sender)]<amount || t.bank[id(recipient)]+amount>9007199254740991){say(sender,'Transfert impossible pour ce montant.');return 0}
    t.bank[id(sender)]-=amount;t.bank[id(recipient)]+=amount
    save(sender.server)
    if(has(sender,'lb_casino'))tokens(sender,t)
    if(has(recipient,'lb_casino'))tokens(recipient,t)
    say(sender,'−'+amount+' jetons envoyés à '+recipient.username+' • Solde '+t.bank[id(sender)])
    say(recipient,'+'+amount+' jetons reçus de '+sender.username+' • Solde '+t.bank[id(recipient)])
    return 1
}
function dropTarget(p){
    if(p.z < -27 || p.z > -21 || Math.abs(p.y-194)>4)return null
    var hit=p.rayTrace(10).block
    var targets=[-88,-86,-84,-77,-70]
    var onPanel=hit && hit.z<=-26 && hit.z>=-30 && hit.y>=192 && hit.y<=198
    var x=onPanel?hit.x+.5:p.x
    if(!onPanel && !at(p,'execute if entity @s[y_rotation=160..-160]'))return null
    for(var i=0;i<targets.length;i++){
        var target=targets[i]
        var width=target>=-77?2.5:1
        if(x>=target+.5-width && x<target+.5+width && Math.abs(p.x-target-.5)<=6)return target
    }
    return null
}
function useMachine(p,x){
    if(!has(p,'lb_casino') || String(p.level.dimension)!=='lucky_arena:salon' || Math.abs(p.x-(x+.5))>5 || Math.abs(p.z+27)>6 || Math.abs(p.y-194)>4)return
    var now=Date.now()
    if(now-(lastSpin[id(p)]||0)<450)return
    lastSpin[id(p)]=now;spin(p,x)
}
var depositRates = {
    'gold_nugget': 1,
    'gold_ingot': 50,
    'diamond': 100,
    'gold_block': 500,
    'diamond_block': 1000,
    'netherite_ingot': 5000,
    'netherite_block': 50000,
    'emerald': 250,
    'emerald_block': 2500,
    'iron_ingot': 5,
    'iron_block': 50
}
var depositNames = {
    'gold_nugget': 'Pépite d’or',
    'gold_ingot': 'Lingot d’or',
    'diamond': 'Diamant',
    'gold_block': 'Bloc d’or',
    'diamond_block': 'Bloc de diamant',
    'netherite_ingot': 'Lingot de netherite',
    'netherite_block': 'Bloc de netherite',
    'emerald': 'Émeraude',
    'emerald_block': 'Bloc d’émeraude',
    'iron_ingot': 'Lingot de fer',
    'iron_block': 'Bloc de fer'
}
function depositHeld(p){
    var item = p.mainHandItem
    if(!item || item.empty || item.id === 'minecraft:air'){
        say(p, 'Maintiens en main le lingot ou le bloc que tu souhaites déposer en jetons.')
        return 0
    }
    if(item.nbt && item.nbt.la_chip){
        say(p, 'Cet objet est déjà un jeton du casino.')
        return 0
    }
    var itemId = String(item.id).replace('minecraft:','')
    var rate = depositRates[itemId]
    if(!rate){
        say(p, 'Objet non convertible. Objets acceptés : pépites, lingots d’or/fer/netherite, diamants, émeraudes, et blocs.')
        return 0
    }
    var count = item.count
    var totalGain = count * rate
    var s = p.server, t = read(s); account(p, t)
    if(t.bank[id(p)] + totalGain > 9007199254740991){say(p,'Solde maximal dépassé.');return 0}
    item.count = 0
    t.bank[id(p)] += totalGain
    save(s)
    say(p, '+' + totalGain + ' jetons déposés (' + count + 'x ' + (depositNames[itemId] || itemId) + ') • Nouveau solde : ' + t.bank[id(p)])
    at(p, 'playsound minecraft:entity.player.levelup master @s ~ ~ ~ 0.8 1.4')
    if(has(p, 'lb_casino')) tokens(p, t)
    return 1
}
function withdrawCoins(p, amount){
    if(!(amount>=1 && amount<=2147483647 && Math.floor(amount)===amount)){
        say(p, 'Indique un montant valide à retirer. Exemple : /jetons retirer 500')
        return 0
    }
    var s = p.server, t = read(s); account(p, t)
    if(t.bank[id(p)] < amount){
        say(p, 'Solde insuffisant pour retirer ' + amount + ' jetons. Solde actuel : ' + t.bank[id(p)])
        return 0
    }
    if(!has(p,'lb_casino') && !has(p,'in_game')){say(p,'Rejoins le casino pour retirer : le lobby vide ton inventaire.');return 0}
    if(has(p,'lb_gui')){say(p,'Ferme le menu avant le retrait.');return 0}
    var remaining=amount,changes=[],givenDesc=[],used={}
    for(var k=coins.length-1;k>=0;k--){
        var count=Math.floor(remaining/stakesList[k])
        if(!count)continue
        var itemId='minecraft:'+coins[k]
        remaining-=count*stakesList[k];givenDesc.push(count+' × '+depositNames[coins[k]])
        for(var pass=0;pass<2 && count>0;pass++){
            for(var slot=9;slot<36 && count>0;slot++){
                if(used[slot])continue
                var existing=p.inventory.getStackInSlot(slot)
                var empty=existing.empty,old=empty?0:Number(existing.count)
                if(pass===0?(empty || String(existing.id)!==itemId || existing.nbt):!empty)continue
                var n=Math.min(count,64-old)
                if(n<=0)continue
                used[slot]=true;changes.push({slot:slot,item:Item.of(itemId,old+n)});count-=n
            }
        }
        if(count){say(p,'Libère de la place dans ton inventaire pour ce retrait.');return 0}
    }
    changes.forEach(c=>p.inventory.setStackInSlot(c.slot,c.item))
    t.bank[id(p)]-=amount;save(s)
    say(p, 'Retrait réussi de ' + amount + ' jetons (' + givenDesc.join(', ') + ') • Solde restant : ' + t.bank[id(p)])
    at(p, 'playsound minecraft:entity.item.pickup master @s ~ ~ ~ 0.8 1.2')
    if(has(p, 'lb_casino')) tokens(p, t)
    return 1
}

ServerEvents.commandRegistry(e=>{
    var C=e.commands
    var A=e.arguments
    e.register(C.literal('jetons').requires(src=>enabled(src.server))
        .executes(ctx=>{var p=ctx.source.player;if(p)say(p,'/jetons envoyer <joueur> <montant> • /jetons deposer • /jetons retirer <montant>'+(isCasinoAdmin(p)?' • /jetons give <joueur> <montant>':''));return 1})
        .then(C.literal('deposer').executes(ctx=>{var p=ctx.source.player;return p?depositHeld(p):0}))
        .then(C.literal('allin').executes(ctx=>{
            var p=ctx.source.player
            if(!p || !has(p,'lb_casino'))return 0
            var t=read(p.server);account(p,t)
            var amount=t.bank[id(p)]
            if(amount<=0){say(p,'Solde nul, impossible de faire All-In.');return 0}
            if(p.z<=-17 && String(p.level.dimension)==='lucky_arena:salon'){
                var target=dropTarget(p)
                if(target===null){say(p,'Approche-toi et vise rouge, noir, zéro ou une machine.');return 0}
                say(p,'§d§lALL-IN ! §fMise de §6'+amount+' jetons§f.')
                at(p,'playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 0.8 1.2')
                spin(p,target,amount)
            }else{
                var idx=seatIndex(t,id(p))
                if(idx<0 || t.phase!=='bets'){say(p,'Mise indisponible. Assure-toi d\'être assis et que les mises soient ouvertes.');return 0}
                say(p,'§d§lALL-IN ! §fMise de §6'+amount+' jetons§f.')
                at(p,'playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 0.8 1.2')
                wager(p,t,idx,amount)
            }
            tokens(p,t)
            return 1
        }))
        .then(C.literal('retirer').then(C.argument('montant',A.INTEGER.create(e)).executes(ctx=>{var p=ctx.source.player;return p?withdrawCoins(p,Number(A.INTEGER.getResult(ctx,'montant'))):0})))
        .then(C.literal('give').requires(src=>isCasinoAdmin(src.player)).then(C.argument('joueur',A.PLAYER.create(e)).then(C.argument('montant',A.INTEGER.create(e)).executes(ctx=>{
            if(!/^\/?jetons\s+give\s+/.test(String(ctx.input)))return 0
            return grantCoins(ctx.source.player,A.PLAYER.getResult(ctx,'joueur'),Number(A.INTEGER.getResult(ctx,'montant')))
        }))))
        .then(C.literal('envoyer').then(C.argument('joueur',A.PLAYER.create(e)).then(C.argument('montant',A.INTEGER.create(e)).executes(ctx=>{
            var sender=ctx.source.player
            return sender?transfer(sender,A.PLAYER.getResult(ctx,'joueur'),Number(A.INTEGER.getResult(ctx,'montant'))):0
        })))))
    function cmd(f){return ctx=>{var p=ctx.source.player;if(p)f(p);return 1}}
    e.register(C.literal('arena_close_inventory').requires(src=>src.hasPermission(2)).executes(cmd(p=>p.closeMenu())))
    e.register(C.literal('arena_remember_beds').requires(src=>src.hasPermission(2)).executes(cmd(p=>{
        for(var i=1;i<=6;i++)if(has(p,'p'+i))at(p,'data modify storage lucky_arena:round owner'+i+' set value '+JSON.stringify(String(p.username)))
    })))
    e.register(C.literal('arena').requires(src=>enabled(src.server)).executes(cmd(menu)))
    e.register(C.literal('menu').requires(src=>enabled(src.server)).executes(cmd(menu)))
    e.register(C.literal('lobby').requires(src=>enabled(src.server)).executes(cmd(p=>{if(enabled(p.server))at(p,'function lucky_arena:join_lobby')})))
    e.register(C.literal('casino').requires(src=>enabled(src.server)).executes(cmd(enter)).then(C.literal('start').executes(cmd(enter))).then(C.literal('blackjack').executes(cmd(enter))))
})
ItemEvents.dropped('minecraft:nether_star',e=>{
    var p=e.player
    if(!e.item.nbt || !e.item.nbt.la_all_in || !has(p,'lb_casino') || !enabled(p.server))return
    var t=read(p.server);account(p,t)
    var amount=t.bank[id(p)]
    e.item.count=0
    if(amount<=0){say(p,'Solde nul, impossible de faire All-In.');tokens(p,t);return}
    if(p.z<=-17 && String(p.level.dimension)==='lucky_arena:salon'){
        var target=dropTarget(p)
        if(target===null)say(p,'Approche-toi et vise rouge, noir, zéro ou une machine.')
        else {
            say(p,'§d§lALL-IN ! §fMise de §6'+amount+' jetons§f.')
            at(p,'playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 0.8 1.2')
            spin(p,target,amount)
        }
    }else{
        var idx=seatIndex(t,id(p))
        if(idx>=0 && t.phase==='bets'){
            say(p,'§d§lALL-IN ! §fMise de §6'+amount+' jetons§f.')
            at(p,'playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 0.8 1.2')
        }
        wager(p,t,idx,amount)
    }
    tokens(p,t)
})
ItemEvents.rightClicked('minecraft:nether_star',e=>{
    var p=e.player
    if(!e.item.nbt || !e.item.nbt.la_all_in || !has(p,'lb_casino') || !enabled(p.server))return
    var t=read(p.server);account(p,t)
    var idx=seatIndex(t,id(p))
    if(idx>=0 && t.phase==='bets' && !(p.z<=-17 && String(p.level.dimension)==='lucky_arena:salon')){
        var amount=t.bank[id(p)]
        if(amount>0){
            say(p,'§d§lALL-IN ! §fMise de §6'+amount+' jetons§f.')
            at(p,'playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 0.8 1.2')
            wager(p,t,idx,amount)
            tokens(p,t)
            e.cancel()
        }
    }
})
coins.forEach((coin,k)=>ItemEvents.dropped('minecraft:'+coin,e=>{
    var p=e.player
    if(!e.item.nbt || !e.item.nbt.la_chip || !has(p,'lb_casino') || !enabled(p.server))return
    var t=read(p.server),amount=Number(e.item.count)*stakesList[k]
    e.item.count=0
    if(p.z<=-17 && String(p.level.dimension)==='lucky_arena:salon'){
        var target=dropTarget(p)
        if(target===null)say(p,'Approche-toi et vise rouge, noir, zéro ou une machine.')
        else spin(p,target,amount)
    }else wager(p,t,seatIndex(t,id(p)),amount)
    tokens(p,t)
}))
ItemEvents.rightClicked('minecraft:compass',e=>{if(e.item.nbt && e.item.nbt.lb_menu && enabled(e.player.server)){menu(e.player);e.cancel()}})
ItemEvents.dropped('minecraft:compass',e=>{if(e.item.nbt && e.item.nbt.lb_menu && enabled(e.player.server))e.cancel()})
BlockEvents.rightClicked(e=>{
    var p=e.player,b=e.block
    if(protectedBlock(e))e.cancel()
    if(has(p,'lb_casino') && b.id==='minecraft:green_concrete' && b.y===193 && Math.abs(b.x+78)<=7 && Math.abs(b.z)<=7 && String(p.level.dimension)==='lucky_arena:salon'){
        enter(p);e.cancel();return
    }
    if(has(p,'in_game') && String(e.item.id).endsWith('_bed') && enabled(p.server) && p.server.runCommandSilent('scoreboard players get #current lb_mode')===2)e.cancel()
    if(has(p,'lb_casino') && b.z>=-29 && b.z<=-27 && b.y>=193 && b.y<=197){
        var machine=Math.abs(b.x+77)<=2?-77:Math.abs(b.x+70)<=2?-70:0
        if(machine){useMachine(p,machine);e.cancel()}
    }
    if((b.id==='minecraft:stone_button' || b.id==='minecraft:lever') && enabled(p.server)){
        if(String(p.level.dimension)!=='lucky_arena:salon')return
        if(b.y===152 && b.z===9 && [-6,-2,2,6].indexOf(b.x)>=0){
            var n={'-6':'btn_toggle_mode','-2':'btn_toggle_players','2':'start','6':'join_lobby'}[String(b.x)]
            if(n==='join_lobby'||p.server.runCommandSilent('scoreboard players get #current lb_state')===0)at(p,'function lucky_arena:'+n)
            else say(p,'Une manche est déjà en cours.')
            e.cancel()
        }
        var lever=b.id==='minecraft:lever' && b.z===-28 && [-75,-68].indexOf(b.x)>=0
        if(has(p,'lb_casino') && b.y===194 && (lever || b.z===-27 && [-88,-86,-84,-77,-70].indexOf(b.x)>=0)){
            useMachine(p,lever?b.x-2:b.x)
            e.cancel()
        }
        if(has(p,'lb_casino') && b.y===193){
            var t=read(p.server),i=seatIndex(t,id(p))
            if(i<0)return
            var a=stations[i],dx=b.x-(-78+a[0]+3*a[2]),dz=b.z-(a[1]+3*a[3])
            var offset=dx*a[2]+dz*a[3],side=-dx*a[3]+dz*a[2]
            if(side===3 && offset>=-1 && offset<=1)wager(p,t,i,stakesList[offset+1])
            else if(side===2 && offset>=-1 && offset<=2 && choose(t,t.seats[i],offset+1)){
                if(allFinished(t))settle(t,p.server);save(p.server);paint(p.server,t)
            }else say(p,'Choix indisponible pour ta main.')
            e.cancel()
        }
    }
    if(e.item.id==='minecraft:compass' && e.item.nbt && e.item.nbt.lb_menu && enabled(p.server) && !String(b.id).endsWith('_sign')){menu(p);e.cancel()}
})
PlayerEvents.tick(e=>{
    var p=e.player
    if(String(p.level.dimension)==='lucky_arena:salon'){
        p.foodData.setFoodLevel(20);p.foodData.setSaturation(20);p.foodData.setExhaustion(0)
        if(has(p,'lb_casino') && !has(p,'lb_gui')){
            var cursor=p.containerMenu.getCarried()
            if(String(cursor.id)==='minecraft:compass' && cursor.nbt && cursor.nbt.lb_menu)p.containerMenu.setCarried(Item.empty)
            if(p.tickCount%20===0 && !at(p,'execute if data entity @s Inventory[{Slot:0b,tag:{la_chip:1b}}]')){
                var wallet=read(p.server);account(p,wallet)
                if(wallet.bank[id(p)]>0)tokens(p,wallet)
            }
        }
        if(has(p,'lb_machine1')){p.removeTag('lb_machine1');useMachine(p,-77)}
        if(has(p,'lb_machine2')){p.removeTag('lb_machine2');useMachine(p,-70)}
    }
    if(has(p,'lb_open_menu')){p.removeTag('lb_open_menu');menu(p)}
    if(has(p,'lb_open_casino') && enabled(p.server)){p.removeTag('lb_open_casino');enter(p)}
    if(has(p,'lb_credit') && enabled(p.server)){
        var amount=Number(p.server.runCommandSilent('scoreboard players get '+p.username+' lb_reward'))
        if(amount>0){
            var t=read(p.server);account(p,t);t.bank[id(p)]+=amount;save(p.server)
            at(p,'scoreboard players reset @s lb_reward')
            say(p,'+'+amount+' jetons • Solde casino : '+t.bank[id(p)])
        }
        p.removeTag('lb_credit')
    }
})
PlayerEvents.loggedIn(e=>{var p=e.player;p.removeTag('lb_gui');if(enabled(e.server) && !has(p,'lb_casino'))at(p,'function lucky_arena:join_lobby')})
PlayerEvents.respawned(e=>{
    var p=e.player
    if(!enabled(p.server) || has(p,'in_game'))return
    if(has(p,'lb_casino'))enter(p)
    else at(p,'function lucky_arena:join_lobby')
})
EntityEvents.hurt('minecraft:player',e=>{if(has(e.entity,'lb_arrived') && !has(e.entity,'in_game') && enabled(e.entity.server))e.cancel()})
var zombieClass=Java.loadClass('net.minecraft.world.entity.monster.Zombie')
EntityEvents.death('minecraft:player',e=>{
    var p=e.entity,s=p.server
    if(!enabled(s))return
    var level=p.level,name=String(p.username),area=AABB.of(p.x-2,p.y-2,p.z-2,p.x+2,p.y+3,p.z+2)
    s.scheduleInTicks(1,()=>level.getEntitiesWithin(area).forEach(mob=>{
        if(mob instanceof zombieClass && String(mob.name.string)===name)mob.discard()
    }))
})
