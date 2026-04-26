package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.exception.ExceptionRule;
import com.petshop.mapper.ExceptionRuleMapper;
import com.petshop.service.ExceptionRuleService;
import com.petshop.utils.ExceptionUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 异常处理规则服务实现类
 */
@Slf4j
@Service
public class ExceptionRuleServiceImpl extends ServiceImpl<ExceptionRuleMapper, ExceptionRule>
        implements ExceptionRuleService {
    
    @Autowired
    private ExceptionRuleMapper ruleMapper;
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ExceptionRule createRule(ExceptionRule rule) {
        log.info("创建异常规则：{}", rule.getRuleName());
        
        rule.setRuleNo(ExceptionUtils.generateRuleNo());
        rule.setRuleVersion("1.0.0");
        rule.setRuleStatus("DRAFT");
        rule.setExecutionCount(0);
        rule.setSuccessCount(0);
        rule.setFailureCount(0);
        rule.setDeleted(0);
        
        save(rule);
        log.info("异常规则创建成功：{}", rule.getRuleNo());
        
        return rule;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateRule(ExceptionRule rule) {
        log.info("更新异常规则：{}", rule.getRuleNo());
        
        rule.setUpdateTime(LocalDateTime.now());
        return updateById(rule);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteRule(Long ruleId) {
        log.info("删除异常规则：{}", ruleId);
        
        return removeById(ruleId);
    }
    
    @Override
    public ExceptionRule findMatchingRule(Integer exceptionType, String businessType) {
        return ruleMapper.selectMatchingRule(exceptionType, businessType);
    }
    
    @Override
    public List<ExceptionRule> getActiveRules() {
        return ruleMapper.selectActiveRules();
    }
    
    @Override
    public List<ExceptionRule> getRuleVersions(String ruleName) {
        return ruleMapper.selectRuleVersions(ruleName);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ExceptionRule upgradeRuleVersion(Long ruleId) {
        log.info("升级规则版本：{}", ruleId);
        
        ExceptionRule oldRule = getById(ruleId);
        if (oldRule == null) {
            return null;
        }
        
        // 创建新版本
        ExceptionRule newRule = new ExceptionRule();
        newRule.setRuleNo(oldRule.getRuleNo());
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
        
        // 版本号升级
        String oldVersion = oldRule.getRuleVersion();
        String newVersion = incrementVersion(oldVersion);
        newRule.setRuleVersion(newVersion);
        
        newRule.setPreviousVersionId(oldRule.getId());
        newRule.setRuleStatus("DRAFT");
        newRule.setExecutionCount(0);
        newRule.setSuccessCount(0);
        newRule.setFailureCount(0);
        newRule.setDeleted(0);
        
        save(newRule);
        
        // 将旧版本标记为废弃
        oldRule.setRuleStatus("DEPRECATED");
        updateById(oldRule);
        
        log.info("规则版本升级成功：{} -> {}", oldVersion, newVersion);
        
        return newRule;
    }
    
    @Override
    public Map<String, Object> getRuleStatistics(Long ruleId) {
        Map<String, Object> stats = new HashMap<>();
        
        ExceptionRule rule = getById(ruleId);
        if (rule == null) {
            return stats;
        }
        
        stats.put("ruleId", ruleId);
        stats.put("ruleName", rule.getRuleName());
        stats.put("executionCount", rule.getExecutionCount());
        stats.put("successCount", rule.getSuccessCount());
        stats.put("failureCount", rule.getFailureCount());
        stats.put("avgProcessMinutes", rule.getAvgProcessMinutes());
        stats.put("ruleRating", rule.getRuleRating());
        
        // 计算成功率
        if (rule.getExecutionCount() > 0) {
            double successRate = (double) rule.getSuccessCount() / rule.getExecutionCount() * 100;
            stats.put("successRate", successRate);
        }
        
        return stats;
    }
    
    @Override
    public List<Map<String, Object>> getRuleExecutionRanking(Integer limit) {
        return ruleMapper.selectRuleExecutionRanking(limit);
    }
    
    /**
     * 版本号递增
     */
    private String incrementVersion(String version) {
        // 简单实现：将最后一位 +1
        String[] parts = version.split("\\.");
        if (parts.length >= 3) {
            try {
                int patch = Integer.parseInt(parts[2]);
                parts[2] = String.valueOf(patch + 1);
                return String.join(".", parts);
            } catch (NumberFormatException e) {
                log.error("版本号解析失败：{}", version);
            }
        }
        return version + ".1";
    }
}
