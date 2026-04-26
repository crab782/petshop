package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class OperationPerformanceDTO {
    private Integer id;
    private Integer userId;
    private String userName;
    private String assessmentMonth;
    private BigDecimal kpiScore;
    private BigDecimal workAttitude;
    private BigDecimal workQuality;
    private BigDecimal workEfficiency;
    private BigDecimal teamCooperation;
    private BigDecimal totalScore;
    private String assessmentLevel;
    private Integer assessorId;
    private String assessorName;
    private String assessmentComment;
    private String improvementPlan;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
