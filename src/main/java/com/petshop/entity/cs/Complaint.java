package com.petshop.entity.cs;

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
@TableName("complaint")
public class Complaint implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("complaint_no")
    private String complaintNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("order_id")
    private Long orderId;

    @TableField("appointment_id")
    private Integer appointmentId;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("product_id")
    private Integer productId;

    @TableField("complaint_type")
    private String complaintType;

    @TableField("complaint_category")
    private String complaintCategory;

    @TableField("priority")
    private Integer priority;

    @TableField("status")
    private String status;

    @TableField("title")
    private String title;

    @TableField("description")
    private String description;

    @TableField("evidence_urls")
    private String evidenceUrls;

    @TableField("claim_amount")
    private BigDecimal claimAmount;

    @TableField("claim_type")
    private String claimType;

    @TableField("handler_id")
    private Integer handlerId;

    @TableField("handler_name")
    private String handlerName;

    @TableField("handler_type")
    private String handlerType;

    @TableField("assign_time")
    private LocalDateTime assignTime;

    @TableField("first_response_time")
    private LocalDateTime firstResponseTime;

    @TableField("resolve_time")
    private LocalDateTime resolveTime;

    @TableField("close_time")
    private LocalDateTime closeTime;

    @TableField("resolve_result")
    private String resolveResult;

    @TableField("resolve_description")
    private String resolveDescription;

    @TableField("compensation_amount")
    private BigDecimal compensationAmount;

    @TableField("compensation_type")
    private String compensationType;

    @TableField("user_satisfaction")
    private Integer userSatisfaction;

    @TableField("user_feedback")
    private String userFeedback;

    @TableField("is_escalated")
    private Boolean isEscalated;

    @TableField("escalation_level")
    private Integer escalationLevel;

    @TableField("is_public")
    private Boolean isPublic;

    @TableField("tags")
    private String tags;

    @TableField("source")
    private String source;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
