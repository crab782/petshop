package com.petshop.dto.his;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * HIS 治疗方案响应 DTO
 */
@Data
public class HisTreatmentPlanResponse {
    private Long planId;
    private String planName;
    private BigDecimal totalAmount;
    private Integer duration;
    private List<TreatmentItem> treatmentItems;
    private String remark;
    private Long id;
    private Long medicalRecordId;
    private Long petId;
    private String diagnosis;
    private String treatmentPlan;
    private String executionStatus;
    private String reviewStatus;
    private LocalDateTime planTime;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Long createdBy;
    private LocalDateTime createdAt;
    private List<TreatmentRecordVO> treatmentRecords;
    private FeeSummaryVO feeSummary;

    @Data
    public static class TreatmentItem {
        private Long itemId;
        private String itemName;
        private BigDecimal price;
        private Integer quantity;
    }

    @Data
    public static class TreatmentRecordVO {
        private Long id;
        private Long treatmentPlanId;
        private Long medicalRecordId;
        private Long treatmentId;
        private String treatmentName;
        private String treatmentType;
        private String treatmentDescription;
        private Long doctorId;
        private String doctorName;
        private LocalDateTime plannedExecutionTime;
        private LocalDateTime actualExecutionTime;
        private Integer duration;
        private String executionStatus;
        private Boolean isCharged;
        private Long feeId;
        private BigDecimal feeAmount;
        private String treatmentResult;
        private String adverseReactions;
    }

    @Data
    public static class FeeSummaryVO {
        private BigDecimal totalAmount;
        private BigDecimal paidAmount;
        private BigDecimal unpaidAmount;
        private BigDecimal insuranceAmount;
        private BigDecimal selfPayAmount;
    }
}
