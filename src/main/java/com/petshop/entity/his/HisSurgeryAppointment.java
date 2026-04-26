package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 手术预约实体类
 * 用于管理手术预约的基本信息和状态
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
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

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
     * 病历 ID
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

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
     * 宠物主人 ID
     */
    @TableField("owner_id")
    private Long ownerId;

    /**
     * 宠物主人姓名
     */
    @TableField("owner_name")
    private String ownerName;

    /**
     * 宠物主人电话
     */
    @TableField("owner_phone")
    private String ownerPhone;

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
     * 手术项目 ID
     */
    @TableField("service_id")
    private Long serviceId;

    /**
     * 手术项目名称
     */
    @TableField("service_name")
    private String serviceName;

    /**
     * 手术类型（minor-小手术，major-大手术，emergency-急诊手术）
     */
    @TableField("surgery_type")
    private String surgeryType;

    /**
     * 手术级别（level1-一级，level2-二级，level3-三级，level4-四级）
     */
    @TableField("surgery_level")
    private String surgeryLevel;

    /**
     * 预约时间
     */
    @TableField("appointment_time")
    private LocalDateTime appointmentTime;

    /**
     * 预计开始时间
     */
    @TableField("estimated_start_time")
    private LocalDateTime estimatedStartTime;

    /**
     * 预计结束时间
     */
    @TableField("estimated_end_time")
    private LocalDateTime estimatedEndTime;

    /**
     * 实际开始时间
     */
    @TableField("actual_start_time")
    private LocalDateTime actualStartTime;

    /**
     * 实际结束时间
     */
    @TableField("actual_end_time")
    private LocalDateTime actualEndTime;

    /**
     * 手术状态（pending-待确认，confirmed-已确认，in_progress-进行中，completed-已完成，cancelled-已取消）
     */
    @TableField("status")
    private String status = "pending";

    /**
     * 麻醉方式（local-局部麻醉，general-全身麻醉，epidural-硬膜外麻醉）
     */
    @TableField("anesthesia_method")
    private String anesthesiaMethod;

    /**
     * 手术费用
     */
    @TableField("surgery_fee")
    private BigDecimal surgeryFee;

    /**
     * 麻醉费用
     */
    @TableField("anesthesia_fee")
    private BigDecimal anesthesiaFee;

    /**
     * 总费用
     */
    @TableField("total_fee")
    private BigDecimal totalFee;

    /**
     * 术前诊断
     */
    @TableField("preoperative_diagnosis")
    private String preoperativeDiagnosis;

    /**
     * 术前注意事项
     */
    @TableField("preoperative_notes")
    private String preoperativeNotes;

    /**
     * 术后注意事项
     */
    @TableField("postoperative_notes")
    private String postoperativeNotes;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 取消原因
     */
    @TableField("cancel_reason")
    private String cancelReason;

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
