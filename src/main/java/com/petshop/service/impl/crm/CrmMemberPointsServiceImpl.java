package com.petshop.service.impl.crm;

import com.petshop.entity.CrmMemberPointsLog;
import com.petshop.entity.crm.CrmMemberPoints;
import com.petshop.service.impl.crm.CrmMemberPointsServiceImpl;


import com.petshop.service.crm.CrmMemberPointsService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class CrmMemberPointsServiceImpl implements CrmMemberPointsService {

    @Override
    public CrmMemberPoints getPointsByUserId(Integer userId) {
        return null;
    }

    @Override
    public CrmMemberPoints getPointsByMemberId(Integer memberId) {
        return null;
    }

    @Override
    public CrmMemberPoints createPoints(CrmMemberPoints points) {
        return null;
    }

    @Override
    public CrmMemberPoints updatePoints(Integer id, CrmMemberPoints points) {
        return null;
    }

    @Override
    public Map<String, Object> adjustPoints(Integer memberId, Integer points, String type, String reason, Integer operatorId) {
        return Map.of();
    }

    @Override
    public List<CrmMemberPointsLog> getPointsHistory(Integer memberId, Integer page, int size) {
        return List.of();
    }

    @Override
    public Page<CrmMemberPointsLog> getPointsLogsPage(Integer memberId, int page, int size, String changeType) {
        return new Page<>();
    }

    @Override
    public CrmMemberPointsLog addPointsLog(CrmMemberPointsLog pointsLog) {
        return null;
    }

    @Override
    public void batchAdjustPoints(List<Integer> memberIds, Integer points, String type, String reason, Integer operatorId) {
        // TODO: implement
    }

    @Override
    public Map<String, Object> getPointsStatistics(Integer memberId) {
        return Map.of();
    }

    @Override
    public List<Map<String, Object>> getPointsTrend(LocalDateTime startDate, LocalDateTime endDate) {
        return List.of();
    }
}
