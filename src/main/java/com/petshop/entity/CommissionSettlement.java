package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 佣金结算表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("commission_settlement")
public class CommissionSettlement implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 结算 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 结算单号
     */
    @TableField("settlement_no")
    private String settlementNo;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 结算周期类型：1-日结，2-周结，3-月结
     */
    @TableField("cycle_type")
    private Integer cycleType;

    /**
     * 结算周期开始日期
     */
    @TableField("cycle_start_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime cycleStartDate;

    /**
     * 结算周期结束日期
     */
    @TableField("cycle_end_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime cycleEndDate;

    /**
     * 订单总数
     */
    @TableField("total_orders")
    private Integer totalOrders;

    /**
     * 订单总金额
     */
    @TableField("total_order_amount")
    private BigDecimal totalOrderAmount;

    /**
     * 退款订单数
     */
    @TableField("refund_orders")
    private Integer refundOrders;

    /**
     * 退款总金额
     */
    @TableField("total_refund_amount")
    private BigDecimal totalRefundAmount;

    /**
     * 应收佣金总额
     */
    @TableField("total_commission")
    private BigDecimal totalCommission;

    /**
     * 平台服务费
     */
    @TableField("platform_fee")
    private BigDecimal platformFee;

    /**
     * 活动补贴
     */
    @TableField("activity_subsidy")
    private BigDecimal activitySubsidy;

    /**
     * 罚款金额
     */
    @TableField("penalty_amount")
    private BigDecimal penaltyAmount;

    /**
     * 其他扣款
     */
    @TableField("other_deduction")
    private BigDecimal otherDeduction;

    /**
     * 实际结算金额
     */
    @TableField("actual_settlement_amount")
    private BigDecimal actualSettlementAmount;

    /**
     * 结算状态：0-待结算，1-结算中，2-已结算，3-已驳回
     */
    @TableField("settlement_status")
    private Integer settlementStatus;

    /**
     * 结算时间
     */
    @TableField("settlement_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime settlementTime;

    /**
     * 结算方式：1-银行转账，2-在线支付
     */
    @TableField("settlement_method")
    private Integer settlementMethod;

    /**
     * 收款银行
     */
    @TableField("bank_name")
    private String bankName;

    /**
     * 收款账号
     */
    @TableField("bank_account")
    private String bankAccount;

    /**
     * 收款人姓名
     */
    @TableField("account_name")
    private String accountName;

    /**
     * 转账凭证 URL
     */
    @TableField("transfer_voucher")
    private String transferVoucher;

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
     * 备注
     */
    @TableField("remark")
    private String remark;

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
