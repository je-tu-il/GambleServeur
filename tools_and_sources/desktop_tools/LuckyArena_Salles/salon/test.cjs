const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const clicks=[],drops={},calls=[]
const ignored=new Proxy({},{get:()=>()=>{}})
const env={ServerEvents:ignored,PlayerEvents:ignored,EntityEvents:ignored,
    Java:{loadClass:()=>({isLuckyBlock:()=>false})},Text:{of:()=>({color(){return this}})},
    BlockEvents:{rightClicked:f=>clicks.push(f),broken(){},placed(){}},
    ItemEvents:{rightClicked(){},dropped:(key,f)=>drops[key]=f}}
vm.createContext(env);vm.runInContext(fs.readFileSync(__dirname+'/table.js','utf8'),env)
const server={persistentData:{},scheduleInTicks(t,fn){fn()},runCommandSilent(c){calls.push(c);return c.includes('Rotation[0]')?18000:c.includes('#premium')?7:1}}
const t=env.read(server)
const p={uuid:'qa',username:'QA',server,tags:{contains:v=>v==='lb_casino'},level:{dimension:'lucky_arena:salon',gameTime:1},persistentData:{},mainHandItem:{id:'minecraft:gold_nugget',nbt:{la_chip:1}},tell(){}}
for(let i=0;i<6;i++){
    const [x,z,nx,nz]=env.stations[i],pos=env.seatPosition(i)
    p.x=pos[0];p.z=pos[1];t.bank.qa=151;t.seats.fill(null);t.seats[i]=env.newSeat(p)
    env.tokens(p,t)
    assert(calls.some(c=>c.includes('gold_nugget')&&c.endsWith(' 64')))
    assert(calls.some(c=>c.includes('gold_ingot')&&c.endsWith(' 3')))
    for(const k of [-1,0,1]){
        try{clicks[0]({player:p,item:p.mainHandItem,block:{id:'minecraft:stone_button',x:-78+x+(k+3)*nx-3*nz,z:z+(k+3)*nz+3*nx,y:193},cancel(){throw 'handled'}})}catch(e){if(e!=='handled')throw e}
    }
    assert.equal(t.bank.qa,0);assert.equal(t.seats[i].bet,151)
    t.bank.qa=100;t.seats[i].bet=0
    for(const [coin,count] of [['gold_nugget',50],['gold_ingot',1]])
        drops['minecraft:'+coin]({player:p,item:{nbt:{la_chip:1},count}})
    assert.equal(t.bank.qa,0);assert.equal(t.seats[i].bet,100)
}
t.bank.qa=100
vm.runInContext('Math.random=()=>0',env)
env.spin(p,-84);assert.equal(t.bank.qa,135)
env.spin(p,-86);assert.equal(t.bank.qa,134)
env.spin(p,-77);assert.equal(t.bank.qa,139)
env.spin(p,-70);assert.equal(t.bank.qa,144)
env.tableCache=null;assert.equal(env.read(server).bank.qa,144)
const wallet=env.read(server)
function tossAt(x,coin,count){
    Object.assign(p,{x:x+.5,y:193,z:-24,rayTrace:()=>({block:{x,y:194,z:-27}})})
    const item={nbt:{la_chip:1},count}
    drops['minecraft:'+coin]({player:p,item})
    assert.equal(item.count,0)
}
for(const [x,net] of [[-88,-4],[-86,-4],[-84,140],[-77,20],[-70,20]]){
    wallet.bank.qa=200
    tossAt(x,'gold_nugget',4)
    assert.equal(wallet.bank.qa,200+net)
}
wallet.bank.qa=150
tossAt(-86,'gold_ingot',2);assert.equal(wallet.bank.qa,50)
tossAt(-86,'diamond',1);assert.equal(wallet.bank.qa,50)
tossAt(-80,'gold_nugget',4);assert.equal(wallet.bank.qa,50)
console.log('PASS six side consoles; equal-value drops; roulette and both slots; saved balance.')

const other={...p,uuid:"second",username:"Recipient",persistentData:{}}
wallet.bank.qa=70;wallet.bank.second=5
assert.equal(env.transfer(p,other,50),1);assert.equal(wallet.bank.qa,20);assert.equal(wallet.bank.second,55)
for(const amount of [21,0,-1,0.5])assert.equal(env.transfer(p,other,amount),0)
assert.equal(env.transfer(p,p,1),0);assert.equal(env.transfer(other,p,15),1)
assert.equal(wallet.bank.qa+wallet.bank.second,75);assert.equal(JSON.parse(server.persistentData.luckySix).bank.qa,35)
console.log("PASS transfers, both directions, refusals and persistent total")

const admin={...p,uuid:'2c608f92-6caa-4c69-8293-8b88901a06e9',username:'Jetuill'}
wallet.bank[admin.uuid]=30
assert.equal(env.grantCoins({...p,username:'Jetuill'},other,100),0)
assert.equal(env.grantCoins(null,other,100),0)
const beforeGrant=wallet.bank.second
for(const amount of [0,-2,1.5])assert.equal(env.grantCoins(admin,other,amount),0)
assert.equal(env.grantCoins(admin,other,125),1)
assert.equal(wallet.bank.second,beforeGrant+125)
assert.equal(wallet.bank[admin.uuid],30)
assert.equal(env.grantCoins(admin,admin,50),1)
assert.equal(JSON.parse(server.persistentData.luckySix).bank[admin.uuid],80)
console.log('PASS restricted grants, self-grant and shared bank persistence')

const tasks=[],cells=Array.from({length:27},()=>({})),tagSet=new Set(['lb_casino'])
env.Item={of:(id,count=1)=>({id,count,withName(name){this.name=name;return this}})}
env.Text={of:text=>({color(){return text}})}
const gui={getSlot:(x,y)=>cells[x+y*9]}
Object.assign(p,{x:-90,z:-13,addTag:tag=>tagSet.add(tag),removeTag:tag=>tagSet.delete(tag),tags:{contains:tag=>tagSet.has(tag)},openChestGUI:(_title,_rows,f)=>f(gui),closeMenu:()=>gui.closed()})
server.players=[p];server.scheduleInTicks=(delay,callback)=>tasks.push({delay,callback})
wallet.phase='bets';wallet.seats.fill(null);wallet.seats[0]=env.newSeat(p);wallet.bank.qa=70000
env.openBlackjack(p)
for(const [i,v] of env.stakesList.entries()){assert.equal(cells[18+i].item.name,'Miser '+v);cells[18+i].leftClicked()}
assert.equal(wallet.seats[0].bet,56651)
cells[25].leftClicked();assert.equal(wallet.seats[0].bet,70000);assert.equal(wallet.bank.qa,0)
cells[26].leftClicked();assert(!env.blackjackViews.qa)
wallet.phase='play';const seat=wallet.seats[0];seat.hands=[[3,3]];seat.stakes=[20];seat.active=0;wallet.bank.qa=50
env.openBlackjack(p);cells[13].leftClicked();assert.equal(seat.hands.length,2);assert.equal(wallet.bank.qa,30)
p.closeMenu();wallet.bank.qa=0;tasks.length=0
env.startMemory(p);let memory=env.memoryGames.qa
tasks.splice(0).sort((a,b)=>a.delay-b.delay).forEach(x=>x.callback())
assert(memory.ready);memory.sequence.slice().forEach(c=>cells[10+c*2].leftClicked())
assert.equal(wallet.bank.qa,2);p.closeMenu();tasks.splice(0).forEach(x=>x.callback());assert(!env.memoryGames.qa)
const inventory=Array.from({length:36},()=>({empty:true}));p.inventory={getStackInSlot:i=>inventory[i],setStackInSlot:(i,item)=>inventory[i]=item}
wallet.bank.qa=7000000
assert.equal(env.withdrawCoins(p,6500000),1);assert.deepEqual(inventory.slice(9,12).map(i=>i.count),[64,64,2])
for(let i=9;i<36;i++)inventory[i]={id:'minecraft:dirt',count:64}
const previous=wallet.bank.qa;assert.equal(env.withdrawCoins(p,50000),0);assert.equal(wallet.bank.qa,previous)
console.log('PASS all seven stakes, all-in slot, remote play, split, memory and withdrawal stack limits')
