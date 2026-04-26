package com.petshop.service.erp.purchase;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.SupplierEvaluation;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 供应商评价管理 Service 接口
 */
public interface SupplierEvaluationService extends IService<SupplierEvaluation> {

    /**
     * 创建供应商评价
     *
     * @param evaluation 评价信息
     * @return 创建的评价
     */
    ApiResponse<SupplierEvaluation> createEvaluation(SupplierEvaluation evaluation);

    /**
     * 更新供应商评价
     *
     * @param evaluation 评价信息
     * @return 更新结果
     */
    ApiResponse<SupplierEvaluation> updateEvaluation(SupplierEvaluation evaluation);

    /**
     * 查询供应商评价列表
     *
     * @param merchantId 商家 ID
     * @param supplierId 供应商 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 评价列表
     */
    ApiResponse<List<SupplierEvaluation>> getEvaluationList(Integer merchantId, Integer supplierId,
                                                             LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 查询供应商评价详情
     *
     * @param id 评价 ID
     * @return 评价详情
     */
    ApiResponse<SupplierEvaluation> getEvaluationDetail(Integer id);

    /**
     * 查询供应商综合评分
     *
     * @param merchantId 商家 ID
     * @param supplierId 供应商 ID
     * @return 综合评分数据
     */
    ApiResponse<Map<String, Object>> getSupplierTotalScore(Integer merchantId, Integer supplierId);

    /**
     * 计算供应商评级
     * 基于多维度评分自动计算供应商等级
     *
     * @param merchantId 商家 ID
     * @param supplierId 供应商 ID
     * @return 评级结果
     */
    ApiResponse<Map<String, Object>> calculateSupplierLevel(Integer merchantId, Integer supplierId);

    /**
     * 查询供应商评价统计
     *
     * @param merchantId 商家 ID
     * @return 评价统计数据
     */
    ApiResponse<Map<String, Object>> getEvaluationStatistics(Integer merchantId);

    /**
     * 批量评价供应商
     *
     * @param evaluations 评价列表
     * @return 批量评价结果
     */
    ApiResponse<String> batchEvaluate(List<SupplierEvaluation> evaluations);
}
