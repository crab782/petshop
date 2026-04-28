package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecommendationResult implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long productId;

    private String productName;

    private String productImage;

    private BigDecimal price;

    private String category;

    private String description;

    private BigDecimal recommendationScore;

    private String recommendationReason;

    private String algorithmType;

    private Integer position;

    private List<String> tags;

    private Double matchPercentage;

    private NutritionMatchInfo nutritionMatch;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class NutritionMatchInfo implements Serializable {

        private static final long serialVersionUID = 1L;

        private BigDecimal proteinMatch;

        private BigDecimal fatMatch;

        private BigDecimal fiberMatch;

        private BigDecimal overallMatch;

        private List<String> matchedRequirements;

        private List<String> warnings;
    }
}
