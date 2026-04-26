package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 押金管理实体类 (存根)
 */
@Data
@TableName("erp_deposit_management")
public class DepositManagement {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    private Long merchantId;
    
    private BigDecimal amount;
    
    private String status;
    
    private LocalDateTime depositDate;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
