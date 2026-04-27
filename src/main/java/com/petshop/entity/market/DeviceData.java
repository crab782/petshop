package com.petshop.entity.market;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("device_data")
public class DeviceData {

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("device_id")
    private Long deviceId;

    @TableField("data_type")
    private String dataType;

    @TableField("data_value")
    private BigDecimal dataValue;

    @TableField("unit")
    private String unit;

    @TableField("data_time")
    private LocalDateTime dataTime;

    @TableField("collect_time")
    private LocalDateTime collectTime;

    @TableField("upload_time")
    private LocalDateTime uploadTime;

    @TableField("data_status")
    private String dataStatus;

    @TableField("alarm_status")
    private String alarmStatus;

    @TableField("alarm_level")
    private Integer alarmLevel;

    @TableField("alarm_message")
    private String alarmMessage;

    @TableField("raw_data")
    private String rawData;

    @TableField("processed_data")
    private String processedData;

    @TableField("created_at")
    private LocalDateTime createdAt;
}
