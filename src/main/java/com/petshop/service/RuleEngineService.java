package com.petshop.service;

import com.petshop.dto.RuleEngineExecuteRequest;
import com.petshop.dto.RuleEngineResult;

import java.util.List;

public interface RuleEngineService {

    RuleEngineResult execute(RuleEngineExecuteRequest request);

    List<RuleEngineResult> executeAll(RuleEngineExecuteRequest request);

    boolean evaluateExpression(String expression, Object context);

    void logRuleHit(Integer ruleId, String ruleCode, String ruleName,
                    String entityType, Integer entityId, Integer userId,
                    Integer merchantId, Object hitValue, Object thresholdValue,
                    String actionTaken, Object context);
}
