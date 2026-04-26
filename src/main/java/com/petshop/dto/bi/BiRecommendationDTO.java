package com.petshop.dto.bi;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class BiRecommendationDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private String recommendationCode;
    private String recommendationType;
    private String businessDomain;
    private String title;
    private String content;
    private String suggestion;
    private Integer priority;
    private String priorityLevel;
    private String expectedImpact;
    private String implementationDifficulty;
    private String relatedData;
    private LocalDateTime generatedAt;
    private LocalDateTime expiresAt;
    private String status;
    private String feedback;
    private LocalDateTime feedbackAt;
    private LocalDateTime adoptedAt;
    private String adoptedBy;
}
