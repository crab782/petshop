package com.petshop.bi.handler;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Slf4j
@Component
public class BiWebSocketHandler extends TextWebSocketHandler {

    private final ConcurrentMap<String, WebSocketSession> activeSessions = new ConcurrentHashMap<>();

    private final ConcurrentMap<String, Long> sessionHeartbeat = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String sessionId = session.getId();
        activeSessions.put(sessionId, session);
        sessionHeartbeat.put(sessionId, System.currentTimeMillis());
        
        log.info("WebSocket 连接建立，Session ID: {}, 当前连接数：{}", sessionId, activeSessions.size());
        
        session.sendMessage(new TextMessage("{\"type\":\"CONNECTED\",\"timestamp\":\"" + 
            java.time.LocalDateTime.now() + "\",\"sessionId\":\"" + sessionId + "\"}"));
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        String sessionId = session.getId();
        activeSessions.remove(sessionId);
        sessionHeartbeat.remove(sessionId);
        
        log.info("WebSocket 连接关闭，Session ID: {}, 原因：{}, 当前连接数：{}", sessionId, status.getReason(), activeSessions.size());
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
        String sessionId = session.getId();
        log.error("WebSocket 传输错误，Session ID: {}", sessionId, exception);
        
        if (session.isOpen()) {
            session.close();
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String sessionId = session.getId();
        sessionHeartbeat.put(sessionId, System.currentTimeMillis());
        
        log.debug("收到 WebSocket 消息，Session ID: {}, 消息：{}", sessionId, message.getPayload());
        
        if ("PING".equals(message.getPayload())) {
            session.sendMessage(new TextMessage("PONG"));
        }
    }

    public ConcurrentMap<String, WebSocketSession> getActiveSessions() {
        return activeSessions;
    }

    public int getActiveConnectionCount() {
        return activeSessions.size();
    }

    public void checkHeartbeat(long timeout) {
        long now = System.currentTimeMillis();
        activeSessions.forEach((sessionId, session) -> {
            Long lastHeartbeat = sessionHeartbeat.get(sessionId);
            if (lastHeartbeat != null && (now - lastHeartbeat) > timeout) {
                log.warn("检测到心跳超时，Session ID: {}", sessionId);
                try {
                    if (session.isOpen()) {
                        session.close();
                    }
                } catch (Exception e) {
                    log.error("关闭超时会话失败，Session ID: {}", sessionId, e);
                }
            }
        });
    }
}
