package com.petshop.entity.market;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("hardware_device")
public class HardwareDevice {

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("provider_id")
    private Long providerId;

    @TableField("device_code")
    private String deviceCode;

    @TableField("device_name")
    private String deviceName;

    @TableField("device_type")
    private String deviceType;

    @TableField("model")
    private String model;

    @TableField("manufacturer")
    private String manufacturer;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("shop_id")
    private Long shopId;

    @TableField("install_location")
    private String installLocation;

    @TableField("install_date")
    private LocalDateTime installDate;

    @TableField("warranty_end")
    private LocalDateTime warrantyEnd;

    @TableField("status")
    private String status;

    @TableField("online_status")
    private String onlineStatus;

    @TableField("last_heartbeat")
    private LocalDateTime lastHeartbeat;

    @TableField("firmware_version")
    private String firmwareVersion;

    @TableField("purchase_price")
    private BigDecimal purchasePrice;

    @TableField("rental_price")
    private BigDecimal rentalPrice;

    @TableField("rental_cycle")
    private Integer rentalCycle;

    @TableField("created_at")
    private LocalDateTime createdAt;

    @TableField("updated_at")
    private LocalDateTime updatedAt;
}
