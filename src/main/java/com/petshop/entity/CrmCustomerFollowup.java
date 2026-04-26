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
@TableName("crm_customer_followup")
public class CrmCustomerFollowup implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("customer_id")
    private Integer customerId;

    @TableField("followup_type")
    private String followupType;

    @TableField("followup_method")
    private String followupMethod;

    @TableField("content")
    private String content;

    @TableField("next_followup_date")
    private LocalDateTime nextFollowupDate;

    @TableField("next_followup_content")
    private String nextFollowupContent;

    @TableField("followed_by")
    private Integer followedBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(exist = false)
    private CrmCustomer customer;

    @TableField(exist = false)
    private Admin follower;
}
