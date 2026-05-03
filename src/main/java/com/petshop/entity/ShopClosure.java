package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 店铺注销表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_closure")
public class ShopClosure implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 注销 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 店铺 ID
     */
    @TableField("shop_id")
    private Long shopId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 注销类型：1-主动注销，2-强制注销
     */
    @TableField("closure_type")
    private Integer closureType;

    /**
     * 注销原因：1-经营不善，2-合同到期，3-违规处罚，4-其他
     */
    @TableField("closure_reason")
    private Integer closureReason;

    /**
     * 注销说明
     */
    @TableField("closure_description")
    private String closureDescription;

    @TableField("reason")
    private String reason;

    @TableField("expected_days")
    private Integer expectedDays;

    @TableField("expected_reopen_date")
    private LocalDate expectedReopenDate;

    @TableField("actual_reopen_date")
    private LocalDate actualReopenDate;

    @TableField("reopen_reason")
    private String reopenReason;

    @TableField("status")
    private Integer status;

    @TableField("approval_opinion")
    private String approvalOpinion;

    @TableField("approval_time")
    private LocalDateTime approvalTime;

    /**
     * 注销申请时间
     */
    @TableField("apply_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime applyTime;

    /**
     * 注销状态：0-待审核，1-审核中，2-审核通过，3-审核驳回，4-已完成
     */
    @TableField("closure_status")
    private Integer closureStatus;

    /**
     * 待处理订单数
     */
    @TableField("pending_orders")
    private Integer pendingOrders;

    /**
     * 待退款金额
     */
    @TableField("refund_amount")
    private BigDecimal refundAmount;

    /**
     * 保证金金额
     */
    @TableField("deposit_amount")
    private BigDecimal depositAmount;

    /**
     * 应退保证金
     */
    @TableField("return_deposit")
    private BigDecimal returnDeposit;

    /**
     * 扣除保证金
     */
    @TableField("deduct_deposit")
    private BigDecimal deductDeposit;

    /**
     * 审核人 ID
     */
    @TableField("auditor_id")
    private Long auditorId;

    /**
     * 审核时间
     */
    @TableField("audit_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    /**
     * 审核备注
     */
    @TableField("audit_remark")
    private String auditRemark;

    /**
     * 注销完成时间
     */
    @TableField("closure_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime closureTime;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
