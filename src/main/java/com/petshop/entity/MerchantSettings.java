package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_settings")
public class MerchantSettings implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("is_open")
    private Boolean isOpen = true;

    @TableField("discount_rate")
    private Integer discountRate;

    @TableField("min_price")
    private BigDecimal minPrice;

    @TableField("max_price")
    private BigDecimal maxPrice;

    @TableField("price_range")
    private String priceRange;

    @TableField("appointment_advance_time")
    private Integer appointmentAdvanceTime;

    @TableField("appointment_cancel_time")
    private Integer appointmentCancelTime;

    @TableField("max_appointments_per_day")
    private Integer maxAppointmentsPerDay;

    @TableField("auto_confirm")
    private Boolean autoConfirm = false;

    @TableField("refund_policy")
    private String refundPolicy;

    @TableField("appointment_notification")
    private Boolean appointmentNotification = true;

    @TableField("order_notification")
    private Boolean orderNotification = true;

    @TableField("review_notification")
    private Boolean reviewNotification = true;

    @TableField("notification_type")
    private String notificationType = "email";

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
