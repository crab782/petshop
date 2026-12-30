package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.constants.ExceptionConstants;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.entity.exception.ExceptionRule;
import com.petshop.mapper.ExceptionRecordMapper;
import com.petshop.mapper.ExceptionRuleMapper;
import com.petshop.service.ExceptionRuleService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;

@Slf4j
@Service
public class ExceptionRuleServiceImpl extends ServiceImpl<ExceptionRuleMapper, ExceptionRule>
        implements ExceptionRuleService {

    private static final DateTimeFormatter NO_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final AtomicInteger SEQ = new AtomicInteger(0);

    @Autowired
    private ExceptionRecordMapper exceptionRecordMapper;

    public ExceptionRuleServiceImpl() {
        super();
    }

    @Override
    public ExceptionRule createRule(ExceptionRule rule) {
        if (rule == null) {
            throw new IllegalArgumentException("规则不能为空");
        }
        LocalDateTime now = LocalDateTime.now();
        if (!StringUtils.hasText(rule.getRuleNo())) {
            rule.setRuleNo("RULE" + now.format(NO_FORMATTER) + String.format("%04d", SEQ.incrementAndGet() % 10000));
        }
        if (!StringUtils.hasText(rule.getRuleStatus())) {
            rule.setRuleStatus(ExceptionConstants.RuleStatus.ACTIVE);
        }
        if (!StringUtils.hasText(rule.getRuleVersion())) {
            rule.setRuleVersion("1.0");
        }
        if (rule.getPriority() == null) {
            rule.setPriority(0);
        }
        if (rule.getExecutionCount() == null) {
            rule.setExecutionCount(0);
        }
        if (rule.getSuccessCount() == null) {
            rule.setSuccessCount(0);
        }
        if (rule.getFailureCount() == null) {
            rule.setFailureCount(0);
        }
        if (rule.getIsSystemRule() == null) {
            rule.setIsSystemRule(false);
        }
        rule.setDeleted(0);
        rule.setCreateTime(now);
        rule.setUpdateTime(now);
        baseMapper.insert(rule);
        return rule;
    }

    @Override
    public boolean updateRule(ExceptionRule rule) {
        if (rule == null) {
            return false;
        }
        ExceptionRule existing = null;
        if (rule.getId() != null) {
            existing = baseMapper.selectById(rule.getId());
        } else if (StringUtils.hasText(rule.getRuleNo())) {
            existing = baseMapper.selectOne(new LambdaQueryWrapper<ExceptionRule>()
                    .eq(ExceptionRule::getRuleNo, rule.getRuleNo()).last("limit 1"));
        }
        if (existing == null) {
            return false;
        }
        rule.setId(existing.getId());
        if (!StringUtils.hasText(rule.getRuleNo())) {
            rule.setRuleNo(existing.getRuleNo());
        }
        rule.setUpdateTime(LocalDateTime.now());
        return baseMapper.updateById(rule) > 0;
    }

    @Override
    public boolean deleteRule(Long ruleId) {
        if (ruleId == null) {
            return false;
        }
        return baseMapper.deleteById(ruleId) > 0;
    }

    @Override
    public ExceptionRule findMatchingRule(Integer exceptionType, String businessType) {
        LambdaQueryWrapper<ExceptionRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRule::getRuleStatus, ExceptionConstants.RuleStatus.ACTIVE)
                .orderByAsc(ExceptionRule::getPriority)
                .orderByDesc(ExceptionRule::getUpdateTime);
        List<ExceptionRule> rules = baseMapper.selectList(wrapper);
        if (rules == null || rules.isEmpty()) {
            return null;
        }
        String typeCode = exceptionType == null ? null : String.valueOf(exceptionType);
        for (ExceptionRule rule : rules) {
            if (StringUtils.hasText(rule.getBusinessType())
                    && StringUtils.hasText(businessType)
                    && !rule.getBusinessType().equalsIgnoreCase(businessType)) {
                continue;
            }
            String applicable = rule.getApplicableExceptionTypes();
            if (!StringUtils.hasText(applicable) || !StringUtils.hasText(typeCode)) {
                return rule;
            }
            if (applicable.contains("ALL") || applicable.contains(typeCode)) {
                return rule;
            }
        }
        return null;
    }

    @Override
    public List<ExceptionRule> getActiveRules() {
        return baseMapper.selectList(new LambdaQueryWrapper<ExceptionRule>()
                .eq(ExceptionRule::getRuleStatus, ExceptionConstants.RuleStatus.ACTIVE)
                .orderByAsc(ExceptionRule::getPriority));
    }

    @Override
    public List<ExceptionRule> getRuleVersions(String ruleName) {
        if (!StringUtils.hasText(ruleName)) {
            return new ArrayList<>();
        }
        return baseMapper.selectList(new LambdaQueryWrapper<ExceptionRule>()
                .eq(ExceptionRule::getRuleName, ruleName)
                .orderByDesc(ExceptionRule::getCreateTime));
    }

    @Override
    public ExceptionRule upgradeRuleVersion(Long ruleId) {
        ExceptionRule current = baseMapper.selectById(ruleId);
        if (current == null) {
            return null;
        }
        LocalDateTime now = LocalDateTime.now();
        current.setRuleStatus(ExceptionConstants.RuleStatus.DEPRECATED);
        current.setUpdateTime(now);
        baseMapper.updateById(current);

        ExceptionRule next = new ExceptionRule();
        next.setRuleNo(current.getRuleNo());
        next.setRuleName(current.getRuleName());
        next.setRuleDescription(current.getRuleDescription());
        next.setRuleType(current.getRuleType());
        next.setApplicableExceptionTypes(current.getApplicableExceptionTypes());
        next.setBusinessType(current.getBusinessType());
        next.setTriggerConditions(current.getTriggerConditions());
        next.setPriority(current.getPriority());
        next.setAutoActions(current.getAutoActions());
        next.setNotificationStrategy(current.getNotificationStrategy());
        next.setEscalationStrategy(current.getEscalationStrategy());
        next.setTimeoutMinutes(current.getTimeoutMinutes());
        next.setExpectedResolveMinutes(current.getExpectedResolveMinutes());
        next.setCompensationRules(current.getCompensationRules());
        next.setDefaultHandlerId(current.getDefaultHandlerId());
        next.setDefaultHandlerName(current.getDefaultHandlerName());
        next.setBackupHandlers(current.getBackupHandlers());
        next.setRuleVersion(bumpVersion(current.getRuleVersion()));
        next.setPreviousVersionId(current.getId());
        next.setRuleStatus(ExceptionConstants.RuleStatus.ACTIVE);
        next.setEffectiveTime(now);
        next.setExpireTime(current.getExpireTime());
        next.setExecutionCount(0);
        next.setSuccessCount(0);
        next.setFailureCount(0);
        next.setIsSystemRule(current.getIsSystemRule());
        next.setRemark(current.getRemark());
        next.setExtraConfig(current.getExtraConfig());
        next.setCreateBy(current.getCreateBy());
        next.setUpdateBy(current.getUpdateBy());
        next.setDeleted(0);
        next.setCreateTime(now);
        next.setUpdateTime(now);
        baseMapper.insert(next);
        return next;
    }

    @Override
    public Map<String, Object> getRuleStatistics(Long ruleId) {
        Map<String, Object> stats = new LinkedHashMap<>();
        ExceptionRule rule = baseMapper.selectById(ruleId);
        if (rule == null) {
            return stats;
        }
        int execution = rule.getExecutionCount() == null ? 0 : rule.getExecutionCount();
        int success = rule.getSuccessCount() == null ? 0 : rule.getSuccessCount();
        int failure = rule.getFailureCount() == null ? 0 : rule.getFailureCount();
        stats.put("ruleId", rule.getId());
        stats.put("ruleNo", rule.getRuleNo());
        stats.put("ruleName", rule.getRuleName());
        stats.put("ruleStatus", rule.getRuleStatus());
        stats.put("executionCount", execution);
        stats.put("successCount", success);
        stats.put("failureCount", failure);
        stats.put("successRate", execution > 0
                ? BigDecimal.valueOf(success * 100.0 / execution).setScale(1, RoundingMode.HALF_UP).doubleValue()
                : 0.0);
        stats.put("avgProcessMinutes", rule.getAvgProcessMinutes() == null ? 0.0 : rule.getAvgProcessMinutes());
        stats.put("ruleRating", rule.getRuleRating() == null ? 0.0 : rule.getRuleRating());
        stats.put("matchedRecordCount", exceptionRecordMapper.selectCount(
                new LambdaQueryWrapper<ExceptionRecord>().eq(ExceptionRecord::getRuleId, ruleId)));
        return stats;
    }

    @Override
    public List<Map<String, Object>> getRuleExecutionRanking(Integer limit) {
        int size = limit == null || limit <= 0 ? 10 : Math.min(limit, 100);
        Page<ExceptionRule> page = baseMapper.selectPage(new Page<>(1, size),
                new LambdaQueryWrapper<ExceptionRule>().orderByDesc(ExceptionRule::getExecutionCount));
        List<Map<String, Object>> result = new ArrayList<>();
        for (ExceptionRule rule : page.getRecords()) {
            Map<String, Object> item = new LinkedHashMap<>();
            int execution = rule.getExecutionCount() == null ? 0 : rule.getExecutionCount();
            int success = rule.getSuccessCount() == null ? 0 : rule.getSuccessCount();
            int failure = rule.getFailureCount() == null ? 0 : rule.getFailureCount();
            item.put("ruleId", rule.getId());
            item.put("ruleNo", rule.getRuleNo());
            item.put("ruleName", rule.getRuleName());
            item.put("executionCount", execution);
            item.put("successCount", success);
            item.put("failureCount", failure);
            item.put("successRate", execution > 0
                    ? BigDecimal.valueOf(success * 100.0 / execution).setScale(1, RoundingMode.HALF_UP).doubleValue()
                    : 0.0);
            result.add(item);
        }
        return result;
    }

    private static String bumpVersion(String version) {
        if (!StringUtils.hasText(version)) {
            return "1.1";
        }
        try {
            String[] parts = version.split("\\.");
            int major = Integer.parseInt(parts[0]);
            int minor = parts.length > 1 ? Integer.parseInt(parts[1]) : 0;
            return major + "." + (minor + 1);
        } catch (NumberFormatException e) {
            return version + ".1";
        }
    }
}
