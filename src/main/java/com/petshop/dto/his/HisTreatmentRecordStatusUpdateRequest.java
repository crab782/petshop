package com.petshop.dto.his;

import lombok.Data;

/**
 * HIS 治疗记录状态更新请求 DTO
 */
@Data
public class HisTreatmentRecordStatusUpdateRequest {
    private Long recordId;
    private String status;
    private String remark;
    private String executionStatus;
    private String treatmentResult;
    private String adverseReactions;
    private String handlingMeasures;
    private String remarks;
}
