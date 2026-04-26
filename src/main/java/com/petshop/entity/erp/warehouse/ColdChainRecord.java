package com.petshop.entity.erp.warehouse;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 冷链温度记录实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_cold_chain_record")
public class ColdChainRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("warehouse_id")
    private Integer warehouseId;

    @TableField("zone_id")
    private Integer zoneId;

    @TableField("shelf_id")
    private Integer shelfId;

    @TableField("location_id")
    private Integer locationId;

    @TableField("temperature")
    private BigDecimal temperature;

    @TableField("humidity")
    private BigDecimal humidity;

    @TableField("min_temperature")
    private BigDecimal minTemperature;

    @TableField("max_temperature")
    private BigDecimal maxTemperature;

    @TableField("is_alert")
    private Boolean isAlert;

    @TableField("alert_reason")
    private String alertReason;

    @TableField("record_time")
    private LocalDateTime recordTime;

    @TableField("recorded_by")
    private Integer recordedBy;

    @TableField("device_id")
    private Integer deviceId;

    @TableField("device_name")
    private String deviceName;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
