package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.SessionInfoDTO;
import com.petshop.entity.UserSession;
import com.petshop.mapper.UserSessionMapper;
import com.petshop.service.SessionMonitorService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SessionMonitorServiceImpl implements SessionMonitorService {

    @Resource
    private UserSessionMapper userSessionMapper;

    @Override
    @Transactional
    public UserSession startSession(Long userId, String sessionId, String deviceType) {
        UserSession session = new UserSession();
        session.setSessionId(sessionId);
        session.setUserId(userId);
        session.setDeviceType(deviceType);
        session.setStartTime(LocalDateTime.now());
        session.setCreatedAt(LocalDateTime.now());
        session.setUpdatedAt(LocalDateTime.now());
        
        userSessionMapper.insert(session);
        return session;
    }

    @Override
    @Transactional
    public UserSession endSession(String sessionId) {
        LambdaQueryWrapper<UserSession> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserSession::getSessionId, sessionId);
        
        UserSession session = userSessionMapper.selectOne(wrapper);
        if (session == null) {
            throw new RuntimeException("会话不存在或已结束");
        }
        
        LocalDateTime endTime = LocalDateTime.now();
        session.setEndTime(endTime);
        
        long duration = ChronoUnit.SECONDS.between(session.getStartTime(), endTime);
        session.setDuration(Math.toIntExact(duration));
        session.setUpdatedAt(LocalDateTime.now());
        
        userSessionMapper.updateById(session);
        return session;
    }

    @Override
    public Long getSessionDuration(String sessionId) {
        LambdaQueryWrapper<UserSession> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserSession::getSessionId, sessionId);
        
        UserSession session = userSessionMapper.selectOne(wrapper);
        if (session == null) {
            return 0L;
        }
        
        if (session.getDuration() != null) {
            return session.getDuration().longValue();
        }
        
        if (session.getStartTime() != null && session.getEndTime() == null) {
            return ChronoUnit.SECONDS.between(session.getStartTime(), LocalDateTime.now());
        }
        
        return 0L;
    }

    @Override
    public List<SessionInfoDTO> getActiveSessions() {
        LambdaQueryWrapper<UserSession> wrapper = new LambdaQueryWrapper<>();
        wrapper.isNull(UserSession::getEndTime)
               .orderByDesc(UserSession::getStartTime);
        
        List<UserSession> sessions = userSessionMapper.selectList(wrapper);
        
        return sessions.stream().map(session -> {
            SessionInfoDTO dto = new SessionInfoDTO();
            dto.setSessionId(session.getSessionId());
            dto.setUserId(session.getUserId());
            dto.setDeviceType(session.getDeviceType());
            dto.setIpAddress(session.getIpAddress());
            dto.setStartTime(session.getStartTime());
            dto.setEndTime(session.getEndTime());
            
            if (session.getStartTime() != null) {
                dto.setDuration(ChronoUnit.SECONDS.between(session.getStartTime(), LocalDateTime.now()));
            }
            
            return dto;
        }).collect(Collectors.toList());
    }

    @Override
    public UserSession getSessionBySessionId(String sessionId) {
        LambdaQueryWrapper<UserSession> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserSession::getSessionId, sessionId);
        return userSessionMapper.selectOne(wrapper);
    }

    @Override
    public Long countActiveSessions() {
        LambdaQueryWrapper<UserSession> wrapper = new LambdaQueryWrapper<>();
        wrapper.isNull(UserSession::getEndTime);
        return userSessionMapper.selectCount(wrapper);
    }
}
