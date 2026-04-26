package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class TechnicianAssessmentDTO {
    private Integer id;
    private Integer technicianId;
    private String technicianName;
    private String assessmentType;
    private String assessmentPeriod;
    private LocalDate assessmentDate;
    private Object kpiScores;
    private BigDecimal totalScore;
    private String performanceLevel;
    private BigDecimal bonusAmount;
    private String feedback;
    private String improvementPlan;
    private Integer assessorId;
    private Integer status;
}
