package com.petshop.dto.promotion;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 秒杀活动 DTO
 */
@Data
public class PromotionFlashSaleDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer id;
    private Integer merchantId;
    private String activityName;
    private Integer productId;
    private Integer serviceId;
    private BigDecimal flashPrice;
    private BigDecimal originalPrice;
    private Integer totalQuantity;
    private Integer soldQuantity;
    private Integer limitPerUser;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime purchaseStartTime;
    private LocalDateTime purchaseEndTime;
    private Integer status;
    private Boolean antiBotEnabled;
    private Boolean captchaRequired;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
