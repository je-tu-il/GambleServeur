// Temporary live acceptance checks. Removed from the deployed pack after verification.
ServerEvents.commandRegistry(event => {
    event.register(event.commands.literal('arena_test').requires(s => s.hasPermission(2)).executes(ctx => {
        const p=ctx.source.player, srv=p.server
        const initialMode=laScore(p,'lb_mode'), initialPlaces=laScore(p,'lb_players')
        function cmd(s){return laCmd(p,s)}
        function check(label, command){
            const result=srv.runCommandSilent(command)
            console.info('[ARENA TEST] '+(result > 0?'PASS ':'FAIL ')+label+' => '+result)
        }
        cmd('function lucky_arena:tp_lobby')
        cmd('function lucky_arena:build_lobby')
        check('hub floor','execute if block 0 151 -8 minecraft:polished_deepslate')
        check('casino felt','execute if block -25 153 0 minecraft:green_wool')
        check('parkour finish','execute if block 70 151 0 minecraft:gold_block')
        cmd('scoreboard players set #current lb_mode 0')
        cmd('scoreboard players set #button lb_ui 0')
        cmd('setblock -6 153 9 minecraft:stone_button[facing=north,powered=true]')
        srv.scheduleInTicks(30,()=>{
            console.info('[ARENA TEST] '+(laScore(p,'lb_mode')===1?'PASS':'FAIL')+' physical mode button')
            cmd('setblock -6 153 9 minecraft:stone_button[facing=north,powered=false]')
            cmd('trigger lb_trigger set 6')
            srv.scheduleInTicks(5,()=>{
                console.info('[ARENA TEST] '+(laScore(p,'lb_players')=== (initialPlaces===6?2:initialPlaces+1)?'PASS':'FAIL')+' public trigger / player selection')
                cmd('scoreboard players set #current lb_players 2')
                testMode(0)
            })
        })
        function testMode(mode){
            cmd('scoreboard players set #current lb_mode '+mode)
            cmd('function lucky_arena:start')
            console.info('[ARENA TEST] '+(laScore(p,'lb_state')===2?'PASS':'FAIL')+' countdown protected mode '+mode)
            check('slot one generated / mode '+mode,mode===1?'execute if block 30 75 0 lucky:lucky_block':'execute if block 30 70 0 lucky:amongus_lucky_block')
            if(mode===2)check('bed intact','execute if block 39 71 1 minecraft:red_bed[part=head]')
            srv.scheduleInTicks(75,()=>{
                console.info('[ARENA TEST] '+(laScore(p,'lb_state')===1?'PASS':'FAIL')+' countdown completed mode '+mode)
                check('cage removed mode '+mode,'execute unless block 28 '+(mode===1?76:71)+' -2 minecraft:barrier')
                if(mode===2){
                    cmd('function lucky_arena:eliminate_one_player')
                    check('bed respawn retains participant','execute as '+laId(p)+' if entity @s[tag=in_game]')
                    cmd('setblock 39 71 1 air')
                }
                cmd('function lucky_arena:eliminate_one_player')
                srv.scheduleInTicks(5,()=>{
                    console.info('[ARENA TEST] '+(laScore(p,'lb_state')===0?'PASS':'FAIL')+' elimination returns to lobby mode '+mode)
                    if(mode<2)testMode(mode+1)
                    else finish()
                })
            })
        }
        function finish(){
            cmd('function lucky_arena:parkour_start')
            check('parkour teleport','execute positioned 27.5 152 0.5 if entity @a[distance=..1]')
            cmd('tp @s 40 149 0')
            srv.scheduleInTicks(5,()=>{
                check('parkour fall recovery','execute positioned 27.5 153 0.5 if entity @a[distance=..2]')
                cmd('scoreboard players set #current lb_mode 0')
                cmd('scoreboard players set #button lb_ui 0')
                cmd('setblock 2 153 9 stone_button[facing=north,powered=true]')
                srv.scheduleInTicks(5,()=>{
                    console.info('[ARENA TEST] '+(laScore(p,'lb_state')===2?'PASS':'FAIL')+' physical start button')
                    cmd('setblock 2 153 9 stone_button[facing=north,powered=false]')
                    cmd('scoreboard players set #button lb_ui 0')
                    cmd('setblock 6 153 9 stone_button[facing=north,powered=true]')
                    srv.scheduleInTicks(5,()=>{
                        console.info('[ARENA TEST] '+(laScore(p,'lb_state')===0?'PASS':'FAIL')+' physical lobby button cancels countdown')
                        cmd('setblock 6 153 9 stone_button[facing=north,powered=false]')
                        cmd('scoreboard players set #button lb_ui 0')
                        cmd('setblock -2 153 9 stone_button[facing=north,powered=true]')
                        srv.scheduleInTicks(5,()=>{
                            console.info('[ARENA TEST] '+(laScore(p,'lb_players')===3?'PASS':'FAIL')+' physical players button')
                            cmd('setblock -2 153 9 stone_button[facing=north,powered=false]')
                            cmd('scoreboard players set #current lb_mode '+initialMode)
                            cmd('scoreboard players set #current lb_players '+initialPlaces)
                            cmd('function lucky_arena:tp_lobby')
                            cmd('function lucky_arena:update_signs')
                            p.tell(Text.gold('Tests Lucky Arena terminés.'))
                            console.info('[ARENA TEST] COMPLETE')
                        })
                    })
                })
            })
        }
        return 1
    }))
})

let laTestStarted = false
ServerEvents.tick(e => { if (!laTestStarted) { laTestStarted = true; e.server.runCommandSilent('execute as @a[limit=1] run arena_test') } })
