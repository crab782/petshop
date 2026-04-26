package com.petshop.service.erp.sales;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.sales.SalesAnalysis;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 销售分析 Service 接口
 */
public interface SalesAnalysisService extends IService<SalesAnalysis> {

    /**
     * 销售趋势分析
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param dimension  分析维度 (day/week/month)
     * @return 趋势分析数据
     */
    ApiResponse<Map<String, Object>> getSalesTrendAnalysis(Integer merchantId,
                                                            LocalDateTime startDate,
                                                            LocalDateTime endDate,
                                                            String dimension);

    /**
     * 品类销售分析
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 品类分析数据
     */
    ApiResponse<Map<String, Object>> getCategorySalesAnalysis(Integer merchantId,
                                                               LocalDateTime startDate,
                                                               LocalDateTime endDate);

    /**
     * 渠道销售分析
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 渠道分析数据
     */
    ApiResponse<Map<String, Object>> getChannelSalesAnalysis(Integer merchantId,
                                                              LocalDateTime startDate,
                                                              LocalDateTime endDate);

    /**
     * 销售异常检测
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 异常数据
     */
    ApiResponse<List<Map<String, Object>>> detectSalesAnomalies(Integer merchantId,
                                                                  LocalDateTime startDate,
                                                                  LocalDateTime endDate);
}
