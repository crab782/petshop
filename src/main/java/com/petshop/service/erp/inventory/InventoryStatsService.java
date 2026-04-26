package com.petshop.service.erp.inventory;

import com.petshop.dto.ApiResponse;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * 库存统计服务接口
 * 实现库存周转率、滞销品分析等统计功能
 */
public interface InventoryStatsService {

    /**
     * 获取库存周转率
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 周转率数据
     */
    ApiResponse<Map<String, Object>> getTurnoverRate(Integer merchantId, 
                                                      LocalDateTime startDate, 
                                                      LocalDateTime endDate);

    /**
     * 获取滞销品分析
     *
     * @param merchantId 商家 ID
     * @param days       天数（超过多少天未销售）
     * @return 滞销品列表
     */
    ApiResponse<Map<String, Object>> getSlowMovingAnalysis(Integer merchantId, Integer days);

    /**
     * 获取库存结构分析
     *
     * @param merchantId 商家 ID
     * @return 库存结构数据
     */
    ApiResponse<Map<String, Object>> getStructureAnalysis(Integer merchantId);

    /**
     * 获取库龄分析
     *
     * @param merchantId 商家 ID
     * @return 库龄分析数据
     */
    ApiResponse<Map<String, Object>> getAgeAnalysis(Integer merchantId);

    /**
     * 获取库存 ABC 分析
     *
     * @param merchantId 商家 ID
     * @return ABC 分析数据
     */
    ApiResponse<Map<String, Object>> getAbcAnalysis(Integer merchantId);

    /**
     * 获取库存预警统计
     *
     * @param merchantId 商家 ID
     * @return 预警统计数据
     */
    ApiResponse<Map<String, Object>> getWarningStats(Integer merchantId);

    /**
     * 获取库存汇总报表
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 汇总报表数据
     */
    ApiResponse<Map<String, Object>> getSummaryReport(Integer merchantId, 
                                                       LocalDateTime startDate, 
                                                       LocalDateTime endDate);
}
