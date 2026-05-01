package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 营收对账实体
 * 用于记录营收对账信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_reconciliation")
public class FinanceReconciliation implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 对账 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 对账单号
     */
    @TableField("reconciliation_number")
    private String reconciliationNumber;

    /**
     * 对账类型：daily-日对账/weekly-周对账/monthly-月对账/special-专项对账
     */
    @TableField("reconciliation_type")
    private String reconciliationType;

    /**
     * 对账状态：pending-待对账/in_progress-对账中/balanced-已平账/unbalanced-未平账/confirmed-已确认
     */
    @TableField("status")
    private String status;

    /**
     * 对账周期开始日期
     */
    @TableField("period_start_date")
    private LocalDateTime periodStartDate;

    /**
     * 对账周期结束日期
     */
    @TableField("period_end_date")
    private LocalDateTime periodEndDate;

    /**
     * 对账日期
     */
    @TableField("reconciliation_date")
    private LocalDateTime reconciliationDate;

    /**
     * 业务类型：sales-销售/purchase-采购/refund-退款/other-其他
     */
    @TableField("business_type")
    private String businessType;

    /**
     * 应收金额
     */
    @TableField("receivable_amount")
    private BigDecimal receivableAmount;

    /**
     * 实收金额
     */
    @TableField("actual_amount")
    private BigDecimal actualAmount;

    /**
     * 差异金额
     */
    @TableField("difference_amount")
    private BigDecimal differenceAmount;

    /**
     * 差异率
     */
    @TableField("difference_rate")
    private BigDecimal differenceRate;

    /**
     * 差异原因
     */
    @TableField("difference_reason")
    private String differenceReason;

    /**
     * 差异备注
     */
    @TableField("difference_remark")
    private String differenceRemark;

    /**
     * 处理方式：auto-自动处理/manual-手动处理
     */
    @TableField("process_method")
    private String processMethod;

    /**
     * 处理人 ID
     */
    @TableField("processor_id")
    private Integer processorId;

    /**
     * 处理人姓名
     */
    @TableField("processor_name")
    private String processorName;

    /**
     * 处理时间
     */
    @TableField("processed_time")
    private LocalDateTime processedTime;

    /**
     * 支付方式：cash-现金/card-银行卡/wechat-微信/alipay-支付宝/bank_transfer-银行转账
     */
    @TableField("payment_method")
    private String paymentMethod;

    /**
     * 支付渠道
     */
    @TableField("payment_channel")
    private String paymentChannel;

    /**
     * 渠道对账单号
     */
    @TableField("channel_reconciliation_number")
    private String channelReconciliationNumber;

    /**
     * 渠道应收金额
     */
    @TableField("channel_receivable_amount")
    private BigDecimal channelReceivableAmount;

    /**
     * 渠道实收金额
     */
    @TableField("channel_actual_amount")
    private BigDecimal channelActualAmount;

    /**
     * 渠道手续费
     */
    @TableField("channel_fee")
    private BigDecimal channelFee;

    /**
     * 渠道结算金额
     */
    @TableField("channel_settlement_amount")
    private BigDecimal channelSettlementAmount;

    /**
     * 订单总数
     */
    @TableField("total_orders")
    private Integer totalOrders;

    /**
     * 成功订单数
     */
    @TableField("success_orders")
    private Integer successOrders;

    /**
     * 失败订单数
     */
    @TableField("failed_orders")
    private Integer failedOrders;

    /**
     * 退款订单数
     */
    @TableField("refund_orders")
    private Integer refundOrders;

    /**
     * 退款金额
     */
    @TableField("refund_amount")
    private BigDecimal refundAmount;

    /**
     * 手续费总额
     */
    @TableField("total_fee")
    private BigDecimal totalFee;

    /**
     * 调整金额
     */
    @TableField("adjustment_amount")
    private BigDecimal adjustmentAmount;

    /**
     * 调整原因
     */
    @TableField("adjustment_reason")
    private String adjustmentReason;

    /**
     * 对账人 ID
     */
    @TableField("reconciler_id")
    private Integer reconcilerId;

    /**
     * 对账人姓名
     */
    @TableField("reconciler_name")
    private String reconcilerName;

    /**
     * 对账结果
     */
    @TableField("reconciliation_result")
    private String reconciliationResult;

    /**
     * 对账说明
     */
    @TableField("reconciliation_description")
    private String reconciliationDescription;

    /**
     * 确认人 ID
     */
    @TableField("confirmer_id")
    private Integer confirmerId;

    /**
     * 确认人姓名
     */
    @TableField("confirmer_name")
    private String confirmerName;

    /**
     * 确认时间
     */
    @TableField("confirm_time")
    private LocalDateTime confirmTime;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
