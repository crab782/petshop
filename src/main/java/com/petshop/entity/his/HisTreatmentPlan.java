package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 治疗方案实体类
 */
@Data
@TableName("his_treatment_plan")
public class HisTreatmentPlan {

    /**
     * 治疗方案 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 病历 ID
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

    /**
     * 诊断结果 ID
     */
    @TableField("diagnosis_result_id")
    private Long diagnosisResultId;

    /**
     * 治疗方案名称
     */
    @TableField("plan_name")
    private String planName;

    /**
     * 治疗方案类型（drug-药物治疗，surgery-手术治疗，physiotherapy-物理治疗，other-其他）
     */
    @TableField("plan_type")
    private String planType;

    /**
     * 治疗方案描述
     */
    @TableField("plan_description")
    private String planDescription;

    /**
     * 治疗目标
     */
    @TableField("treatment_goal")
    private String treatmentGoal;

    /**
     * 治疗周期（天）
     */
    @TableField("treatment_cycle")
    private Integer treatmentCycle;

    /**
     * 治疗频率
     */
    @TableField("treatment_frequency")
    private String treatmentFrequency;

    /**
     * 用药说明
     */
    @TableField("medication_instructions")
    private String medicationInstructions;

    /**
     * 注意事项
     */
    @TableField("precautions")
    private String precautions;

    /**
     * 预期效果
     */
    @TableField("expected_effect")
    private String expectedEffect;

    /**
     * 治疗费用预估
     */
    @TableField("estimated_cost")
    private BigDecimal estimatedCost;

    /**
     * 制定医生 ID
     */
    @TableField("doctor_id")
    private Long doctorId;

    /**
     * 制定医生姓名
     */
    @TableField("doctor_name")
    private String doctorName;

    /**
     * 制定时间
     */
    @TableField("plan_time")
    private LocalDateTime planTime;

    /**
     * 执行状态（pending-待执行，in_progress-执行中，completed-已完成，cancelled-已取消）
     */
    @TableField("execution_status")
    private String executionStatus;

    /**
     * 开始时间
     */
    @TableField("start_time")
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    @TableField("end_time")
    private LocalDateTime endTime;

    /**
     * 审核状态
     */
    @TableField("review_status")
    private String reviewStatus;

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
