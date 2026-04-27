package com.petshop.dto.promotion;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 满减活动 DTO
 */
@Data
public class PromotionFullReductionDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer id;
    private Integer merchantId;
    private String activityName;
    private Integer activityType;
    private BigDecimal thresholdAmount;
    private Integer thresholdQuantity;
    private BigDecimal reductionAmount;
    private BigDecimal maxDiscountAmount;
    private Integer applicableScope;
    private String applicableProductIds;
    private String applicableCategoryIds;
    private Integer totalLimit;
    private Integer usedCount;
    private Integer perUserLimit;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer status;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
