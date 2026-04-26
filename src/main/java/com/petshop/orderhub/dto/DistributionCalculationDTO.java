package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

/**
 * 分账计算 DTO
 * 用于分账金额的计算和展示
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DistributionCalculationDTO implements Serializable {

    private static final long serialVersionUID = 1L;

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
     * 适用的分账规则 ID
     */
    private Integer appliedRuleId;

    /**
     * 适用的分账规则名称
     */
    private String appliedRuleName;

    /**
     * 分账计算明细
     */
    private List<CalculationDetailDTO> calculationDetails;

    /**
     * 平台收入总计
     */
    private BigDecimal totalPlatformIncome;

    /**
     * 商家收入总计
     */
    private BigDecimal totalMerchantIncome;

    /**
     * 其他分账总计 (如技师提成等)
     */
    private BigDecimal totalOtherIncome;

    /**
     * 分账计算是否成功
     */
    private Boolean calculationSuccess;

    /**
     * 计算失败原因
     */
    private String failureReason;

    /**
     * 计算说明
     */
    private String calculationDescription;

    /**
     * 分账计算明细 DTO
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CalculationDetailDTO implements Serializable {

        private static final long serialVersionUID = 1L;

        /**
         * 分账方 ID
         */
        private Integer recipientId;

        /**
         * 分账方名称
         */
        private String recipientName;

        /**
         * 分账方类型 (MERCHANT/PLATFORM/TECHNICIAN)
         */
        private String recipientType;

        /**
         * 订单项 ID (为空表示整单分账)
         */
        private Integer orderItemId;

        /**
         * 分账基数金额
         */
        private BigDecimal baseAmount;

        /**
         * 分账比例 (%)
         */
        private BigDecimal percentage;

        /**
         * 固定费用
         */
        private BigDecimal flatFee;

        /**
         * 计算后的分账金额
         */
        private BigDecimal calculatedAmount;

        /**
         * 计算说明
         */
        private String calculationNote;
    }
}
