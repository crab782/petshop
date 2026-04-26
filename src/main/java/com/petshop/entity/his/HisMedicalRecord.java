package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 病历实体类
 */
@Data
@TableName("his_medical_record")
public class HisMedicalRecord {

    /**
     * 病历 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 病历编号
     */
    @TableField("record_number")
    private String recordNumber;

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
     * 宠物名称
     */
    @TableField("pet_name")
    private String petName;

    /**
     * 宠物类型
     */
    @TableField("pet_type")
    private String petType;

    /**
     * 宠物品种
     */
    @TableField("pet_breed")
    private String petBreed;

    /**
     * 宠物年龄（岁）
     */
    @TableField("pet_age")
    private Integer petAge;

    /**
     * 宠物体重（kg）
     */
    @TableField("pet_weight")
    private BigDecimal petWeight;

    /**
     * 宠物性别（male/female）
     */
    @TableField("pet_gender")
    private String petGender;

    /**
     * 主人 ID
     */
    @TableField("owner_id")
    private Long ownerId;

    /**
     * 主人姓名
     */
    @TableField("owner_name")
    private String ownerName;

    /**
     * 主人联系电话
     */
    @TableField("owner_phone")
    private String ownerPhone;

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
     * 就诊部门
     */
    @TableField("department")
    private String department;

    /**
     * 主诉
     */
    @TableField("chief_complaint")
    private String chiefComplaint;

    /**
     * 现病史
     */
    @TableField("present_illness")
    private String presentIllness;

    /**
     * 既往史
     */
    @TableField("past_history")
    private String pastHistory;

    /**
     * 体格检查
     */
    @TableField("physical_examination")
    private String physicalExamination;

    /**
     * 初步诊断
     */
    @TableField("preliminary_diagnosis")
    private String preliminaryDiagnosis;

    /**
     * 确诊诊断
     */
    @TableField("confirmed_diagnosis")
    private String confirmedDiagnosis;

    /**
     * 诊断编码（ICD-10）
     */
    @TableField("diagnosis_code")
    private String diagnosisCode;

    /**
     * 治疗方案
     */
    @TableField("treatment_plan")
    private String treatmentPlan;

    /**
     * 医嘱
     */
    @TableField("medical_advice")
    private String medicalAdvice;

    /**
     * 处方 ID
     */
    @TableField("prescription_id")
    private Long prescriptionId;

    /**
     * 检查项目 ID 列表（逗号分隔）
     */
    @TableField("examination_ids")
    private String examinationIds;

    /**
     * 总费用
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 已支付金额
     */
    @TableField("paid_amount")
    private BigDecimal paidAmount;

    /**
     * 病历状态（draft-草稿，in_progress-进行中，completed-已完成，archived-已归档）
     */
    @TableField("status")
    private String status;

    /**
     * 病历类型（initial-初诊，return-复诊）
     */
    @TableField("record_type")
    private String recordType;

    /**
     * 紧急程度（normal-普通，urgent-紧急，critical-危重）
     */
    @TableField("urgency_level")
    private String urgencyLevel;

    /**
     * 是否归档
     */
    @TableField("is_archived")
    @TableLogic
    private Boolean isArchived = false;

    /**
     * 归档时间
     */
    @TableField("archived_at")
    private LocalDateTime archivedAt;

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
