const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const proxy=()=>new Proxy({}, {get:(o,k)=> k==='toString'?()=>'' : (...args)=>proxy()});
const context={console,Math,Text:{of:proxy},Item:{of:proxy},ServerEvents:{commandRegistry(){}},ItemEvents:{rightClicked(){},dropped(){}},BlockEvents:{rightClicked(){}},PlayerEvents:{tick(){},loggedIn(){}},EntityEvents:{hurt(){}}};
vm.createContext(context);vm.runInContext(fs.readFileSync(__dirname+'/arena_premium.js','utf8'),context);
const delayed=[];let gui=null, commands=[];
const player={uuid:'guest',persistentData:{remove(k){delete this[k]}},server:{runCommandSilent(c){commands.push(c);return c.includes('lb_players')?2:0},scheduleInTicks(n,f){delayed.push(f)}},tell(){},openChestGUI(title,rows,fn){gui={slots:{},slot(...a){const cb=a.pop();if(a.length===2){let [x,y]=a;let s={x,y};cb(s);this.slots[x+y*9]=s}else{for(let y=a[1];y<=a[3];y++)for(let x=a[0];x<=a[2];x++){let s={x,y};cb(s);this.slots[x+y*9]=s}}}};fn(gui)},closeMenu(){}};
context.p=player;const run=s=>vm.runInContext(s,context);const flush=()=>{let n=0;while(delayed.length){delayed.shift()();if(n++>100)throw Error('loop')}};
assert.equal(run('laValue([0,13,9])'),12,'multiple aces');
assert.equal(run('laValue([0,9])'),21,'natural');
assert.equal(run('laWallet(p)'),64,'one-time welcome');run('laPay(p,-5)');assert.equal(run('laWallet(p)'),59);assert.equal(run('laWallet(p)'),59);
run('laMenu(p)');assert(gui.slots[40].leftClicked);assert(gui.slots[25].leftClicked);run("laCmd(p,'function lucky_arena:start')");assert(commands.filter(s=>!s.startsWith('scoreboard players get')).every(s=>s.startsWith('execute as guest at @s run ')),'non-OP commands use server authority');
run('laCasino(p)');assert(gui.slots[19].leftClicked);assert(gui.slots[25].leftClicked);
function round(st){run('laHands = {}');player.persistentData.laRound=JSON.stringify(st);}
// Player 20 vs dealer 18, winning bet is refunded once, even after reopening.
round({hands:[[9,22]],stakes:[10],dealer:[9,7],active:1,split:false,settled:false});
run('laSettle(p)');assert.equal(run('laWallet(p)'),79);run('laSettle(p)');assert.equal(run('laWallet(p)'),79);flush();
assert(gui.slots[48].leftClicked,'replay button');
// Split plays both hands, charges the second stake, and pays both independently.
round({hands:[[7,20]],stakes:[5],dealer:[9,7],active:0,split:false,settled:false});
run('laCard=()=>1');run("laAction(p,'split',0)");assert.equal(run('laWallet(p)'),74);assert.equal(run('laRound(p).hands.length'),2);flush();
run("laAction(p,'stand',0)");assert.equal(run('laRound(p).active'),1);assert.equal(run('laRound(p).settled'),false);flush();
run("laAction(p,'stand',1)");assert.equal(run('laRound(p).settled'),true);flush();
// Insufficient balance cannot double or split, and both bust hands lose.
player.persistentData.laChips=0;round({hands:[[7,20]],stakes:[5],dealer:[9,7],active:0,split:false,settled:false});
run("laAction(p,'double',0)");assert.equal(run('laRound(p).stakes[0]'),5);run("laAction(p,'split',0)");assert.equal(run('laRound(p).hands.length'),1);
round({hands:[[9,9,9],[9,9,9]],stakes:[5,5],dealer:[9,7],active:2,split:true,settled:false});run('laSettle(p)');assert.equal(run('laWallet(p)'),0);flush();
// Natural vs natural refunds; natural wins over a non-natural 21.
round({hands:[[0,9]],stakes:[10],dealer:[0,22],active:0,split:false,settled:false});run('laSettle(p)');assert.equal(run('laWallet(p)'),10);flush();
round({hands:[[0,9]],stakes:[10],dealer:[9,5,4],active:0,split:false,settled:false});run('laSettle(p)');assert.equal(run('laWallet(p)'),35);flush();
run('laHands = {}');assert.equal(run('laRound(p).settled'),true,'round resumes after script reload');
console.log('PASS: menu wiring, non-OP command authority, ace scoring, wallet, persistence, split, double guards, busts, natural blackjack, exactly-once payout.');
