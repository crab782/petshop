package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class RiskRuleHitLogDTO {
    private Integer id;
    private Integer ruleId;
    private String ruleCode;
    private String ruleName;
    private String entityType;
    private Integer entityId;
    private Integer userId;
    private Integer merchantId;
    private BigDecimal hitValue;
    private BigDecimal thresholdValue;
    private String actionTaken;
    private String hitContext;
    private LocalDateTime hitTime;
}
