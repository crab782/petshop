package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 托管交易流水 DTO
 * 记录订单资金的托管、解冻、分账等流水信息
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EscrowTransactionDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 交易流水 ID
     */
    private Integer id;

    /**
     * 交易流水号
     */
    private String transactionNo;

    /**
     * 订单 ID
     */
    private Integer orderId;

    /**
     * 订单号
     */
    private String orderNo;

    /**
     * 商家 ID
     */
    private Integer merchantId;

    /**
     * 交易类型 (FREEZE/RELEASE/DISTRIBUTION/REFUND)
     */
    private String transactionType;

    /**
     * 交易金额
     */
    private BigDecimal amount;

    /**
     * 交易前余额
     */
    private BigDecimal balanceBefore;

    /**
     * 交易后余额
     */
    private BigDecimal balanceAfter;

    /**
     * 交易状态 (PENDING/SUCCESS/FAILED)
     */
    private String status;

    /**
     * 交易描述
     */
    private String description;

    /**
     * 关联业务 ID (如分账记录 ID、退款记录 ID)
     */
    private Integer relatedBusinessId;

    /**
     * 关联业务类型 (DISTRIBUTION/REFUND)
     */
    private String relatedBusinessType;

    /**
     * 操作人 ID
     */
    private Integer operatorId;

    /**
     * 操作人类型 (USER/MERCHANT/SYSTEM)
     */
    private String operatorType;

    /**
     * 备注
     */
    private String remark;

    /**
     * 交易时间
     */
    private LocalDateTime transactionTime;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
}
