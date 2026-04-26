package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * HIS 消毒记录实体类
 * 用于记录手术室和器械的消毒情况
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
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 消毒对象类型（room-手术室，instrument-器械）
     */
    @TableField("object_type")
    private String objectType;

    /**
     * 消毒对象 ID（手术室 ID 或器械 ID）
     */
    @TableField("object_id")
    private Long objectId;

    /**
     * 消毒对象名称
     */
    @TableField("object_name")
    private String objectName;

    /**
     * 消毒类型（routine-常规消毒，terminal-终末消毒，emergency-紧急消毒）
     */
    @TableField("disinfection_type")
    private String disinfectionType;

    /**
     * 消毒方式（uv-紫外线，chemical-化学消毒剂，heat-高温，ozone-臭氧）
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
     * 消毒时长（分钟）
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
     * 消毒效果（qualified-合格，unqualified-不合格）
     */
    @TableField("disinfection_effect")
    private String disinfectionEffect;

    /**
     * 生物监测结果（negative-阴性，positive-阳性，pending-待检测）
     */
    @TableField("biological_test_result")
    private String biologicalTestResult;

    /**
     * 生物监测时间
     */
    @TableField("biological_test_time")
    private LocalDateTime biologicalTestTime;

    /**
     * 生物监测人
     */
    @TableField("biological_tester")
    private String biologicalTester;

    /**
     * 下次消毒计划时间
     */
    @TableField("next_disinfection_time")
    private LocalDateTime nextDisinfectionTime;

    /**
     * 消毒说明
     */
    @TableField("disinfection_description")
    private String disinfectionDescription;

    /**
     * 异常情况说明
     */
    @TableField("exception_description")
    private String exceptionDescription;

    /**
     * 异常处理措施
     */
    @TableField("exception_treatment")
    private String exceptionTreatment;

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
     * 是否删除
     */
    @TableField("is_deleted")
    @TableLogic
    private Boolean isDeleted = false;
}
