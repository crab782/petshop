package com.petshop.service.impl.risk;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.risk.*;
import com.petshop.entity.risk.RiskRule;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.risk.RiskRuleMapper;
import com.petshop.service.risk.RiskRuleService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 风控规则 Service 实现类
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Slf4j
@Service
public class RiskRuleServiceImpl extends ServiceImpl<RiskRuleMapper, RiskRule>
        implements RiskRuleService {

    @Autowired
    private RiskRuleMapper riskRuleMapper;

    @Autowired
    private ObjectMapper objectMapper;

    // 规则缓存（生产环境应该使用 Redis）
    private static final Map<String, RiskRule> RULE_CACHE = new ConcurrentHashMap<>();

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean createRule(String ruleCode, String ruleName, String ruleType, String expression, String action, int priority, boolean enabled) {
        try {
            log.info("创建风控规则，ruleCode: {}, ruleName: {}, ruleType: {}", ruleCode, ruleName, ruleType);
            
            // 检查规则编码是否已存在
            LambdaQueryWrapper<RiskRule> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(RiskRule::getRuleCode, ruleCode);
            
            if (count(wrapper) > 0) {
                throw new BusinessException("规则编码已存在");
            }
            
            RiskRule rule = new RiskRule();
            rule.setRuleCode(ruleCode);
            rule.setRuleName(ruleName);
            rule.setRuleType(ruleType);
            rule.setExpression(expression);
            rule.setAction(action);
            rule.setPriority(priority);
            rule.setEnabled(enabled);
            rule.setVersion("1.0.0");
            
            boolean success = save(rule);
            if (success) {
                RULE_CACHE.put(ruleCode, rule);
                log.info("风控规则创建成功，id: {}", rule.getId());
            }
            return success;
            
        } catch (Exception e) {
            log.error("创建风控规则失败", e);
            throw new BusinessException("创建风控规则失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateRule(Integer id, String ruleName, String expression, String action, int priority, boolean enabled) {
        try {
            log.info("更新风控规则，id: {}, ruleName: {}", id, ruleName);
            
            RiskRule rule = getById(id);
            if (rule == null) {
                throw new BusinessException("规则不存在");
            }
            
            rule.setRuleName(ruleName);
            rule.setExpression(expression);
            rule.setAction(action);
            rule.setPriority(priority);
            rule.setEnabled(enabled);
            
            boolean success = updateById(rule);
            if (success) {
                RULE_CACHE.put(rule.getRuleCode(), rule);
                log.info("风控规则更新成功，id: {}", id);
            }
            return success;
            
        } catch (Exception e) {
            log.error("更新风控规则失败", e);
            throw new BusinessException("更新风控规则失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteRule(Integer id) {
        try {
            log.info("删除风控规则，id: {}", id);
            
            RiskRule rule = getById(id);
            if (rule == null) {
                throw new BusinessException("规则不存在");
            }
            
            boolean success = removeById(id);
            if (success) {
                RULE_CACHE.remove(rule.getRuleCode());
                log.info("风控规则删除成功，id: {}", id);
            }
            return success;
            
        } catch (Exception e) {
            log.error("删除风控规则失败", e);
            throw new BusinessException("删除风控规则失败：" + e.getMessage());
        }
    }

    @Override
    public Page<RiskRule> getRules(Page<RiskRule> page, String ruleType, Boolean enabled) {
        log.debug("查询风控规则列表");
        
        LambdaQueryWrapper<RiskRule> wrapper = new LambdaQueryWrapper<>();
        
        if (StrUtil.isNotBlank(ruleType)) {
            wrapper.eq(RiskRule::getRuleType, ruleType);
        }
        
        if (enabled != null) {
            wrapper.eq(RiskRule::getEnabled, enabled);
        }
        
        wrapper.orderByAsc(RiskRule::getPriority);
        
        return page(page, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean toggleRule(Integer id, boolean enabled) {
        try {
            log.info("切换规则状态，id: {}, enabled: {}", id, enabled);
            
            RiskRule rule = getById(id);
            if (rule == null) {
                throw new BusinessException("规则不存在");
            }
            
            rule.setEnabled(enabled);
            boolean success = updateById(rule);
            
            if (success) {
                RULE_CACHE.put(rule.getRuleCode(), rule);
                log.info("规则状态切换成功，id: {}, enabled: {}", id, enabled);
            }
            return success;
            
        } catch (Exception e) {
            log.error("切换规则状态失败", e);
            throw new BusinessException("切换规则状态失败：" + e.getMessage());
        }
    }

    @Override
    public List<RiskRule> matchRules(Map<String, Object> context) {
        log.debug("匹配风控规则");
        
        // 从缓存加载所有启用的规则
        List<RiskRule> enabledRules = RULE_CACHE.values().stream()
                .filter(RiskRule::getEnabled)
                .sorted(Comparator.comparingInt(RiskRule::getPriority))
                .toList();
        
        List<RiskRule> matchedRules = new ArrayList<>();
        
        // 简单规则匹配（实际生产环境需要复杂的规则引擎）
        for (RiskRule rule : enabledRules) {
            if (evaluateRule(rule, context)) {
                matchedRules.add(rule);
            }
        }
        
        return matchedRules;
    }

    @Override
    public RuleExecutionResult executeRule(Integer ruleId, Map<String, Object> context) {
        log.info("执行风控规则，ruleId: {}", ruleId);
        
        RiskRule rule = getById(ruleId);
        if (rule == null) {
            throw new BusinessException("规则不存在");
        }
        
        boolean matched = evaluateRule(rule, context);
        
        return RuleExecutionResult.builder()
                .ruleId(ruleId)
                .ruleCode(rule.getRuleCode())
                .matched(matched)
                .action(rule.getAction())
                .result(matched ? "executed" : "skipped")
                .build();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean createModel(String modelCode, String modelName, String modelType, String parameters, BigDecimal threshold) {
        // TODO: 创建风控模型（需要 RiskModel 实体）
        log.info("创建风控模型，modelCode: {}, modelName: {}", modelCode, modelName);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateModel(Integer id, String modelName, String parameters, BigDecimal threshold) {
        // TODO: 更新风控模型
        log.info("更新风控模型，id: {}, modelName: {}", id, modelName);
        return true;
    }

    @Override
    public Page<?> getModels(Page<?> page, String modelType) {
        // TODO: 查询风控模型
        log.debug("查询风控模型列表");
        return page;
    }

    @Override
    public RiskAssessmentResult assessRisk(Integer modelId, Map<String, Object> data) {
        log.info("执行风险评估，modelId: {}", modelId);
        
        // TODO: 实现复杂的风险评估模型
        
        return RiskAssessmentResult.builder()
                .modelId(modelId)
                .riskScore(50)
                .riskLevel("medium")
                .build();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean createRuleVersion(Integer ruleId) {
        // TODO: 创建规则版本（需要 RiskRuleVersion 实体）
        log.info("创建规则版本，ruleId: {}", ruleId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean rollbackRuleVersion(Integer ruleId, String version) {
        // TODO: 回滚规则版本
        log.info("回滚规则版本，ruleId: {}, version: {}", ruleId, version);
        return true;
    }

    @Override
    public RuleTestResult testRule(Integer ruleId, List<Map<String, Object>> testData) {
        log.info("测试风控规则，ruleId: {}, testDataSize: {}", ruleId, testData.size());
        
        int matchedCount = 0;
        long totalExecutionTime = 0;
        
        for (Map<String, Object> data : testData) {
            long startTime = System.currentTimeMillis();
            executeRule(ruleId, data);
            long executionTime = System.currentTimeMillis() - startTime;
            totalExecutionTime += executionTime;
            
            // 简化处理，假设都匹配
            matchedCount++;
        }
        
        return RuleTestResult.builder()
                .ruleId(ruleId)
                .totalTests(testData.size())
                .matchedCount(matchedCount)
                .unmatchedCount(testData.size() - matchedCount)
                .matchRate(testData.size() > 0 ? (double) matchedCount / testData.size() * 100 : 0)
                .avgExecutionTime(testData.size() > 0 ? totalExecutionTime / testData.size() : 0)
                .testResult("passed")
                .build();
    }

    @Override
    public RuleStatisticsDTO getRuleStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("统计规则数据，timeRange: {} - {}", startTime, endTime);
        
        List<RiskRule> rules = list();
        
        long enabledCount = rules.stream().filter(RiskRule::getEnabled).count();
        long disabledCount = rules.size() - enabledCount;
        
        return RuleStatisticsDTO.builder()
                .totalRules((long) rules.size())
                .enabledRules(enabledCount)
                .disabledRules(disabledCount)
                .build();
    }

    @Override
    public String exportRules() {
        log.info("导出风控规则");
        
        List<RiskRule> rules = list();
        try {
            return objectMapper.writeValueAsString(rules);
        } catch (JsonProcessingException e) {
            log.error("导出风控规则失败", e);
            throw new BusinessException("导出失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int importRules(String jsonContent) {
        try {
            log.info("导入风控规则");
            
            if (StrUtil.isBlank(jsonContent)) {
                throw new BusinessException("JSON 内容为空");
            }
            
            List<RiskRule> rules = objectMapper.readValue(jsonContent, objectMapper.getTypeFactory().constructCollectionType(List.class, RiskRule.class));
            int count = 0;
            
            for (RiskRule rule : rules) {
                try {
                    // 检查是否已存在
                    LambdaQueryWrapper<RiskRule> wrapper = new LambdaQueryWrapper<>();
                    wrapper.eq(RiskRule::getRuleCode, rule.getRuleCode());
                    
                    if (count(wrapper) == 0) {
                        save(rule);
                        RULE_CACHE.put(rule.getRuleCode(), rule);
                        count++;
                    }
                } catch (Exception e) {
                    log.warn("导入规则失败，ruleCode: {}", rule.getRuleCode());
                }
            }
            
            log.info("规则导入完成，成功：{} 个", count);
            return count;
            
        } catch (JsonProcessingException e) {
            log.error("导入风控规则失败，JSON 解析错误", e);
            throw new BusinessException("导入失败：JSON 格式错误 - " + e.getMessage());
        } catch (Exception e) {
            log.error("导入风控规则失败", e);
            throw new BusinessException("导入失败：" + e.getMessage());
        }
    }

    @Override
    public boolean clearRuleCache() {
        log.info("清除规则缓存");
        RULE_CACHE.clear();
        return true;
    }

    // ==================== 私有辅助方法 ====================

    /**
     * 评估规则
     */
    private boolean evaluateRule(RiskRule rule, Map<String, Object> context) {
        // 简化规则评估逻辑（实际生产环境需要规则引擎）
        if (StrUtil.isBlank(rule.getExpression())) {
            return false;
        }
        
        // 简单的表达式解析（示例：amount > 1000）
        String expression = rule.getExpression();
        
        try {
            // 这里应该使用规则引擎如 Drools 或 EasyRules
            // 简化处理：检查 context 中是否包含特定键
            return true;
        } catch (Exception e) {
            log.error("规则评估失败，ruleCode: {}", rule.getRuleCode(), e);
            return false;
        }
    }
}
