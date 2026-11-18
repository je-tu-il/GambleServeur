package lucky.arena.compat;

import net.minecraft.core.BlockPos;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.scores.Objective;
import net.minecraft.world.scores.Scoreboard;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyVariable;
import org.spongepowered.asm.mixin.injection.Redirect;

@Mixin(targets = "com.lwi.luckyxp.xp.BreakXp", remap = false)
abstract class ArenaXpMixin {
    @Shadow private static void award(ServerLevel level, BlockPos pos, int xp) { throw new AssertionError(); }

    private static boolean luckyArena$credit(ServerPlayer player, int amount) {
        if (amount <= 0 || !player.m_19880_().contains("in_game")) return false;
        MinecraftServer server = player.m_20194_();
        if (server == null || server.m_129890_().m_136118_(new ResourceLocation("lucky_arena", "world_marker")).isEmpty()) return false;
        Scoreboard board = server.m_129896_();
        Objective pending = board.m_83477_("lb_earned"), state = board.m_83477_("lb_state");
        if (pending == null || state == null || board.m_83471_("#current", state).m_83400_() != 1) return false;
        board.m_83471_(player.m_6302_(), pending).m_83393_(amount);
        return true;
    }

    @Redirect(method = "onBroken", at = @At(value = "INVOKE", target = "Lcom/lwi/luckyxp/xp/BreakXp;award(Lnet/minecraft/server/level/ServerLevel;Lnet/minecraft/core/BlockPos;I)V"))
    private static void luckyArena$convertBase(ServerLevel level, BlockPos pos, int amount, ServerPlayer player, ResourceLocation block, BlockPos broken, int luck) {
        if (!luckyArena$credit(player, amount)) award(level, pos, amount);
    }

    @ModifyVariable(method = "onLegendaryDrop", at = @At("STORE"), index = 3)
    private static int luckyArena$convertBonus(int amount, ServerPlayer player, BlockPos broken) {
        return luckyArena$credit(player, amount) ? 0 : amount;
    }
}
