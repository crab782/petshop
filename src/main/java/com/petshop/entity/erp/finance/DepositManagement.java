package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 押金管理实体类
 */
@Data
@TableName("erp_deposit_management")
public class DepositManagement {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;
    
    private Long merchantId;
    
    private String merchantName;
    
    private Integer depositType;
    
    private Double amount;
    
    private Integer paymentStatus;
    
    private String paymentVoucher;
    
    private Integer type;
    
    private String status;
    
    private String paymentType;
    
    private String transactionNo;
    
    private String auditOpinion;
    
    private LocalDateTime auditTime;
    
    private String refundReason;
    
    private Double refundAmount;
    
    private String refundTransactionNo;
    
    private LocalDateTime refundTime;
    
    private String deductReason;
    
    private Long handlerId;
    
    private String handlerName;
    
    private LocalDateTime handleTime;
    
    private String handleRemark;
    
    private LocalDateTime depositDate;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
