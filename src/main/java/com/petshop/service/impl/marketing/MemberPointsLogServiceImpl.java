package com.petshop.service.impl.marketing;

import com.petshop.entity.marketing.MemberPointsLog;
import com.petshop.service.impl.marketing.MemberPointsLogServiceImpl;


import com.petshop.service.marketing.MemberPointsLogService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;

@Service
public class MemberPointsLogServiceImpl implements MemberPointsLogService {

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
        return new Page<>();
    }

    @Override
    public Page<MemberPointsLog> findLogsPage(Long userId, String changeType, int page, int size) {
        return new Page<>();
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
