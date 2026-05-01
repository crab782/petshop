package com.petshop.dto.his;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/**
 * HIS 治疗费用计算响应 DTO
 */
@Data
public class HisTreatmentFeeCalculateResponse {
    private BigDecimal serviceFee;
    private BigDecimal productFee;
    private BigDecimal discount;
    private BigDecimal totalAmount;
    private String currency;
    private Long medicalRecordId;
    private Long treatmentPlanId;
    private List<FeeDetail> feeDetails;
    private FeeSummary feeSummary;

    @Data
    public static class FeeDetail {
        private String feeType;
        private Long feeItemId;
        private String feeItemName;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal originalAmount;
        private BigDecimal discountRate;
        private BigDecimal discountAmount;
        private BigDecimal discountedAmount;
        private Boolean isInsuranceItem;
        private BigDecimal insuranceRate;
        private BigDecimal insuranceAmount;
        private BigDecimal selfPayAmount;
    }

    @Data
    public static class FeeSummary {
        private BigDecimal totalOriginalAmount;
        private BigDecimal totalDiscountAmount;
        private BigDecimal totalDiscountedAmount;
        private BigDecimal totalInsuranceAmount;
        private BigDecimal totalSelfPayAmount;
        private List<TypeSummary> typeSummaries;
    }

    @Data
    public static class TypeSummary {
        private String feeType;
        private String feeTypeName;
        private Integer itemCount;
        private BigDecimal totalAmount;
        private BigDecimal insuranceAmount;
        private BigDecimal selfPayAmount;
    }
}
