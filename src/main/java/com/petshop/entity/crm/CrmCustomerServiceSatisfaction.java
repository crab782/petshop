package com.petshop.entity.crm;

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
@TableName("crm_customer_service_satisfaction")
public class CrmCustomerServiceSatisfaction implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("ticket_id")
    private Integer ticketId;

    @TableField("customer_id")
    private Integer customerId;

    @TableField("customer_name")
    private String customerName;

    @TableField("agent_id")
    private Integer agentId;

    @TableField("agent_name")
    private String agentName;

    @TableField("satisfaction_score")
    private Integer satisfactionScore;

    @TableField("service_attitude_score")
    private Integer serviceAttitudeScore;

    @TableField("professionalism_score")
    private Integer professionalismScore;

    @TableField("response_speed_score")
    private Integer responseSpeedScore;

    @TableField("solution_effectiveness_score")
    private Integer solutionEffectivenessScore;

    @TableField("comment")
    private String comment;

    @TableField("is_anonymous")
    private Boolean isAnonymous;

    @TableField("is_reply")
    private Boolean isReply;

    @TableField("reply_content")
    private String replyContent;

    @TableField("reply_time")
    private LocalDateTime replyTime;

    @TableField("survey_date")
    private LocalDate surveyDate;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
