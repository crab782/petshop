package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class GroupBuyingDTO {
    private Integer id;
    private Integer merchantId;
    private String merchantName;
    private Integer productId;
    private String productName;
    private Integer serviceId;
    private String serviceName;
    private BigDecimal groupPrice;
    private BigDecimal originalPrice;
    private Integer minParticipants;
    private Integer maxParticipants;
    private Integer currentParticipants;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
