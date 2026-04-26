package com.petshop.dto.his;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/**
 * HIS 病历创建请求 DTO
 */
@Data
public class HisMedicalRecordCreateRequest {

    /**
     * 宠物 ID
     */
    @NotNull(message = "宠物 ID 不能为空")
    private Long petId;

    /**
     * 接诊医生 ID
     */
    @NotNull(message = "接诊医生 ID 不能为空")
    private Long doctorId;

    /**
     * 就诊部门
     */
    @NotBlank(message = "就诊部门不能为空")
    private String department;

    /**
     * 病历类型（initial-初诊，return-复诊）
     */
    @NotBlank(message = "病历类型不能为空")
    private String recordType;

    /**
     * 紧急程度（normal-普通，urgent-紧急，critical-危重）
     */
    private String urgencyLevel = "normal";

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
}
