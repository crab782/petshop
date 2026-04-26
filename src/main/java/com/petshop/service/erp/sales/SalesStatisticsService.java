package com.petshop.service.erp.sales;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.sales.SalesStatistics;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 销售统计 Service 接口
 */
public interface SalesStatisticsService extends IService<SalesStatistics> {

    /**
     * 查询销售统计数据
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param type       统计类型 (day/week/month/year)
     * @return 销售统计数据
     */
    ApiResponse<Map<String, Object>> getSalesStatistics(Integer merchantId,
                                                         LocalDateTime startDate,
                                                         LocalDateTime endDate,
                                                         String type);

    /**
     * 查询日销售统计
     *
     * @param merchantId 商家 ID
     * @param date       日期
     * @return 日销售统计
     */
    ApiResponse<Map<String, Object>> getDailySales(Integer merchantId, LocalDateTime date);

    /**
     * 查询月销售统计
     *
     * @param merchantId 商家 ID
     * @param month      月份 (yyyy-MM)
     * @return 月销售统计
     */
    ApiResponse<Map<String, Object>> getMonthlySales(Integer merchantId, String month);

    /**
     * 查询年销售统计
     *
     * @param merchantId 商家 ID
     * @param year       年份
     * @return 年销售统计
     */
    ApiResponse<Map<String, Object>> getYearlySales(Integer merchantId, Integer year);

    /**
     * 同比环比分析
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 同比环比数据
     */
    ApiResponse<Map<String, Object>> getSalesComparison(Integer merchantId,
                                                         LocalDateTime startDate,
                                                         LocalDateTime endDate);

    /**
     * 客单价分析
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 客单价数据
     */
    ApiResponse<Map<String, Object>> getAverageOrderValue(Integer merchantId,
                                                           LocalDateTime startDate,
                                                           LocalDateTime endDate);

    /**
     * 客户价值分层
     *
     * @param merchantId 商家 ID
     * @return 客户价值分层数据
     */
    ApiResponse<Map<String, Object>> getCustomerValueSegmentation(Integer merchantId);
}
