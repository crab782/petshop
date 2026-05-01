package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.LiveActivity;
import com.petshop.mapper.marketing.LiveActivityMapper;
import com.petshop.service.marketing.LiveActivityService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class LiveActivityServiceImpl extends ServiceImpl<LiveActivityMapper, LiveActivity> implements LiveActivityService {
    
    @Override
    public List<LiveActivity> findByStatus(String status) {
        return lambdaQuery()
                .eq(LiveActivity::getStatus, status)
                .orderByDesc(LiveActivity::getCreatedAt)
                .list();
    }
    
    @Override
    public List<LiveActivity> findOngoingLives(LocalDateTime now) {
        return lambdaQuery()
                .eq(LiveActivity::getStatus, "ongoing")
                .le(LiveActivity::getScheduledStartTime, now)
                .ge(LiveActivity::getScheduledEndTime, now)
                .orderByDesc(LiveActivity::getViewerCount)
                .list();
    }
    
    @Override
    public List<LiveActivity> findUpcomingLives(LocalDateTime now) {
        return lambdaQuery()
                .eq(LiveActivity::getStatus, "pending")
                .gt(LiveActivity::getScheduledStartTime, now)
                .orderByAsc(LiveActivity::getScheduledStartTime)
                .list();
    }
    
    @Override
    public Page<LiveActivity> findLivesPage(String status, int page, int size) {
        LambdaQueryWrapper<LiveActivity> wrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq(LiveActivity::getStatus, status);
        }
        wrapper.orderByDesc(LiveActivity::getCreatedAt);
        return page(new Page<>(page, size), wrapper);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean createLive(LiveActivity liveActivity) {
        liveActivity.setStatus("pending");
        liveActivity.setViewerCount(0);
        liveActivity.setMaxViewerCount(0);
        liveActivity.setProductCount(0);
        return save(liveActivity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateLive(LiveActivity liveActivity) {
        LiveActivity existing = getById(liveActivity.getId());
        if (existing == null) {
            return false;
        }
        
        if ("ongoing".equals(existing.getStatus()) || "completed".equals(existing.getStatus())) {
            return false;
        }
        
        return updateById(liveActivity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean startLive(Integer liveId) {
        LiveActivity liveActivity = getById(liveId);
        if (liveActivity == null || !"pending".equals(liveActivity.getStatus())) {
            return false;
        }
        
        liveActivity.setStatus("ongoing");
        liveActivity.setActualStartTime(LocalDateTime.now());
        return updateById(liveActivity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean endLive(Integer liveId) {
        LiveActivity liveActivity = getById(liveId);
        if (liveActivity == null || !"ongoing".equals(liveActivity.getStatus())) {
            return false;
        }
        
        liveActivity.setStatus("completed");
        liveActivity.setActualEndTime(LocalDateTime.now());
        return updateById(liveActivity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelLive(Integer liveId) {
        LiveActivity liveActivity = getById(liveId);
        if (liveActivity == null) {
            return false;
        }
        
        if ("completed".equals(liveActivity.getStatus())) {
            return false;
        }
        
        liveActivity.setStatus("cancelled");
        return updateById(liveActivity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean incrementViewerCount(Integer liveId) {
        LiveActivity liveActivity = getById(liveId);
        if (liveActivity == null) {
            return false;
        }
        
        liveActivity.setViewerCount(liveActivity.getViewerCount() + 1);
        return updateById(liveActivity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean decrementViewerCount(Integer liveId) {
        LiveActivity liveActivity = getById(liveId);
        if (liveActivity == null) {
            return false;
        }
        
        liveActivity.setViewerCount(Math.max(0, liveActivity.getViewerCount() - 1));
        return updateById(liveActivity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean incrementProductCount(Integer liveId) {
        LiveActivity liveActivity = getById(liveId);
        if (liveActivity == null) {
            return false;
        }
        
        liveActivity.setProductCount(liveActivity.getProductCount() + 1);
        return updateById(liveActivity);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateMaxViewerCount(Integer liveId, Integer currentCount) {
        LiveActivity liveActivity = getById(liveId);
        if (liveActivity == null) {
            return false;
        }
        
        if (currentCount > liveActivity.getMaxViewerCount()) {
            liveActivity.setMaxViewerCount(currentCount);
            return updateById(liveActivity);
        }
        return true;
    }
}
