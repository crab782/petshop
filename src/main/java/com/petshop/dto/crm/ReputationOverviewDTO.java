package com.petshop.dto.crm;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class ReputationOverviewDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer totalReviews;

    private Integer pendingReviews;

    private Integer approvedReviews;

    private Integer rejectedReviews;

    private Double averageRating;

    private BigDecimal positiveRate;

    private Integer incentivizedCount;

    private BigDecimal totalIncentiveAmount;

    private Map<String, Integer> ratingDistribution;

    private List<Map<String, Object>> recentTrends;

    private List<SuggestionDTO> suggestions;
}
