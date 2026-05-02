package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 财务报表实体类
 */
@Data
@TableName("erp_finance_statement")
public class FinanceStatement {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    private String statementNo;
    
    private Integer statementType;
    
    private String statementName;
    
    private BigDecimal amount;
    
    private LocalDateTime statementDate;
    
    private Integer status;
    
    private String exportPath;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime exportTime;
    
    @TableField(fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
