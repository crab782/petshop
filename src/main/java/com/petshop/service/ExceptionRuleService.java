package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.exception.ExceptionRule;

import java.util.List;
import java.util.Map;

/**
 * 异常处理规则服务接口
 */
public interface ExceptionRuleService extends IService<ExceptionRule> {
    
    /**
     * 创建规则
     */
    ExceptionRule createRule(ExceptionRule rule);
    
    /**
     * 更新规则
     */
    boolean updateRule(ExceptionRule rule);
    
    /**
     * 删除规则
     */
    boolean deleteRule(Long ruleId);
    
    /**
     * 查找匹配的规则
     */
    ExceptionRule findMatchingRule(Integer exceptionType, String businessType);
    
    /**
     * 获取所有启用的规则
     */
    List<ExceptionRule> getActiveRules();
    
    /**
     * 获取规则的历史版本
     */
    List<ExceptionRule> getRuleVersions(String ruleName);
    
    /**
     * 规则版本升级
     */
    ExceptionRule upgradeRuleVersion(Long ruleId);
    
    /**
     * 统计规则执行情况
     */
    Map<String, Object> getRuleStatistics(Long ruleId);
    
    /**
     * 获取规则执行排名
     */
    List<Map<String, Object>> getRuleExecutionRanking(Integer limit);
}
