// Native opening event covers addon blocks as well as the original Lucky Block.
// Silk Touch harvests do not earn Lucky XP.
var arenaLuckyApi=Java.loadClass('com.lwi.luckytweaks.api.LuckyTweaksApi')
var arenaBreakXp=Java.loadClass('com.lwi.luckyxp.xp.BreakXp')
arenaLuckyApi.registerBreakListener((player,block,pos,luck)=>{
    if(!player.tags.contains('in_game'))return
    var value=Number(arenaBreakXp.baseXp())
    if(value<=0)return
    player.server.runCommandSilent('execute if score #premium lb_ui matches 6 if score #current lb_state matches 1 as '+player.uuid+' unless data entity @s SelectedItem.tag.Enchantments[{id:"minecraft:silk_touch"}] run scoreboard players add @s lb_earned '+value)
})
