package com.petshop.bi.config;

import com.petshop.bi.handler.BiWebSocketHandler;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class BiWebSocketManager {

    @Autowired
    private BiWebSocketHandler biWebSocketHandler;

    private static final long HEARTBEAT_TIMEOUT = 60000;

    private static final long CLEANUP_INTERVAL = 30000;

    @Scheduled(fixedRate = CLEANUP_INTERVAL)
    public void cleanupInactiveConnections() {
        try {
            int beforeCount = biWebSocketHandler.getActiveConnectionCount();
            biWebSocketHandler.checkHeartbeat(HEARTBEAT_TIMEOUT);
            int afterCount = biWebSocketHandler.getActiveConnectionCount();
            
            if (beforeCount != afterCount) {
                log.info("清理不活跃连接，清理前：{}, 清理后：{}", beforeCount, afterCount);
            }
        } catch (Exception e) {
            log.error("清理不活跃连接失败", e);
        }
    }

    @Scheduled(fixedRate = 60000)
    public void logConnectionStats() {
        int activeConnections = biWebSocketHandler.getActiveConnectionCount();
        log.info("当前 WebSocket 活跃连接数：{}", activeConnections);
        
        if (activeConnections > 100) {
            log.warn("WebSocket 连接数超过 100，当前连接数：{}", activeConnections);
        }
    }

    public int getActiveConnectionCount() {
        return biWebSocketHandler.getActiveConnectionCount();
    }

    public boolean isConnectionLimitReached() {
        return getActiveConnectionCount() >= 500;
    }
}
