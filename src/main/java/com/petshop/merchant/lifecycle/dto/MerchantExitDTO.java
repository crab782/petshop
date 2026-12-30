package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商户退出 DTO
 *
 * @author PetShop
 * @since 2026-05-07
 */
@Data
public class MerchantExitDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    private Integer id;

    /**
     * 商户 ID
     */
    private Integer merchantId;

    /**
     * 商户名称
     */
    private String merchantName;

    /**
     * 退出类型：voluntary-主动退出，forced-强制退出
     */
    private String exitType;

    /**
     * 退出类型描述
     */
    private String exitTypeLabel;

    /**
     * 退出原因
     */
    private String exitReason;

    /**
     * 退出说明
     */
    private String exitDescription;

    /**
     * 结算金额
     */
    private BigDecimal settlementAmount;

    /**
     * 待处理订单数
     */
    private Integer pendingOrderCount;

    /**
     * 待退款金额
     */
    private BigDecimal pendingRefundAmount;

    /**
     * 违规记录（JSON 格式）
     */
    private String violationRecords;

    /**
     * 黑名单天数
     */
    private Integer blacklistDays;

    /**
     * 申请时间
     */
    private LocalDateTime applyTime;

    /**
     * 审核状态：pending-待审核，approved-已通过，rejected-已拒绝
     */
    private String reviewStatus;

    /**
     * 审核状态描述
     */
    private String reviewStatusLabel;

    /**
     * 冻结原因
     */
    private String freezeReason;

    /**
     * 审核人 ID
     */
    private Integer reviewedBy;

    /**
     * 审核人姓名
     */
    private String reviewerName;

    /**
     * 审核时间
     */
    private LocalDateTime reviewedAt;

    /**
     * 审核意见
     */
    private String reviewComment;

    /**
     * 结算完成时间
     */
    private LocalDateTime settlementCompletedAt;

    /**
     * 资质是否已注销
     */
    private Boolean qualificationsCancelled;

    /**
     * 账户是否已关闭
     */
    private Boolean accountClosed;

    /**
     * 关闭时间
     */
    private LocalDateTime closedAt;

    /**
     * 关闭原因
     */
    private String closureReason;

    /**
     * 状态：active-正常，frozen-冻结，cancelled-已注销
     */
    private String status;

    /**
     * 状态描述
     */
    private String statusLabel;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
