package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 营业收入实体类 (存根)
 */
@Data
@TableName("erp_finance_revenue")
public class FinanceRevenue {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    private String revenueNo;
    
    private String revenueType;
    
    private BigDecimal amount;
    
    private LocalDateTime revenueDate;
    
    private String remark;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
