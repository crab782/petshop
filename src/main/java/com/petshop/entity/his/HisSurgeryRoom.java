package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 手术室实体类
 * 用于管理手术室的基本信息、状态和排班
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_surgery_room")
public class HisSurgeryRoom {

    /**
     * 手术室 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 手术室编号
     */
    @TableField("room_number")
    private String roomNumber;

    /**
     * 手术室名称
     */
    @TableField("room_name")
    private String roomName;

    /**
     * 手术室类型（operating-手术室，preparation-准备室，recovery-恢复室）
     */
    @TableField("room_type")
    private String roomType;

    /**
     * 手术室级别（level1-一级，level2-二级，level3-三级，level4-四级）
     */
    @TableField("room_level")
    private String roomLevel;

    /**
     * 所在楼层
     */
    @TableField("floor")
    private String floor;

    /**
     * 房间面积（平方米）
     */
    @TableField("area")
    private BigDecimal area;

    /**
     * 容纳人数
     */
    @TableField("capacity")
    private Integer capacity;

    /**
     * 状态（available-可用，occupied-使用中，maintenance-维护中，disabled-禁用）
     */
    @TableField("status")
    private String status = "available";

    /**
     * 是否无菌手术室
     */
    @TableField("is_sterile")
    private Boolean isSterile = false;

    /**
     * 是否配备麻醉机
     */
    @TableField("has_anesthesia_machine")
    private Boolean hasAnesthesiaMachine = false;

    /**
     * 是否配备呼吸机
     */
    @TableField("has_ventilator")
    private Boolean hasVentilator = false;

    /**
     * 是否配备监护仪
     */
    @TableField("has_monitor")
    private Boolean hasMonitor = false;

    /**
     * 其他设备说明
     */
    @TableField("equipment_description")
    private String equipmentDescription;

    /**
     * 备注说明
     */
    @TableField("remark")
    private String remark;

    /**
     * 当前使用医生 ID
     */
    @TableField("current_doctor_id")
    private Long currentDoctorId;

    /**
     * 当前使用医生姓名
     */
    @TableField("current_doctor_name")
    private String currentDoctorName;

    /**
     * 当前手术预约 ID
     */
    @TableField("current_appointment_id")
    private Long currentAppointmentId;

    /**
     * 上次消毒时间
     */
    @TableField("last_disinfection_time")
    private LocalDateTime lastDisinfectionTime;

    /**
     * 下次消毒计划时间
     */
    @TableField("next_disinfection_time")
    private LocalDateTime nextDisinfectionTime;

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
