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
    private Long petId;
    private Long serviceId;
    private String diagnosis;
    private List<Long> treatmentItemIds;
    private String remark;
    private String executionStatus;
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
