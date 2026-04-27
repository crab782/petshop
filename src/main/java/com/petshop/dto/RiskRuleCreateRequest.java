package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class RiskRuleCreateRequest {
    private String ruleCode;
    private String ruleName;
    private String ruleType;
    private String ruleDescription;
    private String ruleExpression;
    private Integer priority;
    private java.math.BigDecimal thresholdValue;
    private String actionType;
    private Boolean enabled;
    private LocalDateTime effectiveAt;
    private LocalDateTime expiresAt;
}
