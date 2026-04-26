package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 托管账户 DTO
 * 用于管理订单资金的托管状态
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EscrowAccountDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 托管账户 ID
     */
    private Integer id;

    /**
     * 商家 ID
     */
    private Integer merchantId;

    /**
     * 商家名称
     */
    private String merchantName;

    /**
     * 账户余额
     */
    private BigDecimal balance;

    /**
     * 冻结金额
     */
    private BigDecimal frozenAmount;

    /**
     * 可用金额
     */
    private BigDecimal availableAmount;

    /**
     * 累计入账金额
     */
    private BigDecimal totalIncoming;

    /**
     * 累计出账金额
     */
    private BigDecimal totalOutgoing;

    /**
     * 托管状态 (NONE/FROZEN/RELEASED)
     */
    private String escrowStatus;

    /**
     * 最后解冻时间
     */
    private LocalDateTime lastReleaseTime;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
