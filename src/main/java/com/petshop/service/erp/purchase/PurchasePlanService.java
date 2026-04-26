package com.petshop.service.erp.purchase;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.PurchasePlan;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 采购计划管理 Service 接口
 */
public interface PurchasePlanService extends IService<PurchasePlan> {

    /**
     * 创建采购计划
     *
     * @param purchasePlan 采购计划信息
     * @return 创建的采购计划
     */
    ApiResponse<PurchasePlan> createPurchasePlan(PurchasePlan purchasePlan);

    /**
     * 更新采购计划
     *
     * @param purchasePlan 采购计划信息
     * @return 更新结果
     */
    ApiResponse<PurchasePlan> updatePurchasePlan(PurchasePlan purchasePlan);

    /**
     * 删除采购计划
     *
     * @param id 采购计划 ID
     * @return 删除结果
     */
    ApiResponse<String> deletePurchasePlan(Integer id);

    /**
     * 查询采购计划列表
     *
     * @param merchantId 商家 ID
     * @param status     计划状态
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 采购计划列表
     */
    ApiResponse<List<PurchasePlan>> getPurchasePlanList(Integer merchantId, String status,
                                                         LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 查询采购计划详情
     *
     * @param id 采购计划 ID
     * @return 采购计划详情
     */
    ApiResponse<PurchasePlan> getPurchasePlanDetail(Integer id);

    /**
     * 生成采购建议
     * 基于库存和销售情况自动生成采购建议
     *
     * @param merchantId 商家 ID
     * @return 采购建议列表
     */
    ApiResponse<List<PurchasePlan>> generatePurchaseSuggestions(Integer merchantId);

    /**
     * 审核采购计划
     *
     * @param id       采购计划 ID
     * @param approved 是否通过
     * @param opinion  审核意见
     * @return 审核结果
     */
    ApiResponse<String> auditPurchasePlan(Integer id, Boolean approved, String opinion);

    /**
     * 执行采购计划
     *
     * @param id 采购计划 ID
     * @return 执行结果
     */
    ApiResponse<String> executePurchasePlan(Integer id);

    /**
     * 取消采购计划
     *
     * @param id     采购计划 ID
     * @param reason 取消原因
     * @return 取消结果
     */
    ApiResponse<String> cancelPurchasePlan(Integer id, String reason);
}
