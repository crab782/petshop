package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class OperationPerformanceEvaluateRequest {
    
    @NotNull(message = "用户 ID 不能为空")
    private Integer userId;
    
    @NotBlank(message = "考核月份不能为空")
    private String assessmentMonth;
    
    @NotNull(message = "KPI 得分不能为空")
    private BigDecimal kpiScore;
    
    @NotNull(message = "工作态度得分不能为空")
    private BigDecimal workAttitude;
    
    @NotNull(message = "工作质量得分不能为空")
    private BigDecimal workQuality;
    
    @NotNull(message = "工作效率得分不能为空")
    private BigDecimal workEfficiency;
    
    @NotNull(message = "团队协作得分不能为空")
    private BigDecimal teamCooperation;
    
    private String assessmentComment;
    
    private String improvementPlan;
}
