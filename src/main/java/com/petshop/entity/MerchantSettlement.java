package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_settlement")
public class MerchantSettlement implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("period")
    private String period;

    @TableField("total_order_amount")
    private BigDecimal totalOrderAmount;

    @TableField("platform_commission")
    private BigDecimal platformCommission;

    @TableField("settlement_amount")
    private BigDecimal settlementAmount;

    @TableField("order_count")
    private Integer orderCount;

    @TableField("status")
    private String status;

    @TableField("confirm_time")
    private LocalDateTime confirmTime;

    @TableField("confirm_by")
    private Long confirmBy;

    @TableField("objection_reason")
    private String objectionReason;

    @TableField("objection_time")
    private LocalDateTime objectionTime;

    @TableField("objection_status")
    private String objectionStatus;

    @TableField("objection_handle_time")
    private LocalDateTime objectionHandleTime;

    @TableField("objection_handle_result")
    private String objectionHandleResult;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
