package test.local;
import java.net.InetAddress;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.MinecraftServer;
import net.minecraftforge.common.MinecraftForge;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.event.server.ServerStartedEvent;
@Mod("salon_local_test")
public class LocalTest {
    public LocalTest() { MinecraftForge.EVENT_BUS.addListener(this::ready); }
    private void ready(ServerStartedEvent event) {
        MinecraftServer s=event.getServer();
        if (s.m_129890_().m_136118_(new ResourceLocation("qa7","loopback")).isEmpty()) return;
        try {s.m_129919_().m_9711_(InetAddress.getByName("127.0.0.1"),25593);}
        catch(java.io.IOException failure){throw new IllegalStateException(failure);}
    }
}
