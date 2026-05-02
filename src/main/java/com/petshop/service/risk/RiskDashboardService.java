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
    
    /**
     * 获取风控概览
     */
    Map<String, Object> getOverview(String dimension);
    
    /**
     * 获取风险趋势
     */
    Map<String, Object> getRiskTrend(String startTime, String endTime, String timeGranularity, String riskType);
    
    /**
     * 获取风险分布
     */
    Map<String, Object> getRiskDistribution(String dimension, String startTime, String endTime);
    
    /**
     * 获取待处理风险列表
     */
    List<Map<String, Object>> getPendingRiskList(Integer limit, String riskType);
    
    /**
     * 获取交易风控统计
     */
    Map<String, Object> getTransactionStats(String startTime, String endTime);
    
    /**
     * 获取内容风控统计
     */
    Map<String, Object> getContentStats(String startTime, String endTime);
    
    /**
     * 获取资质风控统计
     */
    Map<String, Object> getQualificationStats(String startTime, String endTime);
    
    /**
     * 获取数据风控统计
     */
    Map<String, Object> getDataStats(String startTime, String endTime);
    
    /**
     * 获取安全风控统计
     */
    Map<String, Object> getSecurityStats(String startTime, String endTime);
    
    /**
     * 获取预警统计
     */
    Map<String, Object> getWarningStats(String startTime, String endTime);
    
    /**
     * 获取风险等级分布
     */
    Map<String, Object> getLevelDistribution(String startTime, String endTime);
    
    /**
     * 获取处理时效统计
     */
    Map<String, Object> getHandleEfficiency(String startTime, String endTime);
    
    /**
     * 获取 Top 风险来源
     */
    List<Map<String, Object>> getTopSources(Integer limit, String startTime, String endTime);
    
    /**
     * 获取实时风险动态
     */
    List<Map<String, Object>> getRealtimeActivities(Integer limit);
}
