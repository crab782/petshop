package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmUserBehavior;
import com.petshop.mapper.crm.CrmUserBehaviorMapper;
import com.petshop.service.crm.CrmUserBehaviorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CrmUserBehaviorServiceImpl implements CrmUserBehaviorService {

    @Autowired
    private CrmUserBehaviorMapper crmUserBehaviorMapper;

    @Override
    public List<CrmUserBehavior> getUserBehaviors(Integer userId, Integer limit) {
        return crmUserBehaviorMapper.selectByUserId(userId, limit);
    }

    @Override
    public List<CrmUserBehavior> getUserBehaviorsByType(Integer userId, String behaviorType) {
        return crmUserBehaviorMapper.selectByUserIdAndType(userId, behaviorType);
    }

    @Override
    public List<CrmUserBehavior> getUserBehaviorsByTimeRange(Integer userId, LocalDateTime startTime, LocalDateTime endTime) {
        return crmUserBehaviorMapper.selectByUserIdAndTimeRange(userId, startTime, endTime);
    }

    @Override
    public Page<CrmUserBehavior> getBehaviors(int page, int size, Integer userId, String behaviorType) {
        Page<CrmUserBehavior> mpPage = new Page<>(page, size);
        LambdaQueryWrapper<CrmUserBehavior> wrapper = new LambdaQueryWrapper<>();
        
        if (userId != null) {
            wrapper.eq(CrmUserBehavior::getUserId, userId);
        }
        
        if (behaviorType != null && !behaviorType.isEmpty()) {
            wrapper.eq(CrmUserBehavior::getBehaviorType, behaviorType);
        }
        
        wrapper.orderByDesc(CrmUserBehavior::getCreatedAt);
        
        return crmUserBehaviorMapper.selectPage(mpPage, wrapper);
    }

    @Override
    public void recordBehavior(Integer userId, String behaviorType, String behaviorContent, String targetType, Integer targetId) {
        CrmUserBehavior behavior = new CrmUserBehavior();
        behavior.setUserId(userId);
        behavior.setBehaviorType(behaviorType);
        behavior.setBehaviorContent(behaviorContent);
        behavior.setTargetType(targetType);
        behavior.setTargetId(targetId);
        behavior.setCreatedAt(LocalDateTime.now());
        crmUserBehaviorMapper.insert(behavior);
    }

    @Override
    public Map<String, Object> analyzeUserBehavior(Integer userId) {
        Map<String, Object> analysis = new HashMap<>();
        
        LambdaQueryWrapper<CrmUserBehavior> countWrapper = new LambdaQueryWrapper<>();
        countWrapper.eq(CrmUserBehavior::getUserId, userId);
        long totalBehaviors = crmUserBehaviorMapper.selectCount(countWrapper);
        analysis.put("totalBehaviors", totalBehaviors);
        
        List<CrmUserBehavior> behaviors = crmUserBehaviorMapper.selectByUserId(userId, 100);
        Map<String, Long> behaviorTypeCount = behaviors.stream()
            .collect(Collectors.groupingBy(CrmUserBehavior::getBehaviorType, Collectors.counting()));
        analysis.put("behaviorTypeDistribution", behaviorTypeCount);
        
        if (!behaviors.isEmpty()) {
            analysis.put("lastBehaviorTime", behaviors.get(0).getCreatedAt());
            analysis.put("lastBehaviorType", behaviors.get(0).getBehaviorType());
        }
        
        return analysis;
    }

    @Override
    public Map<String, Object> getBehaviorStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        LambdaQueryWrapper<CrmUserBehavior> todayWrapper = new LambdaQueryWrapper<>();
        todayWrapper.ge(CrmUserBehavior::getCreatedAt, LocalDateTime.now().toLocalDate().atStartOfDay());
        long todayCount = crmUserBehaviorMapper.selectCount(todayWrapper);
        stats.put("todayBehaviors", todayCount);
        
        LambdaQueryWrapper<CrmUserBehavior> weekWrapper = new LambdaQueryWrapper<>();
        weekWrapper.ge(CrmUserBehavior::getCreatedAt, LocalDateTime.now().minusWeeks(1));
        long weekCount = crmUserBehaviorMapper.selectCount(weekWrapper);
        stats.put("weekBehaviors", weekCount);
        
        return stats;
    }

    @Override
    public int countUserBehaviorByType(Integer userId, String behaviorType) {
        return crmUserBehaviorMapper.countByUserIdAndType(userId, behaviorType);
    }
}
