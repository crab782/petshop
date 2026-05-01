package com.petshop.dto.his;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/**
 * HIS 治疗费用计算请求 DTO
 */
@Data
public class HisTreatmentFeeCalculateRequest {
    private Long petId;
    private List<Long> serviceItemIds;
    private List<Long> productItemIds;
    private Long medicalRecordId;
    private Long treatmentPlanId;
    private List<FeeItem> feeItems;

    @Data
    public static class FeeItem {
        private String feeType;
        private Long feeItemId;
        private String feeItemName;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal discountRate;
        private Boolean isInsuranceItem;
        private BigDecimal insuranceRate;
    }
}
