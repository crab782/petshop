package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class KolCollaborationDTO {
    private Long id;
    private String kolName;
    private String kolPlatform;
    private String kolAccount;
    private Integer kolFollowerCount;
    private Long merchantId;
    private Long productId;
    private String collaborationType;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private BigDecimal contractAmount;
    private BigDecimal commissionRate;
    private String promotionLink;
    private String promotionCode;
    private Integer totalClicks;
    private Integer totalViews;
    private Integer totalConversions;
    private BigDecimal totalSales;
    private BigDecimal totalCommission;
    private BigDecimal settledCommission;
    private BigDecimal pendingCommission;
    private String status;
    private String settlementStatus;
    private LocalDateTime lastSettlementTime;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
