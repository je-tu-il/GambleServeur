// Types de dégâts fournis par Minecraft et cette version du modpack.
var packDamageTypes=[
    'biomesoplenty:bramble', 'biomesoplenty:fumarole', 'bookshelf:fake_player',
    'born_in_chaos_v1:piercing', 'born_in_chaos_v1:punishment', 'confluence:star_cloak',
    'endertrigon:dragon_flame', 'enhancedai:bite', 'enhancedai:shockwave',
    'majruszsdifficulty:bleeding', 'minecraft:arrow', 'minecraft:bad_respawn_point',
    'minecraft:cactus', 'minecraft:cramming', 'minecraft:dragon_breath',
    'minecraft:drown', 'minecraft:dry_out', 'minecraft:explosion',
    'minecraft:fall', 'minecraft:falling_anvil', 'minecraft:falling_block',
    'minecraft:falling_stalactite', 'minecraft:fireball', 'minecraft:fireworks',
    'minecraft:fly_into_wall', 'minecraft:freeze', 'minecraft:generic',
    'minecraft:generic_kill', 'minecraft:hot_floor', 'minecraft:in_fire',
    'minecraft:in_wall', 'minecraft:indirect_magic', 'minecraft:lava',
    'minecraft:lightning_bolt', 'minecraft:magic', 'minecraft:mob_attack',
    'minecraft:mob_attack_no_aggro', 'minecraft:mob_projectile', 'minecraft:on_fire',
    'minecraft:out_of_world', 'minecraft:outside_border', 'minecraft:player_attack',
    'minecraft:player_explosion', 'minecraft:sonic_boom', 'minecraft:stalagmite',
    'minecraft:starve', 'minecraft:sting', 'minecraft:sweet_berry_bush',
    'minecraft:thorns', 'minecraft:thrown', 'minecraft:trident',
    'minecraft:unattributed_fireball', 'minecraft:wither', 'minecraft:wither_skull',
    'mutantmonsters:armor_bypassing_mob_attack', 'mutantmonsters:armor_bypassing_thrown', 'mutantmonsters:effects_bypassing_mob_attack',
    'mutantmonsters:mutant_arrow', 'mutantmonsters:piercing_mob_attack', 'mutantmonsters:player_seismic_wave',
    'playerrevive:bled_to_death', 'quark:pickarang', 'yakurum:electricity',
    'yakurum:fantasia_damage'
]
var ReviveMod=Java.loadClass('team.creative.playerrevive.PlayerRevive')
var ReviveServer=Java.loadClass('team.creative.playerrevive.server.PlayerReviveServer')
var ReviveList=Java.loadClass('java.util.ArrayList')
var DamageRegistries=Java.loadClass('net.minecraft.core.registries.Registries')
var arenaReviveReady=false
function inArena(s){return s.runCommandSilent('scoreboard players get #premium lb_ui')===7}
function restoreReviveRules(){
    if(global.arenaReviveOriginal!=null){
        ReviveMod.CONFIG.bypassDamageSources=global.arenaReviveOriginal
        global.arenaReviveOriginal=null
    }
    arenaReviveReady=false
}
function applyReviveRules(s){
    if(!inArena(s)){restoreReviveRules();return false}
    if(global.arenaReviveOriginal==null)global.arenaReviveOriginal=ReviveMod.CONFIG.bypassDamageSources
    var sources=new ReviveList(global.arenaReviveOriginal)
    function add(id){var key=String(id);if(!sources.contains(key))sources.add(key)}
    packDamageTypes.forEach(add)
    try{s.registryAccess().registryOrThrow(DamageRegistries.DAMAGE_TYPE).keySet().forEach(add)}
    catch(err){console.info('PlayerRevive : utilisation des types de dégâts du modpack.')}
    ReviveMod.CONFIG.bypassDamageSources=sources
    arenaReviveReady=true
    return true
}
ServerEvents.unloaded(()=>restoreReviveRules())
var reviveTicks=0
ServerEvents.tick(e=>{
    if(!arenaReviveReady && (reviveTicks++%20===0))applyReviveRules(e.server)
})
PlayerEvents.tick(e=>{
    var p=e.player
    if(!arenaReviveReady || !ReviveServer.isBleeding(p))return
    if(p.tags.contains('in_game'))ReviveServer.kill(p)
    else ReviveServer.revive(p)
})
PlayerEvents.respawned(e=>{
    var p=e.player,s=p.server
    if(inArena(s))s.runCommandSilent('execute as '+p.uuid+' run function lucky_arena:clear_bleeding')
})
