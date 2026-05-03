package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.MemberPointsLog;
import com.petshop.mapper.marketing.MemberPointsLogMapper;
import com.petshop.service.marketing.MemberPointsLogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class MemberPointsLogServiceImpl extends ServiceImpl<MemberPointsLogMapper, MemberPointsLog> implements MemberPointsLogService {
    
    @Override
    public List<MemberPointsLog> findByUserId(Long userId) {
        return lambdaQuery()
                .eq(MemberPointsLog::getUserId, userId)
                .orderByDesc(MemberPointsLog::getCreatedAt)
                .list();
    }
    
    @Override
    public List<MemberPointsLog> findByChangeType(String changeType) {
        return lambdaQuery()
                .eq(MemberPointsLog::getChangeType, changeType)
                .orderByDesc(MemberPointsLog::getCreatedAt)
                .list();
    }
    
    @Override
    public Page<MemberPointsLog> findByUserIdPage(Long userId, int page, int size) {
        return lambdaQuery()
                .eq(MemberPointsLog::getUserId, userId)
                .orderByDesc(MemberPointsLog::getCreatedAt)
                .page(new Page<>(page, size));
    }
    
    @Override
    public Page<MemberPointsLog> findLogsPage(Long userId, String changeType, int page, int size) {
        LambdaQueryWrapper<MemberPointsLog> wrapper = new LambdaQueryWrapper<>();
        if (userId != null) {
            wrapper.eq(MemberPointsLog::getUserId, userId);
        }
        if (changeType != null && !changeType.isEmpty()) {
            wrapper.eq(MemberPointsLog::getChangeType, changeType);
        }
        wrapper.orderByDesc(MemberPointsLog::getCreatedAt);
        return page(new Page<>(page, size), wrapper);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logPointsChange(Long userId, Integer points, String changeType, String description, Long sourceId) {
        MemberPointsLog log = new MemberPointsLog();
        log.setUserId(userId);
        log.setPoints(points);
        log.setChangeType(changeType);
        log.setDescription(description);
        log.setSourceId(sourceId);
        log.setCreatedAt(LocalDateTime.now());
        return save(log);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logPointsEarn(Long userId, Integer points, String description, Long sourceId) {
        return logPointsChange(userId, points, "earn", description, sourceId);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logPointsDeduct(Long userId, Integer points, String description, Long sourceId) {
        return logPointsChange(userId, -points, "deduct", description, sourceId);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logPointsExpire(Long userId, Integer points, String description) {
        return logPointsChange(userId, -points, "expire", description, null);
    }
    
    @Override
    public int sumPointsByUserId(Long userId) {
        List<MemberPointsLog> logs = findByUserId(userId);
        return logs.stream()
                .mapToInt(MemberPointsLog::getPoints)
                .sum();
    }
    
    @Override
    public int sumPointsByChangeType(Long userId, String changeType) {
        List<MemberPointsLog> logs = lambdaQuery()
                .eq(MemberPointsLog::getUserId, userId)
                .eq(MemberPointsLog::getChangeType, changeType)
                .list();
        return logs.stream()
                .mapToInt(MemberPointsLog::getPoints)
                .sum();
    }
}
