package com.petshop.service.impl;

import com.petshop.service.UserBehaviorService;

import com.petshop.entity.UserBehaviorLog;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class UserBehaviorServiceImpl implements UserBehaviorService {

    @Override
    public UserBehaviorLog recordBehavior(UserBehaviorLog log) {
        return null;
    }

    @Override
    public List<UserBehaviorLog> getBehaviorsByUserId(Long userId, LocalDateTime startTime, LocalDateTime endTime) {
        return List.of();
    }

    @Override
    public Map<String, Object> getBehaviorStatistics(Long userId, String behaviorType, LocalDateTime startTime, LocalDateTime endTime) {
        return Map.of();
    }

    @Override
    public Long countBehaviors(Long userId, String behaviorType, LocalDateTime startTime, LocalDateTime endTime) {
        return 0L;
    }

}