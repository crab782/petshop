package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_survey_response")
public class CrmSurveyResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("survey_id")
    private Integer surveyId;

    @TableField("user_id")
    private Integer userId;

    @TableField("customer_id")
    private Integer customerId;

    @TableField("answers")
    private String answers;

    @TableField("overall_rating")
    private Integer overallRating;

    @TableField("comments")
    private String comments;

    @TableField("is_anonymous")
    private Boolean isAnonymous;

    @TableField("ip_address")
    private String ipAddress;

    @TableField("completed")
    private Boolean completed;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private CrmSatisfactionSurvey survey;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private CrmCustomer customer;
}
