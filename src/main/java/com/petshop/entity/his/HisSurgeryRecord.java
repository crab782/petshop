package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 手术记录实体类
 * 用于记录手术的详细过程和结果
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_surgery_record")
public class HisSurgeryRecord {

    /**
     * 手术记录 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 手术预约 ID
     */
    @TableField("appointment_id")
    private Long appointmentId;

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
     * 手术类型
     */
    @TableField("surgery_type")
    private String surgeryType;

    /**
     * 手术级别
     */
    @TableField("surgery_level")
    private String surgeryLevel;

    /**
     * 麻醉方式
     */
    @TableField("anesthesia_method")
    private String anesthesiaMethod;

    /**
     * 手术开始时间
     */
    @TableField("start_time")
    private LocalDateTime startTime;

    /**
     * 手术结束时间
     */
    @TableField("end_time")
    private LocalDateTime endTime;

    /**
     * 手术时长（分钟）
     */
    @TableField("duration")
    private Integer duration;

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
     * 手术过程描述
     */
    @TableField("surgery_process")
    private String surgeryProcess;

    /**
     * 手术发现
     */
    @TableField("surgery_findings")
    private String surgeryFindings;

    /**
     * 手术处理方式
     */
    @TableField("treatment_method")
    private String treatmentMethod;

    /**
     * 使用器械
     */
    @TableField("instruments_used")
    private String instrumentsUsed;

    /**
     * 使用药品
     */
    @TableField("drugs_used")
    private String drugsUsed;

    /**
     * 出血量（ml）
     */
    @TableField("blood_loss")
    private BigDecimal bloodLoss;

    /**
     * 输液量（ml）
     */
    @TableField("infusion_volume")
    private BigDecimal infusionVolume;

    /**
     * 输血情况
     */
    @TableField("blood_transfusion")
    private String bloodTransfusion;

    /**
     * 麻醉效果
     */
    @TableField("anesthesia_effect")
    private String anesthesiaEffect;

    /**
     * 术中并发症
     */
    @TableField("intraoperative_complications")
    private String intraoperativeComplications;

    /**
     * 并发症处理
     */
    @TableField("complications_treatment")
    private String complicationsTreatment;

    /**
     * 手术结果（success-成功，partial_success-部分成功，failure-失败）
     */
    @TableField("surgery_result")
    private String surgeryResult;

    /**
     * 术后注意事项
     */
    @TableField("postoperative_notes")
    private String postoperativeNotes;

    /**
     * 术后医嘱
     */
    @TableField("postoperative_advice")
    private String postoperativeAdvice;

    /**
     * 手术图片（JSON 数组）
     */
    @TableField("surgery_images")
    private String surgeryImages;

    /**
     * 病理送检情况
     */
    @TableField("pathology_submission")
    private String pathologySubmission;

    /**
     * 记录人 ID
     */
    @TableField("recorded_by")
    private Long recordedBy;

    /**
     * 记录人姓名
     */
    @TableField("recorded_by_name")
    private String recordedByName;

    /**
     * 记录时间
     */
    @TableField("recorded_time")
    private LocalDateTime recordedTime;

    /**
     * 审核医生 ID
     */
    @TableField("reviewed_by")
    private Long reviewedBy;

    /**
     * 审核医生姓名
     */
    @TableField("reviewed_by_name")
    private String reviewedByName;

    /**
     * 审核时间
     */
    @TableField("reviewed_time")
    private LocalDateTime reviewedTime;

    /**
     * 审核状态（pending-待审核，approved-已通过，rejected-已拒绝）
     */
    @TableField("review_status")
    private String reviewStatus = "pending";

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
     * 是否删除
     */
    @TableField("is_deleted")
    @TableLogic
    private Boolean isDeleted = false;
}
