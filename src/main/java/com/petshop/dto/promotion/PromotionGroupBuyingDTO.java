package com.petshop.dto.promotion;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 拼团活动 DTO
 */
@Data
public class PromotionGroupBuyingDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer id;
    private Integer merchantId;
    private String activityName;
    private Integer productId;
    private Integer serviceId;
    private Integer groupSize;
    private BigDecimal groupPrice;
    private BigDecimal originalPrice;
    private Integer maxGroups;
    private Integer createdGroups;
    private Integer maxJoinPerUser;
    private Integer virtualGroups;
    private Boolean autoJoin;
    private Boolean autoRefund;
    private Integer refundTime;
    private String shareTitle;
    private String shareDescription;
    private String shareImage;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer status;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
