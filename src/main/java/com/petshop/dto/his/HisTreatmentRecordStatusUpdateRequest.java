package com.petshop.dto.his;

import lombok.Data;

/**
 * 治疗记录状态更新请求 DTO
 */
@Data
public class HisTreatmentRecordStatusUpdateRequest {

    /**
     * 执行状态（pending-待执行，in_progress-执行中，completed-已完成，cancelled-已取消，exception-异常）
     */
    private String executionStatus;

    /**
     * 治疗结果
     */
    private String treatmentResult;

    /**
     * 不良反应
     */
    private String adverseReactions;

    /**
     * 处理措施
     */
    private String handlingMeasures;

    /**
     * 备注
     */
    private String remarks;
}
