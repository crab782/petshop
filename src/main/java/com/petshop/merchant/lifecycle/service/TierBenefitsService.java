package com.petshop.merchant.lifecycle.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.merchant.lifecycle.dto.TierBenefitsDTO;
import com.petshop.merchant.lifecycle.entity.TierBenefits;

import java.util.List;

/**
 * 分层权益服务接口
 * 
 * 提供分层权益的 CRUD 操作
 * 
 * @author PetShop
 * @since 2026-05-07
 */
public interface TierBenefitsService extends IService<TierBenefits> {

    /**
     * 根据分层等级查询权益列表
     * 
     * @param tierLevel 分层等级
     * @return 权益列表
     */
    List<TierBenefitsDTO> getBenefitsByTierLevel(String tierLevel);

    /**
     * 创建或更新分层权益
     * 
     * @param benefits 权益 DTO 列表
     */
    void saveOrUpdateBenefits(List<TierBenefitsDTO> benefits);
}
