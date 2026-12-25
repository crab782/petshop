package com.petshop.service.impl;

import com.petshop.service.SessionMonitorService;
import com.petshop.dto.SessionInfoDTO;
import com.petshop.entity.UserSession;
import java.util.List;
import org.springframework.stereotype.Service;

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
        return 0L;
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
        return 0L;
    }

}