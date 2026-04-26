package com.petshop.service.risk;

import com.petshop.dto.risk.RiskDashboardStatsDTO;
import com.petshop.dto.risk.RiskTrendDTO;
import com.petshop.dto.risk.RiskQueryRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.RiskRule;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 风控仪表盘服务接口
 */
public interface RiskDashboardService {
    
    /**
     * 获取风控统计
     */
    RiskDashboardStatsDTO getDashboardStats();
    
    /**
     * 获取风险趋势
     */
    List<RiskTrendDTO> getRiskTrend(LocalDateTime startTime, LocalDateTime endTime, String type);
    
    /**
     * 获取风险分布
     */
    Map<String, Integer> getRiskDistribution();
    
    /**
     * 获取风险类型统计
     */
    Map<String, Integer> getRiskTypeStats();
    
    /**
     * 获取高风险事件列表
     */
    PageResult<Object> getHighRiskEvents(RiskQueryRequest request);
    
    /**
     * 获取实时风险预警
     */
    List<Object> getRealTimeWarnings();
    
    /**
     * 获取风控规则执行统计
     */
    Map<String, Integer> getRuleExecutionStats();
}
