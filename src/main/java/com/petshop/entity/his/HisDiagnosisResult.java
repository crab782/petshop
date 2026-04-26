package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 诊断结果实体类
 */
@Data
@TableName("his_diagnosis_result")
public class HisDiagnosisResult {

    /**
     * 诊断结果 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 病历 ID
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

    /**
     * 接诊记录 ID
     */
    @TableField("consultation_record_id")
    private Long consultationRecordId;

    /**
     * 诊断类型（initial-初诊，confirmed-确诊，differential-鉴别诊断）
     */
    @TableField("diagnosis_type")
    private String diagnosisType;

    /**
     * 诊断名称
     */
    @TableField("diagnosis_name")
    private String diagnosisName;

    /**
     * 诊断编码（ICD-10）
     */
    @TableField("diagnosis_code")
    private String diagnosisCode;

    /**
     * 诊断描述
     */
    @TableField("diagnosis_description")
    private String diagnosisDescription;

    /**
     * 诊断依据
     */
    @TableField("diagnosis_basis")
    private String diagnosisBasis;

    /**
     * 鉴别诊断
     */
    @TableField("differential_diagnosis")
    private String differentialDiagnosis;

    /**
     * 病情等级（mild-轻度，moderate-中度，severe-重度，critical-危重）
     */
    @TableField("severity_level")
    private String severityLevel;

    /**
     * 预后情况（good-良好，fair-一般，poor-较差，guarded-谨慎）
     */
    @TableField("prognosis")
    private String prognosis;

    /**
     * 诊断医生 ID
     */
    @TableField("doctor_id")
    private Long doctorId;

    /**
     * 诊断医生姓名
     */
    @TableField("doctor_name")
    private String doctorName;

    /**
     * 诊断时间
     */
    @TableField("diagnosis_time")
    private LocalDateTime diagnosisTime;

    /**
     * 审核状态（pending-待审核，approved-已通过，rejected-已拒绝）
     */
    @TableField("review_status")
    private String reviewStatus;

    /**
     * 审核人 ID
     */
    @TableField("reviewer_id")
    private Long reviewerId;

    /**
     * 审核时间
     */
    @TableField("review_time")
    private LocalDateTime reviewTime;

    /**
     * 审核意见
     */
    @TableField("review_comment")
    private String reviewComment;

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
