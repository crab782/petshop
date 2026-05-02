package com.petshop.entity.crm;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 会员积分流水实体类
 */
@Data
@TableName("crm_member_points_log")
public class CrmMemberPointsLog {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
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
    
    @TableField("reference_id")
    private Long referenceId;
    
    @TableField("operator_id")
    private Integer operatorId;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
