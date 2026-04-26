package com.petshop.dto.his;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/**
 * 诊疗费用计算结果 DTO
 */
@Data
public class HisTreatmentFeeCalculateResponse {

    /**
     * 病历 ID
     */
    private Long medicalRecordId;

    /**
     * 治疗方案 ID
     */
    private Long treatmentPlanId;

    /**
     * 费用明细列表
     */
    private List<FeeDetail> feeDetails;

    /**
     * 费用汇总
     */
    private FeeSummary feeSummary;

    /**
     * 费用明细
     */
    @Data
    public static class FeeDetail {
        /**
         * 费用类型
         */
        private String feeType;

        /**
         * 费用项目 ID
         */
        private Long feeItemId;

        /**
         * 费用项目名称
         */
        private String feeItemName;

        /**
         * 数量
         */
        private Integer quantity;

        /**
         * 单价
         */
        private BigDecimal unitPrice;

        /**
         * 原价总额
         */
        private BigDecimal originalAmount;

        /**
         * 折扣率
         */
        private BigDecimal discountRate;

        /**
         * 折扣金额
         */
        private BigDecimal discountAmount;

        /**
         * 折扣后金额
         */
        private BigDecimal discountedAmount;

        /**
         * 是否医保项目
         */
        private Boolean isInsuranceItem;

        /**
         * 医保报销比例
         */
        private BigDecimal insuranceRate;

        /**
         * 医保报销金额
         */
        private BigDecimal insuranceAmount;

        /**
         * 自付金额
         */
        private BigDecimal selfPayAmount;
    }

    /**
     * 费用汇总
     */
    @Data
    public static class FeeSummary {
        /**
         * 原价总额
         */
        private BigDecimal totalOriginalAmount = BigDecimal.ZERO;

        /**
         * 总折扣金额
         */
        private BigDecimal totalDiscountAmount = BigDecimal.ZERO;

        /**
         * 折扣后总额
         */
        private BigDecimal totalDiscountedAmount = BigDecimal.ZERO;

        /**
         * 医保报销总额
         */
        private BigDecimal totalInsuranceAmount = BigDecimal.ZERO;

        /**
         * 自付总额
         */
        private BigDecimal totalSelfPayAmount = BigDecimal.ZERO;

        /**
         * 按费用类型汇总
         */
        private List<TypeSummary> typeSummaries;
    }

    /**
     * 按类型汇总
     */
    @Data
    public static class TypeSummary {
        /**
         * 费用类型
         */
        private String feeType;

        /**
         * 类型名称
         */
        private String feeTypeName;

        /**
         * 项目数量
         */
        private Integer itemCount;

        /**
         * 总金额
         */
        private BigDecimal totalAmount;

        /**
         * 医保报销金额
         */
        private BigDecimal insuranceAmount;

        /**
         * 自付金额
         */
        private BigDecimal selfPayAmount;
    }
}
