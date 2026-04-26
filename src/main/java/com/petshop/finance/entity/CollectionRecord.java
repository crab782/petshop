package com.petshop.finance.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 催收记录实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("collection_record")
public class CollectionRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("loan_type")
    private String loanType;

    @TableField("loan_id")
    private Integer loanId;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("overdue_amount")
    private BigDecimal overdueAmount;

    @TableField("overdue_days")
    private Integer overdueDays;

    @TableField("collection_method")
    private String collectionMethod;

    @TableField("collection_status")
    private String collectionStatus;

    @TableField("collector_id")
    private Integer collectorId;

    @TableField("collection_note")
    private String collectionNote;

    @TableField("promised_payment_date")
    private LocalDate promisedPaymentDate;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
