package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 冷链监控表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("cold_chain_monitor")
public class ColdChainMonitor implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 监控 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 采购订单 ID
     */
    @TableField("purchase_order_id")
    private Long purchaseOrderId;

    /**
     * 物流单号
     */
    @TableField("logistics_no")
    private String logisticsNo;

    /**
     * 物流公司 ID
     */
    @TableField("logistics_provider_id")
    private Long logisticsProviderId;

    /**
     * 商品 ID
     */
    @TableField("product_id")
    private Long productId;

    /**
     * 商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 温度传感器 ID
     */
    @TableField("sensor_id")
    private String sensorId;

    /**
     * 当前温度（摄氏度）
     */
    @TableField("current_temperature")
    private BigDecimal currentTemperature;

    /**
     * 最低要求温度（摄氏度）
     */
    @TableField("min_required_temp")
    private BigDecimal minRequiredTemp;

    /**
     * 最高要求温度（摄氏度）
     */
    @TableField("max_required_temp")
    private BigDecimal maxRequiredTemp;

    /**
     * 温度状态：0-正常，1-偏高，2-偏低，3-严重异常
     */
    @TableField("temperature_status")
    private Integer temperatureStatus;

    /**
     * 湿度（百分比）
     */
    @TableField("humidity")
    private BigDecimal humidity;

    /**
     * 最低要求湿度（百分比）
     */
    @TableField("min_required_humidity")
    private BigDecimal minRequiredHumidity;

    /**
     * 最高要求湿度（百分比）
     */
    @TableField("max_required_humidity")
    private BigDecimal maxRequiredHumidity;

    /**
     * 湿度状态：0-正常，1-偏高，2-偏低
     */
    @TableField("humidity_status")
    private Integer humidityStatus;

    /**
     * 地理位置（经纬度）
     */
    @TableField("location")
    private String location;

    /**
     * 运输状态：0-未发货，1-运输中，2-已签收，3-异常
     */
    @TableField("transport_status")
    private Integer transportStatus;

    /**
     * 发货时间
     */
    @TableField("shipment_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime shipmentTime;

    /**
     * 预计到达时间
     */
    @TableField("estimated_arrival")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime estimatedArrival;

    /**
     * 实际签收时间
     */
    @TableField("actual_arrival")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime actualArrival;

    /**
     * 预警状态：0-无预警，1-温度预警，2-湿度预警，3-超时预警
     */
    @TableField("warning_status")
    private Integer warningStatus;

    /**
     * 预警时间
     */
    @TableField("warning_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime warningTime;

    /**
     * 预警处理状态：0-未处理，1-处理中，2-已处理
     */
    @TableField("warning_handle_status")
    private Integer warningHandleStatus;

    /**
     * 预警处理备注
     */
    @TableField("warning_handle_remark")
    private String warningHandleRemark;

    /**
     * 监控数据（JSON 格式，存储历史温度和湿度数据）
     */
    @TableField("monitor_data")
    private String monitorData;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
