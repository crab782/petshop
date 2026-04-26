package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 分账记录 DTO
 * 记录订单分账的详细信息
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DistributionRecordDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 分账记录 ID
     */
    private Integer id;

    /**
     * 分账批次号
     */
    private String distributionBatchNo;

    /**
     * 订单 ID
     */
    private Integer orderId;

    /**
     * 订单号
     */
    private String orderNo;

    /**
     * 订单总金额
     */
    private BigDecimal orderTotalAmount;

    /**
     * 分账总金额
     */
    private BigDecimal distributionTotalAmount;

    /**
     * 平台收入金额
     */
    private BigDecimal platformIncome;

    /**
     * 商家收入金额
     */
    private BigDecimal merchantIncome;

    /**
     * 分账状态 (PENDING/CALCULATED/DISTRIBUTED/FAILED)
     */
    private String distributionStatus;

    /**
     * 失败原因
     */
    private String failureReason;

    /**
     * 分账明细列表
     */
    private List<DistributionDetailDTO> distributionDetails;

    /**
     * 分账规则 ID
     */
    private Integer distributionRuleId;

    /**
     * 备注
     */
    private String remark;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;

    /**
     * 分账完成时间
     */
    private LocalDateTime completedAt;

    /**
     * 分账明细 DTO
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DistributionDetailDTO implements Serializable {

        private static final long serialVersionUID = 1L;

        /**
         * 分账明细 ID
         */
        private Integer id;

        /**
         * 收款方 ID (商家 ID)
         */
        private Integer recipientId;

        /**
         * 收款方名称
         */
        private String recipientName;

        /**
         * 收款方类型 (MERCHANT/PLATFORM/TECHNICIAN)
         */
        private String recipientType;

        /**
         * 分账金额
         */
        private BigDecimal amount;

        /**
         * 分账比例 (%)
         */
        private BigDecimal percentage;

        /**
         * 分账说明
         */
        private String description;

        /**
         * 打款状态 (PENDING/PROCESSING/SUCCESS/FAILED)
         */
        private String paymentStatus;

        /**
         * 打款时间
         */
        private LocalDateTime paymentTime;

        /**
         * 失败原因
         */
        private String failureReason;
    }
}
