package com.petshop.entity.erp.warehouse;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 冷链温度实体
 * 用于记录冷链温度监控数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_cold_chain_temperature")
public class ColdChainTemperature implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 温度记录 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 仓库 ID
     */
    @TableField("warehouse_id")
    private Integer warehouseId;

    /**
     * 仓库名称
     */
    @TableField("warehouse_name")
    private String warehouseName;

    /**
     * 库区 ID
     */
    @TableField("zone_id")
    private Integer zoneId;

    /**
     * 库区名称
     */
    @TableField("zone_name")
    private String zoneName;

    /**
     * 监测点 ID
     */
    @TableField("monitor_point_id")
    private Integer monitorPointId;

    /**
     * 监测点名称
     */
    @TableField("monitor_point_name")
    private String monitorPointName;

    /**
     * 监测点位置
     */
    @TableField("monitor_point_location")
    private String monitorPointLocation;

    /**
     * 温度类型：warehouse-仓库温度/vehicle-运输温度/cabinet-冷柜温度
     */
    @TableField("temperature_type")
    private String temperatureType;

    /**
     * 温度值（摄氏度）
     */
    @TableField("temperature_value")
    private BigDecimal temperatureValue;

    /**
     * 湿度值（百分比）
     */
    @TableField("humidity_value")
    private BigDecimal humidityValue;

    /**
     * 温度单位：celsius-摄氏度/fahrenheit-华氏度
     */
    @TableField("temperature_unit")
    private String temperatureUnit;

    /**
     * 最低温度要求
     */
    @TableField("min_temperature")
    private BigDecimal minTemperature;

    /**
     * 最高温度要求
     */
    @TableField("max_temperature")
    private BigDecimal maxTemperature;

    /**
     * 最低湿度要求
     */
    @TableField("min_humidity")
    private BigDecimal minHumidity;

    /**
     * 最高湿度要求
     */
    @TableField("max_humidity")
    private BigDecimal maxHumidity;

    /**
     * 温度状态：normal-正常/high-偏高/low-偏低/critical_high-严重偏高/critical_low-严重偏低
     */
    @TableField("temperature_status")
    private String temperatureStatus;

    /**
     * 湿度状态：normal-正常/high-偏高/low-偏低
     */
    @TableField("humidity_status")
    private String humidityStatus;

    /**
     * 是否超限
     */
    @TableField("is_out_of_limit")
    private Boolean isOutOfLimit;

    /**
     * 超限类型：temperature_high-温度过高/temperature_low-温度过低/humidity_high-湿度过高/humidity_low-湿度过低
     */
    @TableField("out_of_limit_type")
    private String outOfLimitType;

    /**
     * 超限持续时间（分钟）
     */
    @TableField("out_of_limit_duration")
    private Integer outOfLimitDuration;

    /**
     * 超限次数
     */
    @TableField("out_of_limit_count")
    private Integer outOfLimitCount;

    /**
     * 报警状态：none-无报警/warning-预警/alarm-报警
     */
    @TableField("alarm_status")
    private String alarmStatus;

    /**
     * 报警级别：low-一般/medium-中等/high-严重
     */
    @TableField("alarm_level")
    private String alarmLevel;

    /**
     * 报警内容
     */
    @TableField("alarm_content")
    private String alarmContent;

    /**
     * 报警时间
     */
    @TableField("alarm_time")
    private LocalDateTime alarmTime;

    /**
     * 报警方式：sms-短信/email-邮件/system-系统通知/phone-电话
     */
    @TableField("alarm_method")
    private String alarmMethod;

    /**
     * 报警接收人
     */
    @TableField("alarm_recipients")
    private String alarmRecipients;

    /**
     * 处理状态：pending-待处理/processing-处理中/resolved-已解决
     */
    @TableField("handle_status")
    private String handleStatus;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    private Integer handlerId;

    /**
     * 处理人姓名
     */
    @TableField("handler_name")
    private String handlerName;

    /**
     * 处理时间
     */
    @TableField("handle_time")
    private LocalDateTime handleTime;

    /**
     * 处理措施
     */
    @TableField("handle_measure")
    private String handleMeasure;

    /**
     * 处理结果
     */
    @TableField("handle_result")
    private String handleResult;

    /**
     * 监测设备编号
     */
    @TableField("device_code")
    private String deviceCode;

    /**
     * 监测设备名称
     */
    @TableField("device_name")
    private String deviceName;

    /**
     * 设备类型：sensor-传感器/recorder-记录仪/monitor-监控仪
     */
    @TableField("device_type")
    private String deviceType;

    /**
     * 设备状态：normal-正常/fault-故障/offline-离线
     */
    @TableField("device_status")
    private String deviceStatus;

    /**
     * 电池电量（百分比）
     */
    @TableField("battery_level")
    private Integer batteryLevel;

    /**
     * 信号强度
     */
    @TableField("signal_strength")
    private Integer signalStrength;

    /**
     * 最后通信时间
     */
    @TableField("last_communication_time")
    private LocalDateTime lastCommunicationTime;

    /**
     * 监测方式：auto-自动监测/manual-手动记录
     */
    @TableField("monitor_method")
    private String monitorMethod;

    /**
     * 记录人 ID（手动记录时）
     */
    @TableField("recorder_id")
    private Integer recorderId;

    /**
     * 记录人姓名（手动记录时）
     */
    @TableField("recorder_name")
    private String recorderName;

    /**
     * 关联批次号
     */
    @TableField("batch_number")
    private String batchNumber;

    /**
     * 关联商品 ID
     */
    @TableField("product_id")
    private Integer productId;

    /**
     * 关联商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 关联运输单号
     */
    @TableField("transport_number")
    private String transportNumber;

    /**
     * 关联车辆编号
     */
    @TableField("vehicle_number")
    private String vehicleNumber;

    /**
     * 温度曲线数据（JSON 格式）
     */
    @TableField("temperature_curve")
    private String temperatureCurve;

    /**
     * 湿度曲线数据（JSON 格式）
     */
    @TableField("humidity_curve")
    private String humidityCurve;

    /**
     * 数据上传时间
     */
    @TableField("upload_time")
    private LocalDateTime uploadTime;

    /**
     * 数据是否同步
     */
    @TableField("is_synced")
    private Boolean isSynced;

    /**
     * 同步时间
     */
    @TableField("sync_time")
    private LocalDateTime syncTime;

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
}
