package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 评价分析 DTO
 */
@Data
public class ReviewAnalysisDTO {
    private Long serviceId;
    private String serviceName;
    private BigDecimal avgRating;
    private Integer totalReviews;
    private Integer fiveStarCount;
    private Integer fourStarCount;
    private Integer threeStarCount;
    private Integer twoStarCount;
    private Integer oneStarCount;
    private BigDecimal positiveRate;
}
