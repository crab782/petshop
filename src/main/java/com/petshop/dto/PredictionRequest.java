package com.petshop.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PredictionRequest {

    @NotNull(message = "商家ID不能为空")
    private Long merchantId;

    private Long productId;

    private String resourceType;

    private String petBreed;

    private String region;

    private String serviceType;

    private LocalDateTime startDate;

    private LocalDateTime endDate;

    private Integer predictionDays;

    private String predictionModel;

    private Boolean includeSeasonality;

    private Boolean includePromotion;
}
