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
import java.util.stream.Collectors;

@Service
public class ExceptionRuleServiceImpl extends ServiceImpl<ExceptionRuleMapper, ExceptionRule> implements ExceptionRuleService {

    @Override
    public ExceptionRule createRule(ExceptionRule rule) {
        rule.setCreateTime(LocalDateTime.now());
        rule.setUpdateTime(LocalDateTime.now());
        rule.setRuleStatus("ACTIVE");
        rule.setExecutionCount(0);
        rule.setSuccessCount(0);
        rule.setFailureCount(0);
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
                .isNotNull(ExceptionRule::getApplicableExceptionTypes)
                .like(ExceptionRule::getApplicableExceptionTypes, String.valueOf(exceptionType))
                .and(businessType != null, w -> w
                        .eq(ExceptionRule::getBusinessType, businessType)
                        .or()
                        .isNull(ExceptionRule::getBusinessType))
                .orderByAsc(ExceptionRule::getPriority)
                .last("LIMIT 1");
        return getOne(wrapper);
    }

    @Override
    public List<ExceptionRule> getActiveRules() {
        return list(new LambdaQueryWrapper<ExceptionRule>()
                .eq(ExceptionRule::getRuleStatus, "ACTIVE")
                .orderByAsc(ExceptionRule::getPriority));
    }

    @Override
    public List<ExceptionRule> getRuleVersions(String ruleName) {
        return list(new LambdaQueryWrapper<ExceptionRule>()
                .eq(ExceptionRule::getRuleName, ruleName)
                .orderByDesc(ExceptionRule::getRuleVersion));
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
        newRule.setRuleStatus("ACTIVE");
        newRule.setRuleVersion("v" + (System.currentTimeMillis() / 1000));
        newRule.setEffectiveTime(LocalDateTime.now());
        newRule.setExecutionCount(0);
        newRule.setSuccessCount(0);
        newRule.setFailureCount(0);
        save(newRule);
        oldRule.setRuleStatus("DEPRECATED");
        updateById(oldRule);
        return newRule;
    }

    @Override
    public Map<String, Object> getRuleStatistics(Long ruleId) {
        ExceptionRule rule = getById(ruleId);
        if (rule == null) {
            return Map.of();
        }
        double successRate = rule.getExecutionCount() == null || rule.getExecutionCount() == 0
                ? 0.0
                : (double) rule.getSuccessCount() / rule.getExecutionCount() * 100;
        return Map.of(
                "ruleId", ruleId,
                "ruleName", rule.getRuleName(),
                "executionCount", rule.getExecutionCount() == null ? 0 : rule.getExecutionCount(),
                "successCount", rule.getSuccessCount() == null ? 0 : rule.getSuccessCount(),
                "failureCount", rule.getFailureCount() == null ? 0 : rule.getFailureCount(),
                "successRate", successRate,
                "avgProcessMinutes", rule.getAvgProcessMinutes() == null ? 0.0 : rule.getAvgProcessMinutes()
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
                        "successRate", rule.getExecutionCount() == null || rule.getExecutionCount() == 0
                                ? 0.0
                                : (double) rule.getSuccessCount() / rule.getExecutionCount() * 100
                ))
                .collect(Collectors.toList());
    }
}
