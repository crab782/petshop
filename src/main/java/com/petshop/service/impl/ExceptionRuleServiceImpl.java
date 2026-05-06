package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.exception.ExceptionRule;
import com.petshop.mapper.ExceptionRuleMapper;
import com.petshop.service.ExceptionRuleService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class ExceptionRuleServiceImpl extends ServiceImpl<ExceptionRuleMapper, ExceptionRule> implements ExceptionRuleService {

    @Override
    public ExceptionRule createRule(ExceptionRule rule) {
        rule.setCreateTime(LocalDateTime.now());
        rule.setRuleStatus("DRAFT");
        save(rule);
        return rule;
    }

    @Override
    public boolean updateRule(ExceptionRule rule) {
        rule.setUpdateTime(LocalDateTime.now());
        return updateById(rule);
    }

    @Override
    public boolean deleteRule(Long ruleId) {
        return removeById(ruleId);
    }

    @Override
    public ExceptionRule findMatchingRule(Integer exceptionType, String businessType) {
        LambdaQueryWrapper<ExceptionRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRule::getRuleStatus, "ACTIVE")
                .eq(ExceptionRule::getBusinessType, businessType)
                .orderByAsc(ExceptionRule::getPriority)
                .last("LIMIT 1");
        return getOne(wrapper);
    }

    @Override
    public List<ExceptionRule> getActiveRules() {
        LambdaQueryWrapper<ExceptionRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRule::getRuleStatus, "ACTIVE")
                .orderByAsc(ExceptionRule::getPriority);
        return list(wrapper);
    }

    @Override
    public List<ExceptionRule> getRuleVersions(String ruleName) {
        LambdaQueryWrapper<ExceptionRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRule::getRuleName, ruleName)
                .orderByDesc(ExceptionRule::getCreateTime);
        return list(wrapper);
    }

    @Override
    public ExceptionRule upgradeRuleVersion(Long ruleId) {
        ExceptionRule oldRule = getById(ruleId);
        if (oldRule == null) {
            return null;
        }
        
        ExceptionRule newRule = new ExceptionRule();
        newRule.setRuleName(oldRule.getRuleName());
        newRule.setRuleDescription(oldRule.getRuleDescription());
        newRule.setRuleType(oldRule.getRuleType());
        newRule.setApplicableExceptionTypes(oldRule.getApplicableExceptionTypes());
        newRule.setBusinessType(oldRule.getBusinessType());
        newRule.setTriggerConditions(oldRule.getTriggerConditions());
        newRule.setPriority(oldRule.getPriority());
        newRule.setAutoActions(oldRule.getAutoActions());
        newRule.setNotificationStrategy(oldRule.getNotificationStrategy());
        newRule.setEscalationStrategy(oldRule.getEscalationStrategy());
        newRule.setTimeoutMinutes(oldRule.getTimeoutMinutes());
        newRule.setExpectedResolveMinutes(oldRule.getExpectedResolveMinutes());
        newRule.setCompensationRules(oldRule.getCompensationRules());
        newRule.setDefaultHandlerId(oldRule.getDefaultHandlerId());
        newRule.setDefaultHandlerName(oldRule.getDefaultHandlerName());
        newRule.setBackupHandlers(oldRule.getBackupHandlers());
        newRule.setPreviousVersionId(ruleId);
        newRule.setRuleStatus("DRAFT");
        
        save(newRule);
        return newRule;
    }

    @Override
    public Map<String, Object> getRuleStatistics(Long ruleId) {
        ExceptionRule rule = getById(ruleId);
        if (rule == null) {
            return Map.of();
        }
        
        return Map.of(
                "ruleId", ruleId,
                "ruleName", rule.getRuleName(),
                "executionCount", rule.getExecutionCount() == null ? 0 : rule.getExecutionCount(),
                "successCount", rule.getSuccessCount() == null ? 0 : rule.getSuccessCount(),
                "failureCount", rule.getFailureCount() == null ? 0 : rule.getFailureCount(),
                "avgProcessMinutes", rule.getAvgProcessMinutes() == null ? 0.0 : rule.getAvgProcessMinutes(),
                "ruleRating", rule.getRuleRating() == null ? 0.0 : rule.getRuleRating()
        );
    }

    @Override
    public List<Map<String, Object>> getRuleExecutionRanking(Integer limit) {
        LambdaQueryWrapper<ExceptionRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.isNotNull(ExceptionRule::getExecutionCount)
                .gt(ExceptionRule::getExecutionCount, 0)
                .orderByDesc(ExceptionRule::getExecutionCount);
        if (limit != null) {
            wrapper.last("LIMIT " + limit);
        }
        
        List<ExceptionRule> rules = list(wrapper);
        return rules.stream()
                .map(rule -> Map.<String, Object>of(
                        "ruleId", rule.getId(),
                        "ruleName", rule.getRuleName(),
                        "executionCount", rule.getExecutionCount(),
                        "successCount", rule.getSuccessCount() == null ? 0 : rule.getSuccessCount(),
                        "failureCount", rule.getFailureCount() == null ? 0 : rule.getFailureCount(),
                        "avgProcessMinutes", rule.getAvgProcessMinutes() == null ? 0.0 : rule.getAvgProcessMinutes()
                ))
                .toList();
    }
}
