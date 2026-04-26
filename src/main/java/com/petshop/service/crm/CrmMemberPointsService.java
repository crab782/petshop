package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmMemberPoints;
import com.petshop.entity.crm.CrmMemberPointsLog;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface CrmMemberPointsService {
    
    CrmMemberPoints getPointsByUserId(Integer userId);
    
    CrmMemberPoints getPointsByMemberId(Integer memberId);
    
    CrmMemberPoints createPoints(CrmMemberPoints points);
    
    CrmMemberPoints updatePoints(Integer id, CrmMemberPoints points);
    
    Map<String, Object> adjustPoints(Integer memberId, Integer points, String type, String reason, Integer operatorId);
    
    List<CrmMemberPointsLog> getPointsHistory(Integer memberId, Integer page, int size);
    
    Page<CrmMemberPointsLog> getPointsLogsPage(Integer memberId, int page, int size, String changeType);
    
    CrmMemberPointsLog addPointsLog(CrmMemberPointsLog pointsLog);
    
    void batchAdjustPoints(List<Integer> memberIds, Integer points, String type, String reason, Integer operatorId);
    
    Map<String, Object> getPointsStatistics(Integer memberId);
    
    List<Map<String, Object>> getPointsTrend(LocalDateTime startDate, LocalDateTime endDate);
}
