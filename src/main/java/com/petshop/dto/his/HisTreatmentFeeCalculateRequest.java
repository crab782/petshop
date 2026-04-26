package com.petshop.dto.his;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/**
 * 诊疗费用计算请求 DTO
 */
@Data
public class HisTreatmentFeeCalculateRequest {

    /**
     * 病历 ID
     */
    private Long medicalRecordId;

    /**
     * 治疗方案 ID
     */
    private Long treatmentPlanId;

    /**
     * 费用项目列表
     */
    private List<FeeItem> feeItems;

    /**
     * 费用项目
     */
    @Data
    public static class FeeItem {
        /**
         * 费用类型（registration-挂号费，examination-检查费，treatment-治疗费，medicine-药品费，surgery-手术费，material-材料费，other-其他）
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
         * 折扣率（0-1 之间，1 表示无折扣）
         */
        private BigDecimal discountRate = BigDecimal.ONE;

        /**
         * 是否医保项目
         */
        private Boolean isInsuranceItem = false;

        /**
         * 医保报销比例（0-1 之间）
         */
        private BigDecimal insuranceRate = BigDecimal.ZERO;
    }
}
