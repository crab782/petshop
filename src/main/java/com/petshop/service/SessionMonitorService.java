package com.petshop.service;

import com.petshop.dto.SessionInfoDTO;
import com.petshop.entity.UserSession;

import java.util.List;

public interface SessionMonitorService {

    UserSession startSession(Long userId, String sessionId, String deviceType);

    UserSession endSession(String sessionId);

    Long getSessionDuration(String sessionId);

    List<SessionInfoDTO> getActiveSessions();

    UserSession getSessionBySessionId(String sessionId);

    Long countActiveSessions();
}
