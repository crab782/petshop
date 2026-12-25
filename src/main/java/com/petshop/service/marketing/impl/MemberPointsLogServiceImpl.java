package com.petshop.service.marketing.impl;

import com.petshop.service.marketing.MemberPointsLogService;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.MemberPointsLog;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class MemberPointsLogServiceImpl extends ServiceImpl<BaseMapper<MemberPointsLog>, MemberPointsLog> implements MemberPointsLogService {

    public MemberPointsLogServiceImpl() { super(); }

    @Override
    public List<MemberPointsLog> findByUserId(Long userId) {
        return List.of();
    }

    @Override
    public List<MemberPointsLog> findByChangeType(String changeType) {
        return List.of();
    }

    @Override
    public Page<MemberPointsLog> findByUserIdPage(Long userId, int page, int size) {
        return null;
    }

    @Override
    public Page<MemberPointsLog> findLogsPage(Long userId, String changeType, int page, int size) {
        return null;
    }

    @Override
    public boolean logPointsChange(Long userId, Integer points, String changeType, String description, Long sourceId) {
        return false;
    }

    @Override
    public boolean logPointsEarn(Long userId, Integer points, String description, Long sourceId) {
        return false;
    }

    @Override
    public boolean logPointsDeduct(Long userId, Integer points, String description, Long sourceId) {
        return false;
    }

    @Override
    public boolean logPointsExpire(Long userId, Integer points, String description) {
        return false;
    }

    @Override
    public int sumPointsByUserId(Long userId) {
        return 0;
    }

    @Override
    public int sumPointsByChangeType(Long userId, String changeType) {
        return 0;
    }

}