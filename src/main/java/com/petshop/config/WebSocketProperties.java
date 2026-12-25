package com.petshop.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.List;

@Data
@Component
@ConfigurationProperties(prefix = "websocket")
public class WebSocketProperties {

    private boolean enabled = true;
    
    private String endpoint = "/ws";
    
    private List<String> allowedOrigins = List.of("http://localhost:5173", "http://localhost:3000", "http://localhost:5174", "http://localhost:5175", "http://127.0.0.1:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5174", "http://127.0.0.1:5175");
    
    private String messageSizeLimit = "128KB";
    
    private String sendBufferSizeLimit = "512KB";
    
    private long sendTimeLimit = 15000;
    
    private long heartbeatTime = 25000;
    
    private PoolConfig pool = new PoolConfig();
    
    private StompConfig stomp = new StompConfig();
    
    private SockJsConfig sockjs = new SockJsConfig();

    @Data
    public static class PoolConfig {
        private int coreSize = 20;
        private int maxSize = 200;
    }

    @Data
    public static class StompConfig {
        private BrokerConfig broker = new BrokerConfig();
        private String applicationDestinationPrefix = "/app";
        private String userDestinationPrefix = "/user";

        @Data
        public static class BrokerConfig {
            private boolean enabled = true;
            private List<String> prefixes = List.of("/topic", "/queue");
        }
    }

    @Data
    public static class SockJsConfig {
        private boolean enabled = true;
        private boolean sessionCookieNeeded = true;
        private long heartbeatTime = 25000;
        private long disconnectDelay = 5000;
        private String clientLibraryUrl = "https://cdn.jsdelivr.net/npm/sockjs-client@1/dist/sockjs.min.js";
    }
}
