package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 处方实体类
 */
@Data
@TableName("his_prescription")
public class HisPrescription {

    /**
     * 处方 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 处方编号
     */
    @TableField("prescription_number")
    private String prescriptionNumber;

    /**
     * 病历 ID
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

    /**
     * 治疗方案 ID
     */
    @TableField("treatment_plan_id")
    private Long treatmentPlanId;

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
     * 宠物名称
     */
    @TableField("pet_name")
    private String petName;

    /**
     * 宠物体重（kg）
     */
    @TableField("pet_weight")
    private BigDecimal petWeight;

    /**
     * 处方类型（drug-药品处方，examination-检查处方，treatment-治疗处方）
     */
    @TableField("prescription_type")
    private String prescriptionType;

    /**
     * 处方内容（JSON 格式，包含药品/项目详情）
     */
    @TableField("prescription_content")
    private String prescriptionContent;

    /**
     * 总剂量
     */
    @TableField("total_dosage")
    private String totalDosage;

    /**
     * 用药频次
     */
    @TableField("dosage_frequency")
    private String dosageFrequency;

    /**
     * 用药途径（oral-口服，injection-注射，external-外用，iv-静脉注射）
     */
    @TableField("administration_route")
    private String administrationRoute;

    /**
     * 疗程（天）
     */
    @TableField("treatment_duration")
    private Integer treatmentDuration;

    /**
     * 处方金额
     */
    @TableField("prescription_amount")
    private BigDecimal prescriptionAmount;

    /**
     * 开方医生 ID
     */
    @TableField("doctor_id")
    private Long doctorId;

    /**
     * 开方医生姓名
     */
    @TableField("doctor_name")
    private String doctorName;

    /**
     * 审核药师 ID
     */
    @TableField("pharmacist_id")
    private Long pharmacistId;

    /**
     * 审核药师姓名
     */
    @TableField("pharmacist_name")
    private String pharmacistName;

    /**
     * 审核状态（pending-待审核，approved-已通过，rejected-已拒绝）
     */
    @TableField("review_status")
    private String reviewStatus;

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
     * 发药状态（pending-待发药，dispensed-已发药，cancelled-已取消）
     */
    @TableField("dispensing_status")
    private String dispensingStatus;

    /**
     * 发药人 ID
     */
    @TableField("dispenser_id")
    private Long dispenserId;

    /**
     * 发药时间
     */
    @TableField("dispense_time")
    private LocalDateTime dispenseTime;

    /**
     * 处方状态（active-有效，expired-过期，cancelled-作废）
     */
    @TableField("prescription_status")
    private String prescriptionStatus;

    /**
     * 有效期（天）
     */
    @TableField("validity_period")
    private Integer validityPeriod;

    /**
     * 过期时间
     */
    @TableField("expire_time")
    private LocalDateTime expireTime;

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
