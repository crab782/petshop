package com.petshop.entity.crm;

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
@TableName("crm_customer_service_ticket")
public class CrmCustomerServiceTicket implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("ticket_no")
    private String ticketNo;

    @TableField("customer_id")
    private Integer customerId;

    @TableField("customer_name")
    private String customerName;

    @TableField("customer_phone")
    private String customerPhone;

    @TableField("service_type")
    private String serviceType;

    @TableField("title")
    private String title;

    @TableField("content")
    private String content;

    @TableField("priority")
    private String priority;

    @TableField("status")
    private String status;

    @TableField("agent_id")
    private Integer agentId;

    @TableField("agent_name")
    private String agentName;

    @TableField("response_content")
    private String responseContent;

    @TableField("response_time")
    private LocalDateTime responseTime;

    @TableField("resolve_time")
    private LocalDateTime resolveTime;

    @TableField("satisfaction_score")
    private Integer satisfactionScore;

    @TableField("satisfaction_comment")
    private String satisfactionComment;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
