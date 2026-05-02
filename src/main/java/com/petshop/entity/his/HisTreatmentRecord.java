package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * HIS 治疗记录实体类
 * 记录治疗方案的执行情况
 */
@Data
@TableName("his_treatment_record")
public class HisTreatmentRecord {

    /**
     * 治疗记录 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 治疗方案 ID
     */
    @TableField("treatment_plan_id")
    private Long treatmentPlanId;

    /**
     * 病历 ID
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 宠物 ID
     */
    @TableField("pet_id")
    private Long petId;

    /**
     * 治疗项目 ID
     */
    @TableField("treatment_id")
    private Long treatmentId;

    /**
     * 治疗项目名称
     */
    @TableField("treatment_name")
    private String treatmentName;

    /**
     * 治疗类型（examination-检查，treatment-治疗，surgery-手术，physiotherapy-理疗，medication-用药，other-其他）
     */
    @TableField("treatment_type")
    private String treatmentType;

    /**
     * 治疗描述
     */
    @TableField("treatment_description")
    private String treatmentDescription;

    /**
     * 执行医生 ID
     */
    @TableField("doctor_id")
    private Long doctorId;

    /**
     * 执行医生姓名
     */
    @TableField("doctor_name")
    private String doctorName;

    /**
     * 执行护士 ID
     */
    @TableField("nurse_id")
    private Long nurseId;

    /**
     * 执行护士姓名
     */
    @TableField("nurse_name")
    private String nurseName;

    /**
     * 计划执行时间
     */
    @TableField("planned_execution_time")
    private LocalDateTime plannedExecutionTime;

    /**
     * 实际执行时间
     */
    @TableField("actual_execution_time")
    private LocalDateTime actualExecutionTime;

    /**
     * 治疗时长（分钟）
     */
    @TableField("duration")
    private Integer duration;

    /**
     * 数量
     */
    @TableField("quantity")
    private Integer quantity;

    /**
     * 治疗过程记录
     */
    @TableField("process_record")
    private String processRecord;

    /**
     * 治疗结果
     */
    @TableField("treatment_result")
    private String treatmentResult;

    /**
     * 不良反应
     */
    @TableField("adverse_reactions")
    private String adverseReactions;

    /**
     * 处理措施
     */
    @TableField("handling_measures")
    private String handlingMeasures;

    /**
     * 执行状态（pending-待执行，in_progress-执行中，completed-已完成，cancelled-已取消，exception-异常）
     */
    @TableField("execution_status")
    private String executionStatus;

    /**
     * 是否收费
     */
    @TableField("is_charged")
    private Boolean isCharged = false;

    /**
     * 费用 ID
     */
    @TableField("fee_id")
    private Long feeId;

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
