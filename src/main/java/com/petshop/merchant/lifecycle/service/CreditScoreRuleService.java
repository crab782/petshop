package com.petshop.merchant.lifecycle.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.merchant.lifecycle.dto.CreditScoreRuleDTO;
import com.petshop.merchant.lifecycle.entity.CreditScoreRule;

import java.util.List;

/**
 * 信用评分规则服务接口
 * 
 * 提供信用评分规则的管理操作。
 */
public interface CreditScoreRuleService extends IService<CreditScoreRule> {

    /**
     * 获取所有启用的规则列表
     * 
     * @return 规则列表
     */
    List<CreditScoreRuleDTO> getActiveRules();

    /**
     * 获取规则列表（管理端）
     * 
     * @param ruleType 规则类型（可选）
     * @param isActive 是否启用（可选）
     * @return 规则列表
     */
    List<CreditScoreRuleDTO> getRuleList(String ruleType, Boolean isActive);

    /**
     * 根据指标查询规则
     * 
     * @param indicator 指标名称
     * @return 规则 DTO
     */
    CreditScoreRuleDTO getRuleByIndicator(String indicator);

    /**
     * 创建规则
     * 
     * @param rule 规则实体
     * @return 创建后的规则 DTO
     */
    CreditScoreRuleDTO createRule(CreditScoreRule rule);

    /**
     * 更新规则
     * 
     * @param rule 规则实体
     * @return 更新后的规则 DTO
     */
    CreditScoreRuleDTO updateRule(CreditScoreRule rule);

    /**
     * 删除规则
     * 
     * @param id 规则 ID
     */
    void deleteRule(Long id);

    /**
     * 启用/禁用规则
     * 
     * @param id 规则 ID
     * @param isActive 是否启用
     */
    void toggleRuleStatus(Long id, Boolean isActive);
}
