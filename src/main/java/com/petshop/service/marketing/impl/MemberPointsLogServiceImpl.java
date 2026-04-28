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
    public List<MemberPointsLog> findByUserMemberId(Integer userMemberId) {
        return lambdaQuery()
                .eq(MemberPointsLog::getUserId, userMemberId)
                .orderByDesc(MemberPointsLog::getCreatedAt)
                .list();
    }
    
    @Override
    public List<MemberPointsLog> findByType(String type) {
        return lambdaQuery()
                .eq(MemberPointsLog::getPointsType, type)
                .orderByDesc(MemberPointsLog::getCreatedAt)
                .list();
    }
    
    @Override
    public Page<MemberPointsLog> findByUserMemberIdPage(Integer userMemberId, int page, int size) {
        return lambdaQuery()
                .eq(MemberPointsLog::getUserId, userMemberId)
                .orderByDesc(MemberPointsLog::getCreatedAt)
                .page(new Page<>(page, size));
    }
    
    @Override
    public Page<MemberPointsLog> findLogsPage(Integer userMemberId, String type, int page, int size) {
        LambdaQueryWrapper<MemberPointsLog> wrapper = new LambdaQueryWrapper<>();
        if (userMemberId != null) {
            wrapper.eq(MemberPointsLog::getUserId, userMemberId);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(MemberPointsLog::getPointsType, type);
        }
        wrapper.orderByDesc(MemberPointsLog::getCreatedAt);
        return page(new Page<>(page, size), wrapper);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logPointsChange(Integer userMemberId, Integer points, String type, String reason, Integer relatedId) {
        MemberPointsLog log = new MemberPointsLog();
        log.setUserId(userMemberId.longValue());
        log.setPoints(points);
        log.setPointsType(type);
        log.setRemark(reason);
        log.setSourceId(relatedId != null ? relatedId.longValue() : null);
        log.setCreatedAt(LocalDateTime.now());
        return save(log);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logPointsEarn(Integer userMemberId, Integer points, String reason, Integer relatedId) {
        return logPointsChange(userMemberId, points, "earn", reason, relatedId);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logPointsDeduct(Integer userMemberId, Integer points, String reason, Integer relatedId) {
        return logPointsChange(userMemberId, -points, "deduct", reason, relatedId);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logPointsExpire(Integer userMemberId, Integer points, String reason) {
        return logPointsChange(userMemberId, -points, "expire", reason, null);
    }
    
    @Override
    public int sumPointsByUserMemberId(Integer userMemberId) {
        List<MemberPointsLog> logs = findByUserMemberId(userMemberId);
        return logs.stream()
                .mapToInt(MemberPointsLog::getPoints)
                .sum();
    }
    
    @Override
    public int sumPointsByType(Integer userMemberId, String type) {
        List<MemberPointsLog> logs = lambdaQuery()
                .eq(MemberPointsLog::getUserId, userMemberId)
                .eq(MemberPointsLog::getPointsType, type)
                .list();
        return logs.stream()
                .mapToInt(MemberPointsLog::getPoints)
                .sum();
    }
}
