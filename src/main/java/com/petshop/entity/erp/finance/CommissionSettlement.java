package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 佣金结算实体类
 */
@Data
@TableName("erp_commission_settlement")
public class CommissionSettlement {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    private String settlementNo;
    
    private Long merchantId;
    
    private BigDecimal amount;
    
    private Integer status;
    
    private Integer orderCount;
    
    private String remark;
    
    private String auditOpinion;
    
    private LocalDateTime auditTime;
    
    private String transactionNo;
    
    private LocalDateTime paymentTime;
    
    private LocalDateTime settlementDate;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
