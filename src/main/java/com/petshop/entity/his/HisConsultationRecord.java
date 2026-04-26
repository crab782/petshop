package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 接诊记录实体类
 */
@Data
@TableName("his_consultation_record")
public class HisConsultationRecord {

    /**
     * 接诊记录 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 病历 ID
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 宠物 ID
     */
    @TableField("pet_id")
    private Long petId;

    /**
     * 接诊医生 ID
     */
    @TableField("doctor_id")
    private Long doctorId;

    /**
     * 接诊医生姓名
     */
    @TableField("doctor_name")
    private String doctorName;

    /**
     * 接诊时间
     */
    @TableField("consultation_time")
    private LocalDateTime consultationTime;

    /**
     * 问诊内容
     */
    @TableField("inquiry_content")
    private String inquiryContent;

    /**
     * 临床症状
     */
    @TableField("clinical_symptoms")
    private String clinicalSymptoms;

    /**
     * 初步诊断
     */
    @TableField("preliminary_diagnosis")
    private String preliminaryDiagnosis;

    /**
     * 诊断编码（ICD-10）
     */
    @TableField("diagnosis_code")
    private String diagnosisCode;

    /**
     * 建议检查项目
     */
    @TableField("suggested_examinations")
    private String suggestedExaminations;

    /**
     * 接诊状态（pending-待接诊，in_progress-接诊中，completed-已完成）
     */
    @TableField("status")
    private String status;

    /**
     * 备注
     */
    @TableField("remarks")
    private String remarks;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    /**
     * 创建人 ID
     */
    @TableField("created_by")
    private Long createdBy;

    /**
     * 更新人 ID
     */
    @TableField("updated_by")
    private Long updatedBy;
}
