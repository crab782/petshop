package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 财务报表实体类 (存根)
 */
@Data
@TableName("erp_finance_statement")
public class FinanceStatement {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    private String statementNo;
    
    private String statementType;
    
    private BigDecimal amount;
    
    private LocalDateTime statementDate;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
