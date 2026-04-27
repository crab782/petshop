package com.petshop.dto;

import lombok.Data;

@Data
public class RuleEngineResult {
    private boolean triggered;
    private String ruleCode;
    private String ruleName;
    private String actionType;
    private Object hitValue;
    private Object thresholdValue;
    private String message;
}
