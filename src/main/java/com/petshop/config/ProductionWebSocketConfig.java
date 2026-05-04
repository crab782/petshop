package com.petshop.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketTransportRegistration;

import java.util.List;

@Slf4j
@Configuration
@EnableWebSocketMessageBroker
@ConditionalOnProperty(prefix = "websocket", name = "enabled", havingValue = "true", matchIfMissing = true)
public class ProductionWebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Autowired
    private WebSocketProperties webSocketProperties;

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        if (!webSocketProperties.getStomp().getBroker().isEnabled()) {
            log.warn("WebSocket STOMP broker is disabled");
            return;
        }

        List<String> prefixes = webSocketProperties.getStomp().getBroker().getPrefixes();
        String[] prefixArray = prefixes.toArray(new String[0]);
        
        log.info("Configuring WebSocket message broker with prefixes: {}", prefixes);
        registry.enableSimpleBroker(prefixArray);
        
        registry.setApplicationDestinationPrefixes(webSocketProperties.getStomp().getApplicationDestinationPrefix());
        
        registry.setUserDestinationPrefix(webSocketProperties.getStomp().getUserDestinationPrefix());
        
        registry.setPreservePublishOrder(true);
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        String endpoint = webSocketProperties.getEndpoint();
        List<String> allowedOrigins = webSocketProperties.getAllowedOrigins();
        
        log.info("Registering WebSocket endpoint: {} with allowed origins: {}", endpoint, allowedOrigins);
        
        if (webSocketProperties.getSockjs().isEnabled()) {
            registry.addEndpoint(endpoint)
                    .setAllowedOriginPatterns(allowedOrigins.toArray(new String[0]))
                    .withSockJS()
                    .setHeartbeatTime(webSocketProperties.getSockjs().getHeartbeatTime())
                    .setDisconnectDelay(webSocketProperties.getSockjs().getDisconnectDelay())
                    .setSessionCookieNeeded(webSocketProperties.getSockjs().isSessionCookieNeeded())
                    .setClientLibraryUrl(webSocketProperties.getSockjs().getClientLibraryUrl());
            
            log.info("WebSocket SockJS endpoint registered: {}", endpoint);
        } else {
            registry.addEndpoint(endpoint)
                    .setAllowedOriginPatterns(allowedOrigins.toArray(new String[0]));
            
            log.info("WebSocket native endpoint registered: {}", endpoint);
        }
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        int coreSize = webSocketProperties.getPool().getCoreSize();
        int maxSize = webSocketProperties.getPool().getMaxSize();
        
        log.info("Configuring WebSocket inbound channel - Core Size: {}, Max Size: {}", coreSize, maxSize);
        registration.taskExecutor().corePoolSize(coreSize).maxPoolSize(maxSize);
    }

    @Override
    public void configureClientOutboundChannel(ChannelRegistration registration) {
        int coreSize = webSocketProperties.getPool().getCoreSize();
        int maxSize = webSocketProperties.getPool().getMaxSize();
        
        log.info("Configuring WebSocket outbound channel - Core Size: {}, Max Size: {}", coreSize, maxSize);
        registration.taskExecutor().corePoolSize(coreSize).maxPoolSize(maxSize);
    }

    @Override
    public void configureWebSocketTransport(WebSocketTransportRegistration registry) {
        long sendTimeLimit = webSocketProperties.getSendTimeLimit();
        String sendBufferSizeLimit = webSocketProperties.getSendBufferSizeLimit();
        String messageSizeLimit = webSocketProperties.getMessageSizeLimit();
        
        log.info("Configuring WebSocket transport - Send Time Limit: {}ms, Send Buffer Size: {}, Message Size: {}", 
                sendTimeLimit, sendBufferSizeLimit, messageSizeLimit);
        
        registry.setSendTimeLimit(Math.toIntExact(sendTimeLimit))
                .setSendBufferSizeLimit(parseSize(sendBufferSizeLimit))
                .setMessageSizeLimit(parseSize(messageSizeLimit));
    }
    
    private int parseSize(String size) {
        size = size.toUpperCase().trim();
        if (size.endsWith("KB")) {
            return Integer.parseInt(size.replace("KB", "").trim()) * 1024;
        } else if (size.endsWith("MB")) {
            return Integer.parseInt(size.replace("MB", "").trim()) * 1024 * 1024;
        } else if (size.endsWith("GB")) {
            return Integer.parseInt(size.replace("GB", "").trim()) * 1024 * 1024 * 1024;
        } else {
            return Integer.parseInt(size);
        }
    }
}
