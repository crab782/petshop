package com.petshop.bi.broker;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.bi.entity.BiMessage;
import com.petshop.bi.handler.BiWebSocketHandler;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

@Slf4j
@Component
public class BiMessageBroker {

    @Autowired
    private BiWebSocketHandler biWebSocketHandler;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private final ConcurrentMap<String, RateLimiter> userRateLimiters = new ConcurrentHashMap<>();

    private static final int MAX_MESSAGES_PER_SECOND = 10;

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public void broadcast(String destination, Object message) {
        broadcast(destination, message, null);
    }

    public void broadcast(String destination, Object message, String roleFilter) {
        BiMessage biMessage = BiMessage.builder()
                .type(destination)
                .timestamp(LocalDateTime.now())
                .data(message)
                .targetRole(roleFilter)
                .build();

        sendMessageToAll(biMessage, roleFilter);
    }

    public void sendToUser(String username, Object message) {
        BiMessage biMessage = BiMessage.builder()
                .type("PRIVATE")
                .timestamp(LocalDateTime.now())
                .data(message)
                .targetUser(username)
                .build();

        sendMessageToUser(biMessage, username);
    }

    @Async
    public void sendMessageToAll(BiMessage message, String roleFilter) {
        ConcurrentHashMap<String, WebSocketSession> activeSessions = 
            (ConcurrentHashMap<String, WebSocketSession>) biWebSocketHandler.getActiveSessions();

        activeSessions.forEach((sessionId, session) -> {
            try {
                if (!session.isOpen()) {
                    return;
                }

                Object sessionRole = session.getAttributes().get("role");
                if (roleFilter != null && sessionRole != null && !roleFilter.equals(sessionRole.toString())) {
                    return;
                }

                if (checkRateLimit(sessionId)) {
                    String jsonMessage = objectMapper.writeValueAsString(message);
                    session.sendMessage(new TextMessage(jsonMessage));
                    log.debug("消息已发送，Session ID: {}, 消息类型：{}", sessionId, message.getType());
                } else {
                    log.warn("消息速率限制，Session ID: {}", sessionId);
                }
            } catch (Exception e) {
                log.error("发送消息失败，Session ID: {}", sessionId, e);
            }
        });
    }

    @Async
    public void sendMessageToUser(BiMessage message, String targetUsername) {
        ConcurrentHashMap<String, WebSocketSession> activeSessions = 
            (ConcurrentHashMap<String, WebSocketSession>) biWebSocketHandler.getActiveSessions();

        activeSessions.forEach((sessionId, session) -> {
            try {
                if (!session.isOpen()) {
                    return;
                }

                Object sessionUsername = session.getAttributes().get("username");
                if (sessionUsername == null || !targetUsername.equals(sessionUsername.toString())) {
                    return;
                }

                if (checkRateLimit(sessionId)) {
                    String jsonMessage = objectMapper.writeValueAsString(message);
                    session.sendMessage(new TextMessage(jsonMessage));
                    log.debug("私有消息已发送，Session ID: {}, 用户：{}", sessionId, targetUsername);
                } else {
                    log.warn("私有消息速率限制，Session ID: {}", sessionId);
                }
            } catch (Exception e) {
                log.error("发送私有消息失败，Session ID: {}, 用户：{}", sessionId, targetUsername, e);
            }
        });
    }

    private boolean checkRateLimit(String sessionId) {
        RateLimiter rateLimiter = userRateLimiters.computeIfAbsent(sessionId, k -> new RateLimiter());
        return rateLimiter.tryAcquire();
    }

    public void cleanupInactiveRateLimiters() {
        ConcurrentHashMap<String, WebSocketSession> activeSessions = 
            (ConcurrentHashMap<String, WebSocketSession>) biWebSocketHandler.getActiveSessions();

        userRateLimiters.keySet().removeIf(sessionId -> 
            !activeSessions.containsKey(sessionId)
        );
    }

    private static class RateLimiter {
        private final AtomicBoolean isLimited = new AtomicBoolean(false);
        private volatile long lastResetTime = System.currentTimeMillis();
        private volatile int messageCount = 0;

        public synchronized boolean tryAcquire() {
            long now = System.currentTimeMillis();
            if (now - lastResetTime >= TimeUnit.SECONDS.toMillis(1)) {
                messageCount = 0;
                lastResetTime = now;
                isLimited.set(false);
            }

            if (messageCount >= MAX_MESSAGES_PER_SECOND) {
                return false;
            }

            messageCount++;
            return true;
        }
    }
}
