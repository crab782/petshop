package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmUserBehavior;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface CrmUserBehaviorService {

    List<CrmUserBehavior> getUserBehaviors(Integer userId, Integer limit);

    List<CrmUserBehavior> getUserBehaviorsByType(Integer userId, String behaviorType);

    List<CrmUserBehavior> getUserBehaviorsByTimeRange(Integer userId, LocalDateTime startTime, LocalDateTime endTime);

    Page<CrmUserBehavior> getBehaviors(int page, int size, Integer userId, String behaviorType);

    void recordBehavior(Integer userId, String behaviorType, String behaviorContent, String targetType, Integer targetId);

    Map<String, Object> analyzeUserBehavior(Integer userId);

    Map<String, Object> getBehaviorStatistics();

    int countUserBehaviorByType(Integer userId, String behaviorType);
}
