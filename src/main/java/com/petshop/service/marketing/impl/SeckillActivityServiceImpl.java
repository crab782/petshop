package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.SeckillActivity;
import com.petshop.mapper.marketing.SeckillActivityMapper;
import com.petshop.service.marketing.SeckillActivityService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SeckillActivityServiceImpl extends ServiceImpl<SeckillActivityMapper, SeckillActivity> implements SeckillActivityService {
    
    @Override
    public List<SeckillActivity> findByStatus(String status) {
        return lambdaQuery()
                .eq(SeckillActivity::getStatus, status)
                .orderByAsc(SeckillActivity::getStartTime)
                .list();
    }
    
    @Override
    public List<SeckillActivity> findOngoingActivities(LocalDateTime now) {
        return lambdaQuery()
                .eq(SeckillActivity::getStatus, "ongoing")
                .le(SeckillActivity::getStartTime, now)
                .ge(SeckillActivity::getEndTime, now)
                .orderByAsc(SeckillActivity::getEndTime)
                .list();
    }
    
    @Override
    public List<SeckillActivity> findUpcomingActivities(LocalDateTime now) {
        return lambdaQuery()
                .eq(SeckillActivity::getStatus, "pending")
                .gt(SeckillActivity::getStartTime, now)
                .orderByAsc(SeckillActivity::getStartTime)
                .list();
    }
    
    @Override
    public Page<SeckillActivity> findActivitiesPage(String status, int page, int size) {
        LambdaQueryWrapper<SeckillActivity> wrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq(SeckillActivity::getStatus, status);
        }
        wrapper.orderByDesc(SeckillActivity::getCreatedAt);
        return page(new Page<>(page, size), wrapper);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean createActivity(SeckillActivity activity) {
        activity.setStatus("pending");
        activity.setSoldQuantity(0);
        return save(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateActivity(SeckillActivity activity) {
        SeckillActivity existing = getById(activity.getId());
        if (existing == null) {
            return false;
        }
        
        if ("ongoing".equals(existing.getStatus()) || "completed".equals(existing.getStatus())) {
            return false;
        }
        
        return updateById(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean startActivity(Integer activityId) {
        SeckillActivity activity = getById(activityId);
        if (activity == null || !"pending".equals(activity.getStatus())) {
            return false;
        }
        
        activity.setStatus("ongoing");
        return updateById(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean endActivity(Integer activityId) {
        SeckillActivity activity = getById(activityId);
        if (activity == null || !"ongoing".equals(activity.getStatus())) {
            return false;
        }
        
        activity.setStatus("completed");
        return updateById(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelActivity(Integer activityId) {
        SeckillActivity activity = getById(activityId);
        if (activity == null) {
            return false;
        }
        
        if ("completed".equals(activity.getStatus())) {
            return false;
        }
        
        activity.setStatus("cancelled");
        return updateById(activity);
    }
    
    @Override
    public boolean checkActivityValid(Integer activityId) {
        SeckillActivity activity = getById(activityId);
        if (activity == null) {
            return false;
        }
        
        if (!"ongoing".equals(activity.getStatus())) {
            return false;
        }
        
        LocalDateTime now = LocalDateTime.now();
        return now.isAfter(activity.getStartTime()) && now.isBefore(activity.getEndTime());
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deductStock(Integer activityId, Integer quantity) {
        SeckillActivity activity = getById(activityId);
        if (activity == null) {
            return false;
        }
        
        int remaining = activity.getTotalQuantity() - activity.getSoldQuantity();
        if (remaining < quantity) {
            return false;
        }
        
        activity.setSoldQuantity(activity.getSoldQuantity() + quantity);
        return updateById(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean restoreStock(Integer activityId, Integer quantity) {
        SeckillActivity activity = getById(activityId);
        if (activity == null) {
            return false;
        }
        
        activity.setSoldQuantity(Math.max(0, activity.getSoldQuantity() - quantity));
        return updateById(activity);
    }
    
    @Override
    public int getRemainingStock(Integer activityId) {
        SeckillActivity activity = getById(activityId);
        if (activity == null) {
            return 0;
        }
        return activity.getTotalQuantity() - activity.getSoldQuantity();
    }
}
