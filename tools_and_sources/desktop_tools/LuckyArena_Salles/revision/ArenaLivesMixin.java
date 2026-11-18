package lucky.arena.compat;

import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.level.ServerPlayer;
import net.minecraftforge.event.entity.living.LivingDeathEvent;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(targets = "com.lwi.luckytweaks.SharedLivesEvents", remap = false)
abstract class ArenaLivesMixin {
    @Inject(method = {"onDeath", "onDeathAfterDeathTotem"}, at = @At("HEAD"), cancellable = true)
    private static void luckyArena$useArenaDeathRules(LivingDeathEvent event, CallbackInfo callback) {
        if (event.getEntity() instanceof ServerPlayer player) {
            MinecraftServer server = player.m_20194_();
            if (server != null && server.m_129890_().m_136118_(new ResourceLocation("lucky_arena", "world_marker")).isPresent()) {
                callback.cancel();
            }
        }
    }
}
