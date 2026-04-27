package com.petshop.dto.promotion;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 折扣活动 DTO
 */
@Data
public class PromotionDiscountDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer id;
    private Integer merchantId;
    private String activityName;
    private Integer discountType;
    private BigDecimal discountRate;
    private BigDecimal maxDiscountAmount;
    private String applicableProductIds;
    private String applicableCategoryIds;
    private BigDecimal minPurchaseAmount;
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
