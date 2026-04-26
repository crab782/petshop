package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * HIS 手术记录实体类
 * 用于记录手术的详细过程和信息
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
     * 手术记录编号
     */
    @TableField("record_number")
    private String recordNumber;

    /**
     * 手术预约 ID（关联）
     */
    @TableField("surgery_appointment_id")
    private Long surgeryAppointmentId;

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
     * 手术日期
     */
    @TableField("surgery_date")
    private LocalDate surgeryDate;

    /**
     * 麻醉开始时间
     */
    @TableField("anesthesia_start_time")
    private LocalTime anesthesiaStartTime;

    /**
     * 手术开始时间
     */
    @TableField("surgery_start_time")
    private LocalTime surgeryStartTime;

    /**
     * 手术结束时间
     */
    @TableField("surgery_end_time")
    private LocalTime surgeryEndTime;

    /**
     * 麻醉结束时间
     */
    @TableField("anesthesia_end_time")
    private LocalTime anesthesiaEndTime;

    /**
     * 麻醉方式（general-全身麻醉，local-局部麻醉，regional-区域麻醉）
     */
    @TableField("anesthesia_method")
    private String anesthesiaMethod;

    /**
     * 麻醉药物及剂量
     */
    @TableField("anesthesia_drugs")
    private String anesthesiaDrugs;

    /**
     * 麻醉医师
     */
    @TableField("anesthesiologist")
    private String anesthesiologist;

    /**
     * 手术名称
     */
    @TableField("surgery_name")
    private String surgeryName;

    /**
     * 手术医师
     */
    @TableField("surgeon")
    private String surgeon;

    /**
     * 助手医师
     */
    @TableField("assistant_surgeon")
    private String assistantSurgeon;

    /**
     * 器械护士
     */
    @TableField("instrument_nurse")
    private String instrumentNurse;

    /**
     * 巡回护士
     */
    @TableField("circulating_nurse")
    private String circulatingNurse;

    /**
     * 手术体位
     */
    @TableField("surgical_position")
    private String surgicalPosition;

    /**
     * 手术切口
     */
    @TableField("surgical_incision")
    private String surgicalIncision;

    /**
     * 手术步骤详细描述
     */
    @TableField("surgical_procedure")
    private String surgicalProcedure;

    /**
     * 术中发现
     */
    @TableField("intraoperative_findings")
    private String intraoperativeFindings;

    /**
     * 手术出血量（ml）
     */
    @TableField("blood_loss")
    private Integer bloodLoss;

    /**
     * 输血量（ml）
     */
    @TableField("blood_transfusion")
    private Integer bloodTransfusion;

    /**
     * 输液量（ml）
     */
    @TableField("infusion_volume")
    private Integer infusionVolume;

    /**
     * 尿量（ml）
     */
    @TableField("urine_output")
    private Integer urineOutput;

    /**
     * 植入物信息
     */
    @TableField("implants")
    private String implants;

    /**
     * 引流管信息
     */
    @TableField("drainage_tube")
    private String drainageTube;

    /**
     * 缝合方式
     */
    @TableField("suture_method")
    private String sutureMethod;

    /**
     * 敷料覆盖
     */
    @TableField("dressing")
    private String dressing;

    /**
     * 标本送检
     */
    @TableField("specimen")
    private String specimen;

    /**
     * 术中用药
     */
    @TableField("intraoperative_medications")
    private String intraoperativeMedications;

    /**
     * 术中特殊情况及处理
     */
    @TableField("intraoperative_complications")
    private String intraoperativeComplications;

    /**
     * 术后诊断
     */
    @TableField("postoperative_diagnosis")
    private String postoperativeDiagnosis;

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
     * 手术级别（level1-一级手术，level2-二级手术，level3-三级手术，level4-四级手术）
     */
    @TableField("surgery_level")
    private String surgeryLevel;

    /**
     * 切口类型（clean-清洁切口，clean_contaminated-清洁污染切口，contaminated-污染切口，dirty-感染切口）
     */
    @TableField("incision_type")
    private String incisionType;

    /**
     * 手术状态（completed-已完成，interrupted-中断）
     */
    @TableField("status")
    private String status = "completed";

    /**
     * 手术记录状态（draft-草稿，completed-已完成，signed-已签字，archived-已归档）
     */
    @TableField("record_status")
    private String recordStatus = "draft";

    /**
     * 手术医师签名时间
     */
    @TableField("surgeon_signed_at")
    private LocalDateTime surgeonSignedAt;

    /**
     * 记录人 ID
     */
    @TableField("recorded_by")
    private Long recordedBy;

    /**
     * 记录人姓名
     */
    @TableField("recorder_name")
    private String recorderName;

    /**
     * 记录时间
     */
    @TableField("recorded_at")
    private LocalDateTime recordedAt;

    /**
     * 审核人 ID
     */
    @TableField("reviewed_by")
    private Long reviewedBy;

    /**
     * 审核人姓名
     */
    @TableField("reviewer_name")
    private String reviewerName;

    /**
     * 审核时间
     */
    @TableField("reviewed_at")
    private LocalDateTime reviewedAt;

    /**
     * 审核意见
     */
    @TableField("review_comments")
    private String reviewComments;

    /**
     * 手术费用
     */
    @TableField("surgery_cost")
    private BigDecimal surgeryCost;

    /**
     * 麻醉费用
     */
    @TableField("anesthesia_cost")
    private BigDecimal anesthesiaCost;

    /**
     * 材料费用
     */
    @TableField("material_cost")
    private BigDecimal materialCost;

    /**
     * 药品费用
     */
    @TableField("medicine_cost")
    private BigDecimal medicineCost;

    /**
     * 总费用
     */
    @TableField("total_cost")
    private BigDecimal totalCost;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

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
