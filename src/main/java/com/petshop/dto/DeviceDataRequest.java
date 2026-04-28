package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class DeviceDataRequest {

    @NotNull(message = "设备ID不能为空")
    private Long deviceId;

    @NotBlank(message = "设备编码不能为空")
    private String deviceCode;

    private String deviceType;

    @NotNull(message = "数据时间不能为空")
    private LocalDateTime dataTime;

    private BigDecimal temperature;
    private BigDecimal humidity;
    private BigDecimal pressure;

    private BigDecimal weight;
    private BigDecimal volume;

    private Integer doorStatus;
    private Integer powerStatus;
    private Integer alarmStatus;

    private BigDecimal latitude;
    private BigDecimal longitude;
    private BigDecimal speed;
    private BigDecimal direction;

    private Integer heartRate;
    private Integer respiratoryRate;
    private BigDecimal bloodOxygen;
    private BigDecimal bloodPressureSystolic;
    private BigDecimal bloodPressureDiastolic;

    private String rawData;
    private String extraData;

    private String signature;
}
