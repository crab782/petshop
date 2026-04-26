package com.petshop.dto.his;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

/**
 * HIS 病历更新请求 DTO
 */
@Data
public class HisMedicalRecordUpdateRequest {

    /**
     * 主诉
     */
    private String chiefComplaint;

    /**
     * 现病史
     */
    private String presentIllness;

    /**
     * 既往史
     */
    private String pastHistory;

    /**
     * 体格检查
     */
    private String physicalExamination;

    /**
     * 初步诊断
     */
    private String preliminaryDiagnosis;

    /**
     * 确诊诊断
     */
    private String confirmedDiagnosis;

    /**
     * 诊断编码（ICD-10）
     */
    private String diagnosisCode;

    /**
     * 治疗方案
     */
    private String treatmentPlan;

    /**
     * 医嘱
     */
    private String medicalAdvice;

    /**
     * 处方 ID
     */
    private Long prescriptionId;

    /**
     * 检查项目 ID 列表（逗号分隔）
     */
    private String examinationIds;

    /**
     * 总费用
     */
    private BigDecimal totalAmount;

    /**
     * 病历状态（in_progress-进行中，completed-已完成）
     */
    private String status;
}
