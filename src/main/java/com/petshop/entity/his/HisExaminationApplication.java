package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 检查申请实体类
 */
@Data
@TableName("his_examination_application")
public class HisExaminationApplication {

    /**
     * 检查申请 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 申请单号
     */
    @TableField("application_no")
    private String applicationNo;

    /**
     * 就诊 ID
     */
    @TableField("visit_id")
    private Long visitId;

    /**
     * 申请编号
     */
    @TableField("application_number")
    private String applicationNumber;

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
     * 宠物年龄
     */
    @TableField("pet_age")
    private Integer petAge;

    /**
     * 宠物性别
     */
    @TableField("pet_gender")
    private String petGender;

    /**
     * 宠物体重
     */
    @TableField("pet_weight")
    private BigDecimal petWeight;

    /**
     * 开单医生 ID
     */
    @TableField("doctor_id")
    private Long doctorId;

    /**
     * 开单医生姓名
     */
    @TableField("doctor_name")
    private String doctorName;

    /**
     * 科室 ID
     */
    @TableField("department_id")
    private Long departmentId;

    /**
     * 科室名称
     */
    @TableField("department_name")
    private String departmentName;

    /**
     * 检查项目 ID
     */
    @TableField("examination_item_id")
    private Long examinationItemId;

    /**
     * 检查项目名称
     */
    @TableField("examination_item_name")
    private String examinationItemName;

    /**
     * 检查目的
     */
    @TableField("examination_purpose")
    private String examinationPurpose;

    /**
     * 临床症状
     */
    @TableField("clinical_symptoms")
    private String clinicalSymptoms;

    /**
     * 临床诊断
     */
    @TableField("clinical_diagnosis")
    private String clinicalDiagnosis;

    /**
     * 初步诊断
     */
    @TableField("preliminary_diagnosis")
    private String preliminaryDiagnosis;

    /**
     * 申请类型
     */
    @TableField("application_type")
    private String applicationType;

    /**
     * 优先级
     */
    @TableField("priority")
    private String priority;

    /**
     * 预约时间
     */
    @TableField("appointment_time")
    private LocalDateTime appointmentTime;

    /**
     * 申请状态（pending-待检查，in_progress-检查中，completed-已完成，cancelled-已取消）
     */
    @TableField("application_status")
    private String applicationStatus;

    /**
     * 检查备注
     */
    @TableField("examination_notes")
    private String examinationNotes;

    /**
     * 支付状态
     */
    @TableField("payment_status")
    private String paymentStatus;

    /**
     * 总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 取消原因
     */
    @TableField("cancel_reason")
    private String cancelReason;

    /**
     * 取消时间
     */
    @TableField("cancel_time")
    private LocalDateTime cancelTime;

    /**
     * 完成时间
     */
    @TableField("complete_time")
    private LocalDateTime completeTime;

    /**
     * 标本采集时间
     */
    @TableField("specimen_collection_time")
    private LocalDateTime specimenCollectionTime;

    /**
     * 标本接收时间
     */
    @TableField("specimen_receive_time")
    private LocalDateTime specimenReceiveTime;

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
