package com.petshop.service.impl;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SessionMonitorServiceImpl implements SessionMonitorService {

    @Override
    public UserSession startSession(Long userId, String sessionId, String deviceType) {
        return null;
    }

    @Override
    public UserSession endSession(String sessionId) {
        return null;
    }

    @Override
    public Long getSessionDuration(String sessionId) {
        return 0;
    }

    @Override
    public List<SessionInfoDTO> getActiveSessions() {
        return List.of();
    }

    @Override
    public UserSession getSessionBySessionId(String sessionId) {
        return null;
    }

    @Override
    public Long countActiveSessions() {
        return 0;
    }
}
