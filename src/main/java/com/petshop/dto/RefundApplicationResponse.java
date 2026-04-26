package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefundApplicationResponse {
    
    private Integer id;
    
    private String refundNo;
    
    private String orderType;
    
    private Integer orderId;
    
    private String orderNo;
    
    private Integer userId;
    
    private String userName;
    
    private Integer merchantId;
    
    private String merchantName;
    
    private String refundType;
    
    private BigDecimal refundAmount;
    
    private BigDecimal originalAmount;
    
    private String reasonType;
    
    private String reason;
    
    private String evidence;
    
    private String description;
    
    private String status;
    
    private String priorityLevel;
    
    private String autoReviewResult;
    
    private String autoReviewReason;
    
    private String reviewResult;
    
    private Integer reviewerId;
    
    private String reviewerName;
    
    private LocalDateTime reviewedAt;
    
    private Integer arbitratorId;
    
    private String arbitratorName;
    
    private LocalDateTime assignedAt;
    
    private String decisionResult;
    
    private String decisionReason;
    
    private LocalDateTime decidedAt;
    
    private String refundMethod;
    
    private String refundTransactionId;
    
    private LocalDateTime refundedAt;
    
    private String completionStatus;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
