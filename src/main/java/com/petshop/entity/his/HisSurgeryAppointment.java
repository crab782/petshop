package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * HIS 手术预约实体类
 * 用于管理手术预约的完整流程
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_surgery_appointment")
public class HisSurgeryAppointment {

    /**
     * 手术预约 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 手术预约编号
     */
    @TableField("appointment_number")
    private String appointmentNumber;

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
     * 宠物类型（dog-狗，cat-猫，bird-鸟，other-其他）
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
     * 宠物性别（male-公，female-母）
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
     * 手术室 ID
     */
    @TableField("surgery_room_id")
    private Long surgeryRoomId;

    /**
     * 手术室名称
     */
    @TableField("surgery_room_name")
    private String surgeryRoomName;

    /**
     * 主刀医生 ID
     */
    @TableField("surgeon_id")
    private Long surgeonId;

    /**
     * 主刀医生姓名
     */
    @TableField("surgeon_name")
    private String surgeonName;

    /**
     * 助手医生 ID
     */
    @TableField("assistant_doctor_id")
    private Long assistantDoctorId;

    /**
     * 助手医生姓名
     */
    @TableField("assistant_doctor_name")
    private String assistantDoctorName;

    /**
     * 麻醉师 ID
     */
    @TableField("anesthesiologist_id")
    private Long anesthesiologistId;

    /**
     * 麻醉师姓名
     */
    @TableField("anesthesiologist_name")
    private String anesthesiologistName;

    /**
     * 护士 ID
     */
    @TableField("nurse_id")
    private Long nurseId;

    /**
     * 护士姓名
     */
    @TableField("nurse_name")
    private String nurseName;

    /**
     * 手术日期
     */
    @TableField("surgery_date")
    private LocalDate surgeryDate;

    /**
     * 手术开始时间
     */
    @TableField("start_time")
    private LocalTime startTime;

    /**
     * 手术结束时间
     */
    @TableField("end_time")
    private LocalTime endTime;

    /**
     * 预计手术时长（分钟）
     */
    @TableField("estimated_duration")
    private Integer estimatedDuration;

    /**
     * 实际手术时长（分钟）
     */
    @TableField("actual_duration")
    private Integer actualDuration;

    /**
     * 手术类型（general-全身麻醉，local-局部麻醉，regional-区域麻醉）
     */
    @TableField("anesthesia_type")
    private String anesthesiaType;

    /**
     * 手术名称
     */
    @TableField("surgery_name")
    private String surgeryName;

    /**
     * 手术描述
     */
    @TableField("surgery_description")
    private String surgeryDescription;

    /**
     * 术前诊断
     */
    @TableField("preoperative_diagnosis")
    private String preoperativeDiagnosis;

    /**
     * 术后诊断
     */
    @TableField("postoperative_diagnosis")
    private String postoperativeDiagnosis;

    /**
     * 手术级别（level1-一级手术，level2-二级手术，level3-三级手术，level4-四级手术）
     */
    @TableField("surgery_level")
    private String surgeryLevel;

    /**
     * 紧急程度（elective-择期，urgent-急诊，emergency-紧急）
     */
    @TableField("urgency_level")
    private String urgencyLevel;

    /**
     * 手术状态（pending-待安排，confirmed-已确认，in_progress-进行中，completed-已完成，cancelled-已取消，postponed-已延期）
     */
    @TableField("status")
    private String status = "pending";

    /**
     * 预约备注
     */
    @TableField("notes")
    private String notes;

    /**
     * 术前准备说明
     */
    @TableField("preoperative_preparation")
    private String preoperativePreparation;

    /**
     * 术后护理说明
     */
    @TableField("postoperative_care")
    private String postoperativeCare;

    /**
     * 手术费用预估
     */
    @TableField("estimated_cost")
    private BigDecimal estimatedCost;

    /**
     * 实际手术费用
     */
    @TableField("actual_cost")
    private BigDecimal actualCost;

    /**
     * 已支付金额
     */
    @TableField("paid_amount")
    private BigDecimal paidAmount;

    /**
     * 病历 ID（关联）
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

    /**
     * 手术记录 ID（关联）
     */
    @TableField("surgery_record_id")
    private Long surgeryRecordId;

    /**
     * 取消原因
     */
    @TableField("cancel_reason")
    private String cancelReason;

    /**
     * 延期原因
     */
    @TableField("postpone_reason")
    private String postponeReason;

    /**
     * 延期后的新时间
     */
    @TableField("rescheduled_time")
    private LocalDateTime rescheduledTime;

    /**
     * 确认时间
     */
    @TableField("confirmed_at")
    private LocalDateTime confirmedAt;

    /**
     * 确认人 ID
     */
    @TableField("confirmed_by")
    private Long confirmedBy;

    /**
     * 完成时间
     */
    @TableField("completed_at")
    private LocalDateTime completedAt;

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

    /**
     * 是否删除
     */
    @TableField("is_deleted")
    @TableLogic
    private Boolean isDeleted = false;
}
