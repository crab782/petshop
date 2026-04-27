package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.GroupBuyActivity;
import com.petshop.mapper.marketing.GroupBuyActivityMapper;
import com.petshop.service.marketing.GroupBuyActivityService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class GroupBuyActivityServiceImpl extends ServiceImpl<GroupBuyActivityMapper, GroupBuyActivity> implements GroupBuyActivityService {
    
    @Override
    public List<GroupBuyActivity> findByStatus(String status) {
        return lambdaQuery()
                .eq(GroupBuyActivity::getStatus, status)
                .orderByAsc(GroupBuyActivity::getStartTime)
                .list();
    }
    
    @Override
    public List<GroupBuyActivity> findOngoingActivities(LocalDateTime now) {
        return lambdaQuery()
                .eq(GroupBuyActivity::getStatus, "ongoing")
                .le(GroupBuyActivity::getStartTime, now)
                .ge(GroupBuyActivity::getEndTime, now)
                .orderByAsc(GroupBuyActivity::getEndTime)
                .list();
    }
    
    @Override
    public List<GroupBuyActivity> findUpcomingActivities(LocalDateTime now) {
        return lambdaQuery()
                .eq(GroupBuyActivity::getStatus, "pending")
                .gt(GroupBuyActivity::getStartTime, now)
                .orderByAsc(GroupBuyActivity::getStartTime)
                .list();
    }
    
    @Override
    public Page<GroupBuyActivity> findActivitiesPage(String status, int page, int size) {
        LambdaQueryWrapper<GroupBuyActivity> wrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq(GroupBuyActivity::getStatus, status);
        }
        wrapper.orderByDesc(GroupBuyActivity::getCreatedAt);
        return page(new Page<>(page, size), wrapper);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean createActivity(GroupBuyActivity activity) {
        activity.setStatus("pending");
        activity.setJoinedCount(0);
        activity.setSuccessCount(0);
        return save(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateActivity(GroupBuyActivity activity) {
        GroupBuyActivity existing = getById(activity.getId());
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
        GroupBuyActivity activity = getById(activityId);
        if (activity == null || !"pending".equals(activity.getStatus())) {
            return false;
        }
        
        activity.setStatus("ongoing");
        return updateById(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean endActivity(Integer activityId) {
        GroupBuyActivity activity = getById(activityId);
        if (activity == null || !"ongoing".equals(activity.getStatus())) {
            return false;
        }
        
        activity.setStatus("completed");
        return updateById(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelActivity(Integer activityId) {
        GroupBuyActivity activity = getById(activityId);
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
        GroupBuyActivity activity = getById(activityId);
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
    public boolean incrementJoinedCount(Integer activityId) {
        GroupBuyActivity activity = getById(activityId);
        if (activity == null) {
            return false;
        }
        
        activity.setJoinedCount(activity.getJoinedCount() + 1);
        return updateById(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean decrementJoinedCount(Integer activityId) {
        GroupBuyActivity activity = getById(activityId);
        if (activity == null) {
            return false;
        }
        
        activity.setJoinedCount(Math.max(0, activity.getJoinedCount() - 1));
        return updateById(activity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean incrementSuccessCount(Integer activityId) {
        GroupBuyActivity activity = getById(activityId);
        if (activity == null) {
            return false;
        }
        
        activity.setSuccessCount(activity.getSuccessCount() + 1);
        return updateById(activity);
    }
}
