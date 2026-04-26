package com.petshop.service.erp.finance;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceCost;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 成本核算 Service 接口
 */
public interface FinanceCostService extends IService<FinanceCost> {

    /**
     * 记录成本
     *
     * @param cost 成本信息
     * @return 创建的成本记录
     */
    ApiResponse<FinanceCost> recordCost(FinanceCost cost);

    /**
     * 查询成本列表
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 成本列表
     */
    ApiResponse<List<FinanceCost>> getCostList(Integer merchantId,
                                                LocalDateTime startDate,
                                                LocalDateTime endDate);

    /**
     * 成本分析
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 成本分析数据
     */
    ApiResponse<Map<String, Object>> analyzeCost(Integer merchantId,
                                                  LocalDateTime startDate,
                                                  LocalDateTime endDate);
}
