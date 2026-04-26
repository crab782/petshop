package com.petshop.service;

import com.petshop.entity.ShopStatistics;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 店铺统计服务接口
 */
public interface ShopStatisticsService {

    // ==================== 营收统计 ====================
    
    /**
     * 获取营收统计数据
     */
    Map<String, Object> getRevenueStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取营收趋势数据
     */
    List<Map<String, Object>> getRevenueTrend(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, String timeUnit);

    /**
     * 获取营收构成（服务 vs 商品）
     */
    Map<String, Object> getRevenueComposition(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取平均客单价
     */
    Map<String, Object> getAverageOrderValue(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    // ==================== 订单统计 ====================
    
    /**
     * 获取订单统计数据
     */
    Map<String, Object> getOrderStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取订单趋势数据
     */
    List<Map<String, Object>> getOrderTrend(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, String timeUnit);

    /**
     * 获取订单状态统计
     */
    Map<String, Object> getOrderStatusStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取订单完成率
     */
    Double getOrderCompletionRate(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    // ==================== 用户统计 ====================
    
    /**
     * 获取用户统计数据
     */
    Map<String, Object> getUserStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取新增用户趋势
     */
    List<Map<String, Object>> getNewUserTrend(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, String timeUnit);

    /**
     * 获取活跃用户统计
     */
    Map<String, Object> getActiveUserStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取用户复购率
     */
    Double getUserRepurchaseRate(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    // ==================== 服务统计 ====================
    
    /**
     * 获取服务统计数据
     */
    Map<String, Object> getServiceStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取服务项目统计
     */
    List<Map<String, Object>> getServiceItemStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取热门服务排行
     */
    List<Map<String, Object>> getTopServices(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, int limit);

    /**
     * 获取服务预约时段统计
     */
    List<Map<String, Object>> getServiceTimeSlotStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    // ==================== 商品销量统计 ====================
    
    /**
     * 获取商品销量统计
     */
    Map<String, Object> getProductSalesStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取商品销量排行
     */
    List<Map<String, Object>> getTopProducts(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, int limit);

    /**
     * 获取商品库存预警
     */
    List<Map<String, Object>> getProductInventoryWarning(Long merchantId, int warningThreshold);

    // ==================== 数据预警 ====================
    
    /**
     * 获取数据预警信息
     */
    List<Map<String, Object>> getDataWarnings(Long merchantId);

    /**
     * 检查营收异常
     */
    Map<String, Object> checkRevenueAnomaly(Long merchantId, LocalDateTime date);

    /**
     * 检查订单异常
     */
    Map<String, Object> checkOrderAnomaly(Long merchantId, LocalDateTime date);

    /**
     * 检查库存异常
     */
    List<Map<String, Object>> checkInventoryAnomaly(Long merchantId);

    // ==================== 综合统计 ====================
    
    /**
     * 获取店铺综合统计数据
     */
    Map<String, Object> getDashboardStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 保存统计数据
     */
    void saveStatistics(ShopStatistics statistics);

    /**
     * 获取历史统计数据
     */
    List<ShopStatistics> getHistoricalStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, String statisticsType);
}
