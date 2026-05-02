package com.petshop.dto.his;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * HIS 治疗方案请求 DTO
 */
@Data
public class HisTreatmentPlanRequest {
    private Long id;
    private Long medicalRecordId;
    private Long diagnosisResultId;
    private String planName;
    private String planType;
    private String planDescription;
    private String treatmentGoal;
    private Integer treatmentCycle;
    private String treatmentFrequency;
    private String medicationInstructions;
    private String precautions;
    private String expectedEffect;
    private BigDecimal estimatedCost;
    private Long doctorId;
    private String doctorName;
    private String executionStatus;
    private String reviewStatus;
    private List<TreatmentRecordItem> treatmentRecords;

    @Data
    public static class TreatmentRecordItem {
        private Long treatmentId;
        private String treatmentName;
        private String treatmentType;
        private String treatmentDescription;
        private Long doctorId;
        private String doctorName;
        private LocalDateTime plannedExecutionTime;
        private Integer duration;
        private Boolean isCharged;
        private BigDecimal unitPrice;
        private Integer quantity;
    }
}
