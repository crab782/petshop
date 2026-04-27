package com.petshop.entity.finance;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 财务流水实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("finance_transaction")
public class FinanceTransaction implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 流水 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 流水号
     */
    @TableField("transaction_no")
    private String transactionNo;

    /**
     * 关联业务流水号
     */
    @TableField("business_no")
    private String businessNo;

    /**
     * 业务类型：order-订单/refund-退款/settlement-结算/income-收入/expense-支出/transfer-转账
     */
    @TableField("business_type")
    private String businessType;

    /**
     * 交易类型：income-收入/expense-支出
     */
    @TableField("transaction_type")
    private String transactionType;

    /**
     * 账户类型：platform-平台账户/merchant-商家账户/user-用户账户/bank-银行账户
     */
    @TableField("account_type")
    private String accountType;

    /**
     * 账户 ID
     */
    @TableField("account_id")
    private Integer accountId;

    /**
     * 账户名称
     */
    @TableField("account_name")
    private String accountName;

    /**
     * 对方账户类型
     */
    @TableField("counter_account_type")
    private String counterAccountType;

    /**
     * 对方账户 ID
     */
    @TableField("counter_account_id")
    private Integer counterAccountId;

    /**
     * 对方账户名称
     */
    @TableField("counter_account_name")
    private String counterAccountName;

    /**
     * 交易金额
     */
    @TableField("transaction_amount")
    private BigDecimal transactionAmount;

    /**
     * 交易前余额
     */
    @TableField("balance_before")
    private BigDecimal balanceBefore;

    /**
     * 交易后余额
     */
    @TableField("balance_after")
    private BigDecimal balanceAfter;

    /**
     * 币种：CNY/USD
     */
    @TableField("currency")
    private String currency;

    /**
     * 支付方式：alipay-支付宝/wechat-微信/bank-银行卡/balance-余额
     */
    @TableField("payment_method")
    private String paymentMethod;

    /**
     * 支付渠道
     */
    @TableField("payment_channel")
    private String paymentChannel;

    /**
     * 第三方交易号
     */
    @TableField("third_party_no")
    private String thirdPartyNo;

    /**
     * 交易状态：pending-待处理/processing-处理中/success-成功/failed-失败/cancelled-已取消
     */
    @TableField("transaction_status")
    private String transactionStatus;

    /**
     * 交易时间
     */
    @TableField("transaction_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime transactionTime;

    /**
     * 完成时间
     */
    @TableField("complete_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime completeTime;

    /**
     * 关联订单 ID
     */
    @TableField("order_id")
    private Integer orderId;

    /**
     * 关联订单编号
     */
    @TableField("order_no")
    private String orderNo;

    /**
     * 关联结算单 ID
     */
    @TableField("settlement_id")
    private Long settlementId;

    /**
     * 关联发票 ID
     */
    @TableField("invoice_id")
    private Long invoiceId;

    /**
     * 财务期间
     */
    @TableField("finance_period")
    private String financePeriod;

    /**
     * 是否已对账：0-否/1-是
     */
    @TableField("is_reconciled")
    private Integer isReconciled;

    /**
     * 对账时间
     */
    @TableField("reconcile_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime reconcileTime;

    /**
     * 对账人 ID
     */
    @TableField("reconciler_id")
    private Integer reconcilerId;

    /**
     * 凭证号
     */
    @TableField("voucher_no")
    private String voucherNo;

    /**
     * 凭证附件
     */
    @TableField("voucher_attachment")
    private String voucherAttachment;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 操作人 ID
     */
    @TableField("operator_id")
    private Integer operatorId;

    /**
     * 操作人姓名
     */
    @TableField("operator_name")
    private String operatorName;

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
