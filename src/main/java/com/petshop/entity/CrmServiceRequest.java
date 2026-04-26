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
@TableName("crm_service_request")
public class CrmServiceRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("request_no")
    private String requestNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("customer_id")
    private Integer customerId;

    @TableField("request_type")
    private String requestType;

    @TableField("priority")
    private String priority;

    @TableField("title")
    private String title;

    @TableField("content")
    private String content;

    @TableField("status")
    private String status = "pending";

    @TableField("assigned_to")
    private Integer assignedTo;

    @TableField("handled_by")
    private Integer handledBy;

    @TableField("solution")
    private String solution;

    @TableField("satisfaction_rating")
    private Integer satisfactionRating;

    @TableField("satisfaction_comment")
    private String satisfactionComment;

    @TableField("response_time")
    private LocalDateTime responseTime;

    @TableField("resolved_time")
    private LocalDateTime resolvedTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private CrmCustomer customer;

    @TableField(exist = false)
    private Admin assignee;

    @TableField(exist = false)
    private Admin handler;
}
