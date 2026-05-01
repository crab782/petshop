package com.petshop.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.RuleEngineExecuteRequest;
import com.petshop.dto.RuleEngineResult;
import com.petshop.entity.RiskRuleConfig;
import com.petshop.entity.RiskRuleHitLog;
import com.petshop.service.RiskRuleConfigService;
import com.petshop.service.RiskRuleHitLogService;
import com.petshop.service.RuleEngineService;
import com.petshop.util.RuleExpressionEvaluator;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class RuleEngineServiceImpl implements RuleEngineService {

    @Resource
    private RiskRuleConfigService riskRuleConfigService;

    @Resource
    private RiskRuleHitLogService riskRuleHitLogService;

    @Resource
    private RuleExpressionEvaluator ruleExpressionEvaluator;

    @Resource
    private ObjectMapper objectMapper;

    @Override
    public RuleEngineResult execute(RuleEngineExecuteRequest request) {
        List<RuleEngineResult> results = executeAll(request);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public List<RuleEngineResult> executeAll(RuleEngineExecuteRequest request) {
        List<RuleEngineResult> triggeredRules = new ArrayList<>();

        List<RiskRuleConfig> rules = riskRuleConfigService.evaluateRules(
                request.getRuleType(), request.getContext());

        for (RiskRuleConfig rule : rules) {
            try {
                Map<String, Object> contextMap = convertToMap(request.getContext());
                boolean triggered = ruleExpressionEvaluator.evaluate(
                        rule.getRuleExpression(), contextMap);

                if (triggered) {
                    RuleEngineResult result = new RuleEngineResult();
                    result.setTriggered(true);
                    result.setRuleCode(rule.getRuleCode());
                    result.setRuleName(rule.getRuleName());
                    result.setActionType(rule.getActionType());
                    result.setHitValue(request.getContext());
                    result.setThresholdValue(rule.getThresholdValue());
                    result.setMessage(String.format("规则 [%s] 被触发", rule.getRuleName()));

                    triggeredRules.add(result);

                    logRuleHit(
                            rule.getId(),
                            rule.getRuleCode(),
                            rule.getRuleName(),
                            request.getEntityType(),
                            request.getEntityId(),
                            request.getUserId(),
                            request.getMerchantId(),
                            request.getContext(),
                            rule.getThresholdValue(),
                            rule.getActionType(),
                            request.getContext()
                    );

                    if ("block".equals(rule.getActionType())) {
                        break;
                    }
                }
            } catch (Exception e) {
                log.error("规则执行失败：ruleCode={}", rule.getRuleCode(), e);
            }
        }

        return triggeredRules;
    }

    @Override
    public boolean evaluateExpression(String expression, Object context) {
        try {
            Map<String, Object> contextMap = convertToMap(context);
            return ruleExpressionEvaluator.evaluate(expression, contextMap);
        } catch (Exception e) {
            log.error("表达式评估失败：{}", expression, e);
            return false;
        }
    }

    @Override
    public void logRuleHit(Integer ruleId, String ruleCode, String ruleName,
                           String entityType, Integer entityId, Integer userId,
                           Integer merchantId, Object hitValue, Object thresholdValue,
                           String actionTaken, Object context) {
        RiskRuleHitLog hitLog = new RiskRuleHitLog();
        hitLog.setRuleId(ruleId);
        hitLog.setRuleCode(ruleCode);
        hitLog.setRuleName(ruleName);
        hitLog.setEntityType(entityType);
        hitLog.setEntityId(entityId);
        hitLog.setUserId(userId);
        hitLog.setMerchantId(merchantId);
        hitLog.setHitValue(convertToBigDecimal(hitValue));
        hitLog.setThresholdValue(thresholdValue instanceof BigDecimal ? 
                (BigDecimal) thresholdValue : new BigDecimal(thresholdValue.toString()));
        hitLog.setActionTaken(actionTaken);
        
        try {
            hitLog.setHitContext(objectMapper.writeValueAsString(context));
        } catch (Exception e) {
            log.warn("序列化命中上下文失败", e);
        }

        riskRuleHitLogService.logRuleHit(hitLog);
    }

    private Map<String, Object> convertToMap(Object context) {
        if (context instanceof Map) {
            return (Map<String, Object>) context;
        }
        
        try {
            String json = objectMapper.writeValueAsString(context);
            return objectMapper.readValue(json, HashMap.class);
        } catch (Exception e) {
            log.error("转换上下文为 Map 失败", e);
            return new HashMap<>();
        }
    }

    private BigDecimal convertToBigDecimal(Object value) {
        if (value instanceof BigDecimal) {
            return (BigDecimal) value;
        }
        if (value instanceof Number) {
            return new BigDecimal(((Number) value).doubleValue());
        }
        if (value != null) {
            try {
                return new BigDecimal(value.toString());
            } catch (NumberFormatException e) {
                log.warn("转换 BigDecimal 失败：{}", value);
            }
        }
        return null;
    }
}
