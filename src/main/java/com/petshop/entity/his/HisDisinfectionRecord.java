package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * HIS 消毒记录实体类
 * 用于记录手术室、器械等的消毒过程，确保手术安全
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_disinfection_record")
public class HisDisinfectionRecord {

    /**
     * 消毒记录 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 消毒记录编号
     */
    @TableField("record_number")
    private String recordNumber;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 消毒对象类型（surgery_room-手术室，instrument-器械，equipment-设备，environment-环境）
     */
    @TableField("disinfection_object_type")
    private String disinfectionObjectType;

    /**
     * 消毒对象 ID（手术室 ID、器械 ID 等）
     */
    @TableField("disinfection_object_id")
    private Long disinfectionObjectId;

    /**
     * 消毒对象名称（手术室名称、器械名称等）
     */
    @TableField("disinfection_object_name")
    private String disinfectionObjectName;

    /**
     * 消毒类型（routine-常规消毒，terminal-终末消毒，emergency-紧急消毒，spot- spot 消毒）
     */
    @TableField("disinfection_type")
    private String disinfectionType;

    /**
     * 消毒方式（ultraviolet-紫外线，chemical-化学，autoclave-高压蒸汽，ozone-臭氧，plasma-等离子体）
     */
    @TableField("disinfection_method")
    private String disinfectionMethod;

    /**
     * 消毒剂名称
     */
    @TableField("disinfectant_name")
    private String disinfectantName;

    /**
     * 消毒剂浓度
     */
    @TableField("disinfectant_concentration")
    private String disinfectantConcentration;

    /**
     * 消毒剂批号
     */
    @TableField("disinfectant_batch_number")
    private String disinfectantBatchNumber;

    /**
     * 消毒剂有效期
     */
    @TableField("disinfectant_expiry_date")
    private LocalDate disinfectantExpiryDate;

    /**
     * 消毒开始时间
     */
    @TableField("start_time")
    private LocalDateTime startTime;

    /**
     * 消毒结束时间
     */
    @TableField("end_time")
    private LocalDateTime endTime;

    /**
     * 消毒持续时间（分钟）
     */
    @TableField("duration")
    private Integer duration;

    /**
     * 消毒温度（℃）
     */
    @TableField("temperature")
    private String temperature;

    /**
     * 消毒湿度（%）
     */
    @TableField("humidity")
    private String humidity;

    /**
     * 紫外线照射强度（μW/cm²）
     */
    @TableField("uv_intensity")
    private String uvIntensity;

    /**
     * 消毒剂量
     */
    @TableField("dosage")
    private String dosage;

    /**
     * 消毒面积（平方米）
     */
    @TableField("disinfection_area")
    private String disinfectionArea;

    /**
     * 消毒体积（立方米）
     */
    @TableField("disinfection_volume")
    private String disinfectionVolume;

    /**
     * 消毒人员 ID
     */
    @TableField("operator_id")
    private Long operatorId;

    /**
     * 消毒人员姓名
     */
    @TableField("operator_name")
    private String operatorName;

    /**
     * 监督人员 ID
     */
    @TableField("supervisor_id")
    private Long supervisorId;

    /**
     * 监督人员姓名
     */
    @TableField("supervisor_name")
    private String supervisorName;

    /**
     * 消毒前检查项目
     */
    @TableField("pre_disinfection_check")
    private String preDisinfectionCheck;

    /**
     * 消毒过程记录
     */
    @TableField("disinfection_process")
    private String disinfectionProcess;

    /**
     * 消毒后检查结果
     */
    @TableField("post_disinfection_check")
    private String postDisinfectionCheck;

    /**
     * 生物监测结果（pending-待检测，qualified-合格，unqualified-不合格）
     */
    @TableField("biological_monitoring_result")
    private String biologicalMonitoringResult;

    /**
     * 生物监测时间
     */
    @TableField("biological_monitoring_time")
    private LocalDateTime biologicalMonitoringTime;

    /**
     * 生物监测人
     */
    @TableField("biological_monitor_person")
    private String biologicalMonitorPerson;

    /**
     * 化学监测结果（pending-待检测，qualified-合格，unqualified-不合格）
     */
    @TableField("chemical_monitoring_result")
    private String chemicalMonitoringResult;

    /**
     * 化学监测时间
     */
    @TableField("chemical_monitoring_time")
    private LocalDateTime chemicalMonitoringTime;

    /**
     * 化学监测人
     */
    @TableField("chemical_monitor_person")
    private String chemicalMonitorPerson;

    /**
     * 消毒效果评价（qualified-合格，unqualified-不合格）
     */
    @TableField("disinfection_effect")
    private String disinfectionEffect;

    /**
     * 不合格原因
     */
    @TableField("unqualified_reason")
    private String unqualifiedReason;

    /**
     * 处理措施
     */
    @TableField("handling_measures")
    private String handlingMeasures;

    /**
     * 重新消毒时间
     */
    @TableField("re_disinfection_time")
    private LocalDateTime reDisinfectionTime;

    /**
     * 下次消毒计划时间
     */
    @TableField("next_disinfection_time")
    private LocalDateTime nextDisinfectionTime;

    /**
     * 消毒记录状态（draft-草稿，completed-已完成，verified-已验证，archived-已归档）
     */
    @TableField("status")
    private String status = "draft";

    /**
     * 验证人 ID
     */
    @TableField("verified_by")
    private Long verifiedBy;

    /**
     * 验证人姓名
     */
    @TableField("verifier_name")
    private String verifierName;

    /**
     * 验证时间
     */
    @TableField("verified_at")
    private LocalDateTime verifiedAt;

    /**
     * 验证意见
     */
    @TableField("verification_comments")
    private String verificationComments;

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
