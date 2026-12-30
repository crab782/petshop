package com.petshop.merchant.lifecycle.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.merchant.lifecycle.dto.*;
import com.petshop.merchant.lifecycle.entity.MerchantTier;

import java.util.List;
import java.util.Map;

/**
 * 商户分层服务接口
 * 
 * 提供商户分层管理的核心业务操作，包括计算分层、调整分层、查询权益等
 * 
 * @author PetShop
 * @since 2026-05-07
 */
public interface MerchantTierService extends IService<MerchantTier> {

    /**
     * 根据商户 ID 查询分层
     * 
     * @param merchantId 商户 ID
     * @return 商户分层 DTO
     */
    MerchantTierDTO getTierByMerchantId(Long merchantId);

    /**
     * 计算商户分层（基于信用等级和 GMV）
     * 
     * @param merchantId 商户 ID
     * @param creditScore 信用分数
     * @param monthlyGmv 月 GMV
     * @return 分层等级
     */
    String calculateTier(Long merchantId, Integer creditScore, java.math.BigDecimal monthlyGmv);

    /**
     * 手动调整分层（管理端）
     * 
     * @param request 调整请求
     * @return 调整后的商户分层 DTO
     */
    MerchantTierDTO adjustTier(TierAdjustRequest request);

    /**
     * 更新分层权益
     * 
     * @param tierLevel 分层等级
     * @param benefits 权益列表
     */
    void updateTierBenefits(String tierLevel, List<TierBenefitsDTO> benefits);

    /**
     * 获取分层权益
     * 
     * @param tierLevel 分层等级
     * @return 权益列表
     */
    List<TierBenefitsDTO> getTierBenefits(String tierLevel);

    /**
     * 分层列表（管理端）
     * 
     * @param tierLevel 分层等级（可选）
     * @param pageNum 页码
     * @param pageSize 每页数量
     * @return 分页结果
     */
    Map<String, Object> getTierList(String tierLevel, int pageNum, int pageSize);

    /**
     * 分层统计（管理端）
     * 
     * @return 统计数据
     */
    TierStatisticsDTO getTierStatistics();

    /**
     * 自动调整分层（定时任务）
     */
    void autoAdjustTiers();

    /**
     * 获取分层变更日志
     * 
     * @param merchantId 商户 ID
     * @return 变更日志列表
     */
    List<TierChangeLogDTO> getTierChangeLogs(Long merchantId);

    /**
     * 获取分层规则（各等级升级门槛、权益与佣金）
     *
     * @return 分层规则列表
     */
    List<Map<String, Object>> getTierRules();
}
