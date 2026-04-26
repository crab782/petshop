package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 检查检验申请单实体类
 * 用于记录医生为患者开具的检查检验申请
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
@TableName("his_examination_application")
public class HisExaminationApplication implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 申请单号
     */
    private String applicationNo;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 就诊 ID
     */
    @TableField("visit_id")
    private Long visitId;

    /**
     * 患者 ID（宠物 ID）
     */
    @TableField("pet_id")
    private Long petId;

    /**
     * 患者名称（宠物名称）
     */
    @TableField("pet_name")
    private String petName;

    /**
     * 患者类型
     */
    @TableField("pet_type")
    private String petType;

    /**
     * 患者年龄
     */
    @TableField("pet_age")
    private Integer petAge;

    /**
     * 患者性别：MALE(雄), FEMALE(雌)
     */
    @TableField("pet_gender")
    private String petGender;

    /**
     * 患者体重（kg）
     */
    @TableField("pet_weight")
    private BigDecimal petWeight;

    /**
     * 开单医生 ID
     */
    @TableField("doctor_id")
    private Long doctorId;

    /**
     * 开单医生名称
     */
    @TableField("doctor_name")
    private String doctorName;

    /**
     * 开单科室 ID
     */
    @TableField("department_id")
    private Long departmentId;

    /**
     * 开单科室名称
     */
    @TableField("department_name")
    private String departmentName;

    /**
     * 临床诊断
     */
    @TableField("clinical_diagnosis")
    private String clinicalDiagnosis;

    /**
     * 临床症状
     */
    @TableField("clinical_symptoms")
    private String clinicalSymptoms;

    /**
     * 申请类型：ROUTINE(常规检查), EMERGENCY(急诊检查), RECHECK(复查)
     */
    @TableField("application_type")
    private String applicationType;

    /**
     * 申请状态：PENDING(待检查), IN_PROGRESS(检查中), COMPLETED(已完成), CANCELLED(已取消)
     */
    @TableField("application_status")
    private String applicationStatus;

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
     * 检查优先级：NORMAL(普通), URGENT(紧急), STAT(危急)
     */
    @TableField("priority")
    private String priority;

    /**
     * 检查备注/特殊说明
     */
    @TableField("examination_notes")
    private String examinationNotes;

    /**
     * 总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 支付状态：UNPAID(未支付), PAID(已支付)
     */
    @TableField("payment_status")
    private String paymentStatus;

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
     * 创建时间
     */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
