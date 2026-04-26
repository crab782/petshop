package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class DistributionOrderDTO {
    private Integer id;
    private Integer orderId;
    private Integer userId;
    private String username;
    private Integer distributorId;
    private String distributorName;
    private BigDecimal orderAmount;
    private BigDecimal commissionRate;
    private BigDecimal commissionAmount;
    private Integer level;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
