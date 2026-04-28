package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 质量评分 DTO
 */
@Data
public class QualityScoreDTO {
    private Long id;
    private String name;
    private BigDecimal score;
    private Integer rank;
    private Integer totalReviews;
    private BigDecimal avgRating;
}
