// Renvoyer les deux couches de lumière une fois que le client a reçu le terrain.
var LightUpdate=Java.loadClass('net.minecraft.network.protocol.game.ClientboundLightUpdatePacket')
var LightChunk=Java.loadClass('net.minecraft.world.level.ChunkPos')
var IslandTerrain=Java.loadClass('net.minecraft.network.protocol.game.ClientboundLevelChunkWithLightPacket')
var islandView={}
function rebuildTerrain(p){
    var level=p.level,engine=level.getLightEngine()
    for(var x=Math.floor((p.x-4)/16);x<=Math.floor((p.x+4)/16);x++){
        for(var z=Math.floor((p.z-4)/16);z<=Math.floor((p.z+4)/16);z++){
            p.connection.send(new IslandTerrain(level.getChunk(x,z),engine,null,null))
        }
    }
}
function sendIslandLight(p,cx,cz){
    var engine=p.level.getLightEngine()
    for(var x=cx-1;x<=cx+1;x++){
        for(var z=cz-1;z<=cz+1;z++){
            p.connection.send(new LightUpdate(new LightChunk(x,z),engine,null,null))
        }
    }
}
PlayerEvents.tick(e=>{
    var p=e.player,key=String(p.uuid)
    var dim=String(p.level.dimension)
    var combat=dim==='minecraft:overworld' && (p.tags.contains('in_game') || p.tags.contains('lb_watch')) && Math.abs(p.x)<=88 && Math.abs(p.z)<=88
    var course=dim==='lucky_arena:salon' && (p.tags.contains('lb_course') || p.tags.contains('lb_survivalrun'))
    if(!combat && !course){
        delete islandView[key];return
    }
    var cx=Math.floor(p.x/16),cz=Math.floor(p.z/16),view=islandView[key]
    if(!view || view.dim!==dim){view={dim:dim,age:0};islandView[key]=view}
    if(cx!==view.cx || cz!==view.cz){view.cx=cx;view.cz=cz;view.ticks=0}
    if(view.age<95){
        view.age++
        if(view.age===15 || view.age===95)rebuildTerrain(p)
    }
    if(view.ticks<65){
        view.ticks++
        if(view.ticks===8 || view.ticks===64)sendIslandLight(p,cx,cz)
    }
})
PlayerEvents.respawned(e=>{delete islandView[String(e.player.uuid)]})
PlayerEvents.loggedOut(e=>{delete islandView[String(e.player.uuid)]})
