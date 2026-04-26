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
@TableName("platform_satisfaction_survey")
public class PlatformSatisfactionSurvey implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("survey_name")
    private String surveyName;

    @TableField("survey_code")
    private String surveyCode;

    @TableField("survey_type")
    private String surveyType;

    @TableField("description")
    private String description;

    @TableField("questions")
    private String questions;

    @TableField("trigger_type")
    private String triggerType;

    @TableField("trigger_conditions")
    private String triggerConditions;

    @TableField("target_audience")
    private String targetAudience;

    @TableField("start_time")
    private LocalDateTime startTime;

    @TableField("end_time")
    private LocalDateTime endTime;

    @TableField("max_responses")
    private Integer maxResponses;

    @TableField("reward_points")
    private Integer rewardPoints;

    @TableField("reward_coupon_id")
    private Integer rewardCouponId;

    @TableField("total_responses")
    private Integer totalResponses;

    @TableField("avg_score")
    private BigDecimal avgScore;

    @TableField("status")
    private String status;

    @TableField("created_by")
    private Integer createdBy;

    @TableField("updated_by")
    private Integer updatedBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
