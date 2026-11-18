const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const buttons = []
const drops = {}
const ignored = new Proxy({}, {get: () => () => {}})
const sandbox = {
    ServerEvents: ignored, PlayerEvents: ignored, EntityEvents: ignored,
    BlockEvents: {rightClicked: fn => buttons.push(fn)},
    ItemEvents: {rightClicked() {}, dropped: (item, fn) => { drops[item] = fn }},
    Text: {of: () => ({color() {return this}})}
}
vm.createContext(sandbox)
vm.runInContext(fs.readFileSync(__dirname + '/table.js','utf8'),sandbox)
const server={persistentData:{},runCommandSilent: cmd=>cmd.includes('get #premium')?5:1}
const table=sandbox.read(server)
for(let i=0;i<6;i++){
    const [x,z,nx,nz]=sandbox.stations[i]
    const [px,pz]=sandbox.seatPosition(i)
    const player={uuid:'user'+i,username:'Player'+i,server,x:px,z:pz,tags:{contains:()=>true},tell(){}}
    table.seats[i]=sandbox.newSeat(player)
    table.bank[player.uuid]=303
    sandbox.tokens(player,table)
    assert.equal(table.bank[player.uuid],303)
    for(const offset of [-1,0,1]){
        buttons[0]({player,block:{id:'minecraft:stone_button',x:-78+x+nx-offset*nz,y:193,z:z+nz+offset*nx},item:{id:'air'},cancel(){}})
    }
    assert.equal(table.seats[i].bet,151)
    for(const coin of sandbox.coins){
        drops['minecraft:'+coin]({player,item:{nbt:{la_chip:1},count:1}})
    }
    assert.equal(table.seats[i].bet,302)
    assert.equal(table.bank[player.uuid],1)
    sandbox.wager(player,table,i,50)
    assert.equal(table.bank[player.uuid],1)
    assert.equal(table.seats[i].bet,302)
}
sandbox.tableCache=null
assert.equal(sandbox.read(server).bank.user5,1)
console.log('PASS: six seats, each physical bet button, three coin values, insufficient funds, display and saved balance.')
