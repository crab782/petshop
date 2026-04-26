package com.petshop.entity.platform;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("operation_performance")
public class OperationPerformance implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("assessment_month")
    private String assessmentMonth;

    @TableField("kpi_score")
    private BigDecimal kpiScore;

    @TableField("work_attitude")
    private BigDecimal workAttitude;

    @TableField("work_quality")
    private BigDecimal workQuality;

    @TableField("work_efficiency")
    private BigDecimal workEfficiency;

    @TableField("team_cooperation")
    private BigDecimal teamCooperation;

    @TableField("total_score")
    private BigDecimal totalScore;

    @TableField("assessment_level")
    private String assessmentLevel;

    @TableField("assessor_id")
    private Integer assessorId;

    @TableField("assessment_comment")
    private String assessmentComment;

    @TableField("improvement_plan")
    private String improvementPlan;

    @TableField("status")
    private String status = "draft";

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }
    public String getAssessmentMonth() { return assessmentMonth; }
    public void setAssessmentMonth(String assessmentMonth) { this.assessmentMonth = assessmentMonth; }
    public BigDecimal getKpiScore() { return kpiScore; }
    public void setKpiScore(BigDecimal kpiScore) { this.kpiScore = kpiScore; }
    public BigDecimal getWorkAttitude() { return workAttitude; }
    public void setWorkAttitude(BigDecimal workAttitude) { this.workAttitude = workAttitude; }
    public BigDecimal getWorkQuality() { return workQuality; }
    public void setWorkQuality(BigDecimal workQuality) { this.workQuality = workQuality; }
    public BigDecimal getWorkEfficiency() { return workEfficiency; }
    public void setWorkEfficiency(BigDecimal workEfficiency) { this.workEfficiency = workEfficiency; }
    public BigDecimal getTeamCooperation() { return teamCooperation; }
    public void setTeamCooperation(BigDecimal teamCooperation) { this.teamCooperation = teamCooperation; }
    public BigDecimal getTotalScore() { return totalScore; }
    public void setTotalScore(BigDecimal totalScore) { this.totalScore = totalScore; }
    public String getAssessmentLevel() { return assessmentLevel; }
    public void setAssessmentLevel(String assessmentLevel) { this.assessmentLevel = assessmentLevel; }
    public Integer getAssessorId() { return assessorId; }
    public void setAssessorId(Integer assessorId) { this.assessorId = assessorId; }
    public String getAssessmentComment() { return assessmentComment; }
    public void setAssessmentComment(String assessmentComment) { this.assessmentComment = assessmentComment; }
    public String getImprovementPlan() { return improvementPlan; }
    public void setImprovementPlan(String improvementPlan) { this.improvementPlan = improvementPlan; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
