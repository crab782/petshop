package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_satisfaction_survey")
public class CrmSatisfactionSurvey implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("survey_title")
    private String surveyTitle;

    @TableField("survey_description")
    private String surveyDescription;

    @TableField("survey_type")
    private String surveyType;

    @TableField("related_type")
    private String relatedType;

    @TableField("related_id")
    private Integer relatedId;

    @TableField("questions")
    private String questions;

    @TableField("start_date")
    private LocalDate startDate;

    @TableField("end_date")
    private LocalDate endDate;

    @TableField("target_audience")
    private String targetAudience;

    @TableField("total_responses")
    private Integer totalResponses;

    @TableField("average_rating")
    private Double averageRating;

    @TableField("status")
    private String status = "draft";

    @TableField("created_by")
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private Admin creator;
}
