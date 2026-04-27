package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class RiskRuleUpdateRequest {
    private String ruleName;
    private String ruleDescription;
    private String ruleExpression;
    private Integer priority;
    private java.math.BigDecimal thresholdValue;
    private String actionType;
    private Boolean enabled;
    private LocalDateTime effectiveAt;
    private LocalDateTime expiresAt;
}
