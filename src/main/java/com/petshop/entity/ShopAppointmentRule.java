package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 店铺预约规则表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_appointment_rule")
public class ShopAppointmentRule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("rule_name")
    private String ruleName;

    @TableField("service_type")
    private String serviceType;

    @TableField("min_advance_hours")
    private Integer minAdvanceHours;

    @TableField("max_advance_days")
    private Integer maxAdvanceDays;

    @TableField("duration_minutes")
    private Integer durationMinutes;

    @TableField("price")
    private BigDecimal price;

    @TableField("max_appointments_per_slot")
    private Integer maxAppointmentsPerSlot;

    @TableField("cancellation_limit_hours")
    private Integer cancellationLimitHours;

    @TableField("status")
    private String status;

    @TableField("description")
    private String description;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
