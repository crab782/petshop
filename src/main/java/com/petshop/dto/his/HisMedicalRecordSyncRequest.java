package com.petshop.dto.his;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * HIS 病历同步请求 DTO
 */
@Data
public class HisMedicalRecordSyncRequest {

    /**
     * 目标机构 ID 列表
     */
    @NotNull(message = "目标机构 ID 列表不能为空")
    private List<Long> targetMerchantIds;

    /**
     * 同步类型（full- 全量同步，incremental- 增量同步）
     */
    @NotBlank(message = "同步类型不能为空")
    private String syncType = "full";

    /**
     * 是否包含处方信息
     */
    private Boolean includePrescription = true;

    /**
     * 是否包含检查结果
     */
    private Boolean includeExamination = true;

    /**
     * 是否包含诊断结果
     */
    private Boolean includeDiagnosis = true;

    /**
     * 是否包含附件
     */
    private Boolean includeAttachments = false;

    /**
     * 同步说明
     */
    private String syncDescription;

    /**
     * 是否需要对方确认
     */
    private Boolean requireConfirmation = true;
}
