package com.petshop.dto.pms;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

@Data
public class TechnicianAssessmentCreateRequest {
    @NotNull(message = "技师 ID 不能为空")
    private Integer technicianId;

    @NotBlank(message = "考核类型不能为空")
    private String assessmentType;

    @NotBlank(message = "考核周期不能为空")
    private String assessmentPeriod;

    @NotNull(message = "考核日期不能为空")
    private LocalDate assessmentDate;

    @NotNull(message = "KPI 评分不能为空")
    private Map<String, Object> kpiScores;

    @NotNull(message = "总分不能为空")
    private BigDecimal totalScore;

    @NotBlank(message = "绩效等级不能为空")
    private String performanceLevel;

    private BigDecimal bonusAmount;
    private String feedback;
    private String improvementPlan;
}
