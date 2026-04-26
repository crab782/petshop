package com.petshop.service.erp.finance;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceProfit;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * 利润分析 Service 接口
 */
public interface FinanceProfitService extends IService<FinanceProfit> {

    /**
     * 查询利润数据
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 利润数据
     */
    ApiResponse<Map<String, Object>> getProfitData(Integer merchantId,
                                                    LocalDateTime startDate,
                                                    LocalDateTime endDate);

    /**
     * 利润率分析
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 利润率分析数据
     */
    ApiResponse<Map<String, Object>> analyzeProfitMargin(Integer merchantId,
                                                          LocalDateTime startDate,
                                                          LocalDateTime endDate);
}
