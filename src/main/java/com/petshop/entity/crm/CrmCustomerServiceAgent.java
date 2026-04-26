package com.petshop.entity.crm;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_customer_service_agent")
public class CrmCustomerServiceAgent implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("agent_no")
    private String agentNo;

    @TableField("name")
    private String name;

    @TableField("avatar")
    private String avatar;

    @TableField("phone")
    private String phone;

    @TableField("email")
    private String email;

    @TableField("department")
    private String department;

    @TableField("position")
    private String position;

    @TableField("status")
    private String status;

    @TableField("max_concurrent_tickets")
    private Integer maxConcurrentTickets;

    @TableField("current_tickets")
    private Integer currentTickets;

    @TableField("total_resolved")
    private Integer totalResolved;

    @TableField("avg_response_time")
    private Integer avgResponseTime;

    @TableField("avg_satisfaction")
    private Double avgSatisfaction;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
