package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.UserBehaviorLog;
import com.petshop.mapper.UserBehaviorLogMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class UserBehaviorServiceImpl implements UserBehaviorService {

    @Autowired
    private UserBehaviorLogMapper userBehaviorLogMapper;

    @Override
    public UserBehaviorLog recordBehavior(UserBehaviorLog log) {
        if (log.getCreatedAt() == null) {
            log.setCreatedAt(LocalDateTime.now());
        }
        userBehaviorLogMapper.insert(log);
        return log;
    }

    @Override
    public List<UserBehaviorLog> getBehaviorsByUserId(Long userId, LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<UserBehaviorLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserBehaviorLog::getUserId, userId);
        if (startTime != null) {
            wrapper.ge(UserBehaviorLog::getCreatedAt, startTime);
        }
        if (endTime != null) {
            wrapper.le(UserBehaviorLog::getCreatedAt, endTime);
        }
        wrapper.orderByDesc(UserBehaviorLog::getCreatedAt);
        return userBehaviorLogMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> getBehaviorStatistics(Long userId, String behaviorType, LocalDateTime startTime, LocalDateTime endTime) {
        Map<String, Object> result = new HashMap<>();
        
        if (behaviorType != null && !behaviorType.isEmpty()) {
            Long count = userBehaviorLogMapper.countByUserIdAndType(userId, behaviorType, startTime, endTime);
            result.put("behaviorType", behaviorType);
            result.put("count", count);
        } else {
            List<Map<String, Object>> behaviorCounts = userBehaviorLogMapper.countByBehaviorType(userId, startTime, endTime);
            result.put("behaviorCounts", behaviorCounts);
            
            long totalCount = behaviorCounts.stream()
                    .mapToLong(m -> ((Number) m.get("count")).longValue())
                    .sum();
            result.put("totalCount", totalCount);
        }
        
        return result;
    }

    @Override
    public Long countBehaviors(Long userId, String behaviorType, LocalDateTime startTime, LocalDateTime endTime) {
        if (behaviorType != null && !behaviorType.isEmpty()) {
            return userBehaviorLogMapper.countByUserIdAndType(userId, behaviorType, startTime, endTime);
        }
        
        LambdaQueryWrapper<UserBehaviorLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserBehaviorLog::getUserId, userId);
        if (startTime != null) {
            wrapper.ge(UserBehaviorLog::getCreatedAt, startTime);
        }
        if (endTime != null) {
            wrapper.le(UserBehaviorLog::getCreatedAt, endTime);
        }
        return userBehaviorLogMapper.selectCount(wrapper);
    }
}
