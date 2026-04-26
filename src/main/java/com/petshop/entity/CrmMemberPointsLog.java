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
@TableName("crm_member_points_log")
public class CrmMemberPointsLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("member_id")
    private Integer memberId;

    @TableField("user_id")
    private Integer userId;

    @TableField("change_type")
    private String changeType;

    @TableField("change_amount")
    private Integer changeAmount;

    @TableField("balance_before")
    private Integer balanceBefore;

    @TableField("balance_after")
    private Integer balanceAfter;

    @TableField("related_order_id")
    private Integer relatedOrderId;

    @TableField("related_type")
    private String relatedType;

    @TableField("description")
    private String description;

    @TableField("operator_id")
    private Integer operatorId;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(exist = false)
    private CrmMember member;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private Admin operator;
}
