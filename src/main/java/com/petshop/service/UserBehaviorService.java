package com.petshop.service;

import com.petshop.entity.UserBehaviorLog;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface UserBehaviorService {

    UserBehaviorLog recordBehavior(UserBehaviorLog log);

    List<UserBehaviorLog> getBehaviorsByUserId(Long userId, LocalDateTime startTime, LocalDateTime endTime);

    Map<String, Object> getBehaviorStatistics(Long userId, String behaviorType, LocalDateTime startTime, LocalDateTime endTime);

    Long countBehaviors(Long userId, String behaviorType, LocalDateTime startTime, LocalDateTime endTime);
}
