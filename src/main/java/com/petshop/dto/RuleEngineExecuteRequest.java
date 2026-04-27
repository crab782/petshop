package com.petshop.dto;

import lombok.Data;

@Data
public class RuleEngineExecuteRequest {
    private String ruleType;
    private String entityType;
    private Integer entityId;
    private Integer userId;
    private Integer merchantId;
    private Object context;
}
