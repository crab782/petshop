package com.petshop.entity.crm;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 会员积分流水实体类
 */
@Data
@TableName("crm_member_points_log")
public class CrmMemberPointsLog {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    private Long memberId;
    
    private Long userId;
    
    private Integer changeAmount;
    
    private int balanceBefore;
    
    private Integer balanceAfter;
    
    private String changeType;
    
    private String description;
    
    private Integer points;
    
    private String type;
    
    private Integer operatorId;
    
    private Long referenceId;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
