package com.petshop.entity;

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
    private String status;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private OperationUser user;

    @TableField(exist = false)
    private OperationUser assessor;
}
