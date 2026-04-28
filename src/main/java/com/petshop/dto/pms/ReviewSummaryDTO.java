package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 评价汇总 DTO
 */
@Data
public class ReviewSummaryDTO {
    private Long serviceId;
    private String serviceName;
    private BigDecimal avgRating;
    private Integer totalReviews;
    private String lastReviewDate;
}
