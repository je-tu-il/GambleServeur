package lucky.arena.compat;

import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.ServerFunctionManager;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.LivingEntity;
import net.minecraftforge.event.entity.living.LivingDeathEvent;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/**
 * Mixin désactivant les pénalités de mort partagée / cascades de morts
 * lorsque la fonction 'lucky_arena:world_marker' est présente dans le monde.
 */
@Mixin(targets = "team.creative.playerrevive.PlayerRevive", remap = false)
public abstract class ArenaLivesMixin {

    @Inject(method = "onLivingDeath", at = @At("HEAD"), cancellable = true)
    private static void luckyArena$useArenaDeathRules(LivingDeathEvent event, CallbackInfo ci) {
        LivingEntity entity = event.getEntity();
        if (entity instanceof ServerPlayer player) {
            MinecraftServer server = player.getServer();
            if (server != null) {
                ServerFunctionManager functions = server.getFunctions();
                ResourceLocation marker = new ResourceLocation("lucky_arena", "world_marker");
                if (functions.get(marker).isPresent()) {
                    // Annule la logique de punition collective/cascade du modpack
                    ci.cancel();
                }
            }
        }
    }
}
