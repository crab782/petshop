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
    
    private Long userId;
    
    private Integer pointsChange;
    
    private Integer balanceAfter;
    
    private String changeType;
    
    private String changeReason;
    
    private Long referenceId;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
