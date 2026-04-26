package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class DistributionRecordDTO {
    private Integer id;
    private Integer orderId;
    private String orderType;
    private BigDecimal orderAmount;
    private Integer ruleId;
    private String ruleName;
    private Integer merchantId;
    private String merchantName;
    private BigDecimal platformAmount;
    private BigDecimal merchantAmount;
    private BigDecimal distributorAmount;
    private Integer distributorId;
    private String distributorName;
    private Integer distributorLevel;
    private String otherAmounts;
    private BigDecimal handlingFee;
    private BigDecimal totalDistributed;
    private String status;
    private LocalDateTime distributedAt;
    private String failureReason;
    private Integer retryCount;
    private LocalDateTime lastRetryAt;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
