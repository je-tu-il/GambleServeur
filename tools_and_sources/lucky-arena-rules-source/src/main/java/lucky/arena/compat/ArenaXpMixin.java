package lucky.arena.compat;

import net.minecraft.core.BlockPos;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.ServerFunctionManager;
import net.minecraft.server.ServerScoreboard;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.scores.Objective;
import net.minecraft.world.scores.Score;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/**
 * Mixin convertissant l'XP gagnée en combat d'arène en score lb_earned
 * sans perturber le gain normal en dehors de l'arène.
 */
@Mixin(targets = "team.creative.playerrevive.ExperienceManager", remap = false)
public abstract class ArenaXpMixin {

    @Shadow
    private static void award(ServerLevel level, BlockPos pos, int xp) {
        throw new AssertionError();
    }

    private static boolean luckyArena$credit(ServerPlayer player, int amount) {
        if (amount <= 0 || !player.getTags().contains("in_game")) {
            return false;
        }
        MinecraftServer server = player.getServer();
        if (server == null) return false;

        ServerFunctionManager functions = server.getFunctions();
        if (functions.get(new ResourceLocation("lucky_arena", "world_marker")).isEmpty()) {
            return false;
        }

        ServerScoreboard sb = server.getScoreboard();
        Objective objEarned = sb.getObjective("lb_earned");
        Objective objState = sb.getObjective("lb_state");
        if (objEarned == null || objState == null) return false;

        Score stateScore = sb.getOrCreatePlayerScore("#current", objState);
        if (stateScore.getScore() != 1) return false;

        Score earnedScore = sb.getOrCreatePlayerScore(player.getScoreboardName(), objEarned);
        earnedScore.add(amount);
        return true;
    }

    @Inject(method = "awardExperience", at = @At("HEAD"), cancellable = true)
    private static void luckyArena$convertBase(ServerLevel level, BlockPos pos, int xp, ServerPlayer player, ResourceLocation source, BlockPos origin, int radius, CallbackInfo ci) {
        if (luckyArena$credit(player, xp)) {
            ci.cancel();
        }
    }
}
