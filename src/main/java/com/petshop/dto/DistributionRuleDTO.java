package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class DistributionRuleDTO {
    private Integer id;
    private String ruleName;
    private String ruleType;
    private String ruleCode;
    private Integer merchantId;
    private String merchantName;
    private Integer categoryId;
    private String categoryName;
    private BigDecimal platformRate;
    private BigDecimal merchantRate;
    private BigDecimal distributorRate;
    private String otherRates;
    private Integer priority;
    private BigDecimal minAmount;
    private BigDecimal maxAmount;
    private String status;
    private LocalDateTime effectiveAt;
    private LocalDateTime expiresAt;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
