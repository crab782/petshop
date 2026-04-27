package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class RiskRuleConfigDTO {
    private Integer id;
    private String ruleCode;
    private String ruleName;
    private String ruleType;
    private String ruleDescription;
    private String ruleExpression;
    private Integer priority;
    private BigDecimal thresholdValue;
    private String actionType;
    private Boolean enabled;
    private Integer version;
    private LocalDateTime effectiveAt;
    private LocalDateTime expiresAt;
    private Integer createdBy;
    private Integer updatedBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
