package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class FlashSaleDTO {
    private Integer id;
    private String activityName;
    private Integer merchantId;
    private String merchantName;
    private Integer productId;
    private String productName;
    private Integer serviceId;
    private String serviceName;
    private BigDecimal flashPrice;
    private BigDecimal originalPrice;
    private Integer totalQuantity;
    private Integer availableQuantity;
    private Integer soldQuantity;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
